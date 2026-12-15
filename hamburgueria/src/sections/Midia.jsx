import { useEffect, useRef, useState } from "react";
import Ola from "ola";
import { BRAND, MENU, waLink } from "../data.js";

const media = (p) => `${import.meta.env.BASE_URL}media/${p}`;

// Vídeo só toca quando aparece na tela (economiza bateria e dados)
function AutoVideo({ src, poster, label }) {
  const v = useRef(null);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reduce) v.current.play().catch(() => {});
      else v.current.pause();
    }, { threshold: 0.35 });
    io.observe(v.current);
    return () => io.disconnect();
  }, []);
  return <video ref={v} className="reveal" src={src} poster={poster} muted loop playsInline preload="metadata" controls aria-label={label} />;
}

// Manim
export function Smash() {
  return (
    <section className="band dark" id="smash">
      <div className="wrap science">
        <div>
          <h2>Por que a gente prensa</h2>
          <p className="lead" style={{ marginTop: 16 }}>
            Uma bola de carne encosta pouco na chapa. Prensada até virar um disco fino, ela encosta quase inteira,
            e é nesse contato que nasce a crosta escura e crocante.
          </p>
          <div className="nums">
            <div><b>≈7 → 90 <span style={{ fontFamily: "var(--body)", fontWeight: 700 }}>cm²</span></b><span>de carne tocando a chapa, da bola ao disco</span></div>
            <div><b>230 °C</b><span>na chapa; a crosta ganha força acima de ~140 °C</span></div>
            <div><b>90 g</b><span>por carne, prensada em 1 cm de espessura</span></div>
          </div>
        </div>
        <AutoVideo src={media("porque-smash.mp4")} poster={media("porque-smash-poster.jpg")} label="Animação: a bola de carne vira disco e a área de contato com a chapa cresce" />
      </div>
    </section>
  );
}

// Remotion
export function Comercial() {
  const d = MENU[0];
  return (
    <section className="band" id="comercial">
      <div className="wrap promo">
        <div>
          <h2>O Duplo Chapa em 12 segundos</h2>
          <p className="lead" style={{ marginTop: 16 }}>Pão, carne, carne, queijo. Do jeito que sai da chapa, toda noite.</p>
          <ol className="steps">
            <li>Duas bolas de 90 g vão para a chapa a 230 °C</li>
            <li>Prensa forte nos primeiros 30 segundos</li>
            <li>Vira, cheddar por cima, tampa para derreter</li>
            <li>Brioche na manteiga e direto pra caixa</li>
          </ol>
          <div className="ctas">
            <a className="btn hot wa" href={waLink(`Oi, ${BRAND.name}! Quero um ${d.name}.`)} target="_blank" rel="noreferrer">Quero esse</a>
          </div>
        </div>
        <div className="phone"><AutoVideo src={media("comercial.mp4")} poster={media("comercial-poster.jpg")} label="Comercial vertical do Duplo Chapa" /></div>
      </div>
    </section>
  );
}

// Motion Canvas + Ola
const BAIRROS = [["Centro", 0], ["Vila Nova", 4], ["Jardim América", 7], ["Alto da Serra", 11]];

export function Entrega() {
  const host = useRef(null);
  const out = useRef({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true, player = null;
    // Ola: valores "ao vivo" (simulados) que deslizam suavemente até o próximo número
    const live = Ola({ fila: 7, espera: 26 }, 1600);
    const tick = setInterval(() => {
      const fila = Math.max(3, Math.min(14, Math.round(live.fila + (Math.random() - 0.45) * 5)));
      live.set({ fila, espera: 18 + fila * 1.2 + Math.random() * 3 });
    }, 4000);
    let raf, lastMin = -1;
    const paint = () => {
      const o = out.current;
      if (o.fila) o.fila.textContent = Math.round(live.fila);
      if (o.espera) o.espera.textContent = `${Math.round(live.espera)} min`;
      BAIRROS.forEach(([, extra], i) => {
        const m = live.espera + extra;
        if (o[`b${i}`]) o[`b${i}`].style.width = `${(m / 45) * 100}%`;
        if (o[`t${i}`]) o[`t${i}`].textContent = `${Math.round(m)} min`;
      });
      const min = Math.round(live.espera);
      if (player && min !== lastMin) { player.setAttribute("variables", JSON.stringify({ espera: min })); lastMin = min; }
      raf = requestAnimationFrame(paint);
    };
    paint();

    // Motion Canvas: o bundle do projeto e o player compartilham o mesmo core
    (async () => {
      const base = new URL(`${import.meta.env.BASE_URL}media/mc/`, document.baseURI);
      try {
        await import(/* @vite-ignore */ new URL("player.js", base).href);
        await document.fonts?.ready;
        if (!alive) return;
        player = document.createElement("motion-canvas-player");
        player.setAttribute("auto", "true");
        player.setAttribute("variables", JSON.stringify({ espera: Math.round(live.espera) }));
        player.setAttribute("src", new URL("src/project.js", base).href);
        player.setAttribute("aria-label", "Animação do caminho do pedido: feito, na chapa, embalado, na sua porta");
        host.current.replaceChildren(player);
        setReady(true);
      } catch (e) { console.warn("Motion Canvas não carregou", e); }
    })();
    return () => { alive = false; clearInterval(tick); cancelAnimationFrame(raf); };
  }, []);

  const r = (k) => (n) => (out.current[k] = n);
  return (
    <section className="band" id="entrega" style={{ background: "var(--creme)" }}>
      <div className="wrap">
        <div className="head">
          <div>
            <h2>Entrega quentinha</h2>
            <p className="lead" style={{ marginTop: 12 }}>A caixa sai da chapa direto pro motoboy. Sem burger esperando no balcão.</p>
          </div>
        </div>
        <div ref={host} style={{ borderRadius: 22, background: "var(--marrom)", aspectRatio: "1280 / 520" }} aria-busy={!ready} />
        <div className="live">
          <div style={{ background: "var(--marrom)", color: "var(--creme)", border: 0 }}><span>Pedidos na chapa agora</span><b ref={r("fila")}>7</b></div>
          <div style={{ background: "var(--marrom)", color: "var(--creme)", border: 0 }}><span>Tempo médio de entrega</span><b ref={r("espera")}>26 min</b></div>
          <div style={{ gridColumn: "1 / -1", borderColor: "rgba(30,15,8,.2)" }}>
            <span>Tempo estimado por bairro</span>
            <div className="bars">
              {BAIRROS.map(([n], i) => (
                <div key={n}><span style={{ textAlign: "left", fontWeight: 600 }}>{n}</span><i ref={r(`b${i}`)} /><span ref={r(`t${i}`)} /></div>
              ))}
            </div>
          </div>
        </div>
        <p className="small" style={{ marginTop: 14 }}>Números simulados para demonstração; no site real viriam do sistema de pedidos.</p>
      </div>
    </section>
  );
}

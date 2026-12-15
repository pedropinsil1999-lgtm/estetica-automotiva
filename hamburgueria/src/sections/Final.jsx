import { useEffect, useRef } from "react";
import Two from "two.js";
import { BRAND, LIBS, waLink } from "../data.js";
import { Logo, openNow } from "./Header.jsx";

// Two.js: mostarda escorrendo sobre o vermelho, gotas que esticam e encolhem devagar
function Drip({ color = "#FFB81C" }) {
  const host = useRef(null);
  useEffect(() => {
    const el = host.current;
    const two = new Two({ type: Two.Types.svg, width: el.clientWidth, height: 90 }).appendTo(el);
    let drips = [];
    const build = () => {
      two.clear();
      two.width = el.clientWidth;
      two.renderer.setSize(two.width, 90);
      const top = two.makeRectangle(two.width / 2, 7, two.width + 4, 16);
      top.fill = color; top.noStroke();
      const n = Math.max(6, Math.round(two.width / 70));
      drips = Array.from({ length: n }, (_, i) => {
        const x = (i + 0.3 + Math.random() * 0.4) * (two.width / n);
        const w = 14 + Math.random() * 18;
        const anchors = [
          new Two.Anchor(x - w / 2, 0), new Two.Anchor(x - w / 2, 20), new Two.Anchor(x, 30),
          new Two.Anchor(x + w / 2, 20), new Two.Anchor(x + w / 2, 0),
        ];
        const p = two.makePath(anchors, false);
        p.curved = true; p.fill = color; p.noStroke();
        return { p, w, base: 18 + Math.random() * 36, amp: 6 + Math.random() * 14, sp: 0.4 + Math.random() * 0.6, ph: Math.random() * 6 };
      });
    };
    build();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const update = (frame) => {
      const t = frame / 60;
      drips.forEach((d) => {
        const L = d.base + (reduce ? 0 : Math.sin(t * d.sp + d.ph) * d.amp);
        const v = d.p.vertices;
        v[1].y = L * 0.7; v[3].y = L * 0.7;
        v[2].y = L + d.w * 0.5;
      });
    };
    two.bind("update", update);
    if (reduce) two.update(); else two.play();
    const ro = new ResizeObserver(() => { build(); two.update(); });
    ro.observe(el);
    return () => { ro.disconnect(); two.pause(); two.unbind("update", update); el.replaceChildren(); };
  }, [color]);
  return <div className="drip" ref={host} aria-hidden="true" />;
}

export function Onde() {
  const today = new Date().getDay();
  const rowToday = { 0: 3, 1: 0, 2: 1, 3: 1, 4: 1, 5: 2, 6: 2 }[today];
  const st = openNow();
  return (
    <section className="band red" id="onde">
      <Drip />
      <div className="wrap where">
        <div>
          <h2>Bateu a fome?</h2>
          <p className="lead" style={{ marginTop: 18 }}>
            {st.open ? "A chapa está ligada agora." : "A chapa está desligada agora, mas você já pode deixar o pedido agendado."}{" "}
            Peça pelo WhatsApp ou passe no balcão: {BRAND.address}.
          </p>
          <div className="ctas">
            <a className="btn ink wa" href={waLink(`Oi, ${BRAND.name}! Quero fazer um pedido.`)} target="_blank" rel="noreferrer">Pedir pelo WhatsApp</a>
            <a className="btn" href="#cardapio">Ver o cardápio</a>
          </div>
          <p className="small" style={{ marginTop: 18 }}>WhatsApp, endereço e Instagram {BRAND.instagram} são de exemplo.</p>
        </div>
        <table className="hours" aria-label="Horários">
          <tbody>
            {BRAND.hours.map(([d, h], i) => (
              <tr key={d} className={i === rowToday ? "today" : ""}><td>{d}{i === rowToday ? " (hoje)" : ""}</td><td>{h}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function Bastidores() {
  return (
    <section className="band dark" id="bastidores">
      <div className="wrap">
        <div className="head">
          <div>
            <h2>Bastidores</h2>
            <p className="lead" style={{ marginTop: 12 }}>Este site é uma demonstração. Cada movimento vem de uma das 14 bibliotecas abaixo.</p>
          </div>
        </div>
        <div className="libs">
          {LIBS.map(([n, repo, what]) => (
            <a key={n} href={`https://github.com/${repo}`} target="_blank" rel="noreferrer">
              <h3>{n}</h3><p>{what}</p><small>github.com/{repo}</small>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="band dark" style={{ borderTop: "2px solid rgba(255,241,214,.15)" }}>
      <div className="wrap">
        <span className="logo" style={{ fontSize: 22 }}><Logo size={30} />CHAPA 47</span>
        <span>Site demonstrativo. Marca, preços e contatos fictícios.</span>
      </div>
    </footer>
  );
}

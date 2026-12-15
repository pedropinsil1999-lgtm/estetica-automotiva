import { useEffect, useRef, useState } from "react";
import { animate as anime, stagger } from "animejs";
import { scroll } from "motion";
import Ola from "ola";
import lottie from "lottie-web/build/player/lottie_light.js";
import vapor from "../art/vapor.json";
import { Burger } from "../art/Art.jsx";
import { BRAND, MENU, brl, waLink } from "../data.js";

const DUPLO = MENU[0];
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasGL = () => {
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
};

// Camadas 3D (de cima para baixo): tipo, diâmetro, espessura, cor
const D = 300;
const STACK3D = [
  { k: "domo", d: D, t: 46, c: "#E9A23B" },
  { k: "disco", d: D, t: 34, c: "#DB9233" },
  { k: "disco", d: D - 20, t: 10, c: "#D6A256", label: "cebola na chapa" },
  { k: "queijo", d: D * 0.9, t: 5, c: "#FFBE1A", label: "cheddar derretendo" },
  { k: "disco", d: D + 18, t: 34, c: "#5B2D16", label: "carne de 90 g, prensada" },
  { k: "queijo", d: D * 0.9, t: 5, c: "#FFBE1A" },
  { k: "disco", d: D + 18, t: 34, c: "#5B2D16" },
  { k: "disco", d: D - 8, t: 6, c: "#F08A3C", label: "molho da casa" },
  { k: "disco", d: D, t: 46, c: "#E9A23B", label: "brioche na manteiga" },
];

function el(tag, attrs = {}, parent) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent?.append(e);
  return e;
}

// Monta o burger 3D com elementos da Lume e devolve as camadas (para desmontar no scroll)
function build3D(host) {
  const scene = el("lume-scene", { webgl: "", perspective: "1100", "fog-mode": "none" }, host);
  el("lume-ambient-light", { intensity: "1.6", color: "#FFF1D6" }, scene);
  el("lume-directional-light", { intensity: "2.4", position: "-400 -700 700", color: "#ffffff" }, scene);
  el("lume-directional-light", { intensity: "0.8", position: "500 200 -300", color: "#FFB81C" }, scene);
  const rig = el("lume-element3d", { "align-point": "0.5 0.52", rotation: "-22 0 0" }, scene);
  const burger = el("lume-element3d", {}, rig);

  const total = STACK3D.reduce((s, l) => s + l.t, 0);
  let y = -total / 2;
  const layers = STACK3D.map((L, i) => {
    const g = el("lume-element3d", {}, burger);
    const cy = y + L.t / 2;
    y += L.t;
    if (L.k === "queijo") {
      el("lume-box", { size: `${L.d} ${L.t} ${L.d}`, "mount-point": "0.5 0.5 0.5", rotation: "0 45 0", color: L.c }, g);
    } else {
      el("lume-rounded-rectangle", {
        size: `${L.d} ${L.d} 0`, "corner-radius": String(L.d / 2), thickness: String(L.t),
        "mount-point": "0.5 0.5 0.5", rotation: "90 0 0", color: L.c,
      }, g);
    }
    if (L.k === "domo") {
      // cúpula do pão: esfera achatada apoiada na base do pão de cima
      el("lume-sphere", { size: `${L.d} ${L.d} ${L.d}`, scale: "1 0.5 1", "mount-point": "0.5 0.5 0.5", position: `0 ${-L.t / 2} 0`, color: L.c }, g);
      for (let s = 0; s < 26; s++) {
        const th = s * 2.399; // ângulo áureo
        const ph = 0.2 + (s / 26) * 1.0;
        const r = L.d / 2;
        el("lume-sphere", {
          size: "16 7 9", "mount-point": "0.5 0.5 0.5", color: "#FFF3DA",
          position: `${Math.sin(ph) * Math.cos(th) * r * 0.98} ${-L.t / 2 - Math.cos(ph) * r * 0.5 - 1} ${Math.sin(ph) * Math.sin(th) * r * 0.98}`,
          rotation: `0 ${(-th * 180) / Math.PI} 0`,
        }, g);
      }
    }
    return { g, y: cy, i };
  });
  layers.forEach((l) => l.g.position.y = l.y); // posição base
  return { scene, rig, burger, layers };
}

export default function Hero() {
  const root = useRef(null);
  const stage = useRef(null);
  const vaporRef = useRef(null);
  const tags = useRef([]);
  const [gl] = useState(hasGL);

  useEffect(() => {
    const cleanups = [];

    // Anime.js: letras do título caem uma a uma
    if (!reduce()) {
      const a = anime(root.current.querySelectorAll("h1 .c"), {
        translateY: ["110%", "0%"], rotate: [8, 0], duration: 900, delay: stagger(16), ease: "outExpo",
      });
      const b = anime(root.current.querySelectorAll(".up"), {
        opacity: [0, 1], translateY: [24, 0], duration: 800, delay: stagger(90, { start: 450 }), ease: "outQuart",
      });
      cleanups.push(() => { a.revert?.(); b.revert?.(); });
    }

    // Lottie: vapor saindo do burger
    const anim = lottie.loadAnimation({
      container: vaporRef.current, renderer: "svg", loop: true, autoplay: !reduce(), animationData: vapor,
    });
    cleanups.push(() => anim.destroy());

    if (!gl) return () => cleanups.forEach((f) => f());

    // Lume: burger 3D
    let alive = true;
    let built;
    import("lume").then((L) => {
      if (!alive) return;
      L.defineElements?.();
      built = build3D(stage.current);
      const { rig, burger, layers } = built;

      // Ola: mouse suavizado inclina o burger
      const tilt = Ola({ x: 0, y: 0 }, 700);
      const onMove = (e) => {
        const r = stage.current.getBoundingClientRect();
        tilt.set({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
      };
      window.addEventListener("pointermove", onMove);

      // Motion: rolagem desmonta o burger em vista explodida
      let p = 0;
      const stop = scroll((v) => { p = v; }, { target: root.current, offset: ["start start", "end start"] });

      let raf, spin = 0;
      const mid = (layers.length - 1) / 2;
      const tick = () => {
        spin += reduce() ? 0 : 0.22;
        burger.rotation.y = spin;
        rig.rotation.x = -22 - tilt.y * 18;
        rig.rotation.z = tilt.x * -8;
        const e = Math.min(1, p * 2.2);
        const ease = 1 - (1 - e) ** 3;
        layers.forEach((l) => { l.g.position.y = l.y + (l.i - mid) * 34 * ease; });
        tags.current.forEach((t) => t && (t.style.opacity = String(ease)));
        raf = requestAnimationFrame(tick);
      };
      tick();
      cleanups.push(() => { cancelAnimationFrame(raf); stop(); window.removeEventListener("pointermove", onMove); });
    });
    return () => { alive = false; cleanups.forEach((f) => f()); built?.scene.remove(); };
  }, [gl]);

  const words = "Smash burger de rua, prensado na hora.".split(" ");
  return (
    <section className="band hero" id="topo" ref={root}>
      <div className="wrap">
        <div>
          <h1 aria-label="Smash burger de rua, prensado na hora.">
            {words.map((w, i) => (
              <span className="w" key={i} aria-hidden="true">
                {[...w].map((c, j) => <span className="c" key={j} style={{ display: "inline-block" }}>{c}</span>)}
                {i < words.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>
          <p className="lead up">
            Duas carnes de 90 g esmagadas na chapa a 230 °C, cheddar derretendo por cima e pão brioche tostado na manteiga.
            Retire no balcão ou receba em casa.
          </p>
          <div className="ctas up">
            <a className="btn hot wa" href={waLink(`Oi, ${BRAND.name}! Quero um ${DUPLO.name}.`)} target="_blank" rel="noreferrer">Pedir pelo WhatsApp</a>
            <a className="btn" href="#cardapio">Ver o cardápio</a>
          </div>
          <div className="facts up">
            <span><b>{brl(DUPLO.price)}</b>o Duplo Chapa</span>
            <span><b>≈25 min</b>para entregar</span>
            <span><b>230 °C</b>na chapa</span>
          </div>
        </div>
        <div className="stage3d" ref={stage}>
          {!gl && <Burger className="fallback" recipe={DUPLO.recipe} title="Ilustração do Duplo Chapa" />}
          <div className="vapor" ref={vaporRef} aria-hidden="true" />
          {gl && [
            ["cheddar derretendo", "6%", "30%"],
            ["2 carnes de 90 g", "64%", "48%"],
            ["brioche na manteiga", "4%", "74%"],
          ].map(([t, x, y], i) => (
            <span key={t} className="tag" ref={(n) => (tags.current[i] = n)} style={{ left: x, top: y, opacity: 0 }}>{t}</span>
          ))}
          {gl && <span className="hint">role a página para desmontar</span>}
        </div>
      </div>
    </section>
  );
}

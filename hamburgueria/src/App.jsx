import { useCallback, useEffect, useRef, useState } from "react";
import { animate, inView, scroll } from "motion";
import { NotificationStack } from "./affect/notification-stack.tsx";
import { NumberTicker } from "./affect/number-ticker.tsx";
import Header from "./sections/Header.jsx";
import Hero from "./sections/Hero.jsx";
import Cardapio from "./sections/Cardapio.jsx";
import Monte from "./sections/Monte.jsx";
import { Comercial, Entrega, Smash } from "./sections/Midia.jsx";
import { Bastidores, Footer, Onde } from "./sections/Final.jsx";
import { BRAND, brl, waLink } from "./data.js";

const WORDS = ["Smash na chapa", "Cheddar derretendo", "Brioche na manteiga", "Carne moída no dia", "Batata da chapa", "Milkshake de doce de leite"];

// Faixa que corre: Motion lê a velocidade da rolagem e acelera a faixa
function Marquee() {
  const row = useRef(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0, boost = 0, last = scrollY, raf;
    const stop = scroll(() => { boost = Math.min(14, boost + Math.abs(scrollY - last) * 0.08); last = scrollY; });
    const loop = () => {
      const half = row.current.scrollWidth / 2;
      x -= 0.6 + boost;
      boost *= 0.92;
      if (-x > half) x += half;
      row.current.style.transform = `translateX(${x}px)`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(raf); stop(); };
  }, []);
  const items = [...WORDS, ...WORDS];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="row" ref={row}>{items.map((w, i) => <span key={i}>{w}</span>)}</div>
    </div>
  );
}

export default function App() {
  const [bag, setBag] = useState([]);
  const [notices, setNotices] = useState([]);
  const total = bag.reduce((s, m) => s + m.price, 0);

  const add = useCallback((m) => {
    setBag((b) => {
      const next = [...b, m];
      const sum = next.reduce((s, x) => s + x.price, 0);
      const id = `${m.id}-${Date.now()}`;
      setNotices((n) => [{
        id, badge: "Sacola", title: `${m.name} na sacola`,
        text: `${next.length} ${next.length === 1 ? "item" : "itens"} · ${brl(sum)}`,
        pattern: "rays",
      }, ...n].slice(0, 3));
      setTimeout(() => setNotices((n) => n.filter((x) => x.id !== id)), 3800);
      return next;
    });
  }, []);

  // Motion: visuais entram com mola ao aparecer na tela
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("js-motion");
    const stops = [...document.querySelectorAll(".reveal")].map((el) =>
      inView(el, () => { animate(el, { opacity: [0, 1], translate: ["0 40px", "0 0"] }, { type: "spring", bounce: 0.3, duration: 0.9 }); }, { amount: 0.2 }),
    );
    return () => stops.forEach((s) => s());
  }, []);

  const order = () => {
    const counts = bag.reduce((m, it) => m.set(it.name, (m.get(it.name) || 0) + 1), new Map());
    const lines = [...counts].map(([n, q]) => `${q}x ${n}`).join(", ");
    return waLink(`Oi, ${BRAND.name}! Meu pedido: ${lines}. Total ${brl(total)}.`);
  };

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Cardapio onAdd={add} />
        <Monte />
        <Smash />
        <Entrega />
        <Comercial />
        <Onde />
        <Bastidores />
      </main>
      <Footer />
      <div className="toasts" aria-live="polite"><NotificationStack notices={notices} onDismiss={(n) => setNotices((l) => l.filter((x) => x.id !== n.id))} /></div>
      {bag.length > 0 && (
        <div className="bag" role="region" aria-label="Sacola">
          <span className="n">{bag.length} {bag.length === 1 ? "item" : "itens"}</span>
          <span className="total"><NumberTicker value={total} locale="pt-BR" format={{ style: "currency", currency: "BRL", minimumFractionDigits: 0 }} /></span>
          <a className="btn hot sm wa" href={order()} target="_blank" rel="noreferrer">Finalizar</a>
          <button className="btn sm" type="button" onClick={() => setBag([])} aria-label="Esvaziar sacola" style={{ paddingInline: 14 }}>×</button>
        </div>
      )}
    </>
  );
}

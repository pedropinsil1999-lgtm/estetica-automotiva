import { useEffect, useRef } from "react";
import { BRAND, waLink } from "../data.js";

export function openNow(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  const today = BRAND.schedule[d.getDay()];
  if (today && h >= today[0] && h < today[1]) return { open: true, until: today[1] };
  // depois da meia-noite, ainda vale a noite anterior
  const prev = BRAND.schedule[(d.getDay() + 6) % 7];
  if (prev && prev[1] > 24 && h < prev[1] - 24) return { open: true, until: prev[1] - 24 };
  return { open: false, opens: today && h < today[0] ? today[0] : null };
}

const hh = (n) => `${n % 24}h`;

export function Logo({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#E5341D" />
      <path d="M12 30C12 18 21 11 32 11s20 7 20 19z" fill="#FFB81C" stroke="#1E0F08" strokeWidth="3" />
      <rect x="10" y="33" width="44" height="9" rx="4.5" fill="#1E0F08" />
      <path d="M12 46h40l-3 7H15z" fill="#FFB81C" stroke="#1E0F08" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

export default function Header() {
  const dot = useRef(null);
  const st = openNow();

  // TweenJS (CreateJS): o pontinho do letreiro pisca como uma lâmpada velha, em loop
  useEffect(() => {
    const cj = window.createjs;
    if (!cj?.Tween || !dot.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cj.Ticker.timingMode = cj.Ticker.RAF;
    const s = { g: 0, o: 1 };
    const paint = () => {
      dot.current.style.opacity = s.o;
      dot.current.style.boxShadow = `0 0 0 ${s.g * 7}px rgba(124,211,74,${0.55 * (1 - s.g)})`;
    };
    const tw = cj.Tween.get(s, { loop: -1, onChange: paint })
      .to({ g: 1 }, 1300, cj.Ease.quadOut)
      .set({ g: 0 })
      .to({ o: 0.2 }, 60).to({ o: 1 }, 60).to({ o: 0.35 }, 80).to({ o: 1 }, 90)
      .wait(900);
    return () => cj.Tween.removeTweens(s) || tw;
  }, []);

  return (
    <header className="top">
      <div className="wrap">
        <a className="logo" href="#topo"><Logo />CHAPA 47</a>
        <nav className="nav" aria-label="Seções">
          <a href="#cardapio">Cardápio</a>
          <a href="#monte">Monte o seu</a>
          <a href="#smash">Por que smash</a>
          <a href="#entrega">Entrega</a>
          <a href="#onde">Onde estamos</a>
        </nav>
        <span className={`status${st.open ? "" : " off"}`}>
          <i ref={dot} />
          {st.open ? `Aberto até ${hh(st.until)}` : st.opens ? `Abre às ${hh(st.opens)}` : "Fechado hoje"}
        </span>
        <a className="btn hot sm wa" href={waLink(`Oi, ${BRAND.name}! Quero fazer um pedido.`)} target="_blank" rel="noreferrer">Pedir</a>
      </div>
    </header>
  );
}

import { useEffect, useRef, useState } from "react";
import { animate as anime, stagger } from "animejs";
import { SegmentedControl } from "../affect/segmented-control.tsx";
import { Burger, SideArt } from "../art/Art.jsx";
import { CATS, MENU, brl } from "../data.js";

export default function Cardapio({ onAdd }) {
  const [cat, setCat] = useState("burgers");
  const grid = useRef(null);
  const first = useRef(true);
  const items = MENU.filter((m) => m.cat === cat);

  // Anime.js: cartões entram em cascata sempre que a aba muda
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = anime(grid.current.children, {
      opacity: [0, 1], translateY: [40, 0], rotate: [() => (Math.random() - 0.5) * 6, 0], scale: [0.94, 1],
      duration: 700, delay: stagger(70), ease: "outBack(1.4)",
    });
    return () => a.revert?.();
  }, [cat]);

  return (
    <section className="band" id="cardapio">
      <div className="wrap">
        <div className="head">
          <div>
            <h2>Cardápio</h2>
            <p className="lead" style={{ marginTop: 12 }}>Tudo feito na hora. Carne moída no dia, blend de acém e peito.</p>
          </div>
          <div className="menu-tabs">
            <SegmentedControl options={CATS} value={cat} onChange={setCat} size="lg" kind="tabs" />
          </div>
        </div>
        <div className="grid" ref={grid} role="tabpanel">
          {items.map((m) => (
            <article className="card" key={m.id}>
              <div className="pic">
                {m.recipe ? <Burger recipe={m.recipe} title={m.name} /> : <SideArt art={m.art} title={m.name} />}
              </div>
              {m.tag && <span className="badge">{m.tag}</span>}
              <div className="line">
                <h3>{m.name}</h3>
                <span className="price">{brl(m.price)}</span>
              </div>
              <p>{m.desc}</p>
              <span className="meta">≈{m.kcal} kcal</span>
              <button className="btn sm add" type="button" onClick={() => onAdd(m)}>Adicionar à sacola</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

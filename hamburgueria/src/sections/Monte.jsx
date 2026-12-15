import { useEffect, useMemo, useRef, useState } from "react";
import Konva from "konva";
import { tween } from "shifty";
import { GIFEncoder, quantize, applyPalette } from "gifenc";
import { NumberTicker } from "../affect/number-ticker.tsx";
import { Layer } from "../art/Art.jsx";
import { LAYERS, stack } from "../art/layers.js";
import { BRAND, BUILD_BASE, EXTRAS, brl, waLink } from "../data.js";

const W = 400, H = 500, FLOOR = 478, INK = "#1E0F08";
const MAX = 12;
const KCAL_BUN = 260;
const kcalOf = (id) => EXTRAS.find((e) => e.id === id)?.kcal ?? 0;
const recipeOf = (f) => ["paoBase", ...f, "paoTopo"];

// Desenha uma camada como grupo Konva (mesmos paths SVG do resto do site)
function konvaLayer(id) {
  const L = LAYERS[id];
  const g = new Konva.Group({ name: id });
  L.paths.forEach((p) => g.add(new Konva.Path({
    data: p.d, fill: p.fill === "none" ? undefined : p.fill, stroke: p.stroke, strokeWidth: p.sw, lineCap: "round", listening: p === L.paths[0],
  })));
  g.add(new Konva.Path({ data: L.paths[0].d, stroke: INK, strokeWidth: 5, lineJoin: "round", listening: false }));
  return g;
}

// Posições-alvo: base apoiada no chão, tudo escalado para caber
function layout(recipe) {
  const { items, height } = stack(recipe);
  const s = Math.min(0.86, (FLOOR - 24) / height);
  const x0 = (W - 400 * s) / 2;
  return { s, items: items.map((it) => ({ ...it, x: x0, y: FLOOR - height * s + it.y * s })) };
}

function drawStatic(stageLayer, recipe, t = 1, perLayer = 1) {
  // usado pelo GIF: t de 0 a n, cada camada cai em sequência
  const { s, items } = layout(recipe);
  stageLayer.destroyChildren();
  stageLayer.add(new Konva.Rect({ x: 0, y: 0, width: W, height: H, fill: "#FFB81C" }));
  stageLayer.add(new Konva.Ellipse({ x: W / 2, y: FLOOR + 6, radiusX: 170, radiusY: 10, fill: "rgba(30,15,8,.2)" }));
  items.forEach((it, i) => {
    const local = Math.max(0, Math.min(1, (t - i) / perLayer));
    if (local <= 0) return;
    const bounce = Konva.Easings.BounceEaseOut(local, 0, 1, 1);
    const g = konvaLayer(it.id);
    g.position({ x: it.x, y: -260 + (it.y + 260) * bounce });
    g.scale({ x: s, y: s });
    stageLayer.add(g);
  });
  stageLayer.add(new Konva.Text({ x: 18, y: 16, text: "CHAPA 47", fontFamily: "Bowlby One", fontSize: 26, fill: INK }));
  stageLayer.add(new Konva.Text({ x: 18, y: 46, text: "o meu burger", fontFamily: "Familjen Grotesk", fontStyle: "bold", fontSize: 16, fill: INK }));
  stageLayer.draw();
}

export default function Monte() {
  const [fill, setFill] = useState(["molho", "carne", "queijo", "bacon", "carne", "queijo"]);
  const [hist, setHist] = useState([]);
  const [over, setOver] = useState(false);
  const [gif, setGif] = useState(null);
  const [busy, setBusy] = useState(false);
  const box = useRef(null);
  const kv = useRef({});
  const kcalEl = useRef(null), cmEl = useRef(null), kcalBar = useRef(null), cmBar = useRef(null);
  const prev = useRef({ kcal: 0, cm: 0 });

  const recipe = useMemo(() => recipeOf(fill), [fill]);
  const price = BUILD_BASE + fill.reduce((s, id) => s + LAYERS[id].price, 0);
  const kcal = KCAL_BUN + fill.reduce((s, id) => s + kcalOf(id), 0);
  const cm = stack(recipe).height / 40; // escala: 400 px = 10 cm

  const change = (next) => { setHist((h) => [...h.slice(-20), fill]); setFill(next); };
  const add = (id) => fill.length < MAX && change([...fill, id]);
  const removeAt = (i) => change(fill.filter((_, j) => j !== i));

  // Konva: palco responsivo
  useEffect(() => {
    const host = box.current.querySelector(".konva");
    const stage = new Konva.Stage({ container: host, width: W, height: H });
    const layer = new Konva.Layer();
    stage.add(layer);
    layer.add(new Konva.Ellipse({ x: W / 2, y: FLOOR + 6, radiusX: 170, radiusY: 10, fill: "rgba(30,15,8,.18)", listening: false }));
    const fit = () => {
      const w = host.clientWidth;
      stage.size({ width: w, height: w * (H / W) });
      stage.scale({ x: w / W, y: w / W });
    };
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    fit();
    kv.current = { stage, layer, groups: [] };
    return () => { ro.disconnect(); stage.destroy(); };
  }, []);

  // Konva: sincroniza grupos com a receita (novas camadas caem e quicam, as outras se acomodam)
  useEffect(() => {
    const { layer } = kv.current;
    if (!layer) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { s, items } = layout(recipe);
    const old = kv.current.groups;
    let ptr = 0;
    const next = items.map((it, i) => {
      // reaproveita, em ordem, o próximo grupo com o mesmo ingrediente
      let g = null;
      for (let j = ptr; j < old.length; j++) {
        if (old[j].attrs.name === it.id) { g = old[j]; ptr = j + 1; break; }
      }
      if (!g) {
        g = konvaLayer(it.id);
        g.position({ x: it.x, y: -220 });
        g.scale({ x: s, y: s });
        layer.add(g);
      }
      g.zIndex(i + 1);
      const fi = i - 1; // índice no array de recheios
      g.off("click tap mouseenter mouseleave");
      if (it.id !== "paoBase" && it.id !== "paoTopo") {
        g.on("click tap", () => removeAt(fi));
        g.on("mouseenter", () => { layer.getStage().container().style.cursor = "pointer"; g.opacity(0.75); });
        g.on("mouseleave", () => { layer.getStage().container().style.cursor = ""; g.opacity(1); });
      }
      const isNew = g.y() < -100;
      if (reduce) g.setAttrs({ x: it.x, y: it.y, scaleX: s, scaleY: s });
      else new Konva.Tween({
        node: g, duration: isNew ? 0.75 : 0.35, x: it.x, y: it.y, scaleX: s, scaleY: s,
        easing: isNew ? Konva.Easings.BounceEaseOut : Konva.Easings.EaseOut,
      }).play();
      return g;
    });
    old.filter((g) => !next.includes(g)).forEach((g) => {
      if (reduce) return g.destroy();
      new Konva.Tween({ node: g, duration: 0.25, opacity: 0, scaleX: 0.2, x: W / 2, onFinish: () => g.destroy() }).play();
    });
    kv.current.groups = next;
    setGif(null);
  }, [recipe]);

  // Shifty: calorias e altura interpoladas
  useEffect(() => {
    const from = prev.current;
    const to = { kcal, cm };
    const render = (st) => {
      if (kcalEl.current) kcalEl.current.textContent = Math.round(st.kcal).toLocaleString("pt-BR");
      if (cmEl.current) cmEl.current.textContent = `${st.cm.toFixed(1).replace(".", ",")} cm`;
      if (kcalBar.current) kcalBar.current.style.width = `${Math.min(100, (st.kcal / 2200) * 100)}%`;
      if (cmBar.current) cmBar.current.style.width = `${Math.min(100, (st.cm / 16) * 100)}%`;
    };
    const t = tween({ from, to, duration: 600, easing: "easeOutCubic", render });
    t.then(() => {}, () => {});
    prev.current = to;
    return () => t.cancel?.();
  }, [kcal, cm]);

  // gifenc: refaz a montagem quadro a quadro num palco Konva fora da tela
  async function makeGif() {
    setBusy(true);
    await document.fonts?.ready;
    const host = document.createElement("div");
    const stage = new Konva.Stage({ container: host, width: W, height: H });
    const layer = new Konva.Layer();
    stage.add(layer);
    const enc = GIFEncoder();
    const per = 6;
    const frames = recipe.length * per + 6;
    for (let f = 0; f <= frames; f++) {
      drawStatic(layer, recipe, f / per, 1.4);
      const ctx = layer.getCanvas().getContext()._context;
      const { data } = ctx.getImageData(0, 0, W, H);
      const palette = quantize(data, 48);
      enc.writeFrame(applyPalette(data, palette), W, H, { palette, delay: f === frames ? 1800 : 50 });
      if (f % 8 === 0) await new Promise((r) => setTimeout(r));
    }
    enc.finish();
    stage.destroy();
    const url = URL.createObjectURL(new Blob([enc.bytes()], { type: "image/gif" }));
    setGif((old) => { if (old) URL.revokeObjectURL(old); return url; });
    setBusy(false);
  }

  const msg = `Oi, ${BRAND.name}! Quero montar um burger: pão brioche, ${fill.map((id) => LAYERS[id].name.toLowerCase()).join(", ")}. Total ${brl(price)}.`;

  return (
    <section className="band" id="monte" style={{ background: "var(--mostarda-2)" }}>
      <div className="wrap builder">
        <div>
          <h2>Monte o seu</h2>
          <p className="lead" style={{ marginTop: 12 }}>
            Toque num ingrediente ou arraste para o pão. Toque numa camada para tirar. O preço muda na hora.
          </p>
          <div className="chips">
            {EXTRAS.map((e) => {
              const L = LAYERS[e.id];
              return (
                <button key={e.id} type="button" className="chip" draggable
                  onDragStart={(ev) => ev.dataTransfer.setData("text/plain", e.id)}
                  onClick={() => add(e.id)} disabled={fill.length >= MAX}>
                  <svg viewBox={`-8 -8 416 ${L.h + 16}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true"><Layer id={e.id} /></svg>
                  {L.name.replace(" smash 90 g", "")}<small>+{brl(L.price)}</small>
                </button>
              );
            })}
          </div>
          <div className="readout">
            <div><span>Total</span><b><NumberTicker value={price} locale="pt-BR" format={{ style: "currency", currency: "BRL", minimumFractionDigits: 0 }} /></b></div>
            <div><span>Calorias</span><b ref={kcalEl}>0</b><div className="meter"><i ref={kcalBar} /></div></div>
            <div><span>Altura</span><b ref={cmEl}>0 cm</b><div className="meter"><i ref={cmBar} /></div></div>
          </div>
          <div className="tools">
            <a className="btn hot wa" href={waLink(msg)} target="_blank" rel="noreferrer">Pedir este</a>
            <button className="btn sm" type="button" onClick={makeGif} disabled={busy}>{busy ? "Gerando GIF…" : "Gerar GIF"}</button>
            <button className="btn sm" type="button" onClick={() => { const h = hist.at(-1); if (h) { setHist(hist.slice(0, -1)); setFill(h); } }} disabled={!hist.length}>Desfazer</button>
            <button className="btn sm" type="button" onClick={() => change([])} disabled={!fill.length}>Limpar</button>
          </div>
          {gif && (
            <div className="gifbox">
              <img src={gif} alt="GIF animado do burger montado" />
              <p>Seu burger virou GIF. Toque e segure (ou clique com o botão direito) para salvar e mandar no grupo.</p>
            </div>
          )}
          {fill.length >= MAX && <p className="small" style={{ marginTop: 12 }}>Chegou no limite de {MAX} camadas. A chapa agradece.</p>}
        </div>
        <div
          className={`canvasBox${over ? " over" : ""}`} ref={box}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); const id = e.dataTransfer.getData("text/plain"); if (LAYERS[id]) add(id); }}
        >
          <div className="konva" role="img" aria-label={`Burger montado: ${recipe.map((id) => LAYERS[id].name).join(", ")}`} />
        </div>
      </div>
    </section>
  );
}

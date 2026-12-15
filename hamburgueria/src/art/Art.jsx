import { LAYERS, stack } from "./layers.js";

const INK = "#1E0F08";

export function Layer({ id, y = 0, outline = true }) {
  const L = LAYERS[id];
  return (
    <g transform={`translate(0 ${y})`} data-layer={id}>
      {L.paths.map((p, i) => (
        <path key={i} d={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinecap="round" />
      ))}
      {outline && <path d={L.paths[0].d} fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round" />}
    </g>
  );
}

// Burger estático a partir de uma receita (de baixo para cima)
export function Burger({ recipe, className, title }) {
  const { items, height } = stack(recipe);
  return (
    <svg className={className} viewBox={`-6 -6 412 ${height + 30}`} role="img" aria-label={title}>
      <ellipse cx="200" cy={height + 8} rx="186" ry="12" fill="rgba(30,15,8,.18)" />
      {items.map((it, i) => <Layer key={i} id={it.id} y={it.y} />)}
    </svg>
  );
}

// Acompanhamentos e bebidas, mesmo traço do burger
const S = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" };

const fries = (n, x0 = 70) =>
  Array.from({ length: n }, (_, i) => {
    const x = x0 + i * (220 / n);
    const top = 40 + ((i * 37) % 50);
    return <rect key={i} x={x} y={top} width="24" height="170" rx="5" fill={i % 2 ? "#F7C548" : "#FFD25E"} {...S} transform={`rotate(${(i % 3) * 4 - 4} ${x + 12} 200)`} />;
  });

export const SIDES = {
  batata: (
    <>
      {fries(8)}
      <path d="M60 140 L340 140 L310 300 L90 300Z" fill="#E5341D" {...S} />
      <path d="M150 190 a50 50 0 0 0 100 0" fill="none" stroke="#FFF1D6" strokeWidth="10" strokeLinecap="round" />
    </>
  ),
  batataCb: (
    <>
      {fries(8)}
      <path d="M70 120 Q110 96 150 118 T230 116 T330 120 L320 150 L80 150Z" fill="#FFBE1A" {...S} />
      {[100, 170, 240, 300].map((x) => <rect key={x} x={x} y="102" width="26" height="12" rx="4" fill="#B5422A" {...S} strokeWidth="3" />)}
      <path d="M60 140 L340 140 L310 300 L90 300Z" fill="#E5341D" {...S} />
      <path d="M150 190 a50 50 0 0 0 100 0" fill="none" stroke="#FFF1D6" strokeWidth="10" strokeLinecap="round" />
    </>
  ),
  aneis: (
    <>
      <ellipse cx="200" cy="270" rx="160" ry="28" fill="#3B2418" {...S} />
      {[[130, 220, -8], [260, 214, 10], [195, 160, 0], [150, 110, -14], [250, 100, 12]].map(([x, y, r], i) => (
        <g key={i} transform={`rotate(${r} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx="72" ry="44" fill="#E9A23B" {...S} />
          <ellipse cx={x} cy={y} rx="38" ry="20" fill="#F6D7A0" {...S} />
        </g>
      ))}
    </>
  ),
  shake: (
    <>
      <path d="M250 20 L214 130" stroke="#E5341D" strokeWidth="16" strokeLinecap="round" />
      <path d="M110 120 Q110 60 200 60 Q290 60 290 120Z" fill="#FFF1D6" {...S} />
      <circle cx="200" cy="58" r="18" fill="#E5341D" {...S} />
      <path d="M96 120 L304 120 L280 300 Q278 312 266 312 L134 312 Q122 312 120 300Z" fill="#D9A06A" {...S} />
      <path d="M104 170 L296 170" stroke="#B57A45" strokeWidth="8" />
      <path d="M96 120 L304 120 L300 140 L100 140Z" fill="#FFF1D6" {...S} />
    </>
  ),
  limonada: (
    <>
      <path d="M120 60 L280 60 L262 300 Q260 312 248 312 L152 312 Q140 312 138 300Z" fill="#F4F0B8" {...S} />
      <path d="M126 120 L274 120 L262 300 Q260 312 248 312 L152 312 Q140 312 138 300Z" fill="#E7E07A" {...S} />
      <circle cx="270" cy="70" r="44" fill="#C6D63C" {...S} />
      <circle cx="270" cy="70" r="30" fill="#EAF07E" />
      <path d="M180 30 L210 250" stroke="#E5341D" strokeWidth="14" strokeLinecap="round" />
      <path d="M150 150 q20 -16 40 0 M200 200 q20 -16 40 0" stroke="#5E9A2A" strokeWidth="10" fill="none" strokeLinecap="round" />
    </>
  ),
  lata: (
    <>
      <path d="M130 50 Q130 36 150 36 L250 36 Q270 36 270 50 L276 300 Q276 314 260 314 L140 314 Q124 314 124 300Z" fill="#E5341D" {...S} />
      <path d="M128 70 L272 70 M126 280 L274 280" stroke={INK} strokeWidth="5" />
      <path d="M150 120 h100 v120 h-100z" fill="#FFF1D6" {...S} />
      <path d="M170 150 h60 M170 180 h60 M170 210 h40" stroke="#E5341D" strokeWidth="10" strokeLinecap="round" />
    </>
  ),
};

export function SideArt({ art, title }) {
  return (
    <svg viewBox="0 0 400 330" role="img" aria-label={title}>
      {SIDES[art]}
    </svg>
  );
}

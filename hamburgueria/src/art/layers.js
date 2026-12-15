// Camadas do burger em SVG puro (largura 400, origem no topo-esquerdo de cada camada).
// Fonte única: o vídeo do Remotion, o montador em Konva e as ilustrações do site leem daqui.

const seed = (x, y, r = 0) =>
  `M${x} ${y} c4 -5 12 -5 15 0 c-3 5 -11 5 -15 0z`;

const seeds = [
  [96, 70], [140, 44], [186, 30], [232, 36], [278, 52], [318, 82],
  [120, 98], [168, 74], [214, 66], [258, 88], [300, 112], [74, 110], [196, 104], [150, 124], [244, 122],
];

export const LAYERS = {
  paoTopo: {
    name: "Pão brioche (topo)", h: 150, price: 0,
    paths: [
      { d: "M20 140 C20 44 108 0 200 0 C292 0 380 44 380 140 Q380 150 368 150 L32 150 Q20 150 20 140Z", fill: "#E9A23B" },
      { d: "M20 116 Q200 168 380 116 L380 140 Q380 150 368 150 L32 150 Q20 150 20 140Z", fill: "#C97A1F" },
      { d: "M70 74 C96 30 160 12 214 14 C166 26 116 48 88 92Z", fill: "#F8C76A" },
      ...seeds.map(([x, y]) => ({ d: seed(x, y), fill: "#FFF3DA" })),
    ],
  },
  alface: {
    name: "Alface", h: 34, price: 2,
    paths: [
      { d: "M8 14 Q26 0 46 12 T86 12 T126 12 T166 12 T206 12 T246 12 T286 12 T326 12 T366 12 Q384 4 394 12 L382 30 Q200 42 18 30Z", fill: "#6DAA36" },
      { d: "M30 22 Q200 34 372 22 L366 28 Q200 38 36 28Z", fill: "#4E8A22" },
    ],
  },
  tomate: {
    name: "Tomate", h: 26, price: 2,
    paths: [
      { d: "M30 3 L370 3 Q388 3 388 14 Q388 25 370 25 L30 25 Q12 25 12 14 Q12 3 30 3Z", fill: "#D8352A" },
      { d: "M60 9 h40 M170 9 h50 M290 9 h40", fill: "none", stroke: "#F27A5E", sw: 4 },
    ],
  },
  queijo: {
    name: "Cheddar", h: 44, price: 4,
    paths: [
      { d: "M10 0 L390 0 L390 10 L334 10 L322 36 Q314 46 306 36 L296 10 L184 10 L172 30 Q164 40 156 30 L148 10 L74 10 L62 40 Q54 52 46 40 L38 10 L10 10Z", fill: "#FFBE1A" },
      { d: "M20 3 L380 3", fill: "none", stroke: "#FFD86B", sw: 3 },
    ],
  },
  carne: {
    name: "Carne smash 90 g", h: 44, price: 12,
    paths: [
      { d: "M18 10 Q18 0 42 0 L358 0 Q382 0 382 10 L388 28 Q390 44 362 44 L38 44 Q10 44 12 28Z", fill: "#5B2D16" },
      { d: "M12 30 Q40 24 70 32 T130 30 T190 33 T250 29 T310 32 T388 28 Q390 44 362 44 L38 44 Q10 44 12 30Z", fill: "#3A1708" },
      { d: "M50 12 l10 -4 M110 16 l14 -3 M190 10 l12 3 M260 15 l14 -4 M330 11 l10 3", fill: "none", stroke: "#7D4426", sw: 4 },
    ],
  },
  bacon: {
    name: "Bacon", h: 24, price: 5,
    paths: [
      { d: "M12 8 Q60 -4 110 8 T210 8 T310 8 T392 6 L388 18 Q340 28 290 18 T190 18 T90 18 T10 20Z", fill: "#B5422A" },
      { d: "M30 10 Q70 4 110 12 T190 12 T270 12 T370 10", fill: "none", stroke: "#F3C4A2", sw: 4 },
    ],
  },
  cebola: {
    name: "Cebola na chapa", h: 18, price: 2,
    paths: [
      { d: "M20 9 Q60 0 100 9 T180 9 T260 9 T340 9 T384 8 L382 14 Q340 18 300 14 T220 14 T140 14 T60 14 T18 15Z", fill: "#D6A256" },
      { d: "M60 8 q20 -6 40 0 M200 8 q20 -6 40 0 M310 9 q18 -5 36 0", fill: "none", stroke: "#8A5A22", sw: 3 },
    ],
  },
  picles: {
    name: "Picles", h: 16, price: 1,
    paths: [70, 150, 230, 310].map((x) => ({ d: `M${x - 30} 8 a30 7 0 1 0 60 0 a30 7 0 1 0 -60 0z`, fill: "#8DAA3A" })),
  },
  molho: {
    name: "Molho da casa", h: 16, price: 1,
    paths: [
      { d: "M24 2 L376 2 Q382 8 372 10 L300 10 Q292 22 284 10 L140 10 Q132 20 124 10 L28 10 Q18 8 24 2Z", fill: "#F08A3C" },
    ],
  },
  paoBase: {
    name: "Pão brioche (base)", h: 58, price: 0,
    paths: [
      { d: "M24 0 L376 0 Q386 0 385 10 L380 40 Q376 58 348 58 L52 58 Q24 58 20 40 L15 10 Q14 0 24 0Z", fill: "#E9A23B" },
      { d: "M24 0 L376 0 Q386 0 385 10 L384 14 L16 14 L15 10 Q14 0 24 0Z", fill: "#F5CE8B" },
      { d: "M20 40 Q200 50 380 40 Q376 58 348 58 L52 58 Q24 58 20 40Z", fill: "#C97A1F" },
    ],
  },
};

// Sobreposição vertical: cada camada encaixa um pouco na de baixo.
export const OVERLAP = 8;

// Receitas (de baixo para cima)
export const RECIPES = {
  duplo: ["paoBase", "molho", "carne", "queijo", "carne", "queijo", "cebola", "paoTopo"],
  classico: ["paoBase", "molho", "alface", "tomate", "carne", "queijo", "picles", "paoTopo"],
  bacon: ["paoBase", "molho", "carne", "queijo", "bacon", "carne", "queijo", "paoTopo"],
};

// Posições y (topo de cada camada) para empilhar uma receita; retorna altura total.
export function stack(ids) {
  let y = 0;
  const out = [];
  for (let i = ids.length - 1; i >= 0; i--) {
    out.unshift({ id: ids[i], y: 0 });
  }
  // de cima para baixo
  for (let i = ids.length - 1; i >= 0; i--) {
    out[i].y = y;
    y += LAYERS[ids[i]].h - OVERLAP;
  }
  return { items: out, height: y + OVERLAP };
}

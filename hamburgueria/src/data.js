// Tudo que é de marca fica aqui. Marca fictícia: troque à vontade.
export const BRAND = {
  name: "Chapa 47",
  whatsapp: "5500000000000", // 55 + DDD + número, só dígitos (número de exemplo)
  address: "Rua do Comércio, 47 · Centro",
  instagram: "@chapa47",
  hours: [
    ["Segunda", "fechado"],
    ["Terça a quinta", "18h às 23h"],
    ["Sexta e sábado", "18h à 0h"],
    ["Domingo", "18h às 22h"],
  ],
  // abre/fecha por dia da semana (0 = domingo), em horas decimais
  schedule: { 0: [18, 22], 1: null, 2: [18, 23], 3: [18, 23], 4: [18, 23], 5: [18, 24], 6: [18, 24] },
};

export const waLink = (text) =>
  `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`;

export const brl = (n) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });

// Cardápio. `recipe` aponta para src/art/layers.js; `art` para ilustrações de acompanhamentos/bebidas.
export const MENU = [
  { id: "duplo", cat: "burgers", name: "Duplo Chapa", price: 34, kcal: 820, tag: "o mais pedido",
    desc: "Duas carnes de 90 g prensadas, cheddar duplo, cebola na chapa e molho da casa no brioche.",
    recipe: ["paoBase", "molho", "carne", "queijo", "carne", "queijo", "cebola", "paoTopo"] },
  { id: "classico", cat: "burgers", name: "Clássico 47", price: 27, kcal: 610,
    desc: "Uma carne de 90 g, cheddar, alface, tomate, picles e molho da casa.",
    recipe: ["paoBase", "molho", "alface", "tomate", "carne", "queijo", "picles", "paoTopo"] },
  { id: "bacon", cat: "burgers", name: "Bacon Bruto", price: 39, kcal: 940,
    desc: "Duas carnes, cheddar duplo e bacon crocante entre elas.",
    recipe: ["paoBase", "molho", "carne", "queijo", "bacon", "carne", "queijo", "paoTopo"] },
  { id: "triplo", cat: "burgers", name: "Triplo da Casa", price: 45, kcal: 1180, tag: "pra fome grande",
    desc: "Três carnes de 90 g, três fatias de cheddar e cebola na chapa.",
    recipe: ["paoBase", "molho", "carne", "queijo", "carne", "queijo", "carne", "queijo", "cebola", "paoTopo"] },
  { id: "batata", cat: "lados", name: "Batata da chapa", price: 16, kcal: 380,
    desc: "Batata rústica com páprica defumada e maionese de alho.", art: "batata" },
  { id: "aneis", cat: "lados", name: "Anéis de cebola", price: 18, kcal: 420,
    desc: "Empanados na cerveja, crocantes por fora.", art: "aneis" },
  { id: "batataCb", cat: "lados", name: "Batata cheddar e bacon", price: 24, kcal: 640,
    desc: "A batata da chapa coberta de cheddar cremoso e bacon.", art: "batataCb" },
  { id: "shake", cat: "bebidas", name: "Milkshake doce de leite", price: 19, kcal: 520, tag: "da casa",
    desc: "Sorvete de creme batido com doce de leite de verdade.", art: "shake" },
  { id: "limonada", cat: "bebidas", name: "Limonada da casa", price: 10, kcal: 140,
    desc: "Limão espremido na hora, com hortelã.", art: "limonada" },
  { id: "refri", cat: "bebidas", name: "Refrigerante lata", price: 7, kcal: 140,
    desc: "350 ml, bem gelado.", art: "lata" },
];

export const CATS = [
  { value: "burgers", label: "Burgers" },
  { value: "lados", label: "Acompanhamentos" },
  { value: "bebidas", label: "Bebidas" },
];

// Ingredientes do "Monte o seu" (o pão vem sempre)
export const EXTRAS = [
  { id: "carne", kcal: 230 },
  { id: "queijo", kcal: 90 },
  { id: "bacon", kcal: 120 },
  { id: "cebola", kcal: 25 },
  { id: "alface", kcal: 5 },
  { id: "tomate", kcal: 10 },
  { id: "picles", kcal: 5 },
  { id: "molho", kcal: 80 },
];
export const BUILD_BASE = 14; // pão + embalagem

// As 14 bibliotecas do post e onde cada uma trabalha no site
export const LIBS = [
  ["Lume", "lume/lume", "O burger 3D do topo, montado com formas extrudadas."],
  ["Motion", "motiondivision/motion", "Rolagem que desmonta o burger, entradas das seções e molas nos botões."],
  ["Anime.js", "juliangarnier/anime", "Letras do título caindo e o cardápio reorganizando ao filtrar."],
  ["Konva", "konvajs/konva", "O montador: canvas onde as camadas caem e quicam."],
  ["gifenc", "mattdesl/gifenc", "Transforma o burger que você montou num GIF."],
  ["Shifty", "jeremyckahn/shifty", "Interpola calorias e altura do burger no montador."],
  ["affectUI", "flohoeller/affectui", "Preço rolando como odômetro, abas do cardápio e avisos da sacola."],
  ["Remotion", "remotion-dev/skills", "O comercial vertical de 12 s, escrito em React e renderizado em MP4."],
  ["Manim", "ManimCommunity/manim", "A explicação de por que prensar a carne dá mais crosta."],
  ["Motion Canvas", "motion-canvas/motion-canvas", "A linha do pedido até sua porta, rodando ao vivo com o tempo de espera."],
  ["Lottie", "airbnb/lottie-web", "O vapor saindo do burger, um JSON animado escrito à mão."],
  ["Two.js", "jonobr1/two.js", "O molho escorrendo na faixa final."],
  ["TweenJS", "CreateJS/TweenJS", "O letreiro de “aberto agora” piscando como neon."],
  ["Ola", "franciscop/ola", "Suaviza o mouse no 3D e os números da fila em tempo real."],
];

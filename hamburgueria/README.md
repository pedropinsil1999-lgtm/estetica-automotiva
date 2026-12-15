# Chapa 47: site demonstrativo de hamburgueria

Marca fictícia de smash burger. O site usa as 14 bibliotecas de motion do post do @maxinspo
("Static UI is dead"), cada uma num trabalho real da página.

## Rodar

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # gera dist/ (estático, base relativa)
```

## Onde cada biblioteca trabalha

| Biblioteca | Onde | Arquivo |
|---|---|---|
| Lume | Burger 3D do topo (discos extrudados, cúpula, gergelim) | `src/sections/Hero.jsx` |
| Motion | Rolagem desmonta o burger, faixa acelera com a rolagem, visuais entram com mola | `Hero.jsx`, `App.jsx` |
| Anime.js | Letras do título caindo; cartões do cardápio em cascata ao trocar a aba | `Hero.jsx`, `Cardapio.jsx` |
| Konva | Montador: camadas caem e quicam, toque remove | `src/sections/Monte.jsx` |
| gifenc | Exporta a montagem como GIF animado | `Monte.jsx` |
| Shifty | Calorias e altura interpoladas no montador | `Monte.jsx` |
| affectUI | NumberTicker (preços), SegmentedControl (abas), NotificationStack (sacola) | `src/affect/` |
| Remotion | Comercial vertical 9:16 de 12 s | `video/remotion/` → `public/media/comercial.mp4` |
| Manim | "Por que smash": bola vira disco, área de contato 7 → 90 cm² | `video/manim/` → `public/media/porque-smash.mp4` |
| Motion Canvas | Linha do pedido rodando ao vivo, recebe o tempo de espera como variável | `video/motion-canvas/` → `public/media/mc/` |
| Lottie | Vapor saindo do burger (JSON gerado por script) | `tools/vapor-lottie.mjs` → `src/art/vapor.json` |
| Two.js | Mostarda escorrendo sobre a faixa vermelha | `src/sections/Final.jsx` |
| TweenJS | Pontinho do "aberto agora" piscando | `src/sections/Header.jsx`, `public/vendor/` |
| Ola | Mouse suavizado no 3D; fila e tempos "ao vivo" | `Hero.jsx`, `Midia.jsx` |

Todas as ilustrações do burger saem de um único arquivo de camadas SVG, `src/art/layers.js`,
lido pelo site (SVG), pelo Konva e pelo comercial do Remotion.

## Trocar a marca

`src/data.js` tem nome, WhatsApp, endereço, horários, cardápio e preços. Os títulos da página e
o `<head>` (`index.html`) têm o resto.

## Refazer os vídeos

```bash
# Remotion (comercial)
cd video/remotion && npm install
NODE_USE_ENV_PROXY=1 npx remotion render src/index.jsx Comercial out/comercial.mp4 --crf=20
cp out/comercial.mp4 ../../public/media/

# Manim (precisa de cairo, pango e ffmpeg; fontes em video/fonts instaladas no sistema)
cd video/manim && manim -qm --fps 30 -r 1280,720 -o porque-smash.mp4 smash.py PorQueSmash
cp media/videos/smash/720p30/porque-smash.mp4 ../../public/media/

# Motion Canvas (bundle do player + projeto com o mesmo core)
cd video/motion-canvas && npx vite build
rm -rf ../../public/media/mc && cp -r dist ../../public/media/mc

# Lottie
node tools/vapor-lottie.mjs
```

## Versões fixadas

`package.json` fixa `classy-solid@0.4.3` e `@lume/element@0.16.0`: a combinação que a Lume
0.3.0-alpha.46 espera. Versões mais novas quebram os decorators. `@babel/helpers` também está
fixado porque o registry ainda não tinha a versão pedida pelo Babel.

Fontes: Bowlby One e Familjen Grotesk (Google Fonts, licença OFL).

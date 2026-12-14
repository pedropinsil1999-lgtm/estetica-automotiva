# Reels · 3 curiosidades da sua casa

Vídeo motion vertical em Remotion: 1080×1920, 30fps, 35s (1050 frames), feito para rodar em loop.

## Rodar

```bash
npm install
npm run dev                      # abre o Remotion Studio
npx remotion render Curiosidades out/curiosidades-reels.mp4 --codec=h264 --crf=16
node scripts/frames.mjs review 1 60 220 504 784 984   # stills de revisão
```

## Onde mexer

| O quê | Arquivo |
|---|---|
| Tempos de cada texto, zoom, queda etc. | `src/timeline.ts` (cenas e sons leem daqui) |
| Cores, fontes, molas e curvas | `src/theme.ts` |
| Cada cena | `src/scenes/Scene1Hook.tsx` … `Scene5Final.tsx` |
| Ilustrações SVG | `src/objects/` |
| Cartão de texto (pop + marca-texto) | `src/components/Caption.tsx` |
| Efeitos sonoros | `src/Sfx.tsx` |

Cada cena também está registrada sozinha no Studio, na pasta **Cenas**.

## Som

`src/Sfx.tsx` já tem os `<Audio>` prontos e comentados, com o frame de cada efeito:
16 pops (entrada de texto), 4 whooshes (transições) e 1 splat (frame 814, a torrada no chão).
Coloque `pop.wav`, `whoosh.wav` e `splat.wav` em `public/sfx/` e descomente.

## Loop

O último frame (1049) é idêntico, pixel a pixel, ao primeiro (0): só o "?" gigante e a câmera em 1.0.

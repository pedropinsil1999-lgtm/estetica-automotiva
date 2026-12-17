# Anúncio 9:16 · Pedro Henrique, direção visual e motion

Vídeo vertical de 15 s (1080 × 1920, 30 fps) feito em [Remotion](https://www.remotion.dev) com a skill Cinetic Studio.
Pronto: `out/anuncio-ph-9x16.mp4`.

| Tempo | O que acontece | Legenda |
| --- | --- | --- |
| 0 – 4,8 s | **Problema.** Um feed de posts genéricos passa cada vez mais rápido. | "Seu post é bonito." / "Mas ninguém para pra ler." |
| 4,8 s | **O feed para** numa peça sua (B3X), com a batida entrando. | |
| 4,8 – 9,6 s | **Produto.** Seus trabalhos travam no centro, um por tempo da música, cada um com a etiqueta do serviço. | "Bonito é consequência." / "Antes, a peça precisa funcionar." |
| 9,6 – 15 s | **Chamada.** O crachá do site desce pelo cordão. Preço, botão e WhatsApp. Os últimos 1,2 s ficam parados. | "Peças que param o feed." |

## Trocar texto e preço (sem refazer nada)

Abra **`src/config.ts`**. Tudo que é texto, preço, contato e cor está no objeto `padrao`:

```ts
preco: 'R$ 390',                 // valor de exemplo: coloque o seu
precoRotulo: 'Reels animado a partir de',
botao: 'Chama no WhatsApp',
contato: '(24) 98822-3137',
```

Marcação dentro das legendas: `*palavra*` deixa a palavra coral, `_palavra_` usa a fonte manuscrita e `|` quebra a linha.
A legenda diminui sozinha se uma linha ficar larga demais, então ela nunca sai da tela.

Para editar sem abrir código, rode o Studio e use o painel **Props** à direita:

```bash
npm install
```

```bash
npm run studio
```

Para gerar o MP4 de novo:

```bash
npm run render
```

### Outras trocas

- **Peças do portfólio:** `pecaQueParaOFeed` e `pecasEmSequencia` em `src/config.ts`. Os arquivos ficam em `public/trabalhos/`. O campo `inicio` define o segundo em que um vídeo começa a tocar.
- **Tempo das cenas:** `src/timing.ts`. Um tempo da música dura 18 frames.
- **Trilha:** composta por código em `tools/trilha.py` (100 BPM, Ré maior). Não usa gravação de terceiros, então pode ir para anúncio pago sem licença. Para gerar de novo, rode `pip install numpy scipy pyloudnorm` e depois `npm run trilha`. Para desligar a música, use `trilha: false` no config.

## Ficha técnica

- Cores e fontes vêm do site phdirecaovisual.vercel.app: #042A41, #004671, #EAFFFF e #FF6331. Fontes: Dela Gothic One, Great Vibes, Dosis e Inter.
- Áudio: −14,5 LUFS integrado e pico de −2,2 dBFS, dentro do padrão do Instagram e do TikTok.
- Legendas e botão ficam entre y = 280 e y = 1540, longe das áreas onde o Reels põe nome, legenda e botões.
- Os posts do feed no início são formas abstratas, sem marca real. As peças mostradas são trabalhos do portfólio.

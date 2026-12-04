# Landing page de demonstração: estúdio de estética automotiva

Vitrine de vendas de site para donos de estética automotiva. A marca é fictícia (**Obsidiana Detail Studio**, Sul Fluminense, RJ) e a página inteira é trocável em minutos. Objetivo único: levar a pessoa para a conversa no WhatsApp.

HTML, CSS e JS puros, sem build. GSAP, ScrollTrigger, SplitText e Lenis vêm de CDN (jsDelivr). Fontes do Google Fonts.

```
index.html          estrutura e textos que não são de marca
css/styles.css      tokens, tipografia, layout, componentes
js/config.js        TUDO que é de marca (nome, cidade, WhatsApp, serviços...)
js/main.js          conteúdo a partir do config + movimento
assets/img/         imagens .webp (placeholders gerados por código)
assets/video/       hero.mp4 (placeholder gerado por código)
tools/              gerador dos placeholders
screenshots/        capturas de cada seção (390x844 e 1440x900)
ASSETS.md           o que cada foto precisa ser, onde achar, como converter
```

## Rodar localmente

Qualquer servidor estático serve. Por exemplo:

```bash
python3 -m http.server 8080
```

Abra http://localhost:8080. Prefira sempre um servidor a abrir o `index.html` com `file://`.

## Trocar a marca (2 minutos)

1. Abra `js/config.js` e edite `brand`, `city`, `address`, `mapsUrl`, `whatsapp`, `instagram`, `hours`, `services` e `cases`. O site inteiro se atualiza: wordmark, rodapé, mensagens do WhatsApp, lista de serviços, marquee, acordeão, seletor "Qual é o seu caso?".
2. Para a **prévia de link** (WhatsApp, Instagram), que lê o HTML sem rodar JS, edite também no `<head>` do `index.html`: `<title>`, `description`, `og:site_name`, `og:title`, `og:description` e `og:image`. Esses são os únicos textos de marca fora do `config.js`, e existem só por causa dos robôs de prévia.
3. Troque `assets/img/og.jpg` (1200x630, jpg) e coloque o domínio real em `og:image` (hoje é `https://SEU-DOMINIO.vercel.app/...`).

### Serviços

Cada item de `services` tem `id`, `name`, `line` (uma frase, aparece na lista do desktop), `detail` (aparece no acordeão do celular), `image` (caminho sem extensão) e `alt`. A ordem do array é a ordem na página (01 a 06). Se mudar um `id`, atualize `cases[].service`.

## Trocar o número do WhatsApp

Em `js/config.js`:

```js
whatsapp: "5500000000000", // 55 + DDD + número, só dígitos
```

Todos os botões (header, hero, serviços, "Qual é o seu caso?", CTA final, botão flutuante) usam esse número. As mensagens pré-preenchidas ficam em `messages` e em `cases[].message`. `{brand}` e `{service}` são substituídos automaticamente.

## Trocar a cor de acento

Uma variável em `css/styles.css`:

```css
--accent: #F2A541;
```

O acento aparece **só** em CTAs, foco, linha de progresso, números de seção e no reflexo. Dois lugares fora da variável, se quiser trocar junto: o ícone da aba (`<link rel="icon">` no `<head>`, procure `%23F2A541`) e o tom do reflexo do título (`.shine`, `rgba(255, 228, 176, .5)`).

## Trocar fotos e vídeo

Tudo está em **`ASSETS.md`**: tabela de cada foto (arquivo, termo de busca, proporção), comandos `ffmpeg` para converter em `.webp` com duas larguras, e a nota de que no antes e depois entram **fotos reais do cliente**. Resumo: mantenha o **mesmo nome de arquivo** e nada mais precisa mudar. O vídeo do hero é `assets/video/hero.mp4` (alvo abaixo de 3 MB) com poster em `assets/img/hero-poster.webp`.

## Publicar na Vercel

Não há build. Duas formas:

**Pelo GitHub (recomendado):**

1. Suba o projeto para um repositório.
2. Em vercel.com, **Add New, Project**, importe o repositório.
3. *Framework Preset*: **Other**. *Build Command*: vazio. *Output Directory*: vazio (raiz). **Deploy**.

**Pela linha de comando:**

```bash
npx vercel --prod
```

Depois de publicar:

- atualize `og:image` no `<head>` com o domínio final;
- este modelo vem com `<meta name="robots" content="noindex">`. É de propósito para a **demonstração**. Para o site real de um cliente, **remova essa linha** e o selo "Site de demonstração" do rodapé (`.demo-badge` no `index.html`).

## Movimento e acessibilidade

- Um único easing (`power3.out` no JS, `cubic-bezier(.22,1,.36,1)` no CSS), durações de 0,6 a 1,1 s, stagger de 0,06 a 0,1 s. Só `transform`, `opacity` e `clip-path` são animados (exceção: a altura dos acordeões).
- **`prefers-reduced-motion`**: desliga Lenis, parallax, pin do processo, marquee, magnetismo dos botões e o vídeo (fica só o poster). Os títulos e as imagens entram com fades curtos, e o processo vira lista vertical.
- Cursor personalizado, magnetismo e imagem que segue o mouse só existem com `(hover: hover) and (pointer: fine)`.
- Foco visível com anel `--accent`, link "Pular para o conteúdo", `aria-expanded` nos acordeões, `role="slider"` com `aria-valuenow` no antes e depois (mouse, toque e setas, Home, End, PageUp, PageDown), seletor de caso com rádios nativos.
- Se o CDN do GSAP cair, a página continua legível: os acordeões, o slider e o seletor de caso funcionam sem animação.

## Versões das bibliotecas

Fixadas no `index.html`: GSAP 3.15.1 (ScrollTrigger e SplitText) e Lenis 1.3.30. Para servir offline, baixe os arquivos de `dist/` dessas versões, coloque em uma pasta `vendor/` e troque as URLs das tags `<script>`.

## Verificação feita

Playwright (Chromium) em 390x844 e 1440x900, mais 320, 360, 414, 768, 1024 e 1920 de largura; sem overflow horizontal e sem título cortado. Lighthouse mobile: Performance 100, Acessibilidade 100, Boas Práticas 100, SEO 63 (o único item reprovado é "página bloqueada para indexação", que é o `noindex` exigido). LCP 0,9 s, CLS 0,02. Testes de teclado, toque, reduced motion e CDN fora do ar. As capturas estão em `screenshots/`.

Observação: o ambiente de teste não alcançava os CDNs, então o Lighthouse rodou numa cópia com as mesmas bibliotecas e fontes servidas localmente (com gzip). Os números com CDN real devem ser equivalentes, mas confirme com o link publicado.

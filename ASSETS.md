# ASSETS.md: imagens e vídeo

## Situação atual

**Nenhuma foto neste projeto é real.** Todas as imagens e o vídeo do hero são placeholders escuros gerados por código (`tools/generate_placeholders.py`): reflexos de softbox sobre pintura curva, swirls de polimento, gotas d'água, couro matelassê, farol. Foram feitos para o site ficar completo e coerente até as fotos de verdade entrarem.

Por que não vieram do Unsplash e do Pexels: o ambiente de build tinha acesso só parcial à rede. O Pexels ficou inacessível e o Unsplash respondeu com um desafio anti-bot (HTTP 401) para downloads automatizados. Não contornei isso. As fotos precisam ser baixadas por uma pessoa, pelo navegador.

## Regra de tratamento

Qualquer foto nova recebe o **mesmo tratamento por CSS** (já aplicado a `.photo img`, `.ba__img` e `.hover-img img`): `saturate(.85) contrast(1.06) brightness(.9)` mais um gradiente de baixo para cima em `--bg`. Por isso, escolha fotos **escuras, contrastadas, sem pessoas posando, sem marcas, logotipos ou placas visíveis**. Não precisa editar nada: o site uniformiza o look sozinho.

## Antes e depois: usar fotos reais do cliente

O slider "antes e depois" (`ba-antes` / `ba-depois`) **não deve usar foto de banco de imagem no uso real**. Entram **fotos reais do trabalho do cliente**, com autorização dele. Regras para o par:

- mesma proporção (16:10), mesmo ângulo, mesma distância e mesma luz nas duas;
- de preferência com a lanterna de inspeção ou a mesma fonte de luz;
- a legenda em mono ("Polimento técnico · 1 dia de trabalho [exemplo]") deve ser trocada pelo serviço e pelo tempo reais, e o `[exemplo]` removido (está em `index.html`, dentro de `.ba__cap`);
- atualizar os dois `alt` (descrevem o que a foto mostra, em PT-BR).

## Tabela de imagens

Todas em **1600x1000 (16:10)** + uma versão **800w** (`-800.webp`) para `srcset`. Mantenha o assunto no **centro** da foto: o site recorta em 4:5 (imagem que segue o cursor) e 4:3 (acordeão no celular).

| Arquivo (`assets/img/`) | Onde aparece | Termo de busca sugerido | Proporção | O que procurar |
|---|---|---|---|---|
| `svc-1-lavagem.webp` | Serviço 01, Lavagem técnica | `water beads on black car paint` | 16:10 | gotas sobre pintura escura, luz lateral |
| `svc-2-polimento.webp` | Serviço 02, Polimento técnico | `car detailing polishing`, `microfiber polisher paint` | 16:10 | politriz em ação ou swirls sob lanterna, sem rosto |
| `svc-3-vitrificacao.webp` | Serviço 03, Vitrificação | `ceramic coating car`, `car paint reflection dark` | 16:10 | reflexo profundo de faixas de luz no verniz |
| `svc-4-higienizacao.webp` | Serviço 04, Higienização interna | `car interior leather dark` | 16:10 | banco ou painel escuro em detalhe, sem logotipo |
| `svc-5-ppf.webp` | Serviço 05, PPF | `paint protection film car`, `ppf wrap edge` | 16:10 | borda da película ou capô com reflexo nítido |
| `svc-6-farois.webp` | Serviço 06, Revitalização de faróis | `headlight close up night` | 16:10 | farol em close, escuro, sem emblema visível |
| `proc-1-avaliacao.webp` | Processo, etapa 01 | `car paint inspection light swirl marks` | 16:10 | foco de luz revelando riscos na pintura |
| `proc-2-descontaminacao.webp` | Processo, etapa 02 | `clay bar car paint`, `iron remover car` | 16:10 | barra de argila, espuma ou partículas na pintura |
| `proc-3-correcao.webp` | Processo, etapa 03 | `paint correction before after` | 16:10 | metade corrigida, metade com riscos |
| `proc-4-protecao.webp` | Processo, etapa 04 | `hydrophobic coating water beading` | 16:10 | gotas pequenas e uniformes sobre pintura protegida |
| `ba-antes.webp` / `ba-depois.webp` | Antes e depois | **fotos reais do cliente** | 16:10 | veja a seção acima |

Também usadas em "Qual é o seu caso?": as imagens dos serviços 01 (Lavagem), 02 (Polimento) e 03 (Vitrificação), conforme o `config.js`.

Fora da tabela:

| Arquivo | Uso | Tamanho |
|---|---|---|
| `hero-poster.webp` (1280w) e `hero-poster-640.webp` | poster do vídeo do hero, também o LCP | 1280x720 (16:9), webp |
| `og.jpg` | prévia de link (WhatsApp, Instagram, redes) | 1200x630, **jpg** (webp não é bem aceito por redes sociais) |

## Páginas do Unsplash que encontrei (candidatas, NÃO baixadas)

Resultados de busca, **não verificados**: não foram baixados, não vi a foto, e a licença precisa ser confirmada na página de cada uma antes do uso. Só valem fotos sob a **Unsplash License** (gratuita). Fotos marcadas "Unsplash+" **não** são gratuitas e não servem.

Faróis (serviço 06):
- https://unsplash.com/photos/tl7smRHllQY (farol escuro, close)
- https://unsplash.com/photos/Q9JHncNMY-0 (farol em carro preto)
- https://unsplash.com/photos/l9brPcxp-pM (faróis acesos à noite)
- https://unsplash.com/photos/xI4dpJUl_rI (faróis de BMW preto à noite: o carro mostra a marca, **evitar** se o emblema aparecer)

Pintura e reflexo (serviços 02, 03, 05):
- https://unsplash.com/photos/1_g7UKLjKb4 (frente de carro preto, close)
- https://unsplash.com/s/photos/ceramic-coating
- https://unsplash.com/s/photos/car-paint
- https://unsplash.com/s/photos/ppf

Detalhamento e polimento (serviços 01, 02, proc-1 a proc-3):
- https://unsplash.com/s/photos/car-detailing
- https://unsplash.com/s/photos/polishing

Atenção: algumas dessas páginas mostram pessoas e marcas. O briefing pede fotos sem pessoas posando e sem marcas visíveis: confira cada uma.

## Como converter e comprimir as fotos

Gerar `NOME.webp` (1600w) e `NOME-800.webp` (800w) a partir de um JPG baixado, com ffmpeg (já instalado se você segue o passo do vídeo):

```bash
ffmpeg -y -i original.jpg -vf "scale=1600:1000:force_original_aspect_ratio=increase,crop=1600:1000" -c:v libwebp -quality 80 assets/img/svc-3-vitrificacao.webp
```

```bash
ffmpeg -y -i original.jpg -vf "scale=800:500:force_original_aspect_ratio=increase,crop=800:500" -c:v libwebp -quality 80 assets/img/svc-3-vitrificacao-800.webp
```

Alvo: 1600w abaixo de ~150 KB, 800w abaixo de ~60 KB. Mantenha **o mesmo nome** do arquivo que está sendo trocado e nada mais precisa mudar no código. Se o assunto da foto mudar, atualize o `alt` do serviço em `js/config.js` (e os `alt` de `proc-*` no `index.html`).

## Vídeo do hero

Arquivo: `assets/video/hero.mp4`. Hoje é um loop de 6 s gerado por código (três faixas de luz atravessando um capô escuro, loop perfeito, 1280x720, ~200 KB).

No uso real: clipe de **polimento** ou de **detalhe da pintura**, escuro, sem pessoas posando, sem marcas. Termos: `car detailing polishing`, `car paint reflection dark`, `microfiber polisher paint`. Fontes gratuitas: Pexels e Pixabay (vídeo), conferindo a licença na página.

Comprimir (alvo abaixo de 3 MB):

```bash
ffmpeg -i in.mp4 -vf scale=1280:-2 -an -c:v libx264 -crf 28 -preset veryfast -movflags +faststart assets/video/hero.mp4
```

Poster em webp (um frame que represente bem o clipe, o site mostra o poster antes do vídeo e em reduced motion):

```bash
ffmpeg -y -ss 00:00:02 -i assets/video/hero.mp4 -frames:v 1 -vf scale=1280:-2 -c:v libwebp -quality 78 assets/img/hero-poster.webp
```

```bash
ffmpeg -y -ss 00:00:02 -i assets/video/hero.mp4 -frames:v 1 -vf scale=640:-2 -c:v libwebp -quality 78 assets/img/hero-poster-640.webp
```

Dica de composição: no celular o hero é vertical (`object-fit: cover`), então só o **centro** do quadro aparece (cerca de 43% da largura). Posicione o assunto no meio.

## Regenerar os placeholders

```bash
pip install numpy pillow
python3 tools/generate_placeholders.py            # imagens + vídeo (~2 min)
python3 tools/generate_placeholders.py --no-video # só imagens
```

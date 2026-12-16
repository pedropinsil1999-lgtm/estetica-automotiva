# Bello Império · Móveis Planejados (site portfólio)

Prévia de site portfólio para a [@bello.imperio67](https://www.instagram.com/bello.imperio67/).
HTML, CSS e JS puros, sem build. Fontes e bibliotecas ficam na pasta (nada de CDN).

```
index.html            estrutura e textos
css/style.css         visual: paleta espresso/marfim/latão, tipografia, animações
css/scroll-video.css  estrutura do efeito de vídeo no scroll
js/config.js          TUDO que é dado da loja: WhatsApp, endereço, projetos, ambientes, acabamentos
js/main.js            movimento: preloader, ripado do hero, filtros, lightbox, revelações no scroll
js/scroll-video.js    motor do vídeo no scroll (skill scroll-video, de matheusmongarde)
js/lenis.min.js       scroll suave (Lenis 1.3, MIT)
fonts/                Marcellus + Hanken Grotesk (woff2 variáveis, OFL)
media/                vídeo do tour (computador 16 MB, celular 4,6 MB), capas e quadros estáticos
```

## Rodar

```bash
cd bello-imperio && python3 -m http.server 8787
```

Abra http://localhost:8787. A pasta `media/` sobe junto com o HTML em qualquer hospedagem estática.

## Antes de publicar (o que trocar)

1. **`js/config.js`**: número de WhatsApp, endereço do showroom e horário (marcados com `TROCAR`).
2. **Fotos dos projetos**: em cada projeto de `config.js`, preencha `fotos: ['img/cozinha-1.webp', ...]`.
   A primeira foto vai para o card e todas vão para a galeria do projeto. Sem fotos, aparece o
   desenho técnico (placeholder).
3. **Foto do hero**: no `index.html`, troque o `<div class="ph ph--hero" ...>` por
   `<div class="ph ph--hero"><img src="img/destaque.webp" alt="..."></div>` (vertical, 1200×1600).
4. **Logo**: troque o monograma `BI` do topo pelo SVG oficial.
5. **Vídeo do tour**: hoje é um vídeo livre do Pexels (7578546). O ideal é um vídeo real de um
   projeto entregue, gravado com gimbal, andando devagar e sem cortes. Para converter:
   `make-video.sh entrada.mp4 media/tour.mp4 1920 30` (skill scroll-video). Se trocar,
   ajuste os `data-from`/`data-to` dos textos para casarem com o que aparece na tela.

## Velocidade do tour

`data-length="620"` no `<section id="tour">`: maior = vídeo anda mais devagar (mais rolagem).

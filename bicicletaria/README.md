# Pé de Vela, site de bicicletaria

Site de demonstração. Marca, endereço, telefone, preços e prazos são fictícios.

A página é a bancada da oficina: a bicicleta desmonta com a rolagem, a pessoa escolhe **o sintoma** ("faz um clec a cada pedalada") e a peça culpada salta para a frente com causa, serviço, preço e um WhatsApp já escrito.

HTML, CSS e JS puros, sem build e sem bibliotecas externas. Para rodar:

```bash
python3 -m http.server 8080
```

## Trocar para um cliente real

1. `js/config.js`: nome, WhatsApp, telefone, endereço, mapa, horários, sintomas, preços, revisões e cores. O nome também aparece no adesivo do quadro e no letreiro do rodapé.
2. `index.html`: `<title>`, `description` e as tags `og:` (os robôs de prévia não rodam JS). Em `og:image`, use o endereço completo do site publicado.
3. Textos de "Do clec ao silêncio" e "Antes de trazer" são promessas de atendimento: confirme cada uma com o dono antes de publicar.

## Imagens e vídeos

Tudo foi modelado por código e renderizado no Blender (Cycles), sem banco de imagem. Fontes: Anybody e Onest (licença OFL).

| Arquivo | O que faz |
| --- | --- |
| `tools/bike.py` | geometria, materiais e luz da bicicleta |
| `tools/render_sprites.py` | renderiza cada peça com fundo transparente |
| `tools/exportar.py` | converte em WebP, cria as sombras e gera `js/pecas.js` |
| `tools/render_video.py` | quadros dos dois vídeos em loop |

Requer Python 3.13 com `pip install bpy pillow numpy`.

# Doze nomes: motion sobre a Resposta Histórica do Vasco (1924)

Vertical 1080x1920, 30 fps, cerca de 87 s. Imagem, trilha e passagens são geradas por código.

- `motor.py`: papel, tinta líquida, giz vermelho. `cenas.py`: cenas, legendas e passagens.
- `som.py` / `mix.py`: instrumentos sintetizados e mixagem. `monta.py`: alinha a voz e gera `tempos.json`.
- `render.py saida.mp4`: renderiza em 16 partes, 4 por vez.
- `voz/`: locução sintética (Qwen3-TTS, Apache-2.0); o timbre foi inventado, não imita ninguém.
- Fontes: League Gothic (OFL), Special Elite (Apache-2.0).

Os scripts esperam as pastas `fontes/`, `fotos/` e `tts/` ao lado da pasta deles, e `monta.py` tem um caminho absoluto a ajustar.

## Fotos reais: o que falta

Baixar pelo navegador e salvar em `fotos/` com o nome indicado.

| Arquivo | Foto | Licença no Commons |
|---|---|---|
| vasco1923.jpg | https://commons.wikimedia.org/wiki/File:Jogadores_do_Vasco_da_Gama_-_Camisas_Negras_em_1923.jpg | CC BY-SA 4.0 |
| carta.png | https://commons.wikimedia.org/wiki/File:Carta_Resposta_Historica_(cropped).png | Domínio público |
| fausto_italia.jpg | https://commons.wikimedia.org/wiki/File:Itália_e_Fausto_pelo_Vasco_em_São_Januário.jpg | Domínio público |
| leonidas.jpg | https://commons.wikimedia.org/wiki/File:Leonidas_dasilva.jpg | Domínio público |
| barbosa.jpg | https://commons.wikimedia.org/wiki/File:Vasco45_barbosa.jpg | Domínio público |
| vini2022.jpg | https://commons.wikimedia.org/wiki/File:Brazil_vs_Serbia_WC2022_Vinicius_Jr_and_Zivkovic.jpg | CC BY 4.0 |

As licenças CC BY exigem crédito; a CC BY-SA também pede que a obra derivada use a mesma licença.
Fausto, Leônidas, Barbosa e Vini já entram sozinhos na retícula. A foto de 1923 e a carta ainda precisam ser encaixadas em `cenas.py`.

## Conferir antes de publicar

A frase da carta deve ser comparada com o documento original (grafia de época).

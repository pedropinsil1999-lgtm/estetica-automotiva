# Doze nomes: motion sobre a Resposta Histórica do Vasco (1924)

Vertical 1080x1920, 30 fps, cerca de 88 s. Versão 2, com fotos e filme de época.

- `motor.py`: papel, tinta líquida, giz vermelho. `cenas.py`: cenas, legendas e passagens.
- `ativos.py`: transforma fotos e filme em densidade de tinta (`fotos.npz`, `f_*.npy`). Rodar antes do render.
- `som.py` / `mix.py`: instrumentos sintetizados e mixagem. `monta.py`: alinha a voz e gera `tempos.json`.
- `render.py saida.mp4`: renderiza em 16 partes, 4 por vez.
- `voz/`: locução sintética (Qwen3-TTS, Apache-2.0); o timbre foi inventado, não imita ninguém.
- Fontes: League Gothic (OFL), Special Elite (Apache-2.0).

Os scripts esperam as pastas `fontes/`, `fotos/`, `filmes/` e `tts/` ao lado da pasta deles, e `monta.py` tem um caminho absoluto a ajustar.

## Material real usado

| Onde aparece | Material | Licença informada na fonte |
|---|---|---|
| "aquele time tinha sido campeão" | [Camisas Negras, 1923](https://commons.wikimedia.org/wiki/File:Jogadores_do_Vasco_da_Gama_-_Camisas_Negras_em_1923.jpg), recorte sem os letreiros do pôster | CC BY-SA 4.0 |
| Fausto | [Itália e Fausto em São Januário](https://commons.wikimedia.org/wiki/File:Itália_e_Fausto_pelo_Vasco_em_São_Januário.jpg) | Domínio público |
| Leônidas | [Leônidas da Silva](https://commons.wikimedia.org/wiki/File:Leonidas_dasilva.jpg) | Domínio público |
| Barbosa | [Barbosa, 1945](https://commons.wikimedia.org/wiki/File:Vasco45_barbosa.jpg) | Domínio público |
| Vini Jr. | [Brasil x Sérvia, Copa de 2022](https://commons.wikimedia.org/wiki/File:Brazil_vs_Serbia_WC2022_Vinicius_Jr_and_Zivkovic.jpg), foto de Hossein Zohrevand | CC BY 4.0 |
| "1924", "VASCO", dentro dos ofícios e "cada criança" | [Rambles 'Round Rio, 1921](https://archive.org/details/200626_Rambles_Round_Rio), Kineto Review / Prelinger Archives; salvar como `filmes/rio1921.mp4` | Não declarada na página (filme de 1921) |
| Texto datilografado | [Carta de 7/4/1924](https://commons.wikimedia.org/wiki/File:Carta_Resposta_Historica_(cropped).png), transcrita na grafia de época | Domínio público |

## Atenção antes de publicar

- A CC BY-SA 4.0 da foto de 1923 pede crédito e que a obra derivada use a mesma licença. Para uso comercial ou fechado, troque a foto ou peça autorização.
- Direito de imagem é separado da licença da foto. Para publicidade com o rosto do Vini Jr., é preciso autorização.
- O pôster de 1923 identifica 11 atletas. Eles não são apresentados como os doze da carta.
- As crianças do filme de 1921 são anônimas; a cena é uma evocação, não um registro de torcedores do Vasco.

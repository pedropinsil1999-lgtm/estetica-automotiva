# PROIBIDA: a história da maconha e de quem a lei escolheu punir

Motion documental de 2min02 em 1920×1080, 60 fps. Tudo é gerado por código: sem banco de imagens, sem template.

| Camada | Tecnologia |
|---|---|
| Partículas (124 mil, uma só população no filme inteiro) | Three.js + GLSL |
| Transições (tinta, lente, retícula, grades, fumaça) | shader compositor próprio (`src/shaders.js`) |
| Tipografia cinética | Canvas 2D + Archivo variável (eixos de peso e largura) |
| Jornais 3D | Three.js |
| Trilha | síntese em Python (NumPy/SciPy), 96 BPM, com toque de ijexá |
| Saída | Chromium headless + FFmpeg |

## Rodar

```bash
npm install && npm run build
```
```bash
audio/master.sh <pasta-de-efeitos>
```
```bash
./render-all.sh 60 && ./mux.sh
```

A folha de contato para revisar quadros sai com `node still.mjs saida.jpg 0.5 4 5 27 48 92`.
Textos, cores e tempos ficam em `src/scenes.js`. Efeitos sonoros: Mixkit (licença gratuita), não incluídos aqui.

## Fontes por cena

| Cena | Afirmação | Fonte |
|---|---|---|
| 1830 | Postura do Rio proíbe o "pito do pango": multa de 20 mil-réis para quem vende, 3 dias de cadeia para "escravos e mais pessoas" que usam | Código de Posturas, 4/10/1830. Uma fonte secundária cita 8 dias; a maioria cita 3 |
| 1915 | Rodrigues Dória descreve a "raça preta" como "selvagem e ignorante" | "Os fumadores de maconha", 2º Congresso Científico Pan-Americano |
| 1932 / 1938 | Lista federal de entorpecentes / proibição nacional | Decreto 20.930/1932; Decreto-Lei 891/1938 |
| 1937 | "Degenerate Spanish-speaking residents" (tradução nossa) | Carta de F. Baskette, Alamosa Daily Courier, nas audiências do Marihuana Tax Act |
| 1961 / 1971 | Convenção Única da ONU / "inimigo público número um" | ONU; discurso de Nixon, 17/6/1971 |
| 3,6× | Chance de prisão por posse, pessoas negras em relação a brancas | ACLU, *A Tale of Two Countries* (2020): 3,64 |
| 31 mil | Pessoas pretas e pardas enquadradas como traficantes em situações em que brancas foram tratadas como usuárias | Insper, SP, 2010 a 2020 (via Folha e Alma Preta) |
| 2020 | ONU retira a cannabis da Lista IV | UNODC, 2/12/2020 |
| 2024 | 40 g ou 6 plantas: presunção relativa de uso pessoal | STF, RE 635.659 |
| 2026 | Regras para o cultivo medicinal por pessoas jurídicas | Anvisa, RDC 1.013/2026 |

As manchetes dos jornais em 3D são fictícias e simbólicas. A frase atribuída a John Ehrlichman sobre a guerra às drogas ficou de fora porque a autenticidade é contestada.

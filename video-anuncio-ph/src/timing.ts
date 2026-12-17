/**
 * Tempo do filme em frames (30 fps). A trilha está a 100 BPM:
 * 1 tempo = 0,6 s = 18 frames, 1 compasso = 72 frames.
 * Os cortes caem nos tempos da música; se mudar algo aqui, ajuste
 * os efeitos sonoros em tools/trilha.py (segundos = frame / 30).
 */
export const FPS = 30;
export const DURACAO = 450; // 15 s
export const W = 1080;
export const H = 1920;

export const T = {
  // 1. Problema: o feed corre
  problema1In: 4,
  problema2In: 62,
  problemaOut: 138,
  pecaEntra: 116, // a peça que para o feed começa a subir
  feedPara: 144, // 4,8 s  (compasso 3)

  // 2. Produto
  produto1In: 150,
  produto2In: 214,
  sequencia: [216, 234, 252, 270], // um cartão por tempo
  produtoOut: 284,

  // 3. Chamada
  chamadaIn: 288, // 9,6 s  (compasso 5)
  crachaPousa: 310,
  chamadaTexto: 318,
  precoIn: 342,
  botaoIn: 360,
  contatoIn: 368,
  repouso: 414, // a partir daqui a imagem fica parada até o fim
} as const;

/** Centro vertical dos cartões e da legenda (fora das áreas de interface do Reels). */
export const CENTRO_CARTAO = 1050;
export const CENTRO_LEGENDA = 372;

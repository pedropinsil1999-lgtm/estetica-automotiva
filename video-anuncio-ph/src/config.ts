/**
 * ============================================================
 *  EDITE AQUI.  Textos, preço, contato, cores e peças do vídeo.
 * ============================================================
 *
 *  Marcação dentro dos textos:
 *    *palavra*   pinta a palavra de coral (destaque)
 *    _palavra_   escreve a palavra na fonte manuscrita (Great Vibes)
 *    |           força uma quebra de linha
 *
 *  Dica: legenda boa tem no máximo 5 palavras. Se passar disso, corte
 *  antes de diminuir a fonte. O tempo de cada fala está em timing.ts.
 *
 *  Você também pode editar tudo isso sem mexer no código: rode
 *  `npm run studio` e use o painel da direita (Props).
 */
import {z} from 'zod';
import {zColor} from '@remotion/zod-types';

export const schema = z.object({
  // 1. PROBLEMA (0 a 4,8 s)
  problema1: z.string(),
  problema2: z.string(),
  // 2. PRODUTO (4,8 a 9,6 s)
  produto1: z.string(),
  produto2: z.string(),
  // 3. CHAMADA (9,6 a 15 s)
  chamada: z.string(),
  precoRotulo: z.string(),
  preco: z.string(),
  botao: z.string(),
  contato: z.string(),
  // Etiquetas que aparecem sobre cada peça
  etiquetas: z.object({
    direcao: z.string(),
    motion: z.string(),
    ambientacao: z.string(),
  }),
  // Cores (tiradas do site e do crachá)
  cores: z.object({
    fundo: zColor(),
    fundoClaro: zColor(),
    texto: zColor(),
    destaque: zColor(),
  }),
  trilha: z.boolean(),
  volumeTrilha: z.number().min(0).max(1),
});

export type Props = z.infer<typeof schema>;

export const padrao: Props = {
  problema1: 'Seu post é bonito.',
  problema2: 'Mas *ninguém*|para pra ler.',
  produto1: 'Bonito é|_consequência._',
  produto2: 'Antes, a peça|precisa *funcionar.*',
  chamada: 'Peças que|*param* o feed.',
  precoRotulo: 'Reels animado a partir de',
  preco: 'R$ 390', // VALOR DE EXEMPLO: troque pelo seu preço real
  botao: 'Chama no WhatsApp',
  contato: '(24) 98822-3137',
  etiquetas: {
    direcao: 'Direção visual',
    motion: 'Motion',
    ambientacao: 'Ambientação',
  },
  cores: {
    fundo: '#042A41', // azul-marinho do site
    fundoClaro: '#004671', // azul do cordão do crachá
    texto: '#EAFFFF', // gelo dos títulos
    destaque: '#FF6331', // coral do "Disponível"
  },
  trilha: true,
  volumeTrilha: 1,
};

/**
 * Peças do portfólio que passam no meio do vídeo (arquivos em public/trabalhos).
 * Troque os arquivos ou a ordem à vontade. `tipo` escolhe a etiqueta.
 * `video: true` toca o arquivo .mp4 dentro do cartão.
 */
export type Peca = {
  arquivo: string;
  tipo: 'direcao' | 'motion' | 'ambientacao';
  formato: '4:5' | '9:16';
  video?: boolean;
  /** segundo do vídeo em que ele começa a tocar (padrão 0) */
  inicio?: number;
};

/** A peça que "para o feed" no segundo 4,8. */
export const pecaQueParaOFeed: Peca = {
  arquivo: 'trabalhos/b3x-motion.mp4',
  tipo: 'motion',
  formato: '9:16',
  video: true,
  inicio: 1.7,
};

/** As que passam em sequência, uma por tempo da música. */
export const pecasEmSequencia: Peca[] = [
  {arquivo: 'trabalhos/carrossel-01.webp', tipo: 'direcao', formato: '4:5'},
  {arquivo: 'trabalhos/bic.png', tipo: 'direcao', formato: '4:5'},
  {arquivo: 'trabalhos/lincoln-som.mp4', tipo: 'motion', formato: '9:16', video: true},
  {arquivo: 'trabalhos/ambientacao-acidente-zero.webp', tipo: 'ambientacao', formato: '9:16'},
];

export const cracha = 'trabalhos/cracha.png';

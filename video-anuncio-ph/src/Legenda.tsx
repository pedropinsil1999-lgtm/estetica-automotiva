import React from 'react';
import {useCurrentFrame, interpolate, Easing} from 'remotion';

type Palavra = {texto: string; destaque: boolean; manuscrita: boolean};

/** Lê a marcação do config: *coral*, _manuscrita_, | quebra de linha. */
export const lerMarcacao = (texto: string): Palavra[][] => {
  let destaque = false;
  let manuscrita = false;
  return texto.split('|').map((linha) =>
    linha
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((bruta) => {
        let w = bruta;
        while (w.startsWith('*') || w.startsWith('_')) {
          if (w[0] === '*') destaque = true;
          else manuscrita = true;
          w = w.slice(1);
        }
        const fechaDestaque = /\*[.,!?;:]*$/.test(w) || /\*_?[.,!?;:]*$/.test(w);
        const fechaManuscrita = /_\*?[.,!?;:]*$/.test(w);
        const limpa = w.replace(/[*_]/g, '');
        const p = {texto: limpa, destaque, manuscrita};
        if (fechaDestaque) destaque = false;
        if (fechaManuscrita) manuscrita = false;
        return p;
      }),
  );
};

let ctx: CanvasRenderingContext2D | null = null;
const larguraLinha = (linha: Palavra[], tamanho: number) => {
  if (!ctx) ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return 0;
  let w = 0;
  linha.forEach((p, i) => {
    const t = p.manuscrita ? tamanho * 1.6 : tamanho;
    ctx!.font = `400 ${t}px ${p.manuscrita ? '"Great Vibes"' : '"Dela Gothic One"'}`;
    w += ctx!.measureText(p.texto).width * (p.manuscrita ? 1 : 0.99);
    if (i < linha.length - 1) w += tamanho * 0.26;
  });
  return w;
};

type Props = {
  texto: string;
  entra: number;
  sai?: number;
  y: number;
  tamanho?: number;
  cor: string;
  destaque: string;
  /** frames entre uma palavra e a próxima */
  cadencia?: number;
};

const easeOut = Easing.out(Easing.cubic);
const easeIn = Easing.in(Easing.cubic);

export const Legenda: React.FC<Props> = ({
  texto,
  entra,
  sai,
  y,
  tamanho = 104,
  cor,
  destaque,
  cadencia = 3,
}) => {
  const f = useCurrentFrame();
  if (f < entra - 1) return null;
  if (sai !== undefined && f > sai + 8) return null;

  const linhas = lerMarcacao(texto);
  // encolhe sozinho se alguma linha passar da largura útil (960 px)
  const escala = Math.min(1, 960 / Math.max(...linhas.map((l) => larguraLinha(l, tamanho))));
  const saida =
    sai === undefined
      ? 0
      : easeIn(interpolate(f, [sai, sai + 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  let i = 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: y,
        transform: `translateY(-50%) translateY(${-saida * 34}px)`,
        opacity: 1 - saida,
        textAlign: 'center',
        color: cor,
        fontFamily: '"Dela Gothic One"',
        fontSize: tamanho * escala,
        lineHeight: 1.08,
        letterSpacing: '-0.01em',
      }}
    >
      {linhas.map((linha, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {linha.map((p, pi) => {
            const inicio = entra + i * cadencia;
            i++;
            const t = easeOut(
              interpolate(f, [inicio, inicio + 9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
            );
            return (
              <span
                key={pi}
                style={{
                  display: 'inline-block',
                  marginRight: pi < linha.length - 1 ? '0.26em' : 0,
                  transform: `translateY(${(1 - t) * 30}px)`,
                  opacity: t,
                  filter: t < 1 ? `blur(${(1 - t) * 10}px)` : undefined,
                  color: p.destaque ? destaque : cor,
                  fontFamily: p.manuscrita ? '"Great Vibes"' : undefined,
                  fontSize: p.manuscrita ? '1.6em' : undefined,
                  lineHeight: p.manuscrita ? 0.9 : undefined,
                  letterSpacing: p.manuscrita ? 0 : undefined,
                }}
              >
                {p.texto}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

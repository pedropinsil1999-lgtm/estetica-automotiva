import React from 'react';
import {useCurrentFrame} from 'remotion';
import {H, T, W} from './timing';

/**
 * O problema: um feed de posts genéricos e bonitinhos passando rápido demais.
 * São formas abstratas de propósito (nenhuma marca real), para que a peça do
 * Pedro, quando chega, seja a primeira coisa com conteúdo de verdade na tela.
 */
const PALETA = [
  ['#E9D8C8', '#D7B9A2'],
  ['#CFDCCB', '#A9C0A6'],
  ['#DCD3EA', '#B9AED3'],
  ['#F1D9CF', '#E1B2A1'],
  ['#D3E1E8', '#A8C3D1'],
  ['#EDE3C9', '#D4C496'],
];

const CARD_W = 620;
const CARD_H = 760;
const PASSO = 830;

/** Velocidade do feed em px por frame: começa rolando e acelera até o feed parar. */
const velocidade = (f: number) => {
  if (f <= T.feedPara) {
    const k = Math.min(1, f / (T.feedPara - 10));
    return 24 + 150 * k * k * k;
  }
  return 190;
};

const deslocamento = (f: number) => {
  let s = 0;
  for (let i = 0; i < f; i++) s += velocidade(i);
  return s;
};

const Post: React.FC<{i: number}> = ({i}) => {
  const [a, b] = PALETA[i % PALETA.length];
  const forma = i % 3;
  return (
    <div
      style={{
        width: CARD_W,
        height: CARD_H,
        borderRadius: 40,
        background: '#F6F4EF',
        overflow: 'hidden',
        boxShadow: '0 30px 80px rgba(0,0,0,.35)',
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '26px 28px'}}>
        <div style={{width: 58, height: 58, borderRadius: 29, background: b}} />
        <div>
          <div style={{width: 190, height: 16, borderRadius: 8, background: '#CFCAC0'}} />
          <div style={{width: 120, height: 12, borderRadius: 6, background: '#E0DCD3', marginTop: 10}} />
        </div>
      </div>
      <div
        style={{
          height: 520,
          background: `linear-gradient(${140 + i * 37}deg, ${a}, ${b})`,
          position: 'relative',
        }}
      >
        {forma === 0 && (
          <div style={{position: 'absolute', left: 170, top: 120, width: 280, height: 280, borderRadius: 140, background: 'rgba(255,255,255,.45)'}} />
        )}
        {forma === 1 && (
          <div style={{position: 'absolute', left: 110, top: 150, width: 400, height: 220, borderRadius: 30, background: 'rgba(255,255,255,.4)', transform: 'rotate(-8deg)'}} />
        )}
        {forma === 2 && (
          <>
            <div style={{position: 'absolute', left: 140, top: 200, width: 340, height: 26, borderRadius: 13, background: 'rgba(255,255,255,.6)'}} />
            <div style={{position: 'absolute', left: 190, top: 250, width: 240, height: 26, borderRadius: 13, background: 'rgba(255,255,255,.45)'}} />
          </>
        )}
      </div>
      <div style={{display: 'flex', gap: 22, padding: '28px 28px'}}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{width: 40, height: 40, borderRadius: 20, border: '5px solid #CFCAC0'}} />
        ))}
      </div>
    </div>
  );
};

export const Feed: React.FC = () => {
  const f = useCurrentFrame();
  if (f > T.feedPara + 16) return null;
  const off = deslocamento(f);
  const v = velocidade(f);
  const rastro = Math.min(1, v / 120);

  const cards = [];
  for (let i = 0; i < 18; i++) {
    const top = 330 + i * PASSO - off;
    if (top > H + 50 || top < -CARD_H - 400) continue;
    for (let g = 3; g >= 0; g--) {
      // rastro de movimento: cópias atrás do cartão, proporcionais à velocidade
      if (g > 0 && rastro < 0.15) continue;
      cards.push(
        <div
          key={`${i}-${g}`}
          style={{
            position: 'absolute',
            left: (W - CARD_W) / 2,
            top: top + g * v * 0.3,
            opacity: g === 0 ? 0.92 : 0.22 * rastro * (1 - g / 4),
            filter: `blur(${Math.min(9, v / 22)}px) saturate(.75)`,
          }}
        >
          <Post i={i} />
        </div>,
      );
    }
  }
  return <>{cards}</>;
};

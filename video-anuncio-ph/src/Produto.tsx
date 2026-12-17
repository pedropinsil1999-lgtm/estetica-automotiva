import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import {Peca, pecaQueParaOFeed, pecasEmSequencia, Props} from './config';
import {CENTRO_CARTAO, H, T, W} from './timing';

const easeOut = Easing.out(Easing.cubic);
const easeIn = Easing.in(Easing.cubic);
const easeBack = Easing.out(Easing.back(1.35));
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const tamanho = (p: Peca) => (p.formato === '9:16' ? {w: 560, h: 996} : {w: 680, h: 850});

type Item = {peca: Peca; entra: number; chega: number; sai: number; ultimo: boolean};

const roteiro = (): Item[] => {
  const chegadas = [T.feedPara, ...T.sequencia];
  const pecas = [pecaQueParaOFeed, ...pecasEmSequencia].slice(0, chegadas.length);
  return pecas.map((peca, i) => ({
    peca,
    entra: i === 0 ? T.pecaEntra : chegadas[i] - 9,
    chega: chegadas[i],
    sai: i < pecas.length - 1 ? chegadas[i + 1] - 9 : T.chamadaIn,
    ultimo: i === pecas.length - 1,
  }));
};

const Cartao: React.FC<{item: Item; props: Props}> = ({item, props}) => {
  const f = useCurrentFrame();
  const {peca, entra, chega, sai, ultimo} = item;
  if (f < entra || f > sai + 24) return null;
  const {w, h} = tamanho(peca);
  const longe = H - CENTRO_CARTAO + h / 2 + 80;

  // chegada: sobe de baixo e "trava" no centro com um leve passo além
  const pIn = interpolate(f, [entra, chega], [0, 1], clamp);
  let y = CENTRO_CARTAO + (1 - (item.entra === T.pecaEntra ? easeBack(pIn) : easeOut(pIn))) * longe;
  let rot = 0;
  let vel = Math.abs(longe / Math.max(1, chega - entra)) * (1 - pIn) * 2;

  if (f >= sai) {
    const t = f - sai;
    if (ultimo) {
      // cai com gravidade quando o crachá desce
      y += 0.5 * 6.5 * t * t;
      rot = t * 0.6;
      vel = 6.5 * t;
    } else {
      const q = easeIn(interpolate(f, [sai, sai + 9], [0, 1], clamp));
      y -= q * (CENTRO_CARTAO + h / 2 + 120);
      vel = q * 200;
    }
  }

  const etiquetaT = easeBack(interpolate(f, [chega - 2, chega + 6], [0, 1], clamp));
  const blur = Math.min(10, vel / 18);

  return (
    <div
      style={{
        position: 'absolute',
        left: (W - w) / 2,
        top: y - h / 2,
        width: w,
        height: h,
        transform: `rotate(${rot}deg)`,
      }}
    >
      <div
        style={{
          width: w,
          height: h,
          borderRadius: 36,
          overflow: 'hidden',
          background: '#0b1f2c',
          boxShadow: '0 50px 120px rgba(0,0,0,.55), 0 0 0 2px rgba(234,255,255,.10)',
          filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        }}
      >
        {peca.video ? (
          <Sequence from={entra} layout="none">
            <OffthreadVideo
              src={staticFile(peca.arquivo)}
              muted
              startFrom={Math.round((peca.inicio ?? 0) * 30)}
              style={{width: '100%', height: '100%', objectFit: 'cover'}}
            />
          </Sequence>
        ) : (
          <Img src={staticFile(peca.arquivo)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        )}
      </div>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: -34,
          transform: `translateX(-50%) scale(${0.6 + 0.4 * etiquetaT})`,
          opacity: etiquetaT,
          background: props.cores.texto,
          color: props.cores.fundo,
          fontFamily: 'Dosis',
          fontWeight: 700,
          fontSize: 32,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          padding: '14px 30px 13px',
          borderRadius: 999,
          whiteSpace: 'nowrap',
          boxShadow: '0 12px 30px rgba(0,0,0,.35)',
        }}
      >
        {props.etiquetas[peca.tipo]}
      </div>
    </div>
  );
};

/** Luz que acende atrás do cartão no instante em que o feed para. */
export const Brilho: React.FC<{props: Props}> = ({props}) => {
  const f = useCurrentFrame();
  const acende = easeOut(interpolate(f, [T.feedPara - 4, T.feedPara + 14], [0, 1], clamp));
  const apaga = interpolate(f, [T.chamadaIn, T.chamadaIn + 30], [1, 0.55], clamp);
  const anel = interpolate(f, [T.feedPara, T.feedPara + 16], [0, 1], clamp);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: W / 2 - 900,
          top: CENTRO_CARTAO - 900,
          width: 1800,
          height: 1800,
          borderRadius: 900,
          background: `radial-gradient(circle, ${props.cores.fundoClaro} 0%, ${props.cores.fundoClaro}00 62%)`,
          opacity: acende * apaga,
        }}
      />
      {anel > 0 && anel < 1 && (
        <div
          style={{
            position: 'absolute',
            left: W / 2 - 330,
            top: CENTRO_CARTAO - 560,
            width: 660,
            height: 1120,
            borderRadius: 60,
            border: `4px solid ${props.cores.texto}`,
            transform: `scale(${1 + easeOut(anel) * 0.22})`,
            opacity: 0.5 * (1 - anel),
          }}
        />
      )}
    </>
  );
};

export const Produto: React.FC<{props: Props}> = ({props}) => (
  <>
    {roteiro().map((item, i) => (
      <Cartao key={i} item={item} props={props} />
    ))}
  </>
);

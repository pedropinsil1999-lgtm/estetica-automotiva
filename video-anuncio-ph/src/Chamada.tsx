import React from 'react';
import {Img, staticFile, spring, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {cracha, Props} from './config';
import {Legenda} from './Legenda';
import {T, W} from './timing';

const easeOut = Easing.out(Easing.cubic);
const easeBack = Easing.out(Easing.back(1.6));
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// O crachá do site, recortado (724 x 1717). Desenhado com 470 px de largura.
const CRACHA_W = 470;
const CRACHA_H = (1717 / 724) * CRACHA_W;
const CRACHA_TOPO = -92;

export const Chamada: React.FC<{props: Props}> = ({props}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < T.chamadaIn) return null;

  // o crachá desce pelo cordão e balança até parar
  const desce = spring({frame: f - T.chamadaIn, fps, config: {damping: 13, stiffness: 95, mass: 0.9}});
  const y = CRACHA_TOPO - (1 - desce) * (CRACHA_H + 200);
  const t = f - T.crachaPousa;
  const balanco = t > 0 && f < T.repouso ? 3.2 * Math.sin(t * 0.32) * Math.exp(-t / 13) : 0;

  const precoLinha = easeOut(interpolate(f, [T.precoIn - 6, T.precoIn + 4], [0, 1], clamp));
  const precoSobe = easeOut(interpolate(f, [T.precoIn, T.precoIn + 10], [0, 1], clamp));
  const rotulo = easeOut(interpolate(f, [T.precoIn - 6, T.precoIn + 4], [0, 1], clamp));
  const botao = easeBack(interpolate(f, [T.botaoIn, T.botaoIn + 10], [0, 1], clamp));
  const contato = easeOut(interpolate(f, [T.contatoIn, T.contatoIn + 9], [0, 1], clamp));
  // um único empurrãozinho na seta, e depois tudo para
  const seta = interpolate(f, [384, 390, 398], [0, 14, 0], clamp);

  return (
    <>
      <Img
        src={staticFile(cracha)}
        style={{
          position: 'absolute',
          left: (W - CRACHA_W) / 2,
          top: y,
          width: CRACHA_W,
          height: CRACHA_H,
          transformOrigin: '50% 0%',
          transform: `rotate(${balanco}deg)`,
          filter: 'drop-shadow(0 40px 60px rgba(0,0,0,.45))',
        }}
      />

      <Legenda
        texto={props.chamada}
        entra={T.chamadaTexto}
        y={1046}
        tamanho={84}
        cor={props.cores.texto}
        destaque={props.cores.destaque}
      />

      {/* preço: a linha abre um espaço e o valor sobe para dentro dele */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center'}}>
        <div
          style={{
            fontFamily: 'Dosis',
            fontWeight: 600,
            fontSize: 42,
            letterSpacing: '0.04em',
            color: props.cores.texto,
            opacity: 0.85 * rotulo,
            transform: `translateY(${(1 - rotulo) * 14}px)`,
          }}
        >
          {props.precoRotulo}
        </div>
        <div style={{height: 122, overflow: 'hidden', marginTop: 4}}>
          <div
            style={{
              fontFamily: '"Dela Gothic One"',
              fontSize: 108,
              lineHeight: '122px',
              color: props.cores.destaque,
              transform: `translateY(${(1 - precoSobe) * 122}px)`,
            }}
          >
            {props.preco}
          </div>
        </div>
        <div
          style={{
            margin: '2px auto 0',
            height: 4,
            borderRadius: 2,
            width: 420 * precoLinha,
            background: props.cores.destaque,
            opacity: 0.6,
          }}
        />
      </div>

      {/* botão no estilo do site ("Vamos conversar →") */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1362, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            background: props.cores.texto,
            color: props.cores.fundo,
            fontFamily: 'Inter',
            fontWeight: 600,
            fontSize: 44,
            padding: '28px 54px',
            borderRadius: 999,
            transform: `scale(${0.7 + 0.3 * botao})`,
            opacity: Math.min(1, botao * 1.4),
            boxShadow: '0 20px 50px rgba(0,0,0,.35)',
          }}
        >
          {props.botao}
          <span style={{display: 'inline-block', transform: `translateX(${seta}px)`}}>→</span>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1494,
          textAlign: 'center',
          fontFamily: 'Dosis',
          fontWeight: 600,
          fontSize: 40,
          letterSpacing: '0.03em',
          color: props.cores.texto,
          opacity: 0.9 * contato,
          transform: `translateY(${(1 - contato) * 12}px)`,
        }}
      >
        {props.contato}
      </div>
    </>
  );
};

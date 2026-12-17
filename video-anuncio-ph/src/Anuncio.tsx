import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, interpolate} from 'remotion';
import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource/dela-gothic-one/latin-ext-400.css';
import '@fontsource/great-vibes/latin-400.css';
import '@fontsource/great-vibes/latin-ext-400.css';
import '@fontsource/dosis/latin-600.css';
import '@fontsource/dosis/latin-700.css';
import '@fontsource/inter/latin-600.css';
import {Props} from './config';
import {Feed} from './Feed';
import {Brilho, Produto} from './Produto';
import {Chamada} from './Chamada';
import {Legenda} from './Legenda';
import {CENTRO_LEGENDA, T} from './timing';

const useFontes = () => {
  const [handle] = useState(() => delayRender('fontes'));
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    Promise.all(
      [
        '400 80px "Dela Gothic One"',
        '400 80px "Great Vibes"',
        '600 40px Dosis',
        '700 40px Dosis',
        '600 40px Inter',
      ].map((f) => document.fonts.load(f, 'Ação ç R$ 0123')),
    ).then(() => {
      setPronto(true);
      continueRender(handle);
    });
  }, [handle]);
  return pronto;
};

export const Anuncio: React.FC<Props> = (props) => {
  const pronto = useFontes();
  const f = useCurrentFrame();
  const {cores} = props;
  // o começo é mais escuro; a cena clareia quando o feed para
  const sombra = interpolate(f, [T.feedPara - 6, T.feedPara + 12], [0.45, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const faixa = interpolate(f, [T.feedPara, T.feedPara + 8], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  if (!pronto) return <AbsoluteFill style={{background: cores.fundo}} />;

  return (
    <AbsoluteFill style={{background: cores.fundo, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(120% 70% at 50% 45%, ${cores.fundoClaro}66 0%, ${cores.fundo} 55%, #01111b 100%)`,
        }}
      />
      <Brilho props={props} />
      <Feed />
      <AbsoluteFill style={{background: '#000', opacity: sombra}} />
      <Produto props={props} />

      {/* faixa que protege a leitura da legenda enquanto o feed passa por trás */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${cores.fundo} 0%, ${cores.fundo}F2 30%, ${cores.fundo}00 34%)`,
          opacity: faixa,
        }}
      />

      <Legenda texto={props.problema1} entra={T.problema1In} sai={T.problema2In - 6} y={CENTRO_LEGENDA} cor={cores.texto} destaque={cores.destaque} />
      <Legenda texto={props.problema2} entra={T.problema2In} sai={T.problemaOut} y={CENTRO_LEGENDA} cor={cores.texto} destaque={cores.destaque} />
      <Legenda texto={props.produto1} entra={T.produto1In} sai={T.produto2In - 7} y={CENTRO_LEGENDA - 6} cor={cores.texto} destaque={cores.destaque} />
      <Legenda texto={props.produto2} entra={T.produto2In} sai={T.produtoOut} y={CENTRO_LEGENDA} cor={cores.texto} destaque={cores.destaque} />

      <Chamada props={props} />

      {props.trilha && <Audio src={staticFile('audio/trilha.wav')} volume={props.volumeTrilha} />}
    </AbsoluteFill>
  );
};

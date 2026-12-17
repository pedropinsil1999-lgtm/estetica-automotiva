import React from 'react';
import {Composition} from 'remotion';
import {Anuncio} from './Anuncio';
import {padrao, schema} from './config';
import {DURACAO, FPS, H, W} from './timing';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Anuncio"
    component={Anuncio}
    durationInFrames={DURACAO}
    fps={FPS}
    width={W}
    height={H}
    schema={schema}
    defaultProps={padrao}
  />
);

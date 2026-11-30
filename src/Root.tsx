import React from 'react';
import {Composition, continueRender, delayRender} from 'remotion';
import '@fontsource/nunito/800.css';
import '@fontsource/nunito/900.css';
import {Episode} from './episodes/current';
import {T, msToF} from './lib/timing';

const fontHandle = typeof document !== 'undefined' ? delayRender('fonts') : 0;
if (typeof document !== 'undefined') {
  Promise.all([
    document.fonts.load('800 60px Nunito'),
    document.fonts.load('900 60px Nunito'),
  ]).then(() => continueRender(fontHandle));
}

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Episode"
      component={Episode}
      durationInFrames={msToF(T.totalMs)}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);

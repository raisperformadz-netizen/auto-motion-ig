import React from 'react';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {Audio} from '@remotion/media';
import {C, FONT} from './theme';
import {Captions} from './Captions';
import {SceneSpan, T, scenes} from './timing';
import {clamp} from './ui';

export type SceneMap = Record<string, React.FC<{s: SceneSpan}>>;

const Enter: React.FC<{children: React.ReactNode; dur: number}> = ({children}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: interpolate(f, [0, 5], [0, 1], clamp),
        scale: String(interpolate(f, [0, 8], [1.08, 1], clamp)),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Shared episode frame: background, scenes, captions, voice, sfx, handle, progress bar. */
export const Shell: React.FC<{map: SceneMap; sfx?: {at: number; file: string; vol?: number}[]}> = ({map, sfx = []}) => {
  const frame = useCurrentFrame();
  const list = scenes();
  const total = list[list.length - 1].to;
  return (
    <AbsoluteFill style={{background: C.bg, fontFamily: FONT}}>
      {list.map((s, i) => {
        const Comp = map[s.id];
        if (!Comp) return null;
        return (
          <Sequence key={i} from={s.from} durationInFrames={s.to - s.from} name={s.id}>
            <Enter dur={s.to - s.from}>
              <Comp s={s} />
            </Enter>
          </Sequence>
        );
      })}

      <Captions />

      {/* handle watermark */}
      <div
        style={{
          position: 'absolute', bottom: 150, width: '100%', textAlign: 'center',
          fontWeight: 800, fontSize: 34, color: C.ink, opacity: 0.45,
        }}
      >
        {T.handle}
      </div>

      {/* progress bar */}
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 12, width: `${(frame / total) * 100}%`, background: C.orange}} />

      {T.hasVoice && <Audio src={staticFile('episode/voice.mp3')} />}
      {list.map((s, i) => (
        <Sequence key={'w' + i} from={Math.max(0, s.from - 3)} durationInFrames={20}>
          <Audio src={staticFile('sfx/whoosh.mp3')} volume={0.35} />
        </Sequence>
      ))}
      {sfx.map((x, i) => (
        <Sequence key={'s' + i} from={x.at} durationInFrames={40}>
          <Audio src={staticFile('sfx/' + x.file)} volume={x.vol ?? 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

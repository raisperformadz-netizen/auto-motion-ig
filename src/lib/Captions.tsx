import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, FONT} from './theme';
import {T, msToF} from './timing';

const clean = (w: string) => w.replace(/[,.?!:]/g, '').toLowerCase();

/** Word-by-word captions. Caption words are revealed in step with the spoken words. */
export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const idx = T.lines.findIndex((l, i) => {
    const next = T.lines[i + 1];
    return frame >= msToF(l.startMs) - 2 && (!next || frame < msToF(next.startMs) - 2);
  });
  if (idx < 0) return null;
  const line = T.lines[idx];
  const cap = line.caption.split(' ');
  const spoken = line.words;
  const emph = new Set(line.emphasis.map(clean));
  const lineEnd = msToF(line.endMs);

  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', top: 1390}}>
      <div
        style={{
          width: 900,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 68,
          lineHeight: 1.18,
          color: C.ink,
          opacity: interpolate(frame, [lineEnd + 6, lineEnd + 12], [1, 0.0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        {cap.map((w, i) => {
          const sw = spoken[Math.min(spoken.length - 1, Math.floor((i * spoken.length) / cap.length))];
          const appear = msToF(sw ? sw.startMs : line.startMs);
          const on = frame >= appear;
          const isEm = emph.has(clean(w));
          const pop = interpolate(frame, [appear, appear + 5], [0.6, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.back(2.5)),
          });
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                margin: '0 10px',
                opacity: on ? 1 : 0.28,
                scale: String(on ? pop : 1),
                color: on && isEm ? C.orange : C.ink,
                fontWeight: isEm ? 900 : 800,
                WebkitTextStroke: '14px ' + C.white,
                paintOrder: 'stroke fill',
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

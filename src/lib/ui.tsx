import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, FONT, STROKE} from './theme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const springy = Easing.out(Easing.back(1.8));
export const smooth = Easing.bezier(0.16, 1, 0.3, 1);

/** 0→1 pop-in starting at frame f. */
export const useIn = (f: number, len = 10, ease = springy) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [f, f + len], [0, 1], {...clamp, easing: ease});
};

/** Top-left badge, e.g. "ISI KEPALA". */
export const Badge: React.FC<{text: string; at?: number}> = ({text, at = 0}) => {
  const p = useIn(at, 10);
  return (
    <div
      style={{
        position: 'absolute', left: 70, top: 150, opacity: p, translate: `${(1 - p) * -60}px 0px`,
        background: C.ink, color: C.yellow, fontFamily: FONT, fontWeight: 900, fontSize: 40,
        padding: '12px 28px', borderRadius: 16, letterSpacing: 2,
      }}
    >
      {text}
    </div>
  );
};

/** Pill label with a leader dot, placed in SVG coordinates. */
export const Label: React.FC<{x: number; y: number; text: string; at: number; color?: string}> = ({x, y, text, at, color = C.orange}) => {
  const p = useIn(at, 9);
  const w = text.length * 23 + 70;
  return (
    <g opacity={p} transform={`translate(${x} ${y}) scale(${0.5 + 0.5 * p})`}>
      <rect x={0} y={-36} width={w} height={72} rx={36} fill={C.ink} />
      <circle cx={34} cy={0} r={11} fill={color} />
      <text x={58} y={14} fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.white}>{text}</text>
    </g>
  );
};

export const S = {stroke: C.ink, strokeWidth: STROKE, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

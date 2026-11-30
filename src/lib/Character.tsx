import React from 'react';
import {C} from './theme';
import {S} from './ui';

/**
 * "Si Karbit" – the channel's recurring character (front view, head + shoulders).
 * Drawn around origin (0,0) = centre of the face. Roughly 360 wide, 420 tall.
 */
export const Character: React.FC<{
  mood?: 'neutral' | 'confused' | 'shock' | 'happy';
  lookX?: number; // -1..1 pupils
  lookY?: number;
  blink?: number; // 0..1
}> = ({mood = 'neutral', lookX = 0, lookY = 0, blink = 0}) => {
  const eyeH = 26 * (1 - blink) + 3;
  return (
    <g>
      {/* hoodie / shoulders */}
      <path d="M-200 330 Q-190 170 -60 150 L60 150 Q190 170 200 330 Z" fill={C.teal} {...S} />
      <path d="M-55 150 Q0 215 55 150" fill="none" {...S} />
      {/* neck */}
      <rect x={-38} y={95} width={76} height={70} rx={20} fill="#F2C7A5" {...S} />
      {/* head */}
      <ellipse cx={0} cy={0} rx={140} ry={150} fill="#F2C7A5" {...S} />
      {/* ears */}
      <ellipse cx={-140} cy={15} rx={24} ry={34} fill="#F2C7A5" {...S} />
      <ellipse cx={140} cy={15} rx={24} ry={34} fill="#F2C7A5" {...S} />
      {/* hair */}
      <path d="M-142 -20 Q-150 -150 -10 -158 Q140 -160 145 -30 Q90 -95 20 -88 Q-40 -120 -142 -20 Z" fill={C.ink} {...S} />
      {/* eyes */}
      {mood === 'shock' ? (
        <>
          <circle cx={-52} cy={10} r={30} fill={C.white} {...S} />
          <circle cx={52} cy={10} r={30} fill={C.white} {...S} />
          <circle cx={-52 + lookX * 10} cy={10 + lookY * 10} r={9} fill={C.ink} />
          <circle cx={52 + lookX * 10} cy={10 + lookY * 10} r={9} fill={C.ink} />
        </>
      ) : (
        <>
          <ellipse cx={-50 + lookX * 12} cy={12 + lookY * 10} rx={13} ry={eyeH / 2} fill={C.ink} />
          <ellipse cx={50 + lookX * 12} cy={12 + lookY * 10} rx={13} ry={eyeH / 2} fill={C.ink} />
        </>
      )}
      {/* brows */}
      {mood === 'confused' ? (
        <>
          <path d="M-80 -38 L-25 -28" fill="none" {...S} />
          <path d="M25 -40 L80 -52" fill="none" {...S} />
        </>
      ) : (
        <>
          <path d={mood === 'shock' ? 'M-82 -46 Q-52 -66 -22 -46' : 'M-80 -32 Q-52 -44 -24 -32'} fill="none" {...S} />
          <path d={mood === 'shock' ? 'M22 -46 Q52 -66 82 -46' : 'M24 -32 Q52 -44 80 -32'} fill="none" {...S} />
        </>
      )}
      {/* cheeks */}
      <circle cx={-88} cy={60} r={18} fill={C.pink} opacity={0.6} />
      <circle cx={88} cy={60} r={18} fill={C.pink} opacity={0.6} />
      {/* mouth */}
      {mood === 'happy' && <path d="M-45 70 Q0 115 45 70 Z" fill={C.red} {...S} />}
      {mood === 'neutral' && <path d="M-28 80 Q0 92 28 80" fill="none" {...S} />}
      {mood === 'confused' && <path d="M-30 88 Q-10 76 8 88 Q22 98 34 84" fill="none" {...S} />}
      {mood === 'shock' && <ellipse cx={0} cy={88} rx={24} ry={30} fill={C.ink} />}
    </g>
  );
};

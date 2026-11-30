import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Shell} from '../../lib/Shell';
import {Character} from '../../lib/Character';
import {Badge, Label, S, clamp, smooth, springy, useIn} from '../../lib/ui';
import {C, FONT} from '../../lib/theme';
import {SceneSpan, lineStart, scenes} from '../../lib/timing';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

/* ---------- reusable bits for this episode ---------- */

const PriceTag: React.FC<{text: string; ghost?: boolean; swing?: number; scale?: number; firstColor?: string}> = ({
  text, ghost, swing = 0, scale = 1, firstColor,
}) => {
  const w = text.length * 34 + 70;
  const digitIdx = text.search(/\d/);
  return (
    <g transform={`rotate(${swing}) scale(${scale})`}>
      <line x1={0} y1={-120} x2={0} y2={0} {...S} strokeWidth={5} strokeDasharray={ghost ? '10 10' : undefined} />
      <g transform={`translate(${-w / 2} 0)`}>
        <path
          d={`M0 40 L40 0 L${w} 0 L${w} 110 L40 110 L0 70 Z`}
          fill={ghost ? 'none' : C.yellow}
          {...S}
          strokeDasharray={ghost ? '16 12' : undefined}
          opacity={ghost ? 0.7 : 1}
        />
        <circle cx={34} cy={55} r={9} fill={ghost ? 'none' : C.bg} {...S} strokeWidth={4} />
        <text x={58} y={76} fontFamily={FONT} fontWeight={900} fontSize={56} fill={C.ink} opacity={ghost ? 0.55 : 1}>
          {firstColor && digitIdx >= 0 ? (
            <>
              {text.slice(0, digitIdx)}
              <tspan fill={firstColor}>{text[digitIdx]}</tspan>
              {text.slice(digitIdx + 1)}
            </>
          ) : (
            text
          )}
        </text>
      </g>
    </g>
  );
};

const Shirt: React.FC = () => (
  <g>
    {/* hanger */}
    <path d="M0 -250 Q0 -290 30 -290 Q55 -290 55 -265" fill="none" {...S} />
    <path d="M0 -250 L-210 -170 L210 -170 Z" fill="none" {...S} />
    {/* shirt */}
    <path
      d="M-120 -190 Q0 -140 120 -190 L280 -110 L220 20 L160 -10 L160 250 L-160 250 L-160 -10 L-220 20 L-280 -110 Z"
      fill={C.orange}
      {...S}
    />
    <path d="M-60 -175 Q0 -120 60 -175" fill="none" {...S} />
    {/* little logo */}
    <circle cx={0} cy={40} r={46} fill={C.bg} {...S} />
    <text x={0} y={58} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={C.ink}>%</text>
  </g>
);

/* ---------- scenes ---------- */

const Shop: React.FC<{s: SceneSpan}> = ({s}) => {
  const f = useCurrentFrame();
  const l1 = lineStart(s, 1);
  const l2 = lineStart(s, 2);
  const swing = Math.sin(f / 9) * 7 * Math.exp(-f / 90) + Math.sin(f / 14) * 2;
  const ghost = useIn(l1, 10);
  const coin = useIn(l2 + 6, 10);
  const q = useIn(l2, 8);
  const shirtIn = useIn(0, 14);
  return (
    <AbsoluteFill>
      <Svg>
        {/* wall pattern */}
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={i * 170 - 20} y={0} width={70} height={1300} fill={C.bg2} />
        ))}
        {/* rack */}
        <line x1={90} y1={300} x2={990} y2={300} {...S} strokeWidth={14} stroke={C.ink} />
        <g transform={`translate(540 ${560 - (1 - shirtIn) * 300}) rotate(${swing * 0.25})`}>
          <Shirt />
        </g>
        {/* tags */}
        <g transform={`translate(${interpolate(ghost, [0, 1], [760, 800])} 720)`}>
          <PriceTag text="Rp99.000" swing={swing} />
        </g>
        <g opacity={ghost} transform={`translate(260 ${interpolate(ghost, [0, 1], [640, 720])})`}>
          <PriceTag text="Rp100.000" ghost swing={-swing * 0.8} scale={0.85} />
        </g>
        {/* coin: the difference */}
        <g opacity={coin} transform={`translate(640 1060) scale(${0.4 + 0.6 * coin})`}>
          <circle r={74} fill={C.yellow} {...S} />
          <circle r={52} fill="none" {...S} strokeWidth={4} />
          <text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.ink}>1rb</text>
          <text x={0} y={-100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill={C.ink}>cuma beda</text>
        </g>
        {/* shopper peeking */}
        <g transform={`translate(200 ${interpolate(f, [4, 20], [1400, 1040], {...clamp, easing: smooth})}) scale(0.7) rotate(8)`}>
          <Character mood={f > l2 ? 'confused' : 'neutral'} lookX={0.8} lookY={-0.6} />
        </g>
        <g opacity={q} transform={`translate(390 900) scale(${q})`}>
          <circle r={58} fill={C.white} {...S} />
          <text y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={C.orange}>?</text>
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

const Head: React.FC<{s: SceneSpan}> = () => {
  const f = useCurrentFrame();
  const open = useIn(8, 14, smooth);
  const zoom = interpolate(f, [0, 60], [1, 1.12], clamp);
  return (
    <AbsoluteFill style={{background: C.bg2}}>
      <Svg>
        <g transform={`translate(540 740) scale(${1.7 * zoom})`}>
          <Character mood="neutral" lookY={-0.4} blink={f % 50 < 3 ? 1 : 0} />
          {/* cut-away lid lifting off */}
          <g transform={`translate(0 ${-open * 120}) rotate(${-open * 14})`} opacity={1 - open * 0.15}>
            <path d="M-142 -20 Q-150 -150 -10 -158 Q140 -160 145 -30 Q90 -95 20 -88 Q-40 -120 -142 -20 Z" fill={C.ink} {...S} />
          </g>
          {/* brain */}
          <g opacity={open} transform={`translate(0 -70) scale(${0.6 + 0.4 * open})`}>
            <path
              d="M-110 10 Q-130 -60 -70 -80 Q-50 -120 0 -100 Q50 -125 80 -85 Q135 -70 115 0 Q120 40 70 45 L-70 45 Q-120 45 -110 10 Z"
              fill={C.pink}
              {...S}
            />
            <path d="M-60 -60 Q-30 -40 -50 -10 M0 -95 Q-10 -50 20 -30 M60 -70 Q40 -40 70 -10 M-80 20 Q-40 10 -20 30 M20 20 Q50 0 80 25" fill="none" {...S} strokeWidth={5} />
            <g transform={`translate(0 -20) rotate(${f * 4})`}>
              <circle r={22} fill={C.yellow} {...S} strokeWidth={5} />
              {Array.from({length: 8}).map((_, i) => (
                <rect key={i} x={-6} y={-34} width={12} height={14} fill={C.yellow} {...S} strokeWidth={4} transform={`rotate(${i * 45})`} />
              ))}
            </g>
          </g>
        </g>
      </Svg>
      <Badge text="ISI KEPALA" at={6} />
    </AbsoluteFill>
  );
};

const DIG_A = ['9', '9', '.', '0', '0', '0'];
const DIG_B = ['1', '0', '0', '.', '0', '0', '0'];

const Scan: React.FC<{s: SceneSpan}> = ({s}) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((k) => lineStart(s, k));
  const showB = f >= L[3];
  const digits = showB ? DIG_B : DIG_A;
  const flip = interpolate(f, [L[3] - 4, L[3], L[3] + 6], [1, 0, 1], clamp);
  const cell = 108;
  const totalW = 110 + digits.length * cell;
  const x0 = 540 - totalW / 2;
  // eye scanning during line 0
  const scanX = interpolate(f, [L[0] + 4, L[1] - 4], [x0 + 60, x0 + totalW - 40], {...clamp, easing: smooth});
  const hiA = useIn(L[1], 8);
  const hiB = useIn(L[3] + 4, 8);
  const hi = showB ? hiB : hiA;
  // gauge needle
  const needle = interpolate(
    f,
    [L[2], L[2] + 14, L[4], L[4] + 10],
    [-90, -55, -55, 58],
    {...clamp, easing: springy},
  );
  const shake = f > L[4] + 8 && f < L[4] + 24 ? Math.sin(f * 2.2) * 5 : 0;
  const gaugeIn = useIn(L[2] - 2, 12);
  const mahal = useIn(L[4] + 12, 8);
  return (
    <AbsoluteFill style={{background: '#FFE3E8'}}>
      <Svg>
        {/* faint brain backdrop */}
        <path
          d="M-80 700 Q-120 200 300 160 Q540 20 780 160 Q1200 200 1160 700 Q1200 1150 780 1250 L300 1250 Q-120 1150 -80 700 Z"
          fill={C.pink}
          opacity={0.35}
        />
        {/* monitor */}
        <g transform={`translate(0 ${shake})`}>
          <rect x={70} y={330} width={940} height={360} rx={40} fill={C.ink} {...S} />
          <text x={540} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.ink}>LAYAR OTAK</text>
          <g transform={`translate(0 ${(1 - flip) * 40}) `} opacity={flip}>
            <text x={x0} y={560} fontFamily={FONT} fontWeight={900} fontSize={84} fill={C.grey}>Rp</text>
            {digits.map((d, i) => {
              const x = x0 + 110 + i * cell + cell / 2;
              const isFirst = i === 0;
              return (
                <g key={i}>
                  {d !== '.' && <rect x={x - 46} y={452} width={92} height={136} rx={16} fill="#2D2A40" />}
                  <text
                    x={x}
                    y={566}
                    textAnchor="middle"
                    fontFamily={FONT}
                    fontWeight={900}
                    fontSize={110}
                    fill={isFirst && hi > 0.5 ? C.yellow : C.white}
                    opacity={isFirst ? 1 : 1 - hi * 0.55}
                  >
                    {d}
                  </text>
                </g>
              );
            })}
            {/* highlight ring on first digit */}
            <circle cx={x0 + 110 + cell / 2} cy={520} r={88 * hi} fill="none" stroke={C.orange} strokeWidth={10} opacity={hi} />
          </g>
          {/* scanning eye */}
          {f < L[1] + 6 && (
            <g transform={`translate(${scanX} 760)`} opacity={interpolate(f, [L[0], L[0] + 6, L[1], L[1] + 6], [0, 1, 1, 0], clamp)}>
              <path d="M-60 0 Q0 -50 60 0 Q0 50 -60 0 Z" fill={C.white} {...S} />
              <circle r={20} fill={C.ink} />
              <path d="M0 -60 L0 -110" {...S} strokeDasharray="8 10" />
            </g>
          )}
        </g>
        <Label x={x0 + 40} y={760} text={showB ? 'angka 1 duluan' : 'dibaca duluan'} at={showB ? L[3] + 8 : L[1] + 6} />
        {/* gauge */}
        <g opacity={gaugeIn} transform={`translate(540 1180) scale(${0.7 + 0.3 * gaugeIn})`}>
          <path d="M-300 0 A300 300 0 0 1 0 -300" fill="none" stroke={C.green} strokeWidth={60} />
          <path d="M0 -300 A300 300 0 0 1 300 0" fill="none" stroke={C.red} strokeWidth={60} />
          <path d="M-330 0 A330 330 0 0 1 330 0" fill="none" {...S} strokeWidth={6} />
          <path d="M-270 0 A270 270 0 0 1 270 0" fill="none" {...S} strokeWidth={6} />
          <text x={-220} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={C.green}>puluhan rb</text>
          <text x={220} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={C.red}>ratusan rb</text>
          <g transform={`rotate(${needle + shake})`}>
            <path d="M-14 0 L0 -250 L14 0 Z" fill={C.ink} {...S} strokeWidth={4} />
          </g>
          <circle r={30} fill={C.yellow} {...S} />
        </g>
        {/* MAHAL sticker */}
        <g opacity={mahal} transform={`translate(820 920) rotate(12) scale(${0.3 + 0.7 * mahal})`}>
          <rect x={-150} y={-60} width={300} height={120} rx={24} fill={C.red} {...S} />
          <text y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={72} fill={C.white}>MAHAL!</text>
        </g>
      </Svg>
      <Badge text="GERAK LAMBAT" at={0} />
    </AbsoluteFill>
  );
};

const Stamp: React.FC<{s: SceneSpan}> = () => {
  const f = useCurrentFrame();
  const slam = interpolate(f, [4, 12], [2.2, 1], {...clamp, easing: smooth});
  const op = interpolate(f, [4, 8], [0, 1], clamp);
  const sub = useIn(18, 10);
  return (
    <AbsoluteFill style={{background: C.yellow}}>
      <Svg>
        {Array.from({length: 14}).map((_, i) => (
          <path
            key={i}
            d="M540 800 L560 -200 L520 -200 Z"
            fill={C.white}
            opacity={0.35}
            transform={`rotate(${i * (360 / 14) + f * 0.6} 540 800)`}
          />
        ))}
        <g opacity={op} transform={`translate(540 760) rotate(-6) scale(${slam})`}>
          <rect x={-420} y={-190} width={840} height={380} rx={40} fill={C.white} {...S} strokeWidth={12} />
          <text y={-30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={140} fill={C.orange}>LEFT-DIGIT</text>
          <text y={120} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={140} fill={C.ink}>EFFECT</text>
        </g>
        <g opacity={sub} transform={`translate(540 ${1060 + (1 - sub) * 30})`}>
          <text textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={52} fill={C.ink}>= efek angka paling kiri</text>
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

const TAGS = [
  {t: 'Rp49.900', x: 300, y: 420},
  {t: 'Rp199.000', x: 780, y: 520},
  {t: 'Rp9.999', x: 300, y: 860},
  {t: 'Rp1.499.000', x: 740, y: 980},
];

const Tags: React.FC<{s: SceneSpan}> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Svg>
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={i * 170 - 20} y={0} width={70} height={1300} fill={C.bg2} />
        ))}
        {TAGS.map((g, i) => {
          const at = 3 + i * 6;
          const p = interpolate(f, [at, at + 12], [0, 1], {...clamp, easing: springy});
          const sw = Math.sin((f - at) / 7) * 10 * Math.exp(-(f - at) / 40);
          return (
            <g key={i} opacity={p > 0 ? 1 : 0} transform={`translate(${g.x} ${g.y - (1 - p) * 500})`}>
              <PriceTag text={g.t} swing={sw} firstColor={C.orange} scale={0.95} />
            </g>
          );
        })}
      </Svg>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{s: SceneSpan}> = () => {
  const f = useCurrentFrame();
  const btn = useIn(10, 10);
  const tap = f > 26 && f < 34 ? 0.92 : 1;
  const followed = f >= 30;
  return (
    <AbsoluteFill style={{background: C.bg2}}>
      <Svg>
        <g transform={`translate(540 ${interpolate(f, [0, 14], [1300, 720], {...clamp, easing: smooth})}) scale(1.5)`}>
          <Character mood="happy" />
        </g>
        <g opacity={btn} transform={`translate(540 1180) scale(${(0.5 + 0.5 * btn) * tap})`}>
          <rect x={-230} y={-62} width={460} height={124} rx={62} fill={followed ? C.white : C.orange} {...S} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={followed ? C.ink : C.white}>
            {followed ? 'Following ✓' : 'Follow'}
          </text>
        </g>
        {/* tapping finger */}
        <g opacity={interpolate(f, [16, 20, 40, 46], [0, 1, 1, 0], clamp)} transform={`translate(${interpolate(f, [16, 26], [760, 620], clamp)} ${interpolate(f, [16, 26], [1360, 1230], clamp)})`}>
          <circle r={34} fill="#F2C7A5" {...S} />
          <circle r={56 * Math.max(0, (f - 27) / 10)} fill="none" stroke={C.orange} strokeWidth={6} opacity={f > 27 && f < 40 ? 1 : 0} />
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

/* ---------- episode ---------- */

export const Episode: React.FC = () => {
  const list = scenes();
  const byId = (id: string) => list.find((x) => x.id === id)!;
  const scan = byId('scan');
  const shop = byId('shop');
  const sfx = [
    {at: shop.from + lineStart(shop, 2) + 6, file: 'pop.mp3'},
    {at: scan.from + lineStart(scan, 1), file: 'pop.mp3'},
    {at: scan.from + lineStart(scan, 4) + 8, file: 'thud.mp3', vol: 0.7},
    {at: byId('stamp').from + 10, file: 'thud.mp3', vol: 0.8},
    {at: byId('stamp').from + 14, file: 'ding.mp3', vol: 0.35},
    {at: byId('outro').from + 28, file: 'pop.mp3'},
  ];
  return <Shell map={{shop: Shop, head: Head, scan: Scan, stamp: Stamp, tags: Tags, outro: Outro}} sfx={sfx} />;
};

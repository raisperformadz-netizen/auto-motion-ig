import timing from '../data/timing.json';

export type Word = {w: string; startMs: number; endMs: number};
export type Line = {
  startMs: number;
  endMs: number;
  scene: string;
  caption: string;
  emphasis: string[];
  words: Word[];
};
export type Timing = {slug: string; totalMs: number; hasVoice: boolean; handle: string; lines: Line[]};

export const T = timing as Timing;
export const FPS = 30;
export const msToF = (ms: number) => Math.round((ms / 1000) * FPS);

/** Scenes = consecutive lines sharing the same scene id. */
export type SceneSpan = {id: string; from: number; to: number; lines: Line[]};
export const scenes = (): SceneSpan[] => {
  const out: SceneSpan[] = [];
  T.lines.forEach((l, i) => {
    const prev = out[out.length - 1];
    const next = T.lines[i + 1];
    const end = next ? next.startMs : T.totalMs;
    if (prev && prev.id === l.scene) {
      prev.lines.push(l);
      prev.to = msToF(end);
    } else {
      out.push({id: l.scene, from: msToF(l.startMs), to: msToF(end), lines: [l]});
    }
  });
  return out;
};

/** Frame (relative to scene start) at which line k of the scene begins. */
export const lineStart = (s: SceneSpan, k: number) => msToF(s.lines[Math.min(k, s.lines.length - 1)].startMs) - s.from;

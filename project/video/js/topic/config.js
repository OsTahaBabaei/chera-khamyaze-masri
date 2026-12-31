// topic/config.js — timing config for «چرا خمیازه مسریه؟» (duration = voice length 47.31 s).
// Beat cuts sit on the narration pauses measured from the voice track.
export const TRANSITIONS = [
  { t0: 13.95 - 0.22, t1: 13.95 + 0.34, kind: 'feather', dir: 1 },   // B1 hook -> S1 contagious myth + theory
  { t0: 26.05 - 0.24, t1: 26.05 + 0.36, kind: 'feather', dir: -1 },  // S1 -> S2a mirror neurons
  { t0: 31.55 - 0.22, t1: 31.55 + 0.34, kind: 'feather', dir: 1 },   // S2a -> S2b familiar vs stranger
  { t0: 35.55 - 0.22, t1: 35.55 + 0.34, kind: 'feather', dir: -1 },  // S2b -> S2c empathy, not certain
  { t0: 40.20 - 0.24, t1: 40.20 + 0.38, kind: 'feather', dir: 1 },   // S2c -> B3 animals (golden)
  { t0: 44.10 - 0.22, t1: 44.10 + 0.42, kind: 'ink', dir: -1 },      // B3 -> B4 finale question (indigo night, loops to the hook)
];
// ink-wash seeds for kind:'ink' transitions (indigo night ink)
export const INK_SEEDS = [
  { x: 540, y: 900, r: 1500, delay: 0.0, seed: 2, a: 0.95, color: '#14123a' },
  { x: 260, y: 520, r: 800, delay: 0.1, seed: 5, a: 0.85, color: '#2a2668' },
  { x: 830, y: 1340, r: 840, delay: 0.12, seed: 7, a: 0.85, color: '#1c1a4c' },
];
export const INK_COLOR = '#12102e';
export const FADE_IN = 0.30, FADE_OUT = 0.14;
export const WIPE_COLORS = { core: '#fff3c9', mid: '#e9b847', edge: '#8a5a14', sparkle: '#fff3c9' };

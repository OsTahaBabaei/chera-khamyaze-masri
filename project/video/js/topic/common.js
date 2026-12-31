// topic/common.js — helpers shared by all beats of this episode (paper/tazhib layers, character placement).
import { stage, addFull } from '../style/core.js';
import { W, H, CAM_Z } from '../style/engine.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeOut, hash2 } from '../style/util.js';
import { paperBg, drawTazhibFrame, fullCanvasOf, addSticker, placeSticker, popState, smJitter, drawShamseh } from '../style/sticker.js';
import { FW, FH, FX0, FY0 } from '../style/scenery.js';
import { charSt, CHAR_H } from './chars.js';
import { inkText, textW, fitPx } from './kit.js';

// paper layer (aged paper + colour wash + optional shamseh watermark / stars)
export function addPaper(id, opt = {}) {
  return addFull(id, opt.z ?? -250, fullCanvasOf(g => paperBg(g, { base: opt.base || '#efe2c4', seed: opt.seed ?? 11, wash: opt.wash, watermark: opt.watermark || null, stars: opt.stars || 0, starSeed: opt.starSeed ?? 3, starColor: opt.starColor || '#fff3cf' })));
}
export function tazCanvas(tone = 'gold') { return fullCanvasOf(g => drawTazhibFrame(g, { tone })); }
export function addTaz(id, tone, z = -180) { return addFull(id, z, tazCanvas(tone)); }

// lazy sticker memo (stickers with text are built on first use, i.e. after fonts are ready)
export function lazy(fn) { let v = null; return () => (v || (v = fn())); }

// character layer (narrator PNG -> sticker). Returns the layer.
export function addChar(id, key, Hc = 640, z = 0) { const L = addSticker(id, charSt(key, Hc), z, { renderOrder: 6 }); L.hc = Hc; return L; }
// place character by anchor x and bottom y (design px) with optional pop-in.
// hideFrom / showAt solve the popState quirk (it returns a state for any t >= t0): the sticker stays hidden until showAt.
export function placeChar(L, x, yBottom, t, t0 = -0.3, opt = {}) {
  const { bob = 4, seed = 1, gt = 0, alpha = 1, xOff = 0, scale = 1, showAt = null } = opt;
  if (showAt != null && t < showAt) { L.mesh.visible = false; L.mat.opacity = 0; L.vis = false; return null; }
  const y = yBottom - (L.hc || L.st.H) / 2;
  const pop = popState(t, t0, { dur: opt.dur ?? 0.4, seed, rotAmp: opt.rotAmp ?? 0.1, bounce: 0.05 });
  if (!pop) { L.mesh.visible = false; L.mat.opacity = 0; return null; }
  const b = Math.sin(gt * 2.1 + seed) * bob;
  placeSticker(L, x + xOff, y + b, { scale: scale * pop.sx, rot: (opt.rot ?? 0) + pop.rot, alpha: alpha * pop.alpha });
  return pop;
}
export function hideLayer(L) { if (L) { L.mesh.visible = false; L.mat.opacity = 0; L.vis = false; } }

// generic counter: fades a sticker in with a small overshoot at t0 and out (fade) at t1
export function showWindow(t, t0, t1, fin = 0.18, fout = 0.18) {
  if (t < t0 || t > t1 + fout) return 0;
  const a = clamp((t - t0) / fin), b = clamp((t1 + fout - t) / fout);
  return Math.min(a, b);
}

// stop-motion jitter shortcut
export function sm(gt, seed = 1, amp = 1) { return smJitter(gt, seed, amp); }

// smooth-step window: 0 → 1 between a and b
export const ramp = (t, a, b) => smooth(clamp((t - a) / Math.max(1e-6, b - a)));

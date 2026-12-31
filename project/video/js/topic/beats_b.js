// topic/beats_b.js — S2c empathy, not certain; B3 chimpanzees & dogs; B4 «چند بار خمیازه کشیدی؟» (night, loops into the hook).
import { stage, beat, addFull } from '../style/core.js';
import { W, H, CAM_Z } from '../style/engine.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeInOut, easeOut, easeIn, easeOutBack, key, mix, rgba, shade, frac, hash2 } from '../style/util.js';
import { PAL, glow } from '../style/paint.js';
import { makeSticker, addSticker, placeSticker, popState, peelState, smT, smJitter, drawShamseh, SM_FPS } from '../style/sticker.js';
import { windowPlace } from './kit.js';
import { FW, FH, FX0, FY0 } from '../style/scenery.js';
import { addPaper, addTaz, lazy, addChar, placeChar, ramp, hideLayer } from './common.js';
import { charSt } from './chars.js';
import { fitPx, inkText, goldText, textW, photoCard, makeStickerFromCanvas } from './kit.js';
import { capsuleSt, plaqueTextSt, ribbonSt, stampSt, sealSt, sparkSt, burstSt, arrowSt, chipSt, cloudSt, tagSt } from './deco.js';
import { photoSt, yawnMouthSt, breathArcsSt, zzzSt, eyeSt, drawEyeGlyph, drawEarGlyph, drawThinkGlyph, drawHeartGlyph, drawFlaskGlyph, drawThermoGlyph, drawPersonGlyph, drawSnowGlyph, drawNeuronGlyph, oxygenSt, crossSt, checkSt, mirrorSt, heartSt, snowSt, digitSt, thinkBubbleSt, familiarCardSt, boardSt, BOARD } from './art.js';

function pose(t, arr) {
  let cur = null; for (const [t0, L] of arr) if (t >= t0) cur = L;
  for (const [, L] of arr) if (L !== cur) hideLayer(L);
  return cur;
}

// ============================================================================================
// S2c — «بعضی دانشمندا می‌گن به همدلی ربط داره. ولی هنوز قطعی نیست!»   warm → golden
// 35.55 – 40.20
// ============================================================================================
{
  const T = 35.55;
  const chipSci = lazy(() => chipSt(118, (g, r) => drawFlaskGlyph(g, r), { c0: '#fff6e0', c1: '#ffd9a8', rim: '#3a2410' }));
  const heart = lazy(() => heartSt(330));
  const capLink = lazy(() => capsuleSt('ربط داره!', { px: 80, fill: '#fff0e0', fill2: '#ffc0a0', rim: '#7a2a10', ink: '#8f1c16' }));
  const stampNo = lazy(() => stampSt('قطعی نیست!', { px: 104, color: '#c62828', W: 660, H: 200 }));
  const sealQ = lazy(() => sealSt('؟', { r: 112, px: 140, c0: '#3a8ad8', c1: '#1f4a86', line: '#0e2a52', ink: '#eaf4ff' }));
  const personL = lazy(() => chipSt(84, (g, r) => drawPersonGlyph(g, r, '#b0561a'), { c0: '#fff3d8', c1: '#ffcf86', rim: '#5a2a0a' }));
  const personR = lazy(() => chipSt(84, (g, r) => drawPersonGlyph(g, r, '#2a6a8a'), { c0: '#e6f4fa', c1: '#a8d0e0', rim: '#15324a' }));
  const mini = lazy(() => yawnMouthSt(150));
  const spark = lazy(() => sparkSt(84, { c: '#fff0a8', c2: '#ff9a2e', line: '#7a3a08' }));

  beat({
    id: 's2c_empathy', start: T, end: 40.20,
    build() {
      addPaper('s2c_paper', { base: '#f0e2c4', seed: 31, wash: [[0, '#c96a3a', 0.66], [0.45, '#f0a850', 0.50], [1, '#ffd884', 0.40]], watermark: [540, 800, 460, 0.10, 'gold'], stars: 14, starColor: '#fff3cf', starSeed: 6 });
      addTaz('s2c_taz', 'gold');
      this.sci = addSticker('s2c_sci', chipSci(), 26, { renderOrder: 5 });
      this.heart = addSticker('s2c_heart', heart(), 24, { renderOrder: 6 });
      this.pL = addSticker('s2c_pL', personL(), 28, { renderOrder: 6 });
      this.pR = addSticker('s2c_pR', personR(), 28, { renderOrder: 6 });
      this.mini = addSticker('s2c_mini', mini(), 30, { renderOrder: 7 });
      this.cap = addSticker('s2c_cap', capLink(), 40, { renderOrder: 8 });
      this.stamp = addSticker('s2c_stamp', stampNo(), 50, { renderOrder: 9 });
      this.q = addSticker('s2c_q', sealQ(), 52, { renderOrder: 9 });
      this.spark = addSticker('s2c_spark', spark(), 46, { renderOrder: 8 });
      this.chExplain = addChar('s2c_c_explain', 'explain', 560, 12); this.chExplain.hc = 560;
      this.chShrug = addChar('s2c_c_shrug', 'shrug', 560, 12); this.chShrug.hc = 560;
      this.chThink = addChar('s2c_c_think', 'think', 560, 12); this.chThink.hc = 560;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 4.65, u = t / D, j = smJitter(gt, 5, 1.05);
      stage.setCamera({ x: lerp(10, -12, smooth(u)) + j.dx * 0.5, y: lerp(12, -12, smooth(u)) + j.dy * 0.5, dz: lerp(0, 96, smooth(u)), zoom: lerp(1.0, 1.07, smooth(u)), roll: lerp(-0.008, 0.008, u) + j.rot * 0.3 });
      // «بعضی دانشمندا» (35.9): flask chip top-left, pops at local 0.35, stays small
      const pSc = popState(t, 0.32, { dur: 0.36, seed: 3, rotAmp: 0.3 });
      if (pSc) placeSticker(this.sci, 830 + j.dx, 430 + j.dy + Math.sin(gt * 2.2) * 5, { scale: 0.9 * pSc.sx * (1 - 0.12 * ramp(t, 1.9, 2.4)), rot: 0.06 * Math.sin(t * 3) + j.rot, alpha: pSc.alpha }); else this.sci.mesh.visible = false;
      // «همدلی» (37.24 = local 1.69): big heart center + two person chips
      const pH = popState(t, 1.69, { dur: 0.42, seed: 4, rotAmp: 0.2, bounce: 0.14 });
      if (pH) placeSticker(this.heart, 540 + j.dx, 720 + j.dy, { scale: 1.05 * pH.sx * (1 + 0.05 * Math.sin(gt * 9) * Math.exp(-(t - 1.69) * 1.2)), rot: 0.03 * Math.sin(t * 3) + j.rot, alpha: pH.alpha }); else this.heart.mesh.visible = false;
      const pPl = popState(t, 1.95, { dur: 0.34, seed: 5, rotAmp: 0.3 }); const pPr = popState(t, 2.08, { dur: 0.34, seed: 6, rotAmp: 0.3 });
      if (pPl) placeSticker(this.pL, 235 + j.dx, 760 + j.dy, { scale: 0.95 * pPl.sx, rot: -0.06 + j.rot, alpha: pPl.alpha }); else this.pL.mesh.visible = false;
      if (pPr) placeSticker(this.pR, 845 + j.dx, 760 + j.dy, { scale: 0.95 * pPr.sx, rot: 0.06 + j.rot, alpha: pPr.alpha }); else this.pR.mesh.visible = false;
      // the two people "catch" the yawn from the heart: mini mouths travel heart → left, heart → right (2.1 → 3.4)
      const ph = (t - 2.1) / 1.3;
      if (ph >= 0 && ph <= 1) { const e = ph < 0.5 ? 2 * ph * ph : 1 - Math.pow(-2 * ph + 2, 2) / 2; placeSticker(this.mini, lerp(540, 235, e) + j.dx, 640 - Math.sin(ph * Math.PI) * 120 + j.dy, { scale: 0.8, rot: -ph * 2.2, alpha: Math.sin(clamp(ph) * Math.PI) }); } else if (ph > 1 && ph < 1.5) { placeSticker(this.mini, 235 + j.dx, 660 + j.dy, { scale: 0.8 * (1.5 - ph), rot: -2.2, alpha: clamp((1.5 - ph) * 2) }); } else this.mini.mesh.visible = false;
      // «ربط داره!» capsule at 37.9 (local 2.35) under the heart
      const pC = popState(t, 2.35, { dur: 0.32, seed: 7, rotAmp: 0.35 });
      if (pC) placeSticker(this.cap, 540 + j.dx, 975 + j.dy, { scale: 0.84 * pC.sx, rot: -0.03 + j.rot, alpha: pC.alpha }); else this.cap.mesh.visible = false;
      // «ولی هنوز قطعی نیست!» (38.68 → 40.05): stamp slams at 39.35 (local 3.8) diagonal over the heart; seal؟ pops at 39.85
      const tS = 3.72;
      const pS = popState(t, tS, { dur: 0.24, seed: 8, rotAmp: 0.5, bounce: 0.16 });
      if (pS) { const land = 1 - pS.sx; placeSticker(this.stamp, 505 + j.dx + land * 26, 960 + j.dy - land * 50, { scale: 0.74 * (1.7 - 0.7 * pS.sx), rot: -0.12 + (pS.rot || 0), alpha: pS.alpha || 1 }); } else this.stamp.mesh.visible = false;
      const pQ = popState(t, 4.02, { dur: 0.3, seed: 9, rotAmp: 0.5, bounce: 0.14 });
      if (pQ) placeSticker(this.q, 860 + j.dx, 520 + j.dy + Math.sin(gt * 3) * 6, { scale: 0.95 * pQ.sx, rot: 0.2 + 0.12 * Math.sin(t * 5) + j.rot, alpha: pQ.alpha }); else this.q.mesh.visible = false;
      const pSp = popState(t, 4.06, { dur: 0.3, seed: 10, rotAmp: 0.6 });
      if (pSp) placeSticker(this.spark, 250 + j.dx, 560 + j.dy, { scale: 0.8 * pSp.sx, rot: t * 1.3, alpha: pSp.alpha }); else this.spark.mesh.visible = false;
      // narrator: explain → shrug at «ربط داره» → think at «قطعی نیست»
      const L = pose(t, [[0, this.chExplain], [3.1, this.chShrug]]);
      placeChar(L, t < 3.1 ? 300 : 845, 1772, t, t < 3.1 ? -0.2 : 3.1, { bob: 4, seed: 5, gt, scale: 0.8, dur: 0.3, rotAmp: 0.06 });
      ctx.ov.motes = { n: 40, color: '#ffe08a', speed: 1.1, seed: 21, alpha: 0.8, drift: 44 };
      ctx.ov.tint = ['#ffb45a', 0.12, 'soft-light'];
      ctx.ov.vignette = 0.46;
      ctx.ov.flash = (t > tS - 0.03 && t < tS + 0.35) ? [Math.max(0, 0.26 - (t - tS) * 0.8), '#fff3c4'] : null;
    }
  });
}

// ============================================================================================
// B3 — «شامپانزه‌ها هم می‌گیرن؛ سگ‌ها هم حتی از آدم‌ها می‌گیرن!»   golden
// 40.20 – 44.10
// ============================================================================================
{
  const T = 40.20;
  const cardChimp = lazy(() => photoSt('chimp', 600, 420, { shape: 'rect', mat: 16, caption: 'شامپانزه', capH: 76, tape: '#e9b847', tapeRot: -0.05, seed: 3 }));
  const cardDog = lazy(() => photoSt('dog1', 380, 500, { shape: 'rect', mat: 16, caption: 'سگ', capH: 76, tape: '#2aa7a0', tapeRot: 0.05, seed: 4 }));
  const cardMan = lazy(() => photoSt('ducreux', 260, 340, { shape: 'oval', mat: 14, tape: '#c62828', tapeRot: -0.06 }));
  const tagMan = lazy(() => capsuleSt('آدم‌ها', { px: 64, fill: '#fff3d8', fill2: '#ffd38a', rim: '#5a3410', ink: '#4a1e06', padX: 54 }));
  const arr = lazy(() => arrowSt({ len: 190, col: '#c62f2a', line: '#3a0a08', lw: 26, curve: 0.0 }));
  const burst = lazy(() => burstSt(7, '#ffd24a', '#ff7a3a', '#fff3c4', 18, 170));
  const mini = lazy(() => yawnMouthSt(190));
  const spark = lazy(() => sparkSt(84, { c: '#fff0a8', c2: '#ff9a2e', line: '#7a3a08' }));
  const check = lazy(() => checkSt(220, '#2f9a5a', '#0c2a16'));

  beat({
    id: 'b3_animals', start: T, end: 44.10,
    build() {
      addPaper('b3_paper', { base: '#f0e2c0', seed: 37, wash: [[0, '#b8641a', 0.72], [0.42, '#e9a030', 0.58], [0.8, '#ffd060', 0.46], [1, '#ffe9a0', 0.42]], watermark: [540, 800, 470, 0.12, 'gold'], stars: 30, starColor: '#fff6d6', starSeed: 8 });
      addTaz('b3_taz', 'gold');
      this.burst = addSticker('b3_burst', burst(), -130, { renderOrder: 0 });
      this.chimp = addSticker('b3_chimp', cardChimp(), -10, { renderOrder: 3 });
      this.dog = addSticker('b3_dog', cardDog(), 0, { renderOrder: 4 });
      this.man = addSticker('b3_man', cardMan(), 10, { renderOrder: 5 });
      this.tagMan = addSticker('b3_tagMan', tagMan(), 30, { renderOrder: 6 });
      this.arr = addSticker('b3_arr', arr(), 36, { renderOrder: 7 });
      this.mini = addSticker('b3_mini', mini(), 40, { renderOrder: 8 });
      this.spark = addSticker('b3_spark', spark(), 46, { renderOrder: 8 });
      this.chPoint = addChar('b3_c_point', 'point', 560, 12); this.chPoint.hc = 560;
      this.chSurprise = addChar('b3_c_surprise', 'surprise', 560, 12); this.chSurprise.hc = 560;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 3.9, u = t / D, j = smJitter(gt, 6, 1.05);
      stage.setCamera({ x: lerp(-12, 12, smooth(u)) + j.dx * 0.5, y: lerp(10, -14, smooth(u)) + j.dy * 0.5, dz: lerp(0, 100, smooth(u)), zoom: lerp(1.0, 1.08, smooth(u)), roll: lerp(0.008, -0.008, u) + j.rot * 0.3 });
      // burst behind everything at the start (golden pop on cut)
      const pB = popState(t, -0.05, { dur: 0.5, seed: 2, rotAmp: 0.1 });
      placeSticker(this.burst, 560 + j.dx, 760 + j.dy, { scale: 1.5 * (pB ? pB.sx : 1) * (1 + 0.04 * Math.sin(gt * 3)), rot: t * 0.25, alpha: 0.9 * clamp(t / 0.15) });
      // chimp card: pops at 40.5 (local 0.3), stays; shifts up-left when the dog arrives
      const pC = popState(t, 0.3, { dur: 0.42, seed: 3, rotAmp: 0.2, bounce: 0.1 });
      const sh = ramp(t, 1.5, 1.85);
      if (pC) placeSticker(this.chimp, lerp(540, 330, sh) + j.dx, lerp(760, 560, sh) + j.dy, { scale: lerp(1.0, 0.8, sh) * pC.sx, rot: lerp(-0.03, -0.07, sh) + 0.012 * Math.sin(t * 2.2) + j.rot, alpha: pC.alpha }); else this.chimp.mesh.visible = false;
      // yawn mouth hops off the chimp (1.0 → 1.45)
      const ph1 = (t - 0.95) / 0.5;
      if (ph1 >= 0 && ph1 <= 1) placeSticker(this.mini, 540 + 250 * ramp(t, 1.5, 1.85) * 0 + 300 * (t > 1.5 ? -0.6 * sh : 0) + 120 * ph1 + j.dx, 620 - Math.sin(ph1 * Math.PI) * 120 + j.dy, { scale: 0.8 * (0.6 + 0.4 * Math.sin(ph1 * Math.PI)), rot: ph1 * 2.5, alpha: Math.sin(clamp(ph1) * Math.PI) + 0.1 });
      else if (t > 1.45 && t < 2.4) placeSticker(this.mini, 640 + j.dx, 600 - (t - 1.45) * 40 + j.dy, { scale: 0.8, rot: 2.5 + 0.2 * Math.sin(t * 9), alpha: clamp((2.4 - t) / 0.3) });
      else { /* reused below for the dog hop */ }
      // dog card: pops at 41.76 (local 1.56) on the right
      const pD = popState(t, 1.56, { dur: 0.4, seed: 4, rotAmp: 0.22, bounce: 0.1 });
      if (pD) placeSticker(this.dog, 790 + j.dx, 820 + j.dy + Math.sin(gt * 2) * 5, { scale: 0.98 * pD.sx, rot: 0.04 + 0.012 * Math.sin(t * 2.4 + 1) + j.rot, alpha: pD.alpha }); else this.dog.mesh.visible = false;
      // «آدم‌ها» oval portrait pops at 42.78 (local 2.58) left-middle + tag + arrow to the dog
      const pM = popState(t, 2.58, { dur: 0.38, seed: 5, rotAmp: 0.22, bounce: 0.1 });
      if (pM) placeSticker(this.man, 250 + j.dx, 870 + j.dy, { scale: 0.98 * pM.sx, rot: -0.06 + j.rot, alpha: pM.alpha }); else this.man.mesh.visible = false;
      const pT = popState(t, 2.72, { dur: 0.32, seed: 6, rotAmp: 0.3 });
      if (pT) placeSticker(this.tagMan, 250 + j.dx, 1130 + j.dy, { scale: 0.9 * pT.sx, rot: -0.04 + j.rot, alpha: pT.alpha }); else this.tagMan.mesh.visible = false;
      const pA = popState(t, 2.95, { dur: 0.3, seed: 7, rotAmp: 0.12 });
      if (pA) placeSticker(this.arr, 480 + j.dx + Math.sin(t * 7) * 8, 880 + j.dy, { scale: 0.9 * pA.sx, rot: 0.0, alpha: pA.alpha }); else this.arr.mesh.visible = false;
      // the yawn hops from the man to the dog at 43.3 (local 3.1): bounce along the arrow
      const ph2 = (t - 3.05) / 0.42;
      if (ph2 >= 0 && ph2 <= 1) {
        const e = ph2 < 0.5 ? 2 * ph2 * ph2 : 1 - Math.pow(-2 * ph2 + 2, 2) / 2;
        placeSticker(this.mini, lerp(330, 790, e) + j.dx, lerp(760, 870, e) - Math.sin(ph2 * Math.PI) * 110 + j.dy, { scale: 0.86 * (0.7 + 0.3 * Math.sin(ph2 * Math.PI)), rot: -0.5 + ph2 * 1.4, alpha: 1 });
      } else if (t > 3.47) {
        // lands on the dog and puffs out («می‌گیرن!»)
        placeSticker(this.mini, 790 + j.dx, 610 + j.dy, { scale: 0.95 + 0.08 * Math.sin(gt * 14), rot: 0.05 * Math.sin(gt * 11), alpha: 1 });
        placeSticker(this.spark, 930 + j.dx, 560 + j.dy, { scale: 0.9 * (0.7 + 0.3 * Math.abs(Math.sin(gt * 8))), rot: gt * 1.3, alpha: clamp((t - 3.47) / 0.15) });
      } else if (t <= 3.05 && t >= 2.4) { placeSticker(this.mini, 250 + j.dx, 780 + j.dy, { scale: 0.8 + 0.08 * Math.sin(gt * 13), rot: 0.06 * Math.sin(gt * 10), alpha: (pM ? pM.alpha : 0) * ramp(t, 2.4, 2.6) }); }
      else this.mini.mesh.visible = false;
      // narrator: point → surprise at 42.86
      const L = pose(t, [[0, this.chPoint], [2.66, this.chSurprise]]);
      placeChar(L, t < 2.66 ? 190 : 870, 1772, t, t < 2.66 ? -0.2 : 2.66, { bob: 4, seed: 6, gt, scale: 0.8, dur: 0.3, rotAmp: 0.08 });
      ctx.ov.motes = { n: 56, color: '#ffe27a', speed: 1.3, seed: 31, alpha: 0.9, drift: 56, size: [1.5, 5] };
      ctx.ov.tint = ['#ffb84a', 0.14, 'soft-light'];
      ctx.ov.vignette = 0.46;
      ctx.ov.flash = t < 0.3 ? [Math.max(0, 0.35 - t * 1.2), '#fff3c4'] : ((t > 3.45 && t < 3.75) ? [Math.max(0, 0.2 - (t - 3.45) * 0.8), '#fff3c4'] : null);
    }
  });
}

// ============================================================================================
// B4 — «حالا راستشو بگو: تا اینجای ویدئو چند بار خمیازه کشیدی؟»  night indigo; the counter returns as «؟؟», then resets to ۰۰ → loops into B1
// 44.10 – 47.31
// ============================================================================================
{
  const T = 44.10;
  const eye = lazy(() => eyeSt(440));
  const capAsk = lazy(() => capsuleSt('راستشو بگو!', { px: 86, fill: '#fff0c8', fill2: '#ffc86a', rim: '#7a3a10', ink: '#4a1e06' }));
  const board = lazy(() => boardSt());
  const q0 = lazy(() => digitSt('؟', 300, 420)); const q1 = lazy(() => digitSt('؟', 300, 420));
  const z0 = lazy(() => digitSt('۰', 300, 420));
  const sealQ = lazy(() => sealSt('؟', { r: 118, px: 150, c0: '#3a8ad8', c1: '#1f4a86', line: '#0e2a52', ink: '#eaf4ff' }));
  const mouth = lazy(() => yawnMouthSt(520));
  const arcs = lazy(() => breathArcsSt({ col: '#ffe9a8', line: '#5a3410' }));
  const zz = lazy(() => zzzSt());
  // eased helper
  const R = 190;

  beat({
    id: 'b4_finale', start: T, end: 47.31,
    build() {
      addPaper('b4_paper', { base: '#e6e2d6', seed: 41, wash: [[0, '#141a4e', 0.86], [0.42, '#25407e', 0.66], [1, '#3f78b0', 0.5]], watermark: [540, 860, 450, 0.09, 'cold'], stars: 110, starColor: '#fff3cf', starSeed: 5 });
      addTaz('b4_taz', 'cold');
      // the clock + its hands (same as B1 opening → the loop closes seamlessly)
      this.clock = addSticker('b4_clock', clockFace(), -140, { renderOrder: 0 });
      this.hh = addSticker('b4_hh', clockHand(96, 22, '#151a44', '#0a0d2a'), -138, { renderOrder: 1 });
      this.hm = addSticker('b4_hm', clockHand(140, 16, '#2a2f6a', '#0a0d2a'), -137, { renderOrder: 1 });
      this.board = addSticker('b4_board', board(), 30, { renderOrder: 4 });
      this.q0 = addSticker('b4_q0', q0(), 44, { renderOrder: 5 }); this.q1 = addSticker('b4_q1', q1(), 44, { renderOrder: 5 });
      this.z0 = addSticker('b4_z0', z0(), 44, { renderOrder: 5 });
      this.eye = addSticker('b4_eye', eye(), 20, { renderOrder: 6 });
      this.cap = addSticker('b4_cap', capAsk(), 40, { renderOrder: 7 });
      this.seal = addSticker('b4_seal', sealQ(), 50, { renderOrder: 8 });
      this.mouth = addSticker('b4_mouth', mouth(), 14, { renderOrder: 6 });
      this.arcL = addSticker('b4_arcL', arcs(), 16, { renderOrder: 7 });
      this.arcR = addSticker('b4_arcR', arcs(), 16, { renderOrder: 7 });
      this.zz = addSticker('b4_zz', zz(), 30, { renderOrder: 7 });
      this.chPoint = addChar('b4_c_point', 'point', 600, 12); this.chPoint.hc = 600;
      this.chSmug = addChar('b4_c_smug', 'smug', 600, 12); this.chSmug.hc = 600;
      this.chBored = addChar('b4_c_bored', 'bored', 600, 12); this.chBored.hc = 600;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 47.31 - T, u = t / D, j = smJitter(gt, 7, 1.05);
      stage.setCamera({ x: lerp(0, 10, smooth(u)) + j.dx * 0.5, y: lerp(0, 14, smooth(u)) + j.dy * 0.5, dz: lerp(0, 80, smooth(u)), zoom: lerp(1.0, 1.05, smooth(u)), roll: lerp(-0.008, -0.010, u) + j.rot * 0.3 });
      const tLoop = 46.86;            // the hand-off: ask → sleepy reset (matches B1 frame 0)
      const ask = 1 - ramp(t, tLoop, tLoop + 0.22);  // 1 during the question, 0 at the loop end
      // ---- question elements (local 0.2 → 46.86)
      const pE = popState(t, 0.18, { dur: 0.4, seed: 3, rotAmp: 0.25, bounce: 0.1 });
      if (pE) { const blink = (Math.floor((t - 0.2) * 1.4) % 3 === 2) && frac((t - 0.2) * 1.4) < 0.13 ? 0.12 : 1; placeSticker(this.eye, 780 + j.dx, 575 + j.dy, { scale: 0.82 * pE.sx, sx: 0.82 * pE.sx, sy: 0.82 * pE.sx * blink, rot: 0.06 + j.rot, alpha: pE.alpha * ask }); } else this.eye.mesh.visible = false;
      const pC = popState(t, 0.26, { dur: 0.34, seed: 4, rotAmp: 0.3 });
      if (pC) placeSticker(this.cap, 270 + j.dx, 860 + j.dy, { scale: 0.88 * pC.sx, rot: -0.05 + j.rot, alpha: pC.alpha * ask }); else this.cap.mesh.visible = false;
      // counter board returns (45.5 = local 1.4) with «؟ ؟» in its windows
      const pB = popState(t, 1.4, { dur: 0.4, seed: 5, rotAmp: 0.14, bounce: 0.12 });
      const resetFlip = flip2(t, tLoop, 0.2);
      if (pB) {
        const shake = (t > 2.2 && t < 2.9) ? Math.exp(-(t - 2.2) * 7) * 9 : 0;
        const bx = 572 + j.dx + Math.sin(gt * 52) * shake, by = 330 + j.dy + Math.cos(gt * 47) * shake * 0.6;
        placeSticker(this.board, bx, by, { scale: 0.86 * pB.sx, rot: -0.02 + j.rot, alpha: pB.alpha });
        // «؟» digits until the reset, then «۰» in the left window
        placeSticker(this.q0, bx - BOARD.dX * 0.86 * 0.8, by + BOARD.dY * 0.8 * 0.86, { scale: 0.86, sx: 0.66 * 0.72, sy: 0.66 * 0.72, rot: j.rot, alpha: pB.alpha * (1 - resetFlip) });
        placeSticker(this.q1, bx + BOARD.dX * 0.86 * 0.8, by + BOARD.dY * 0.8 * 0.86, { scale: 0.86, sx: 0.66 * 0.72, sy: 0.66 * 0.72, rot: j.rot, alpha: pB.alpha * (1 - resetFlip) });
        if (resetFlip > 0) placeSticker(this.z0, bx - BOARD.dX * 0.86 * 0.8, by + BOARD.dY * 0.8 * 0.86, { scale: 0.86, sx: 0.66 * 0.72, sy: 0.66 * 0.72 * resetFlip, rot: j.rot, alpha: pB.alpha * resetFlip });
      } else { this.board.mesh.visible = false; this.q0.mesh.visible = false; this.q1.mesh.visible = false; this.z0.mesh.visible = false; }
      // «؟» wax seal + big yawn mouth at 46.34 (local 2.24)
      const pS = popState(t, 1.0, { dur: 0.32, seed: 6, rotAmp: 0.5, bounce: 0.14 });
      if (pS) placeSticker(this.seal, 190 + j.dx, 560 + j.dy + Math.sin(gt * 3.2) * 6, { scale: 0.95 * pS.sx * (1 + 0.04 * Math.sin(gt * 8)), rot: 0.16 + 0.1 * Math.sin(t * 5) + j.rot, alpha: pS.alpha * ask }); else this.seal.mesh.visible = false;
      const pM = popState(t, 2.24, { dur: 0.34, seed: 7, rotAmp: 0.2, bounce: 0.1 });
      const open = 0.5 + 0.5 * Math.sin(clamp((t - 2.24) / 0.9) * Math.PI) + 0.45 * ramp(t, 2.24, 2.5) * (1 - ramp(t, 2.9, 3.1));
      if (pM) placeSticker(this.mouth, 500 + j.dx, 1050 + j.dy, { scale: 1.0 * pM.sx, sy: 1.0 * pM.sx * (0.5 + 0.5 * clamp(0.6 + 0.4 * Math.sin(gt * 9))), rot: 0.03 * Math.sin(t * 3) + j.rot, alpha: pM.alpha * ask }); else this.mouth.mesh.visible = false;
      const arcA = ask * clamp((t - 2.3) / 0.2) * (0.7 + 0.3 * Math.sin(gt * 12));
      placeSticker(this.arcR, 850 + j.dx, 1045 + j.dy, { scale: 0.9, rot: 0, alpha: arcA });
      placeSticker(this.arcL, 155 + j.dx, 1045 + j.dy, { scale: -0.9, rot: 0, alpha: arcA });
      // ---- loop hand-off (46.86 → end): clock + zzz + bored narrator = B1's opening frame
      const lv = ramp(t, tLoop - 0.06, tLoop + 0.16);
      const cx = 200 + j.dx, cy = 590 + j.dy;
      placeSticker(this.clock, cx, cy, { scale: 0.74 * (0.6 + 0.4 * lv), rot: j.rot, alpha: lv });
      placeSticker(this.hh, cx, cy, { scale: 0.74 * (0.6 + 0.4 * lv), rot: 1.1 + (t - T) * 0.9 + j.rot, alpha: lv });
      placeSticker(this.hm, cx, cy, { scale: 0.74 * (0.6 + 0.4 * lv), rot: -0.4 + (t - T) * 3.6 + j.rot, alpha: lv });
      const pZ = popState(t, tLoop + 0.02, { dur: 0.36, seed: 9, rotAmp: 0.3 });
      if (pZ) placeSticker(this.zz, 300 + j.dx + Math.sin(t * 2) * 6, 380 + j.dy, { scale: 0.8 * pZ.sx, rot: 0.08 * Math.sin(t * 2.2) + j.rot, alpha: pZ.alpha }); else this.zz.mesh.visible = false;
      // narrator: point (the question) → smug → bored (loop pose at bottom-left)
      const L = pose(t, [[0, this.chPoint], [2.24, this.chSmug], [tLoop, this.chBored]]);
      const xN = t >= tLoop ? lerp(520, 200, easeOut(clamp((t - tLoop) / 0.2))) : 520;
      const t0N = t < 2.24 ? -0.2 : (t < tLoop ? 2.24 : tLoop);
      placeChar(L, xN, t >= tLoop ? 1772 : 1772, t, t0N, { bob: 4, seed: 7, gt, scale: 0.86, dur: 0.3, rotAmp: 0.07 });
      // overlays: starry night → B1's opening look
      ctx.ov.snow = { n: 34, density: 0.7, alpha: 0.55, size: [1.5, 5], wind: -40, fall: 110, seed: 51 };
      ctx.ov.bokeh = { color: '#cfe6ff', n: 14, alpha: 0.22, t: gt, seed: 3 };
      ctx.ov.tint = ['#1b3a86', 0.36, 'soft-light'];
      ctx.ov.vignette = 0.56;
    }
  });
  function flip2(t, tChange, dur) {
    const a = ramp(t, tChange, tChange + dur * 0.45);
    return a;
  }
  function clockFace() {
    const c = makeCanvas(R * 2 + 40, R * 2 + 40), g = c.getContext('2d'); g.translate(R + 20, R + 20);
    g.beginPath(); g.arc(0, 0, R, 0, 7); const rim = g.createLinearGradient(-R, -R, R, R); rim.addColorStop(0, '#2a2f6a'); rim.addColorStop(0.5, '#151a44'); rim.addColorStop(1, '#2a2f6a'); g.fillStyle = rim; g.fill(); g.lineWidth = 7; g.strokeStyle = '#e9b847'; g.stroke();
    g.beginPath(); g.arc(0, 0, R - 26, 0, 7); const fg = g.createRadialGradient(-40, -50, 20, 0, 0, R); fg.addColorStop(0, '#fff9e6'); fg.addColorStop(1, '#f0dfb4'); g.fillStyle = fg; g.fill(); g.lineWidth = 5; g.strokeStyle = '#3a2410'; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * (R - 44), Math.sin(a) * (R - 44)); g.lineTo(Math.cos(a) * (R - (i % 3 === 0 ? 72 : 58)), Math.sin(a) * (R - (i % 3 === 0 ? 72 : 58))); g.lineWidth = i % 3 === 0 ? 12 : 6; g.lineCap = 'round'; g.strokeStyle = i % 3 === 0 ? '#c9831f' : '#5a3a1a'; g.stroke(); }
    g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fillStyle = '#e9b847'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#3a2410'; g.stroke();
    return makeStickerFromCanvas(c, { outline: 14, blur: 24, offsetY: 14, doubleOutline: 5 });
  }
  function clockHand(len, wid, col, line) {
    const Wc = 60, Hc = len + 50;
    return makeSticker(Wc, Hc, g => {
      g.beginPath(); g.moveTo(-wid / 2, 24); g.lineTo(-wid * 0.32, -len); g.lineTo(wid * 0.32, -len); g.lineTo(wid / 2, 24); g.closePath();
      g.fillStyle = col; g.fill(); g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = line; g.stroke();
    }, { ax: Wc / 2, ay: Hc - 25, outline: 7, blur: 12, offsetY: 8, doubleOutline: 0 });
  }
}

// topic/beats_a.js — B1 hook + counter, B2 contagious & O2 myth & cooling theory, S2a mirror neurons, S2b familiar > stranger.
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

// ---------- shared helpers ----------
// show the pose whose start time <= t (latest), hide the rest
function pose(t, arr) {
  let cur = null; for (const [t0, L] of arr) if (t >= t0) cur = L;
  for (const [, L] of arr) if (L !== cur) hideLayer(L);
  return cur;
}
// digit flip state for the counter windows: returns [oldAlpha, oldSy, newAlpha, newSy] for a change at tChange
function flip(t, tChange, dur = 0.22) {
  const u = clamp((t - tChange) / dur);
  if (u <= 0) return [1, 1, 0, 0.2];
  if (u < 0.5) return [1, 1 - smooth(u * 2), 0, 0.2];
  return [0, 0.2, 1, 0.2 + 0.8 * easeOutBack((u - 0.5) * 2)];
}
// gold clock face (static part); hands are separate stickers rotating around the centre
function clockFaceSt() {
  const R = 190;
  const c = makeCanvas(R * 2 + 40, R * 2 + 40), g = c.getContext('2d'); g.translate(R + 20, R + 20);
  g.beginPath(); g.arc(0, 0, R, 0, 7); const rim = g.createLinearGradient(-R, -R, R, R); rim.addColorStop(0, '#2a2f6a'); rim.addColorStop(0.5, '#151a44'); rim.addColorStop(1, '#2a2f6a'); g.fillStyle = rim; g.fill(); g.lineWidth = 7; g.strokeStyle = '#e9b847'; g.stroke();
  g.beginPath(); g.arc(0, 0, R - 26, 0, 7); const fg = g.createRadialGradient(-40, -50, 20, 0, 0, R); fg.addColorStop(0, '#fff9e6'); fg.addColorStop(1, '#f0dfb4'); g.fillStyle = fg; g.fill(); g.lineWidth = 5; g.strokeStyle = '#3a2410'; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * (R - 44), Math.sin(a) * (R - 44)); g.lineTo(Math.cos(a) * (R - (i % 3 === 0 ? 72 : 58)), Math.sin(a) * (R - (i % 3 === 0 ? 72 : 58))); g.lineWidth = i % 3 === 0 ? 12 : 6; g.lineCap = 'round'; g.strokeStyle = i % 3 === 0 ? '#c9831f' : '#5a3a1a'; g.stroke(); }
  g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fillStyle = '#e9b847'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#3a2410'; g.stroke();
  return makeStickerFromCanvas(c, { outline: 14, blur: 24, offsetY: 14, doubleOutline: 5 });
}
function clockHandSt(len, wid, col, line) {
  const Wc = 60, Hc = len + 50;
  return makeSticker(Wc, Hc, g => {
    g.beginPath(); g.moveTo(-wid / 2, 24); g.lineTo(-wid * 0.32, -len); g.lineTo(wid * 0.32, -len); g.lineTo(wid / 2, 24); g.closePath();
    g.fillStyle = col; g.fill(); g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = line; g.stroke();
  }, { ax: Wc / 2, ay: Hc - 25, outline: 7, blur: 12, offsetY: 8, doubleOutline: 0 });
}

// ============================================================================================
// B1 — HOOK: midnight, the narrator yawns; counter 0 → 1; then seeing / hearing / thinking all set it off; the counter runs to 6
// 0.00 – 13.95   (sleepy indigo → cool blue)
// ============================================================================================
{
  const clock = lazy(() => clockFaceSt());
  const handH = lazy(() => clockHandSt(96, 22, '#151a44', '#0a0d2a'));
  const handM = lazy(() => clockHandSt(140, 16, '#2a2f6a', '#0a0d2a'));
  const mouth = lazy(() => yawnMouthSt(560));
  const arcs = lazy(() => breathArcsSt({ col: '#ffe9a8', line: '#5a3410' }));
  const zz = lazy(() => zzzSt());
  const bubble = lazy(() => thinkBubbleSt());
  const eye = lazy(() => eyeSt(420));
  const earChip = lazy(() => chipSt(112, (g, r) => drawEarGlyph(g, r), { c0: '#fff6e0', c1: '#ffd9a8', rim: '#3a2410' }));
  const board = lazy(() => boardSt());
  const d0 = lazy(() => digitSt('۰', 300, 420)); const d1 = lazy(() => digitSt('۱', 300, 420)); const d2 = lazy(() => digitSt('۲', 300, 420));
  const d3 = lazy(() => digitSt('۳', 300, 420)); const d4 = lazy(() => digitSt('۴', 300, 420)); const d5 = lazy(() => digitSt('۵', 300, 420)); const d6 = lazy(() => digitSt('۶', 300, 420));
  const DIG = [d0, d1, d2, d3, d4, d5, d6];
  const spark = lazy(() => sparkSt(86, { c: '#ffe27a', c2: '#ff9a2e', line: '#7a3a08' }));
  const miniMouth = lazy(() => yawnMouthSt(210));
  const capHold = lazy(() => capsuleSt('جلوی خودتو بگیر!', { px: 66, fill: '#fff3d8', fill2: '#ffd38a', rim: '#7a3a10', ink: '#4a1e06' }));
  // counter increments (global times): yawn starts, «خمیازه» #2, دیدنش, شنیدنش, فکر کردن, بندازه
  const INC = [3.10, 7.42, 9.66, 10.42, 11.68, 12.62];

  beat({
    id: 'b1_hook', start: 0.0, end: 13.95,
    build() {
      addPaper('b1_paper', { base: '#e8e4d8', seed: 11, wash: [[0, '#141a4e', 0.84], [0.42, '#25407e', 0.66], [1, '#4a86b8', 0.46]], watermark: [540, 860, 450, 0.09, 'cold'], stars: 90, starColor: '#fff3cf', starSeed: 5 });
      addTaz('b1_taz', 'cold');
      this.clock = addSticker('b1_clock', clock(), -140, { renderOrder: 0 });
      this.hh = addSticker('b1_hh', handH(), -138, { renderOrder: 1 });
      this.hm = addSticker('b1_hm', handM(), -137, { renderOrder: 1 });
      this.board = addSticker('b1_board', board(), 30, { renderOrder: 4 });
      this.dig = DIG.map((f, i) => addSticker('b1_dig' + i, f(), 52, { renderOrder: 5 }));
      this.mouth = addSticker('b1_mouth', mouth(), -20, { renderOrder: 2 });
      this.zz = addSticker('b1_zz', zz(), 30, { renderOrder: 5 });
      this.arcL = addSticker('b1_arcL', arcs(), -16, { renderOrder: 3 });
      this.arcR = addSticker('b1_arcR', arcs(), -16, { renderOrder: 3 });
      this.bubble = addSticker('b1_bubble', bubble(), -10, { renderOrder: 3 });
      this.eye = addSticker('b1_eye', eye(), 20, { renderOrder: 6 });
      this.ear = addSticker('b1_ear', earChip(), 20, { renderOrder: 6 });
      this.sparks = [0, 1, 2].map(i => addSticker('b1_spark' + i, spark(), 60, { renderOrder: 7 }));
      this.minis = [0, 1, 2, 3].map(i => addSticker('b1_mini' + i, miniMouth(), 26 + i, { renderOrder: 6 }));
      this.capHold = addSticker('b1_capHold', capHold(), 30, { renderOrder: 7 });
      this.chBored = addChar('b1_c_bored', 'bored', 600, 12); this.chBored.hc = 600;
      this.chSmug = addChar('b1_c_smug', 'smug', 600, 12); this.chSmug.hc = 600;
      this.chPoint = addChar('b1_c_point', 'point', 600, 12); this.chPoint.hc = 600;
      this.chExplain = addChar('b1_c_explain', 'explain', 600, 12); this.chExplain.hc = 600;
      this.chThink = addChar('b1_c_think', 'think', 600, 12); this.chThink.hc = 600;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 13.95, u = t / D, j = smJitter(gt, 1, 1.05);
      const cold = smooth(clamp(t / 13.5)); // midnight indigo → cool blue as we go
      stage.setCamera({ x: lerp(14, -12, smooth(u)) + j.dx * 0.5, y: lerp(18, -14, smooth(u)) + j.dy * 0.5, dz: lerp(0, 110, smooth(u)), zoom: lerp(1.0, 1.07, smooth(u)), roll: lerp(-0.012, 0.008, u) + j.rot * 0.3 });
      // ---- clock (top-left), keeps ticking fast: hands spin slowly
      const clk = popState(t, -0.12, { dur: 0.42, seed: 3, rotAmp: 0.08 });
      const cx = 190 + j.dx, cy = 640 + j.dy;
      placeSticker(this.clock, cx, cy, { scale: 0.74 * clk.sx, rot: j.rot + clk.rot, alpha: clk.alpha });
      placeSticker(this.hh, cx, cy, { scale: 0.74 * clk.sx, rot: t * 0.9 + 1.1 + j.rot, alpha: clk.alpha });
      placeSticker(this.hm, cx, cy, { scale: 0.74 * clk.sx, rot: t * 3.6 - 0.4 + j.rot, alpha: clk.alpha });
      // ---- counter board (top-right): count increments
      const pb = popState(t, -0.05, { dur: 0.42, seed: 8, rotAmp: 0.10 });
      let n = 0; for (const ti of INC) if (t >= ti) n++;
      const punch = INC.reduce((a, ti) => { const dt = t - ti; return dt >= 0 && dt < 0.32 ? Math.max(a, Math.exp(-dt * 9)) : a; }, 0);
      const bx = 560, by = 300 - lerp(0, 14, smooth(u)) + j.dy;
      placeSticker(this.board, bx, by, { scale: 0.86 * pb.sx * (1 + 0.045 * punch), rot: -0.015 + j.rot + pb.rot, alpha: pb.alpha });
      // digits: old digit squashes out, new pops in (flip); Persian numbers read left→right: tens window on the left, ones on the right
      // draw digits sequentially (both windows) — simpler robust approach below
      const drawWin = (dx, kOld, kNew, tChange, baseAlpha) => {
        const BS = 0.86, DY = by + BOARD.dY * BS, DX = dx * BS;
        if (kNew == null) { const L = this.dig[kOld]; if (baseAlpha <= 0.01) { L.mesh.visible = false; return; } placeSticker(L, bx + DX, DY, { scale: BS, sx: 0.7 * BS, sy: 0.7 * BS, rot: j.rot, alpha: baseAlpha }); return; }
        const [oa, osy, na, nsy] = flip(t, tChange, 0.24);
        const Lo = this.dig[kOld], Ln = this.dig[kNew];
        if (oa > 0.01 && baseAlpha > 0.01) placeSticker(Lo, bx + DX, DY, { scale: BS, sx: 0.7 * BS, sy: 0.7 * BS * osy, rot: j.rot, alpha: oa * baseAlpha }); else Lo.mesh.visible = false;
        if (na > 0.01 && baseAlpha > 0.01) placeSticker(Ln, bx + DX, DY, { scale: BS, sx: 0.7 * BS, sy: 0.7 * BS * nsy, rot: j.rot, alpha: na * baseAlpha }); else Ln.mesh.visible = false;
      };
      // reset all digits hidden, then draw the two windows
      for (const L of this.dig) { L.mesh.visible = false; L.mat.opacity = 0; }
      const ones = n; // 0..6 (single digit)
      if (n === 0) { drawWin(-BOARD.dX * 0.8, 0, null, 0, pb.alpha); drawWin(BOARD.dX * 0.8, 0, null, 0, pb.alpha); }
      else {
        // tens stays ۰ (right window in RTL number? Persian two-digit: tens on the left visually? In Persian numbers are written left-to-right: tens window left, ones right)
        drawWin(-BOARD.dX * 0.8, 0, null, 0, pb.alpha);
        drawWin(BOARD.dX * 0.8, ones - 1, ones, INC[ones - 1], pb.alpha);
      }
      // sparks on increments
      this.sparks.forEach((L, i) => {
        const dt = t - INC[(n - 1 - i + INC.length) % INC.length]; // recent increments
        const ti = INC[n - 1 - i];
        if (n - 1 - i < 0 || ti == null) { L.mesh.visible = false; return; }
        const d = t - ti; const k = Math.floor(d / 0.5); const ph = d - k * 0.5; // re-pop 2x per increment
        if (d > 0.95) { L.mesh.visible = false; return; }
        const ang = -0.5 + i * 0.9 + k * 1.3; const R = 80 + ph * 220;
        const sx = bx + Math.cos(ang) * (R * 0.6 + 60) + 230, sy = by + Math.sin(ang) * R * 0.55;
        const s = 0.55 * (1 - ph / 0.5) * (0.6 + 0.4 * Math.exp(-d * 2));
        placeSticker(L, sx, sy, { scale: s * 1.6 * (0.5 + 0.5 * (1 - ph / 0.5)), rot: ang + j.rot, alpha: clamp(1.4 - ph * 2.4) });
      });
      // ---- the yawn (center): mouth opens 3.1 → 5.0, big breath arcs, zzz; then moves up-left & shrinks into a mini tag
      const yawn = smooth(clamp((t - 3.05) / 0.55));           // 0..1 open
      const closeUp = smooth(clamp((t - 4.9) / 0.5));          // closes after the yawn
      const yawnAmt = yawn * (1 - closeUp);
      const shrink = smooth(clamp((t - 7.2) / 0.5));           // 7.2: the big mouth leaves, the story moves to other stickers
      const mPop = popState(t, 2.95, { dur: 0.36, seed: 4, rotAmp: 0.2 });
      const mx = lerp(560, 600, shrink) + j.dx, my = lerp(900, 860, shrink) + j.dy;
      const ms = lerp(1.04, 1.14, yawnAmt) * (1 - 0.12 * shrink) * (mPop ? mPop.sx : 0);
      if (mPop && shrink < 0.999) {
        placeSticker(this.mouth, mx, my, { scale: ms * (1 - shrink * 0.9), sx: ms * (1 - shrink * 0.5), sy: ms * (1 - 0.95 * shrink) * (0.55 + 0.45 * (1 - yawnAmt)) * (0.5 + 0.5 * mPop.sx), rot: 0.03 * Math.sin(t * 2.2) + j.rot + (mPop.rot || 0), alpha: mPop.alpha * (1 - shrink) });
      } else this.mouth.mesh.visible = false;
      // arcs pulse next to the mouth while yawning (right + left)
      const arcA = yawnAmt * (0.75 + 0.25 * Math.sin(gt * 14)) * (1 - shrink);
      const arcS = 0.95 + 0.1 * Math.sin(gt * 9);
      placeSticker(this.arcR, 890 + j.dx, 880 + j.dy, { scale: arcS * 0.95, rot: 0, alpha: arcA });
      placeSticker(this.arcL, 225 - 4 * arcS + j.dx, 880 + j.dy, { scale: -arcS * 0.95, rot: 0, alpha: arcA });
      // zzz floats up during the yawn
      const pz = popState(t, 3.5, { dur: 0.4, seed: 6, rotAmp: 0.3 });
      if (pz && shrink < 0.6) placeSticker(this.zz, 880 + j.dx + Math.sin(t * 2) * 10, 610 - ((t - 3.5) * 50) % 110 + j.dy, { scale: 0.8 * pz.sx, rot: 0.1 * Math.sin(t * 1.6) + j.rot, alpha: pz.alpha * (1 - shrink) });
      else this.zz.mesh.visible = false;
      // «جلوی خودتو بگیر!» capsule at the narrator's pointing (5.6 → 7.3), then peels
      const tCap = 5.62, tCapOut = 7.25;
      const pc = popState(t, tCap, { dur: 0.34, seed: 9, rotAmp: 0.3 });
      const peCap = peelState(t, tCapOut, { dur: 0.28, dir: 1 });
      if (pc && !(peCap && peCap.alpha <= 0.01) && t < tCapOut + 0.28) {
        placeSticker(this.capHold, 560 + j.dx, 1180 + j.dy + (peCap ? peCap.dy : 0), { scale: 0.92 * pc.sx * (peCap ? peCap.scale : 1), rot: -0.04 + (peCap ? peCap.rot : 0) + j.rot, alpha: pc.alpha * (peCap ? peCap.alpha : 1) });
      } else this.capHold.mesh.visible = false;
      // ---- «دیدنش»: big eye pops at 9.66 (left-middle); blinks
      const pEye = popState(t, 9.66, { dur: 0.36, seed: 5, rotAmp: 0.25, bounce: 0.1 });
      if (pEye) { const blink = (Math.floor((t - 9.66) * 1.6) % 3 === 1) && frac((t - 9.66) * 1.6) < 0.14 ? 0.12 : 1; placeSticker(this.eye, 225 + j.dx, 960 + j.dy, { scale: 0.98 * pEye.sx, sx: 0.98 * pEye.sx, sy: 0.98 * pEye.sx * blink, rot: -0.08 + j.rot * 1.3, alpha: pEye.alpha }); } else this.eye.mesh.visible = false;
      // ---- «شنیدنش»: ear chip pops at 10.42 (right-middle); sound arcs wiggle
      const pEar = popState(t, 10.42, { dur: 0.34, seed: 6, rotAmp: 0.3 });
      if (pEar) placeSticker(this.ear, 885 + j.dx, 970 + j.dy + Math.sin(t * 13) * 5, { scale: 1.08 * pEar.sx * (1 + 0.05 * Math.sin(t * 16)), rot: 0.08 * Math.sin(t * 14) + j.rot, alpha: pEar.alpha }); else this.ear.mesh.visible = false;
      // ---- «فکر کردن»: thought cloud (right-top, above the ear) pops at 11.68
      const pB = popState(t, 11.68, { dur: 0.38, seed: 7, rotAmp: 0.25 });
      if (pB) placeSticker(this.bubble, 870 + j.dx, 700 + j.dy, { scale: 0.86 * pB.sx * (1 + 0.03 * Math.sin(t * 5)), rot: 0.04 * Math.sin(t * 2.4) + j.rot, alpha: pB.alpha }); else this.bubble.mesh.visible = false;
      // ---- mini yawn mouths that hop between the «sources» once the counter is running (domino feel, 11.7+): between eye→ear→bubble
      const hops = [[11.0, 9.66, 500, 900, 392, 900], [11.6, 10.42, 392, 880, 560, 800], [12.1, 11.68, 560, 780, 740, 720]];
      this.minis.forEach((L, i) => {
        const h = hops[i]; if (!h || t < h[0] || t > 13.9) { L.mesh.visible = false; return; }
        const v = clamp((t - h[0]) / 0.34), e = lep2(v);
        const x = lerp(h[2], h[4], e), y = lerp(h[3], h[5], e) - Math.sin(v * Math.PI) * 110;
        placeSticker(L, x + j.dx, y + j.dy, { scale: 0.8 * (0.5 + 0.5 * Math.sin(v * Math.PI)) + 0.15, rot: -0.2 + v * 0.6, alpha: Math.sin(clamp(v) * Math.PI) * 1.0 + 0.05 });
      });
      // ---- narrator bottom-left; sleepy → smug → pointing
      const L = pose(t, [[0, this.chBored], [3.2, this.chSmug], [5.6, this.chPoint], [14.4, this.chExplain], [19.6, this.chThink]]);
      const t0N = t < 3.2 ? -0.25 : (t < 5.6 ? 3.2 : (t < 14.4 ? 5.6 : (t < 19.6 ? 14.4 : 19.6)));
      placeChar(L, 200, 1772, t, t0N, { bob: 4, seed: 1, gt, scale: 0.86, dur: 0.3, rotAmp: 0.08 });
      // overlays
      ctx.ov.snow = { n: 34, density: 0.7, alpha: 0.55, size: [1.5, 5], wind: -40, fall: 110, seed: 51 };
      ctx.ov.bokeh = { color: '#cfe6ff', n: 14, alpha: 0.22, t: gt, seed: 3 };
      ctx.ov.tint = ['#1b3a86', lerp(0.36, 0.14, cold), 'soft-light'];
      ctx.ov.vignette = lerp(0.56, 0.46, cold);
    }
  });
  function lep2(v) { v = clamp(v); return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2; }
}

// ============================================================================================
// B2 — «مسریه»: O₂ myth busted (tag + cylinder + red cross + stamp), cooling theory (brain + theory tag + snow), then «چرا سرایت؟» (crowd)
// 13.95 – 26.05   (cool blue → cold teal)
// ============================================================================================
{
  const T = 13.95;
  const tagO2 = lazy(() => tagSt('اکسیژن کم آوردی؟', { px: 92, fill: '#fff3d8', fill2: '#ffd38a' }));
  const o2 = lazy(() => oxygenSt());
  const cross = lazy(() => crossSt(280, '#d2302a', '#3a0a08'));
  const stampNo = lazy(() => stampSt('تأیید نشد', { px: 104, color: '#c62828', W: 580, H: 190 }));
  const cardBrain = lazy(() => photoSt('brain', 560, 400, { shape: 'tear', tape: '#5fb8c0', tapeRot: -0.04, seed: 5 }));
  const tagTheory = lazy(() => tagSt('نظریه', { px: 118, fill: '#ffd84a', fill2: '#f0a82a' }));
  const thermoChip = lazy(() => chipSt(112, (g, r) => drawThermoGlyph(g, r, true), { c0: '#eaf8ff', c1: '#9fd8f0', rim: '#153a52' }));
  const snow = lazy(() => snowSt(70));
  const capCool = lazy(() => capsuleSt('مغزِ خنک', { px: 72, fill: '#dff4ff', fill2: '#9fd8f0', rim: '#153a52', ink: '#0e2a4a' }));
  const cardCrowd = lazy(() => photoSt('crowd', 400, 520, { shape: 'arch', mat: 14 }));
  const arrow = lazy(() => arrowSt({ len: 560, col: '#1f5a8a', line: '#0c2238', lw: 26, curve: -0.22 }));
  const ribbonC = lazy(() => ribbonSt('سرایت!', { px: 96, fill: '#fbf3df', fill2: '#ffd0b0', stroke: '#5a1a10', ink: '#8f1c16' }));
  const miniMouth = lazy(() => yawnMouthSt(170));
  const note = [0, 1, 2, 3, 4, 5].map(i => lazy(() => yawnMouthSt(150)));

  beat({
    id: 'b2_contagious', start: T, end: 26.05,
    build() {
      addPaper('b2_paper', { base: '#e6e8e0', seed: 17, wash: [[0, '#22508c', 0.78], [0.45, '#3f86b8', 0.56], [0.8, '#7fc0d8', 0.42], [1, '#a8dcd8', 0.4]], watermark: [540, 780, 450, 0.09, 'cold'], stars: 40, starColor: '#f0f8ff', starSeed: 9 });
      addTaz('b2_taz', 'cold');
      this.tagO2 = addSticker('b2_tagO2', tagO2(), 10, { renderOrder: 3 });
      this.o2 = addSticker('b2_o2', o2(), -10, { renderOrder: 2 });
      this.cross = addSticker('b2_cross', cross(), 40, { renderOrder: 6 });
      this.stampNo = addSticker('b2_stampNo', stampNo(), 50, { renderOrder: 7 });
      this.tagTheory = addSticker('b2_tagTheory', tagTheory(), 30, { renderOrder: 5 });
      this.cardBrain = addSticker('b2_brain', cardBrain(), -20, { renderOrder: 4 });
      this.thermo = addSticker('b2_thermo', thermoChip(), 30, { renderOrder: 6 });
      this.snow = [0, 1, 2].map(i => addSticker('b2_snow' + i, snow(), 34, { renderOrder: 7 }));
      this.capCool = addSticker('b2_capCool', capCool(), 36, { renderOrder: 7 });
      this.cardCrowd = addSticker('b2_crowd', cardCrowd(), -10, { renderOrder: 4 });
      this.arrow = addSticker('b2_arrow', arrow(), 30, { renderOrder: 6 });
      this.ribbon = addSticker('b2_ribbon', ribbonC(), 40, { renderOrder: 7 });
      this.minis = note.map((f) => addSticker('b2_mini' + f.id, f(), 26, { renderOrder: 6 }));
      this.chExplain = addChar('b2_c_explain', 'explain', 580, 12); this.chExplain.hc = 580;
      this.chThink = addChar('b2_c_think', 'think', 580, 12); this.chThink.hc = 580;
      this.chShrug = addChar('b2_c_shrug', 'shrug', 580, 12); this.chShrug.hc = 580;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 26.05 - T, u = t / D, j = smJitter(gt, 2, 1.05);
      stage.setCamera({ x: lerp(-14, 12, smooth(u)) + j.dx * 0.5, y: lerp(10, -14, smooth(u)) + j.dy * 0.5, dz: lerp(0, 100, smooth(u)), zoom: lerp(1.0, 1.07, smooth(u)), roll: lerp(0.010, -0.008, u) + j.rot * 0.3 });
      // ---- Part 1: O₂ myth (t 0.3 .. 5.5)
      const pTag = popState(t, 0.42, { dur: 0.36, seed: 3, rotAmp: 0.28 });
      if (pTag) placeSticker(this.tagO2, 540 + j.dx, 420 + j.dy, { scale: 0.95 * pTag.sx, rot: -0.03 + j.rot + (pTag.rot || 0), alpha: pTag.alpha * (1 - ramp(t, 4.75, 5.1)) }); else this.tagO2.mesh.visible = false;
      const pO2 = popState(t, 1.0, { dur: 0.4, seed: 4, rotAmp: 0.2, bounce: 0.1 });
      if (pO2 && t < 5.4) placeSticker(this.o2, 720 + j.dx, 870 + j.dy + Math.sin(gt * 2.2) * 5, { scale: 0.86 * pO2.sx * (1 - 0.3 * ramp(t, 4.9, 5.4)), rot: 0.04 * Math.sin(t * 2.6) + j.rot, alpha: pO2.alpha * (1 - ramp(t, 4.9, 5.4)) }); else this.o2.mesh.visible = false;
      // red cross slams on the tag when «نشد» (t 4.69 = 18.64)
      const pX = popState(t, 4.6, { dur: 0.24, seed: 5, rotAmp: 0.5, bounce: 0.16 });
      if (pX && t < 5.2) { const land = 1 - pX.sx; placeSticker(this.cross, 540 + j.dx + land * 26, 430 + j.dy - land * 50, { scale: 0.82 * (1.6 - 0.6 * pX.sx), rot: -0.1 + (pX.rot || 0), alpha: pX.alpha * (1 - ramp(t, 4.95, 5.2)) }); } else this.cross.mesh.visible = false;
      const pSt = popState(t, 4.72, { dur: 0.26, seed: 6, rotAmp: 0.4, bounce: 0.14 });
      if (pSt && t < 5.6) { const land = 1 - pSt.sx; placeSticker(this.stampNo, 560 + j.dx + land * 20, 1130 + j.dy - land * 40, { scale: 0.9 * (1.5 - 0.5 * pSt.sx), rot: -0.1 + (pSt.rot || 0), alpha: pSt.alpha * (1 - ramp(t, 5.25, 5.6)) }); } else this.stampNo.mesh.visible = false;
      // flasks bubble beside the cylinder for fun (small chips) — skipped for clean read
      // ---- Part 2: cooling theory (t 5.62 .. 9.2 local = 19.57 .. 23.15)
      const pBr = popState(t, 5.66, { dur: 0.4, seed: 7, rotAmp: 0.22 });
      if (pBr && t < 9.2) placeSticker(this.cardBrain, 500 + j.dx, 800 + j.dy + Math.sin(gt * 1.8) * 6, { scale: 0.98 * pBr.sx, rot: -0.03 + 0.012 * Math.sin(t * 2.2) + j.rot, alpha: pBr.alpha * (1 - ramp(t, 8.9, 9.2)) }); else this.cardBrain.mesh.visible = false;
      const pTh = popState(t, 5.72, { dur: 0.36, seed: 8, rotAmp: 0.35 });
      if (pTh && t < 9.2) placeSticker(this.tagTheory, 250 + j.dx, 500 + j.dy, { scale: 0.9 * pTh.sx, rot: -0.12 + j.rot, alpha: pTh.alpha * (1 - ramp(t, 8.9, 9.2)) }); else this.tagTheory.mesh.visible = false;
      const pTe = popState(t, 6.3, { dur: 0.36, seed: 9, rotAmp: 0.3 });
      if (pTe && t < 9.2) placeSticker(this.thermo, 880 + j.dx, 800 + j.dy, { scale: 1.0 * pTe.sx, rot: 0.08 * Math.sin(t * 5) + j.rot, alpha: pTe.alpha * (1 - ramp(t, 8.9, 9.2)) }); else this.thermo.mesh.visible = false;
      // snowflakes orbit the brain
      const snowOn = t > 5.9 && t < 9.2;
      this.snow.forEach((L, i) => {
        if (!snowOn || !pBr) { L.mesh.visible = false; return; }
        const a = t * (1.2 + i * 0.25) + i * 2.1; const x = 500 + Math.cos(a) * (270 + i * 26), y = 800 + Math.sin(a) * (200 + i * 20);
        placeSticker(L, x + j.dx, y + j.dy, { scale: 0.8 + 0.15 * (i % 2) + 0.25 * Math.sin(a * 1.7), rot: a * 1.2, alpha: clamp((t - 5.9) / 0.3) * (1 - ramp(t, 8.9, 9.2)) });
      });
      const pCc = popState(t, 7.9, { dur: 0.34, seed: 11, rotAmp: 0.3 });
      if (pCc && t < 9.2) placeSticker(this.capCool, 540 + j.dx, 1170 + j.dy, { scale: 0.95 * pCc.sx, rot: -0.03 + j.rot, alpha: pCc.alpha * (1 - ramp(t, 8.9, 9.2)) }); else this.capCool.mesh.visible = false;
      // ---- Part 3: «ولی چرا از یکی به یکی دیگه سرایت می‌کنه؟» (local 9.18 → 12.1)
      const pCr = popState(t, 9.2, { dur: 0.42, seed: 12, rotAmp: 0.18 });
      if (pCr) placeSticker(this.cardCrowd, 800 + j.dx, 820 + j.dy + Math.sin(gt * 1.6) * 5, { scale: 0.92 * pCr.sx, rot: 0.03 + j.rot, alpha: pCr.alpha }); else this.cardCrowd.mesh.visible = false;
      const pAr = popState(t, 9.9, { dur: 0.36, seed: 13, rotAmp: 0.1 });
      if (pAr) placeSticker(this.arrow, 420 + j.dx + Math.sin(t * 3.2) * 12, 860 + j.dy, { scale: 0.9 * pAr.sx, rot: 0.06 * Math.sin(t * 3.4), alpha: pAr.alpha }); else this.arrow.mesh.visible = false;
      // little crowd of yawners (2 columns x 3) that pop one by one (domino)
      const tPop0 = 10.6;
      this.minis.forEach((L, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const x = 120 + col * 130 + (row % 2) * 10, y = 700 + row * 168;
        const p = popState(t, tPop0 + i * 0.16, { dur: 0.3, seed: 20 + i, rotAmp: 0.5, bounce: 0.12 });
        if (p) placeSticker(L, x + j.dx, y + j.dy, { scale: 0.86 * p.sx, sx: 0.86 * p.sx, sy: 0.86 * p.sx * (0.7 + 0.3 * Math.abs(Math.sin(t * 6 + i))), rot: -0.2 + (p.rot || 0), alpha: p.alpha }); else L.mesh.visible = false;
      });
      const pRb = popState(t, 10.62, { dur: 0.34, seed: 14, rotAmp: 0.4 });
      if (pRb) placeSticker(this.ribbon, 360 + j.dx, 1235 + j.dy, { scale: 0.95 * pRb.sx, rot: -0.05 + 0.02 * Math.sin(t * 5) + j.rot, alpha: pRb.alpha }); else this.ribbon.mesh.visible = false;
      // ---- narrator (right-bottom): explain → think → shrug
      const L = pose(t, [[0, this.chExplain], [5.66, this.chThink], [9.18, this.chShrug]]);
      placeChar(L, 840, 1772, t, t < 5.66 ? -0.2 : (t < 9.18 ? 5.66 : 9.18), { bob: 4, seed: 2, gt, scale: 0.84, dur: 0.32, rotAmp: 0.06 });
      ctx.ov.snow = { n: 30, density: 0.7, alpha: 0.5, size: [1.5, 4.5], wind: -30, fall: 100, seed: 53 };
      ctx.ov.bokeh = { color: '#cfeaff', n: 12, alpha: 0.2, t: gt, seed: 4 };
      ctx.ov.tint = ['#1f6a9a', 0.20, 'soft-light'];
      ctx.ov.vignette = 0.46;
      ctx.ov.flash = (t > 4.6 && t < 5.0) ? [Math.max(0, 0.28 - (t - 4.6) * 0.8), '#fff3c4'] : null;
    }
  });
}

// ============================================================================================
// S2a — «نورون‌های آینه‌ای»: mirror + neuron card + gold neuron chip; the 3-step strip: می‌بینی → شبیه‌سازی → تو مغزت
// 26.05 – 31.55   (turquoise)
// ============================================================================================
{
  const T = 26.05;
  const mirror = lazy(() => mirrorSt());
  const capMirror = lazy(() => plaqueTextSt('نورون‌های آینه‌ای', { px: 84, W: 760, H: 170, rim: '#7fd8cc', c0: '#0f5a62', c1: '#08303a' }));
  const cardNeuron = lazy(() => photoSt('neuron', 600, 330, { shape: 'tear', tape: '#e9b847', tapeRot: 0.05, seed: 8, mat: 14 }));
  const chipNeuron = lazy(() => chipSt(96, (g, r) => drawNeuronGlyph(g, r), { c0: '#fff6d6', c1: '#f0b23a', rim: '#3a2410' }));
  const chipSee = lazy(() => chipSt(92, (g, r) => { yawnMini(g, r); }, { c0: '#fffaf0', c1: '#ffe0c0', rim: '#3a1e10' }));
  const chipBrain = lazy(() => chipSt(92, (g, r) => drawBrainGlyph(g, r), { c0: '#ffe9e0', c1: '#f0b09a', rim: '#3a1e10' }));
  const spark = lazy(() => sparkSt(84, { c: '#d8f8f2', c2: '#5fd0c8', line: '#0c4a52' }));
  const capExplain = lazy(() => capsuleSt('یه توضیح:', { px: 76, fill: '#e6fbf6', fill2: '#a8e6dc', rim: '#0c4a52', ink: '#083a40' }));

  beat({
    id: 's2a_mirror', start: T, end: 31.55,
    build() {
      addPaper('s2_paper', { base: '#e8e6d4', seed: 23, wash: [[0, '#0f6a6a', 0.74], [0.45, '#2aa7a0', 0.56], [1, '#8fe0d0', 0.42]], watermark: [540, 800, 460, 0.10, 'turq'], stars: 24, starColor: '#f0fffa', starSeed: 3 });
      addTaz('s2_taz', 'turq');
      this.mirror = addSticker('s2_mirror', mirror(), 4, { renderOrder: 4 });
      this.capMirror = addSticker('s2_capMirror', capMirror(), 44, { renderOrder: 6 });
      this.capExpl = addSticker('s2_capExpl', capExplain(), 44, { renderOrder: 6 });
      this.neuron = addSticker('s2_neuron', cardNeuron(), -20, { renderOrder: 2 });
      this.chipN = addSticker('s2_chipN', chipNeuron(), 34, { renderOrder: 7 });
      this.chipSee = addSticker('s2_chipSee', chipSee(), 34, { renderOrder: 7 });
      this.chipBrain = addSticker('s2_chipBrain', chipBrain(), 34, { renderOrder: 7 });
      this.sparks = [0, 1, 2, 3].map(i => addSticker('s2_spark' + i, spark(), 50, { renderOrder: 8 }));
      this.a1 = addSticker('s2_a1', arrowSt({ len: 120, col: '#f6cf5a', line: '#3a2410', lw: 20, curve: 0.0 }), 40, { renderOrder: 8 });
      this.a2 = addSticker('s2_a2', arrowSt({ len: 120, col: '#f6cf5a', line: '#3a2410', lw: 20, curve: 0.0 }), 40, { renderOrder: 8 });
      this.chExplain = addChar('s2_c_explain', 'explain', 560, 12); this.chExplain.hc = 560;
      this.chPoint = addChar('s2_c_point', 'point', 560, 12); this.chPoint.hc = 560;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 31.55 - T, u = t / D, j = smJitter(gt, 3, 1.05);
      stage.setCamera({ x: lerp(12, -10, smooth(u)) + j.dx * 0.5, y: lerp(10, -12, smooth(u)) + j.dy * 0.5, dz: lerp(0, 96, smooth(u)), zoom: lerp(1.0, 1.06, smooth(u)), roll: lerp(-0.008, 0.008, u) + j.rot * 0.3 });
      // «یه توضیح:» capsule top-left at 26.42 (local 0.37), peels at 27.9
      const pEx = popState(t, 0.37, { dur: 0.34, seed: 3, rotAmp: 0.3 });
      const peEx = peelState(t, 1.9, { dur: 0.28 });
      if (pEx && !(peEx && peEx.alpha <= 0.01)) placeSticker(this.capExpl, 790 + j.dx, 430 + j.dy + (peEx ? peEx.dy : 0), { scale: 0.84 * pEx.sx * (peEx ? peEx.scale : 1), rot: 0.03 + (peEx ? peEx.rot : 0) + j.rot, alpha: pEx.alpha * (peEx ? peEx.alpha : 1) }); else this.capExpl.mesh.visible = false;
      // mirror pops at 26.42 on the right
      const pM = popState(t, 0.4, { dur: 0.42, seed: 4, rotAmp: 0.2, bounce: 0.1 });
      if (pM) placeSticker(this.mirror, 850 + j.dx, 880 + j.dy + Math.sin(gt * 2) * 6, { scale: 0.95 * pM.sx, rot: 0.05 * Math.sin(t * 2.1) + j.rot, alpha: pM.alpha }); else this.mirror.mesh.visible = false;
      // «نورون‌های آینه‌ای» brass plate at 27.02 (local 0.97), top-left → moves up-center
      const pC = popState(t, 0.97, { dur: 0.38, seed: 5, rotAmp: 0.24, bounce: 0.1 });
      if (pC) placeSticker(this.capMirror, 430 + j.dx, 400 + j.dy, { scale: 0.78 * pC.sx, rot: -0.02 + j.rot, alpha: pC.alpha }); else this.capMirror.mesh.visible = false;
      // neuron photo card at 28.28 (local 2.23)
      const pN = popState(t, 2.23, { dur: 0.4, seed: 6, rotAmp: 0.2 });
      if (pN) placeSticker(this.neuron, 370 + j.dx, 800 + j.dy + Math.sin(gt * 1.7) * 4, { scale: 0.86 * pN.sx, rot: -0.04 + j.rot, alpha: pN.alpha }); else this.neuron.mesh.visible = false;
      // sparks twinkle around the mirror (it shimmers like a mirror)
      this.sparks.forEach((L, i) => {
        const a = t * 1.4 + i * 1.57; const on = pM && t > 0.7;
        if (!on) { L.mesh.visible = false; return; }
        const x = 850 + Math.cos(a) * (185 + 20 * (i % 2)), y = 820 + Math.sin(a * 1.3) * 215;
        const tw = Math.max(0, Math.sin(t * 7 + i * 2.2));
        placeSticker(L, x, y, { scale: 0.25 + 0.55 * tw, rot: a + j.rot, alpha: tw });
      });
      // ---- 3-step strip (bottom, y ≈ 1200): RTL order → right: «می‌بینی», mid: «شبیه‌سازی», left: «تو مغزت»
      const steps = [[2.95, this.chipSee, 808], [4.31, this.chipN, 540], [3.82, this.chipBrain, 272]]; // pops at 29.1 / 30.36 / 29.9
      for (const [t0, L, x] of steps) {
        const p = popState(t, t0, { dur: 0.34, seed: 30 + x, rotAmp: 0.3, bounce: 0.1 });
        if (p) placeSticker(L, x + j.dx, 1215 + j.dy + Math.sin(gt * 2.4 + x * 0.01) * 4, { scale: 1.0 * p.sx, rot: 0.04 * Math.sin(t * 3 + x * 0.01) + j.rot, alpha: p.alpha }); else L.mesh.visible = false;
      }
      const pA1 = popState(t, 3.1, { dur: 0.3, seed: 41, rotAmp: 0.1 }); const pA2 = popState(t, 4.0, { dur: 0.3, seed: 42, rotAmp: 0.1 });
      if (pA1) placeSticker(this.a1, 674 + j.dx + Math.sin(t * 6) * 5, 1215, { scale: 0.7 * pA1.sx, rot: 0, alpha: pA1.alpha }); else this.a1.mesh.visible = false;
      if (pA2) placeSticker(this.a2, 406 + j.dx + Math.sin(t * 6 + 1) * 5, 1215, { scale: 0.7 * pA2.sx, rot: 0, alpha: pA2.alpha }); else this.a2.mesh.visible = false;
      // tiny labels under chips
      // (blank for now — captions come from the burned subtitles)
      // narrator: explain (right-bottom) → point (left-bottom, pointing at the strip)
      const L = pose(t, [[0, this.chExplain], [2.3, this.chPoint]]);
      placeChar(L, t < 2.3 ? 840 : 190, 1772, t, t < 2.3 ? -0.2 : 2.3, { bob: 4, seed: 3, gt, scale: 0.82, dur: 0.32, rotAmp: 0.06 });
      ctx.ov.motes = { n: 30, color: '#bff6ee', speed: 1.0, seed: 12, alpha: 0.7, drift: 36 };
      ctx.ov.tint = ['#1fa79a', 0.12, 'soft-light'];
      ctx.ov.vignette = 0.46;
    }
  });
  function yawnMini(g, r) {
    g.beginPath(); g.ellipse(0, r * 0.08, r * 0.56, r * 0.42, 0, 0, 7); g.fillStyle = '#c4564a'; g.fill(); g.lineWidth = r * 0.09; g.strokeStyle = '#2a0d10'; g.stroke();
    g.beginPath(); g.ellipse(0, r * 0.1, r * 0.38, r * 0.26, 0, 0, 7); g.fillStyle = '#3a0e14'; g.fill(); g.lineWidth = r * 0.07; g.strokeStyle = '#2a0d10'; g.stroke();
    g.beginPath(); g.roundRect(-r * 0.26, -r * 0.16, r * 0.2, r * 0.13, 3); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = r * 0.05; g.strokeStyle = '#2a0d10'; g.stroke();
    g.beginPath(); g.roundRect(r * 0.06, -r * 0.16, r * 0.2, r * 0.13, 3); g.fillStyle = '#fffaf0'; g.fill(); g.stroke();
  }
  function drawBrainGlyph(g, r) {
    // simple crumpled brain silhouette
    g.beginPath(); g.ellipse(0, r * 0.02, r * 0.52, r * 0.42, 0, 0, 7); const gr = g.createRadialGradient(-r * 0.15, -r * 0.15, 4, 0, 0, r * 0.6); gr.addColorStop(0, '#ffd6c8'); gr.addColorStop(1, '#e88f7a'); g.fillStyle = gr; g.fill(); g.lineWidth = r * 0.08; g.strokeStyle = '#4a1a14'; g.stroke();
    g.lineCap = 'round'; g.lineWidth = r * 0.06; g.strokeStyle = '#8a3a2a';
    g.beginPath(); g.moveTo(0, -r * 0.36); g.quadraticCurveTo(r * 0.04, 0, 0, r * 0.4); g.stroke();
    for (const [x, y, cx, cy] of [[-r * 0.2, -r * 0.24, -r * 0.34, -r * 0.02], [r * 0.16, -r * 0.26, r * 0.34, -r * 0.04], [-r * 0.3, r * 0.1, -r * 0.14, r * 0.26], [r * 0.26, r * 0.1, r * 0.12, r * 0.26]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(cx + (x < 0 ? -r * 0.1 : r * 0.1), y + (cy - y) * 0.4, cx, cy); g.stroke(); }
  }
}

// ============================================================================================
// S2b — «با خمیازه‌ی آشناها بیشتر خمیازه‌مون می‌گیره تا غریبه‌ها»: familiar vs stranger cards + «بیشتر» badge
// 31.55 – 35.55   (turquoise → warm)
// ============================================================================================
{
  const T = 31.55;
  const fam = lazy(() => familiarCardSt({ caption: 'آشناها', fill: '#fff6d6', fill2: '#ffc56a', rim: '#7a4212', ink: '#6a2e08', personCol: '#7a3a10', disc0: '#fff6d6', disc1: '#ffb24a' }));
  const str = lazy(() => familiarCardSt({ caption: 'غریبه‌ها', fill: '#e4eef4', fill2: '#a8c8dc', rim: '#2a4a66', ink: '#17324a', personCol: '#2a4a66', heart: false, puffs: false, disc0: '#f0f8ff', disc1: '#8fb4d0' }));
  const more = lazy(() => capsuleSt('بیشتر!', { px: 86, gold: true, rim: '#3a1e08', ink: '#3a1a06', padX: 64 }));
  const spark = lazy(() => sparkSt(80, { c: '#fff0a8', c2: '#ff9a2e', line: '#7a3a08' }));
  const mini = [0, 1, 2].map(() => lazy(() => yawnMouthSt(120)));
  const board = lazy(() => boardSt());   // the counter lingers (small) at the top as a running motif
  const d3 = lazy(() => digitSt('۳', 300, 420));

  beat({
    id: 's2b_familiar', start: T, end: 35.55,
    build() {
      addPaper('s2b_paper', { base: '#ece4cc', seed: 29, wash: [[0, '#1a8a84', 0.70], [0.45, '#4fb8a8', 0.50], [0.8, '#f0b060', 0.40], [1, '#ffcf86', 0.44]], watermark: [540, 800, 460, 0.10, 'turq'], stars: 18, starColor: '#fff6dc', starSeed: 4 });
      addTaz('s2b_taz', 'turq');
      this.fam = addSticker('s2b_fam', fam(), 0, { renderOrder: 4 });
      this.str = addSticker('s2b_str', str(), -4, { renderOrder: 4 });
      this.more = addSticker('s2b_more', more(), 40, { renderOrder: 7 });
      this.spark = addSticker('s2b_spark', spark(), 46, { renderOrder: 8 });
      this.minis = mini.map((f, i) => addSticker('s2b_mini' + i, f(), 30, { renderOrder: 6 }));
      this.chExplain = addChar('s2b_c_explain', 'explain', 560, 12); this.chExplain.hc = 560;
      this.chSmug = addChar('s2b_c_smug', 'smug', 560, 12); this.chSmug.hc = 560;
      this.chSide = addChar('s2b_c_side', 'side', 560, 12); this.chSide.hc = 560;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 4.0, u = t / D, j = smJitter(gt, 4, 1.05);
      stage.setCamera({ x: lerp(-12, 12, smooth(u)) + j.dx * 0.5, y: lerp(10, -12, smooth(u)) + j.dy * 0.5, dz: lerp(0, 90, smooth(u)), zoom: lerp(1.0, 1.06, smooth(u)), roll: lerp(0.008, -0.008, u) + j.rot * 0.3 });
      // familiar card right (pops at 32.4 = local 0.85), stranger card left (pops at 34.78 = local 3.23)
      const pF = popState(t, 0.85, { dur: 0.42, seed: 3, rotAmp: 0.2, bounce: 0.1 });
      if (pF) placeSticker(this.fam, 715 + j.dx, 770 + j.dy + Math.sin(gt * 2) * 5, { scale: 0.98 * pF.sx, rot: 0.035 + 0.012 * Math.sin(t * 2.2) + j.rot, alpha: pF.alpha }); else this.fam.mesh.visible = false;
      const pS = popState(t, 3.23, { dur: 0.4, seed: 4, rotAmp: 0.22, bounce: 0.1 });
      if (pS) placeSticker(this.str, 250 + j.dx, 800 + j.dy + Math.sin(gt * 2 + 1) * 5, { scale: 0.88 * pS.sx, rot: -0.04 + j.rot, alpha: pS.alpha }); else this.str.mesh.visible = false;
      // «بیشتر!» badge pops on the familiar card at 33.42 (local 1.87)
      const pM = popState(t, 1.87, { dur: 0.34, seed: 5, rotAmp: 0.4, bounce: 0.14 });
      if (pM) placeSticker(this.more, 700 + j.dx, 520 + j.dy - (1 - pM.sx) * 40, { scale: 0.98 * pM.sx, rot: 0.06 + j.rot, alpha: pM.alpha }); else this.more.mesh.visible = false;
      const pSp = popState(t, 1.95, { dur: 0.3, seed: 6, rotAmp: 0.6 });
      if (pSp) placeSticker(this.spark, 930 + j.dx, 560 + j.dy, { scale: 0.9 * pSp.sx * (1 + 0.1 * Math.sin(t * 9)), rot: t * 1.2, alpha: pSp.alpha }); else this.spark.mesh.visible = false;
      // three yawn mouths hop from the familiar card to the stranger card & back (the contagion chain), 33.5 → 35.5
      const hopStart = 1.95;
      this.minis.forEach((L, i) => {
        const ph = (t - hopStart - i * 0.22) / 1.1; if (ph < 0 || ph > 1) { L.mesh.visible = false; return; }
        const e = ph < 0.5 ? 2 * ph * ph : 1 - Math.pow(-2 * ph + 2, 2) / 2;
        const x = lerp(715, 250, e), y = lerp(980, 1010, e) - Math.sin(ph * Math.PI) * (140 + i * 30);
        placeSticker(L, x + j.dx, y + j.dy, { scale: 0.8, rot: -0.4 + ph * 1.6, alpha: Math.sin(clamp(ph) * Math.PI) });
      });
      // narrator: explain → smug (the point lands) → side look at the stranger
      const L = pose(t, [[0, this.chExplain], [1.87, this.chSmug], [3.23, this.chSide]]);
      placeChar(L, t >= 3.23 ? 820 : 200, 1772, t, t < 1.87 ? -0.2 : (t < 3.23 ? 1.87 : 3.23), { bob: 4, seed: 4, gt, scale: 0.8, dur: 0.3, rotAmp: 0.06 });
      ctx.ov.motes = { n: 28, color: '#ffe2a8', speed: 1.0, seed: 15, alpha: 0.7, drift: 36 };
      ctx.ov.tint = ['#f0a050', 0.10, 'soft-light'];
      ctx.ov.vignette = 0.46;
    }
  });
}

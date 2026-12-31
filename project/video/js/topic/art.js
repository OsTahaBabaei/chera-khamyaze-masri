// topic/art.js — hand-painted stickers for this episode: photo cut-outs, the yawn mouth, icons, science props, the counter board.
// Everything is drawn with canvas 2D and wrapped by the fixed makeSticker (white die-cut outline + soft shadow).
import { makeSticker } from '../style/sticker.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeOut, hash2 } from '../style/util.js';
import { fitPx, inkText, goldText, textW, makeStickerFromCanvas } from './kit.js';
import { img } from './assets.js';

const O = { outline: 13, blur: 24, offsetY: 13, doubleOutline: 5 };

// =====================================================================
// Photo cut-outs: a real Wikimedia photo trimmed into a paper cut-out sticker
// shape: 'rect' | 'tear' | 'oval' | 'arch'
// =====================================================================
export function photoSt(imgKey, w, h, opt = {}) {
  const { mat = 14, shape = 'rect', tape = null, tapeRot = 0.04, tone = null, caption = '', capH = caption ? 70 : 0, paper = '#fbf6ea', seed = 3, rim = '#2a1a0e', fit = 'cover', fx = 0.5, fy = 0.5 } = opt;
  const src = img(imgKey);
  const W = w + mat * 2, H = h + mat * 2 + capH;
  return makeSticker(W, H, g => {
    const hw = W / 2, hh = H / 2;
    if (shape === 'oval') {
      // paper oval mat
      g.save(); g.shadowColor = 'rgba(20,12,6,0.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
      g.beginPath(); g.ellipse(0, 0, hw, hh, 0, 0, 7); g.fillStyle = paper; g.fill(); g.restore();
      g.beginPath(); g.ellipse(0, 0, hw - 1.5, hh - 1.5, 0, 0, 7); g.lineWidth = 3.5; g.strokeStyle = 'rgba(60,40,20,0.55)'; g.stroke();
      g.save(); g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); g.clip();
      const sc = Math.max(w / src.width, h / src.height); const dw = src.width * sc, dh = src.height * sc;
      g.drawImage(src, -w / 2 + (w - dw) * fx, -h / 2 + (h - dh) * fy, dw, dh);
      if (tone) { g.globalCompositeOperation = 'soft-light'; g.fillStyle = tone; g.fillRect(-w / 2, -h / 2, w, h); }
      g.restore();
      g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); g.lineWidth = 3; g.strokeStyle = 'rgba(30,20,10,0.6)'; g.stroke();
      return;
    }
    // paper mat (rect / tear / arch)
    const matPath = () => {
      if (shape === 'arch') {
        const r = hw;
        g.moveTo(-hw, hh); g.lineTo(-hw, -hh + r); g.arc(0, -hh + r, r, Math.PI, 0); g.lineTo(hw, hh); g.closePath();
      } else if (shape === 'tear') {
        const rr = rng(seed); const n = 12;
        g.moveTo(-hw + 18, -hh);
        for (let i = 1; i <= n; i++) g.lineTo(-hw + (i / n) * W, -hh + (i % 2 ? 5 : -4) * (0.5 + rr()));
        g.lineTo(hw - 6, -hh); g.lineTo(hw, -hh + 12);
        for (let i = 1; i <= n; i++) g.lineTo(hw + (i % 2 ? -5 : 4) * (0.5 + rr()), -hh + (i / n) * H);
        g.lineTo(hw, hh - 8); g.lineTo(hw - 14, hh);
        for (let i = 1; i <= n; i++) g.lineTo(hw - (i / n) * W, hh + (i % 2 ? -5 : 4) * (0.5 + rr()));
        g.lineTo(-hw + 8, hh); g.lineTo(-hw, hh - 12);
        for (let i = 1; i <= n; i++) g.lineTo(-hw + (i % 2 ? 5 : -4) * (0.5 + rr()), hh - (i / n) * H);
        g.closePath();
      } else g.roundRect(-hw, -hh, W, H, 14);
    };
    g.save(); g.shadowColor = 'rgba(20,12,6,0.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.beginPath(); matPath(); g.fillStyle = paper; g.fill(); g.restore();
    // photo area
    const px = -hw + mat, py = -hh + mat;
    g.save();
    if (shape === 'arch') { const r = hw - mat; g.beginPath(); g.moveTo(px, py + h); g.lineTo(px, py + r); g.arc(0, py + r, r, Math.PI, 0); g.lineTo(px + w, py + h); g.closePath(); }
    else if (shape === 'tear') { g.beginPath(); g.roundRect(px + 2, py + 2, w - 4, h - 4, 8); }
    else g.beginPath(), g.roundRect(px, py, w, h, 8);
    g.clip();
    const sc = fit === 'cover' ? Math.max(w / src.width, h / src.height) : Math.min(w / src.width, h / src.height);
    const dw = src.width * sc, dh = src.height * sc;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(src, px + (w - dw) * fx, py + (h - dh) * fy, dw, dh);
    if (tone) { g.globalCompositeOperation = 'soft-light'; g.fillStyle = tone; g.fillRect(px, py, w, h); }
    g.restore();
    g.lineWidth = 3; g.strokeStyle = 'rgba(30,20,10,0.5)';
    if (shape === 'arch') { const r = hw - mat; g.beginPath(); g.moveTo(px, py + h); g.lineTo(px, py + r); g.arc(0, py + r, r, Math.PI, 0); g.lineTo(px + w, py + h); g.closePath(); g.stroke(); }
    else g.strokeRect(px, py, w, h);
    if (caption) {
      const cy = hh - capH / 2;
      inkText(g, caption, 0, cy + 2, fitPx(caption, W - 30, Math.min(50, capH * 0.6)), { fill: '#2a1a0e' });
    }
    if (tape) {
      g.save(); g.translate(0, -hh + 6); g.rotate(tapeRot); g.globalAlpha = 0.86; g.fillStyle = tape;
      g.beginPath(); g.moveTo(-W * 0.2, -15); for (let i = 0; i <= 6; i++) g.lineTo(-W * 0.2 + i * W * 0.066, -15 + (i % 2 ? 3 : -3)); g.lineTo(W * 0.2, 15); for (let i = 6; i >= 0; i--) g.lineTo(-W * 0.2 + i * W * 0.066, 15 + (i % 2 ? -3 : 3)); g.closePath(); g.fill();
      g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * W * 0.05 - 10, -14); g.lineTo(i * W * 0.05 + 10, 14); g.stroke(); }
      g.restore();
    }
  }, { ...O, outline: opt.outline ?? 13 });
}

// =====================================================================
// The yawn: a big open mouth sticker + breath arcs + sleepy zzz
// =====================================================================
export function yawnMouthSt(w = 520, opt = {}) {
  const { lip = '#c4564a', lip2 = '#93342f', inner = '#3a0e14', tongue = '#e46b66', line = '#2a0d10' } = opt;
  const h = Math.round(w * 0.74);
  return makeSticker(w, h, g => {
    const rx = w / 2 - 16, ry = h / 2 - 18;
    // outer lips (wide bean shape)
    const lipPath = (sx, sy) => {
      g.beginPath();
      g.moveTo(-rx * sx, -ry * 0.05 * sy);
      g.bezierCurveTo(-rx * 0.72 * sx, -ry * 1.05 * sy, rx * 0.72 * sx, -ry * 1.05 * sy, rx * sx, -ry * 0.05 * sy);
      g.bezierCurveTo(rx * 0.8 * sx, ry * 1.08 * sy, -rx * 0.8 * sx, ry * 1.08 * sy, -rx * sx, -ry * 0.05 * sy);
      g.closePath();
    };
    // lip body
    lipPath(1, 1); const lg = g.createLinearGradient(0, -ry, 0, ry); lg.addColorStop(0, lip); lg.addColorStop(0.55, lip); lg.addColorStop(1, lip2); g.fillStyle = lg; g.fill(); g.lineWidth = 8; g.strokeStyle = line; g.lineJoin = 'round'; g.stroke();
    // mouth cavity
    g.save(); lipPath(0.80, 0.80); const ig = g.createRadialGradient(0, ry * 0.3, 10, 0, 0, ry); ig.addColorStop(0, '#1c0508'); ig.addColorStop(0.6, inner); ig.addColorStop(1, '#5a1a20'); g.fillStyle = ig; g.fill(); g.lineWidth = 7; g.strokeStyle = line; g.stroke(); g.restore();
    // cavity clip for tongue, uvula, teeth
    g.save(); lipPath(0.80, 0.80); g.clip();
    // uvula
    g.beginPath(); g.ellipse(0, -ry * 0.52, rx * 0.075, ry * 0.16, 0, 0, 7); g.fillStyle = '#d9696a'; g.fill(); g.lineWidth = 5; g.strokeStyle = line; g.stroke();
    // tongue
    g.beginPath(); g.moveTo(-rx * 0.42, ry * 0.82); g.bezierCurveTo(-rx * 0.38, ry * 0.08, rx * 0.38, ry * 0.08, rx * 0.42, ry * 0.82); g.closePath();
    const tg = g.createLinearGradient(0, ry * 0.1, 0, ry * 0.8); tg.addColorStop(0, '#f08a84'); tg.addColorStop(1, tongue); g.fillStyle = tg; g.fill(); g.lineWidth = 6; g.strokeStyle = line; g.stroke();
    g.beginPath(); g.moveTo(0, ry * 0.2); g.lineTo(0, ry * 0.62); g.lineWidth = 4; g.strokeStyle = 'rgba(120,30,36,0.55)'; g.stroke();
    // upper teeth row
    const tw = rx * 0.24, th = ry * 0.26, n = 5, x0 = -tw * n / 2;
    for (let i = 0; i < n; i++) {
      g.beginPath(); g.roundRect(x0 + i * tw + 2, -ry * 0.80, tw - 4, th * (i === 0 || i === n - 1 ? 0.82 : 1), 12); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 5; g.strokeStyle = line; g.stroke();
    }
    // lower teeth (small)
    for (let i = 0; i < 4; i++) {
      const x = -tw * 2 + i * tw + tw / 2; g.beginPath(); g.roundRect(x - tw * 0.36, ry * 0.66, tw * 0.72, ry * 0.2, 10); g.fillStyle = '#f3ead8'; g.fill(); g.lineWidth = 4.5; g.strokeStyle = line; g.stroke();
    }
    g.restore();
    // lip highlight
    g.beginPath(); g.moveTo(-rx * 0.5, -ry * 0.62); g.quadraticCurveTo(0, -ry * 0.86, rx * 0.5, -ry * 0.62); g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,220,200,0.42)'; g.stroke();
  }, { outline: 15, blur: 26, offsetY: 14, doubleOutline: 5 });
}

// breath / sound arcs ("آهــااا" vibes): 3 arcs radiating to the right
export function breathArcsSt(opt = {}) {
  const { col = '#ffe9a8', line = '#5a3410', n = 3 } = opt;
  const W = 300, H = 420;
  return makeSticker(W, H, g => {
    for (let i = 0; i < n; i++) {
      const r = 80 + i * 62;
      g.beginPath(); g.arc(-W / 2 + 10, 0, r, -0.62, 0.62);
      g.lineWidth = 30; g.strokeStyle = line; g.lineCap = 'round'; g.stroke();
      g.beginPath(); g.arc(-W / 2 + 10, 0, r, -0.62, 0.62); g.lineWidth = 16; g.strokeStyle = col; g.lineCap = 'round'; g.stroke();
    }
  }, { outline: 12, blur: 20, offsetY: 10, doubleOutline: 4 });
}

// sleepy "Z z z"
export function zzzSt(opt = {}) {
  const { col = '#dfe6ff', line = '#2a2a5a' } = opt;
  return makeSticker(300, 300, g => {
    const z = (x, y, s, rot) => {
      g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = 'round'; g.lineCap = 'round';
      const zz = (lw, col2) => { g.beginPath(); g.moveTo(-s * 0.42, -s * 0.5); g.lineTo(s * 0.42, -s * 0.5); g.lineTo(-s * 0.42, s * 0.5); g.lineTo(s * 0.42, s * 0.5); g.lineWidth = lw; g.strokeStyle = col2; g.stroke(); };
      zz(s * 0.36, line); zz(s * 0.2, col); g.restore();
    };
    z(-70, 55, 78, -0.2); z(5, -15, 112, -0.1); z(95, -110, 150, 0.06);
  }, { outline: 12, blur: 20, offsetY: 10, doubleOutline: 4 });
}

// =====================================================================
// Open eye sticker (the viewer's eye) — watches the viewer
// =====================================================================
export function eyeSt(w = 420, opt = {}) {
  const { iris0 = '#7fb2d8', iris1 = '#1f5a8a', iris2 = '#0c2238', lid = '#f6ecd8' } = opt;
  const h = Math.round(w * 0.62);
  return makeSticker(w, h, g => {
    const rx = w / 2 - 14, ry = h / 2 - 16;
    g.beginPath(); g.moveTo(-rx, 6); g.quadraticCurveTo(0, -ry * 1.35, rx, 6); g.quadraticCurveTo(0, ry * 1.25, -rx, 6); g.closePath();
    g.fillStyle = '#fdf8ee'; g.fill(); g.save(); g.clip();
    const r = ry * 0.86;
    const ig = g.createRadialGradient(-r * 0.15, -r * 0.2, 4, 0, 0, r); ig.addColorStop(0, iris0); ig.addColorStop(0.55, iris1); ig.addColorStop(0.9, iris2); ig.addColorStop(1, '#06121e');
    g.fillStyle = ig; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    const rr = rng(5); g.strokeStyle = 'rgba(180,215,240,0.4)'; g.lineWidth = 3;
    for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283 + rr() * 0.1, r0 = r * 0.4 + rr() * 8, r1 = r * 0.88 + rr() * 6; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); }
    g.strokeStyle = 'rgba(10,20,34,0.6)'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, r * 0.92, 0, 7); g.stroke();
    g.fillStyle = '#04070c'; g.beginPath(); g.arc(0, 0, r * 0.46, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(-r * 0.3, -r * 0.3, r * 0.2, r * 0.14, -0.5, 0, 7); g.fill();
    g.fillStyle = 'rgba(223,243,255,0.85)'; g.beginPath(); g.arc(r * 0.28, r * 0.3, r * 0.08, 0, 7); g.fill();
    // soft upper-lid shadow
    const sh = g.createLinearGradient(0, -ry, 0, -ry * 0.1); sh.addColorStop(0, 'rgba(26,40,60,0.5)'); sh.addColorStop(1, 'rgba(26,40,60,0)'); g.fillStyle = sh; g.fillRect(-rx, -ry * 1.2, rx * 2, ry * 1.2);
    g.restore();
    // lids
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-rx, 6); g.quadraticCurveTo(0, -ry * 1.38, rx, 6); g.lineWidth = 22; g.strokeStyle = '#22141a'; g.stroke();
    g.beginPath(); g.moveTo(-rx + 6, 8); g.quadraticCurveTo(0, ry * 1.22, rx - 6, 8); g.lineWidth = 12; g.strokeStyle = '#22141a'; g.stroke();
    // lashes on the outer (left) side
    g.lineWidth = 8; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-rx + 30 + i * 16, -ry * 0.42 - i * 16); g.lineTo(-rx + 4 + i * 24, -ry * 0.62 - i * 26); g.stroke(); }
  }, { outline: 15, blur: 26, offsetY: 14, doubleOutline: 5 });
}

// =====================================================================
// Icon glyphs drawn inside round chips (chipSt)
// =====================================================================
export function drawEyeGlyph(g, r, col = '#1f5a8a') {
  g.beginPath(); g.moveTo(-r * 0.62, 0); g.quadraticCurveTo(0, -r * 0.62, r * 0.62, 0); g.quadraticCurveTo(0, r * 0.62, -r * 0.62, 0); g.closePath(); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = r * 0.09; g.strokeStyle = '#22141a'; g.stroke();
  g.beginPath(); g.arc(0, 0, r * 0.26, 0, 7); g.fillStyle = col; g.fill(); g.beginPath(); g.arc(0, 0, r * 0.1, 0, 7); g.fillStyle = '#04070c'; g.fill(); g.beginPath(); g.arc(-r * 0.09, -r * 0.09, r * 0.06, 0, 7); g.fillStyle = '#fff'; g.fill();
}
export function drawEarGlyph(g, r) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-r * 0.18, r * 0.56); g.bezierCurveTo(-r * 0.52, r * 0.3, -r * 0.5, -r * 0.5, -r * 0.02, -r * 0.58); g.bezierCurveTo(r * 0.46, -r * 0.62, r * 0.58, -r * 0.05, r * 0.26, r * 0.22); g.bezierCurveTo(r * 0.04, r * 0.4, r * 0.08, r * 0.58, -r * 0.18, r * 0.56);
  g.lineWidth = r * 0.2; g.strokeStyle = '#7a3a1a'; g.stroke();
  g.beginPath(); g.moveTo(-r * 0.16, r * 0.05); g.bezierCurveTo(r * 0.06, -r * 0.05, r * 0.2, -r * 0.2, r * 0.06, -r * 0.3); g.lineWidth = r * 0.11; g.strokeStyle = '#c46a3a'; g.stroke();
  // sound arcs at the left
  for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(-r * 0.42, -r * 0.05, r * (0.26 + i * 0.2), Math.PI * 0.72, Math.PI * 1.28); g.lineWidth = r * 0.09; g.strokeStyle = '#2a8a8a'; g.stroke(); }
}
export function drawThinkGlyph(g, r) {
  // thought cloud + dots
  g.fillStyle = '#fffaf0'; g.strokeStyle = '#22141a'; g.lineWidth = r * 0.08;
  for (const [x, y, rr] of [[-r * 0.2, -r * 0.1, r * 0.3], [r * 0.16, -r * 0.22, r * 0.32], [r * 0.36, r * 0.06, r * 0.22], [-r * 0.02, r * 0.16, r * 0.24]]) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.stroke(); }
  g.beginPath(); g.arc(r * 0.06, r * 0.02, r * 0.1, 0, 7); g.fillStyle = '#4a6a9a'; g.fill(); g.beginPath(); g.arc(-r * 0.2, r * 0.5, r * 0.09, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.strokeStyle = '#22141a'; g.lineWidth = r * 0.06; g.stroke(); g.beginPath(); g.arc(-r * 0.36, r * 0.66, r * 0.055, 0, 7); g.fill(); g.stroke();
}
export function drawHeartGlyph(g, r, c0 = '#ff7a8a', c1 = '#c62f4a') {
  g.save(); g.scale(r / 100, r / 100);
  g.beginPath(); g.moveTo(0, 62); g.bezierCurveTo(-110, -10, -70, -84, 0, -34); g.bezierCurveTo(70, -84, 110, -10, 0, 62); g.closePath();
  const gr = g.createRadialGradient(-20, -20, 6, 0, 0, 80); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fill(); g.lineWidth = 8; g.strokeStyle = '#3a0d16'; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.ellipse(-30, -22, 16, 10, -0.5, 0, 7); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fill();
  g.restore();
}
export function drawFlaskGlyph(g, r) {
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-r * 0.14, -r * 0.62); g.lineTo(-r * 0.14, -r * 0.16); g.lineTo(-r * 0.56, r * 0.5); g.quadraticCurveTo(-r * 0.62, r * 0.62, -r * 0.46, r * 0.62); g.lineTo(r * 0.46, r * 0.62); g.quadraticCurveTo(r * 0.62, r * 0.62, r * 0.56, r * 0.5); g.lineTo(r * 0.14, -r * 0.16); g.lineTo(r * 0.14, -r * 0.62); g.closePath();
  g.fillStyle = '#e8f6ff'; g.fill();
  g.save(); g.clip(); g.fillStyle = '#3aa0c8'; g.fillRect(-r, r * 0.2, r * 2, r); g.fillStyle = '#7ad0e8'; g.fillRect(-r, r * 0.2, r * 2, r * 0.12);
  g.fillStyle = 'rgba(255,255,255,0.7)'; for (const [x, y, rr] of [[-0.2, 0.42, 0.07], [0.14, 0.34, 0.05], [0.3, 0.5, 0.04]]) { g.beginPath(); g.arc(x * r, y * r, rr * r, 0, 7); g.fill(); } g.restore();
  g.lineWidth = r * 0.09; g.strokeStyle = '#16324a'; g.stroke();
  g.beginPath(); g.moveTo(-r * 0.24, -r * 0.62); g.lineTo(r * 0.24, -r * 0.62); g.lineWidth = r * 0.13; g.strokeStyle = '#16324a'; g.stroke();
}
export function drawThermoGlyph(g, r, cold = true) {
  g.lineCap = 'round';
  g.beginPath(); g.roundRect(-r * 0.13, -r * 0.66, r * 0.26, r * 0.9, r * 0.13); g.fillStyle = '#fbf6ea'; g.fill(); g.lineWidth = r * 0.08; g.strokeStyle = '#22141a'; g.stroke();
  g.beginPath(); g.arc(0, r * 0.5, r * 0.22, 0, 7); g.fillStyle = cold ? '#3a8ad8' : '#e0503a'; g.fill(); g.lineWidth = r * 0.08; g.strokeStyle = '#22141a'; g.stroke();
  g.beginPath(); g.moveTo(0, r * 0.5); g.lineTo(0, cold ? r * 0.12 : -r * 0.3); g.lineWidth = r * 0.14; g.strokeStyle = cold ? '#3a8ad8' : '#e0503a'; g.stroke();
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(r * 0.2, -r * 0.5 + i * r * 0.2); g.lineTo(r * 0.36, -r * 0.5 + i * r * 0.2); g.lineWidth = r * 0.06; g.strokeStyle = '#22141a'; g.stroke(); }
}
export function drawPersonGlyph(g, r, col = '#6a4a8a') {
  g.beginPath(); g.arc(0, -r * 0.26, r * 0.24, 0, 7); g.fillStyle = col; g.fill();
  g.beginPath(); g.moveTo(-r * 0.46, r * 0.5); g.quadraticCurveTo(-r * 0.46, r * 0.02, 0, r * 0.02); g.quadraticCurveTo(r * 0.46, r * 0.02, r * 0.46, r * 0.5); g.closePath(); g.fillStyle = col; g.fill();
}
export function drawSnowGlyph(g, r, col = '#bfe6ff', line = '#1f5a8a') {
  g.lineCap = 'round';
  for (const [lw, c] of [[r * 0.2, line], [r * 0.1, col]]) for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * 0.62); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); g.restore(); }
}

// =====================================================================
// Science props
// =====================================================================
// O2 gas cylinder
export function oxygenSt(opt = {}) {
  const { c0 = '#4fb6b0', c1 = '#14666e', band = '#f6f0e0', line = '#0d2a30' } = opt;
  const W = 300, H = 520;
  return makeSticker(W, H, g => {
    // body
    g.beginPath(); g.moveTo(-92, -150); g.bezierCurveTo(-92, -215, 92, -215, 92, -150); g.lineTo(92, 200); g.quadraticCurveTo(92, 226, 66, 226); g.lineTo(-66, 226); g.quadraticCurveTo(-92, 226, -92, 200); g.closePath();
    const bg = g.createLinearGradient(-92, 0, 92, 0); bg.addColorStop(0, c0); bg.addColorStop(0.42, '#8fe0d8'); bg.addColorStop(0.62, c0); bg.addColorStop(1, c1); g.fillStyle = bg; g.fill(); g.lineWidth = 8; g.strokeStyle = line; g.stroke();
    // white band with O2
    g.save(); g.beginPath(); g.rect(-92, -70, 184, 120); g.clip(); g.fillStyle = band; g.fillRect(-92, -70, 184, 120); g.restore();
    g.beginPath(); g.moveTo(-92, -70); g.lineTo(92, -70); g.moveTo(-92, 50); g.lineTo(92, 50); g.lineWidth = 5; g.strokeStyle = line; g.stroke();
    inkText(g, 'O₂', 0, -8, 96, { fill: '#0f4a52', dir: 'ltr', weight: 900 });
    // base ring
    g.beginPath(); g.roundRect(-100, 226, 200, 36, 14); g.fillStyle = '#2a5a66'; g.fill(); g.lineWidth = 8; g.strokeStyle = line; g.stroke();
    // neck + valve
    g.beginPath(); g.rect(-30, -246, 60, 44); g.fillStyle = '#c9a24a'; g.fill(); g.lineWidth = 7; g.strokeStyle = line; g.stroke();
    g.beginPath(); g.roundRect(-66, -292, 132, 48, 14); g.fillStyle = '#e2b84a'; g.fill(); g.lineWidth = 7; g.strokeStyle = line; g.stroke();
    g.beginPath(); g.arc(0, -300, 26, Math.PI, 0); g.fillStyle = '#d24a3a'; g.fill(); g.lineWidth = 7; g.strokeStyle = line; g.stroke();
    // pressure gauge
    g.beginPath(); g.arc(92, -262, 46, 0, 7); g.fillStyle = '#fbf3df'; g.fill(); g.lineWidth = 8; g.strokeStyle = line; g.stroke();
    g.beginPath(); g.moveTo(92, -262); g.lineTo(118, -284); g.lineWidth = 7; g.strokeStyle = '#c62828'; g.lineCap = 'round'; g.stroke();
    g.beginPath(); g.arc(92, -262, 7, 0, 7); g.fillStyle = line; g.fill();
  }, { ...O, outline: 14 });
}

// red cross / x stamp
export function crossSt(size = 240, col = '#d2302a', line = '#3a0a08') {
  return makeSticker(size, size, g => {
    const s = size / 2 - 12; g.lineCap = 'round';
    for (const [lw, c] of [[s * 0.5, line], [s * 0.34, col]]) { g.beginPath(); g.moveTo(-s * 0.62, -s * 0.62); g.lineTo(s * 0.62, s * 0.62); g.moveTo(s * 0.62, -s * 0.62); g.lineTo(-s * 0.62, s * 0.62); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); }
  }, { ...O });
}
export function checkSt(size = 240, col = '#2f9a5a', line = '#0c2a16') {
  return makeSticker(size, size, g => {
    const s = size / 2 - 12; g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); g.moveTo(-s * 0.66, s * 0.02); g.lineTo(-s * 0.16, s * 0.52); g.lineTo(s * 0.7, -s * 0.5); };
    path(); g.lineWidth = s * 0.5; g.strokeStyle = line; g.stroke(); path(); g.lineWidth = s * 0.34; g.strokeStyle = col; g.stroke();
  }, { ...O });
}

// =====================================================================
// Mirror sticker («آینه‌ای»): ornate hand mirror reflecting a little neuron
// =====================================================================
export function mirrorSt(opt = {}) {
  const { frame0 = '#ffe9a2', frame1 = '#c9831f', line = '#3a1e08', glass0 = '#d8f4f0', glass1 = '#5fb8c0' } = opt;
  const W = 330, H = 440;
  return makeSticker(W, H, g => {
    g.lineJoin = 'round';
    // handle
    g.beginPath(); g.moveTo(-26, 70); g.lineTo(-34, 200); g.quadraticCurveTo(0, 222, 34, 200); g.lineTo(26, 70); g.closePath();
    const hg = g.createLinearGradient(-34, 0, 34, 0); hg.addColorStop(0, frame1); hg.addColorStop(0.5, frame0); hg.addColorStop(1, frame1); g.fillStyle = hg; g.fill(); g.lineWidth = 7; g.strokeStyle = line; g.stroke();
    g.beginPath(); g.arc(0, 206, 16, 0, 7); g.fillStyle = '#2aa7a0'; g.fill(); g.lineWidth = 6; g.strokeStyle = line; g.stroke();
    // frame ellipse
    g.beginPath(); g.ellipse(0, -62, 132, 168, 0, 0, 7); const fg = g.createLinearGradient(-130, -200, 130, 80); fg.addColorStop(0, frame0); fg.addColorStop(0.5, frame1); fg.addColorStop(1, frame0); g.fillStyle = fg; g.fill(); g.lineWidth = 8; g.strokeStyle = line; g.stroke();
    // glass
    g.beginPath(); g.ellipse(0, -62, 100, 134, 0, 0, 7); const gg = g.createLinearGradient(-100, -196, 100, 72); gg.addColorStop(0, glass0); gg.addColorStop(1, glass1); g.fillStyle = gg; g.fill(); g.lineWidth = 6; g.strokeStyle = line; g.stroke();
    // reflected neuron
    g.save(); g.beginPath(); g.ellipse(0, -62, 96, 130, 0, 0, 7); g.clip();
    const r = rng(23);
    g.strokeStyle = '#1a4a5a'; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + 0.3, L = 62 + r() * 26;
      g.beginPath(); g.moveTo(0, -62); g.quadraticCurveTo(Math.cos(a + 0.4) * L * 0.5, -62 + Math.sin(a + 0.4) * L * 0.5, Math.cos(a) * L, -62 + Math.sin(a) * L); g.lineWidth = 7; g.strokeStyle = '#1f5a6a'; g.stroke();
      g.beginPath(); g.arc(Math.cos(a) * L, -62 + Math.sin(a) * L, 8, 0, 7); g.fillStyle = '#f0b23a'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#3a1e08'; g.stroke();
    }
    g.beginPath(); g.arc(0, -62, 24, 0, 7); g.fillStyle = '#f4c64a'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#3a1e08'; g.stroke();
    g.beginPath(); g.arc(-8, -70, 7, 0, 7); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill();
    // glass shine
    g.beginPath(); g.moveTo(-74, -120); g.lineTo(-30, -176); g.lineWidth = 12; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineCap = 'round'; g.stroke();
    g.restore();
    // frame studs
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * 116, -62 + Math.sin(a) * 151, 6.5, 0, 7); g.fillStyle = '#2aa7a0'; g.fill(); g.lineWidth = 4; g.strokeStyle = line; g.stroke(); }
  }, { ...O, outline: 14 });
}

// big heart sticker (empathy)
export function heartSt(size = 300, opt = {}) {
  return makeSticker(size, size, g => drawHeartGlyph(g, size * 0.46, opt.c0 || '#ff7a8a', opt.c1 || '#c62f4a'), { ...O, outline: 14, doubleOutline: 5 });
}

// snowflake sticker
export function snowSt(r = 70, opt = {}) {
  const { col = '#e6f6ff', line = '#2a7aa0' } = opt;
  return makeSticker(r * 2 + 16, r * 2 + 16, g => {
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.lineWidth = r * 0.3; g.strokeStyle = line; g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.lineWidth = r * 0.16; g.strokeStyle = col; g.stroke(); for (const [f, l] of [[0.45, 0.28], [0.72, 0.2]]) { g.beginPath(); g.moveTo(0, -r * f); g.lineTo(-r * l, -r * (f + l * 0.7)); g.moveTo(0, -r * f); g.lineTo(r * l, -r * (f + l * 0.7)); g.lineWidth = r * 0.14; g.strokeStyle = col; g.stroke(); } g.restore(); }
    g.beginPath(); g.arc(0, 0, r * 0.12, 0, 7); g.fillStyle = col; g.fill();
  }, { outline: 11, blur: 20, offsetY: 10, doubleOutline: 4 });
}

// gold digit sticker for the counter window
export function digitSt(ch, px = 300, size = 420, opt = {}) {
  const c = makeCanvas(size, size), g = c.getContext('2d');
  goldText(g, ch, size / 2, size / 2 + px * 0.02, px, { dir: 'ltr', edge: '#2a1206', shadow: false });
  return makeStickerFromCanvas(c, { outline: opt.outline ?? 10, blur: 16, offsetY: 10, doubleOutline: 0, shadow: 'rgba(20,8,2,0.5)' });
}

// tally marks card «چند بار؟» — small note for counts
export function tallySt(n = 4, opt = {}) {
  const { col = '#b03a2a' } = opt; const W = 300, H = 210;
  return makeSticker(W, H, g => {
    g.lineCap = 'round';
    const xs = [-84, -42, 0, 42, 84];
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(xs[i], -58); g.lineTo(xs[i] + 6, 58); g.lineWidth = 22; g.strokeStyle = col; g.stroke(); }
    if (n >= 5) { g.beginPath(); g.moveTo(-110, 40); g.lineTo(112, -44); g.lineWidth = 22; g.strokeStyle = col; g.stroke(); }
  }, { outline: 10, blur: 16, offsetY: 8, doubleOutline: 0 });
}

// =====================================================================
// Thought cloud («فکر کردن»): a little yawning mouth inside a thought bubble + zzz
// =====================================================================
export function thinkBubbleSt(opt = {}) {
  const { fill = '#fbf3df', fill2 = '#e3d6b4', line = '#1f3a6a' } = opt;
  return makeSticker(420, 390, g => {
    g.lineJoin = 'round';
    const lobes = [[-88, -30, 92], [2, -78, 104], [98, -28, 88], [-18, 8, 104], [56, 12, 86]];
    const cloud = () => { g.beginPath(); for (const [x, y, r] of lobes) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } };
    cloud(); g.lineWidth = 8; g.strokeStyle = line; g.stroke();
    cloud(); const gr = g.createLinearGradient(0, -170, 0, 110); gr.addColorStop(0, fill); gr.addColorStop(1, fill2); g.fillStyle = gr; g.fill();
    // trailing dots
    for (const [x, y, r] of [[-150, 112, 26], [-196, 152, 17], [-228, 184, 11]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = 7; g.strokeStyle = line; g.stroke(); }
    // mini yawn mouth
    g.save(); g.translate(-18, -64); g.scale(1, 1);
    g.beginPath(); g.ellipse(0, 0, 66, 46, 0, 0, 7); g.fillStyle = '#c4564a'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2a0d10'; g.stroke();
    g.beginPath(); g.ellipse(0, 2, 46, 30, 0, 0, 7); g.fillStyle = '#3a0e14'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#2a0d10'; g.stroke();
    g.save(); g.beginPath(); g.ellipse(0, 2, 44, 28, 0, 0, 7); g.clip();
    g.beginPath(); g.ellipse(0, 26, 24, 15, 0, 0, 7); g.fillStyle = '#e46b66'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#2a0d10'; g.stroke();
    g.beginPath(); g.roundRect(-26, -32, 22, 14, 4); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#2a0d10'; g.stroke();
    g.beginPath(); g.roundRect(4, -32, 22, 14, 4); g.fillStyle = '#fffaf0'; g.fill(); g.stroke();
    g.restore(); g.restore();
    // zzz
    g.save(); g.translate(96, -110); g.lineCap = 'round'; g.lineJoin = 'round';
    const zz = (x, y, s) => { g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.5); g.lineTo(x + s * 0.5, y - s * 0.5); g.lineTo(x - s * 0.5, y + s * 0.5); g.lineTo(x + s * 0.5, y + s * 0.5); g.lineWidth = s * 0.34; g.strokeStyle = line; g.stroke(); g.lineWidth = s * 0.16; g.strokeStyle = '#ffd24a'; g.stroke(); };
    zz(-22, 20, 36); zz(6, -8, 48); zz(34, -42, 60); g.restore();
    // caption
    inkText(g, 'فکر کردن', 10, 74, 62, { fill: '#1a2a5a' });
  }, { ...O, outline: 14 });
}

// =====================================================================
// «آشناها» card: warm portrait chip + heart badge + breath puffs
// =====================================================================
export function familiarCardSt(opt = {}) {
  const { caption = 'آشناها', fill = '#fff3d8', fill2 = '#ffcf86', rim = '#7a4212', ink = '#5a2a0a' } = opt;
  const W = 380, H = 450;
  return makeSticker(W, H, g => {
    g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, 28); const cg = g.createLinearGradient(0, -H / 2, 0, H / 2); cg.addColorStop(0, fill); cg.addColorStop(1, fill2); g.fillStyle = cg; g.fill(); g.lineWidth = 7; g.strokeStyle = rim; g.stroke();
    g.beginPath(); g.roundRect(-W / 2 + 12, -H / 2 + 12, W - 24, H - 24, 20); g.lineWidth = 3; g.strokeStyle = 'rgba(122,66,18,0.5)'; g.stroke();
    // portrait disc
    g.beginPath(); g.arc(0, -66, 116, 0, 7); const pg = g.createRadialGradient(-30, -100, 10, 0, -66, 120); pg.addColorStop(0, '#fff6d6'); pg.addColorStop(1, '#f0a83a'); g.fillStyle = pg; g.fill(); g.lineWidth = 7; g.strokeStyle = ink; g.stroke();
    g.save(); g.translate(0, -62); drawPersonGlyph(g, 112, '#6a3410'); g.restore();
    // heart badge
    g.save(); g.translate(92, -164); g.rotate(0.18); drawHeartGlyph(g, 46, '#ff8a96', '#c62f4a'); g.restore();
    // breath puffs (left)
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-104 - i * 22, -128 - i * 8, 16 - i * 3, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 5; g.strokeStyle = rim; g.stroke(); }
    inkText(g, caption, 0, 128, fitPx(caption, W - 60, 82), { fill: ink });
    g.strokeStyle = 'rgba(122,66,18,0.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-W / 2 + 40, 84); g.lineTo(W / 2 - 40, 84); g.stroke();
  }, { ...O, outline: 14 });
}

// =====================================================================
// Neuron doodle (teal/gold) + gold neuron chip
// =====================================================================
export function drawNeuronGlyph(g, r, col = '#1a5a6a', hi = '#f0b23a', line = '#12303a') {
  g.lineCap = 'round'; g.lineJoin = 'round';
  const arms = [[-0.5, 2.6], [2.3, 1.5], [3.9, 2.2], [5.3, 1.4], [0.9, 1.2], [3.1, 0.9]];
  for (const [a, L] of arms) {
    const ex = Math.cos(a) * r * 0.62 * (L / 2.6), ey = Math.sin(a) * r * 0.62 * (L / 2.6);
    const mx = Math.cos(a + 0.5) * r * 0.36, my = Math.sin(a + 0.5) * r * 0.36;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(mx, my, ex, ey); g.lineWidth = r * 0.22; g.strokeStyle = line; g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(mx, my, ex, ey); g.lineWidth = r * 0.1; g.strokeStyle = col; g.stroke();
    g.beginPath(); g.arc(ex, ey, r * 0.09, 0, 7); g.fillStyle = hi; g.fill(); g.lineWidth = r * 0.05; g.strokeStyle = line; g.stroke();
  }
  g.beginPath(); g.arc(0, 0, r * 0.26, 0, 7); g.fillStyle = hi; g.fill(); g.lineWidth = r * 0.09; g.strokeStyle = line; g.stroke();
  g.beginPath(); g.arc(-r * 0.08, -r * 0.08, r * 0.07, 0, 7); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill();
}

// =====================================================================
// Yawn counter board: «شمارندهٔ خمیازه» + two odometer windows (digits are separate stickers) + mini mouth icon
// =====================================================================
export const BOARD = { W: 840, H: 320, dY: 40, dX: 86, dScale: 0.66, px: 206, size: 240 };
export function boardSt(opt = {}) {
  const { c0 = '#2c3a78', c1 = '#12173c', rim = '#f0c04a', c2 = '#1c2660', c3 = '#0a0e2a' } = opt;
  const { W, H } = BOARD;
  return makeSticker(W, H, g => {
    g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, 44);
    const bg = g.createLinearGradient(0, -H / 2, 0, H / 2); bg.addColorStop(0, c0); bg.addColorStop(0.5, c2); bg.addColorStop(1, c1); g.fillStyle = bg; g.fill(); g.lineWidth = 8; g.strokeStyle = rim; g.stroke();
    g.beginPath(); g.roundRect(-W / 2 + 14, -H / 2 + 14, W - 28, H - 28, 34); g.lineWidth = 3; g.strokeStyle = 'rgba(255,226,150,0.5)'; g.stroke();
    // title
    goldText(g, 'شمارندهٔ خمیازه', 0, -H / 2 + 64, 58, { edge: '#1a1020' });
    // windows
    for (const sx of [-1, 1]) {
      const x = sx * BOARD.dX, y = BOARD.dY, ww = 138, hh = 176;
      g.beginPath(); g.roundRect(x - ww / 2, y - hh / 2, ww, hh, 22);
      const wg = g.createLinearGradient(0, y - hh / 2, 0, y + hh / 2); wg.addColorStop(0, c3); wg.addColorStop(1, '#161230'); g.fillStyle = wg; g.fill(); g.lineWidth = 6; g.strokeStyle = rim; g.stroke();
      g.beginPath(); g.roundRect(x - ww / 2 + 8, y - hh / 2 + 8, ww - 16, hh - 16, 16); g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,226,150,0.35)'; g.stroke();
      // glass glint
      g.save(); g.beginPath(); g.roundRect(x - ww / 2 + 4, y - hh / 2 + 4, ww - 8, hh - 8, 20); g.clip(); g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(x - ww / 2, y - hh / 2 + 30); g.lineTo(x + ww / 2 - 20, y - hh / 2); g.lineTo(x + ww / 2, y - hh / 2); g.lineTo(x - ww / 2, y - hh / 2 + 70); g.closePath(); g.fill(); g.restore();
    }
    // colon
    goldText(g, ':', 0, BOARD.dY - 6, 92, { dir: 'ltr', edge: '#1a1020' });
    // mini yawn mouth icon (right)
    g.save(); g.translate(322, BOARD.dY + 2);
    g.beginPath(); g.arc(0, 0, 64, 0, 7); g.fillStyle = '#fbf3df'; g.fill(); g.lineWidth = 6; g.strokeStyle = rim; g.stroke();
    g.beginPath(); g.ellipse(0, 6, 36, 26, 0, 0, 7); g.fillStyle = '#c4564a'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#2a0d10'; g.stroke();
    g.beginPath(); g.ellipse(0, 8, 24, 15, 0, 0, 7); g.fillStyle = '#3a0e14'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#2a0d10'; g.stroke();
    g.beginPath(); g.roundRect(-15, -9, 13, 9, 3); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#2a0d10'; g.stroke();
    g.beginPath(); g.roundRect(2, -9, 13, 9, 3); g.fillStyle = '#fffaf0'; g.fill(); g.stroke();
    g.restore();
    // studs on the left edge
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-340, BOARD.dY - 44 + i * 44, 9, 0, 7); g.fillStyle = rim; g.fill(); g.lineWidth = 4; g.strokeStyle = '#3a2410'; g.stroke(); }
  }, { outline: 14, blur: 26, offsetY: 14, doubleOutline: 5 });
}

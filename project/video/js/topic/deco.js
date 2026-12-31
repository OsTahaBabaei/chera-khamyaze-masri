// topic/deco.js — painted stickers for this episode: capsules, plaques, ribbons, stamps, seals, sparks, arrows, icons.
// Each is a die-cut sticker built with the fixed makeSticker (outline + soft shadow).
import { makeSticker } from '../style/sticker.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeOut, easeOutBack, hash2, rgba, mix } from '../style/util.js';
import { fitPx, inkText, goldText, textW, makeStickerFromCanvas } from './kit.js';

// ---------- sun / moon disc ----------
export function sunSt(r = 150, opt = {}) {
  const { c0 = '#fff6d0', c1 = '#f3b53e', c2 = '#9a5716', rays = 16, ring = '#5a3410' } = opt;
  return makeSticker(r * 2 + 24, r * 2 + 24, g => {
    if (rays > 0) {
      for (let i = 0; i < rays; i++) {
        const a = i / rays * Math.PI * 2, w = 0.085;
        g.beginPath(); g.moveTo(Math.cos(a - w) * r * 0.92, Math.sin(a - w) * r * 0.92); g.lineTo(Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.16); g.lineTo(Math.cos(a + w) * r * 0.92, Math.sin(a + w) * r * 0.92); g.closePath();
        g.fillStyle = i % 2 ? c1 : '#f8d36a'; g.fill(); g.lineWidth = 4; g.strokeStyle = ring; g.lineJoin = 'round'; g.stroke();
      }
    }
    const gr = g.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r);
    gr.addColorStop(0, c0); gr.addColorStop(0.65, c1); gr.addColorStop(1, c2);
    g.beginPath(); g.arc(0, 0, r * 0.9, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = ring; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.72, 0, 7); g.lineWidth = 3; g.strokeStyle = 'rgba(90,42,10,0.5)'; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.035, 0, 7); g.fillStyle = 'rgba(110,54,12,0.55)'; g.fill(); }
  }, { outline: 14, blur: 24, offsetY: 14, doubleOutline: 5 });
}

// ---------- capsule label (rounded pill with text; optional icon chip on the right) ----------
export function capsuleSt(text, opt = {}) {
  const { px = 84, fill = '#fbf3df', fill2 = null, rim = '#5a3410', ink = '#2a1a0e', padX = 70, H = null, W = null, sub = null, gold = false } = opt;
  const tw = textW(text, px);
  const w = W ?? Math.round(tw + padX * 2), h = H ?? Math.round(px * 1.72 + (sub ? px * 0.5 : 0));
  return makeSticker(w, h, g => {
    const r = h / 2;
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, r);
    if (gold) { const gg = g.createLinearGradient(0, -h / 2, 0, h / 2); gg.addColorStop(0, '#fff4bc'); gg.addColorStop(0.45, '#f0b23a'); gg.addColorStop(0.6, '#c9831f'); gg.addColorStop(1, '#ffe08a'); g.fillStyle = gg; }
    else { const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, fill); gr.addColorStop(1, fill2 || fill); g.fillStyle = gr; }
    g.fill(); g.lineWidth = 6; g.strokeStyle = rim; g.stroke();
    g.beginPath(); g.roundRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, Math.max(8, r - 12)); g.lineWidth = 2.5; g.strokeStyle = gold ? 'rgba(90,50,10,0.45)' : 'rgba(120,90,50,0.35)'; g.stroke();
    const p = fitPx(text, w - padX * 1.2, px);
    inkText(g, text, 0, sub ? -h * 0.1 : 2, p, { fill: ink });
    if (sub) inkText(g, sub, 0, h * 0.26, Math.round(p * 0.42), { fill: ink, weight: 700 });
  }, { outline: 12, blur: 22, offsetY: 12, doubleOutline: 4 });
}

// ---------- brass plaque (engraved gold text on dark lacquer plate) ----------
export function plaqueTextSt(text, opt = {}) {
  const { px = 120, W = 560, H = 200, rim = '#e9b847', c0 = '#3a2410', c1 = '#1c0f06', sub = null, dir = 'rtl' } = opt;
  return makeSticker(W, H, g => {
    g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, Math.min(48, H * 0.3));
    const gr = g.createLinearGradient(0, -H / 2, 0, H / 2); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    g.fillStyle = gr; g.fill(); g.lineWidth = 6; g.strokeStyle = rim; g.stroke();
    g.beginPath(); g.roundRect(-W / 2 + 12, -H / 2 + 12, W - 24, H - 24, Math.min(38, H * 0.24)); g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,226,150,0.5)'; g.stroke();
    const p = fitPx(text, W - 90, px);
    goldText(g, text, 0, sub ? -H * 0.06 : 2, p, { dir });
    if (sub) inkText(g, sub, 0, H * 0.3, Math.round(p * 0.36), { fill: '#ffe9a8' });
  }, { outline: 12, blur: 22, offsetY: 12, doubleOutline: 4 });
}

// ---------- ribbon label / arrow banner ----------
export function ribbonSt(text, opt = {}) {
  const { px = 74, fill = '#fbf3df', fill2 = '#e9d7ac', stroke = '#5a3410', ink = '#2a1a0e', arrow = 0, w = null, h = null, dir = 'rtl', arrowCol = '#b03a2a', weight = 900 } = opt;
  const tw = textW(text, px, weight);
  const aw = arrow ? px * 1.25 : 0;
  const W = w ?? Math.round(tw + aw + px * 1.1); const H = h ?? Math.round(px * 1.62);
  return makeSticker(W, H, g => {
    const hw = W / 2, hh = H / 2, notch = H * 0.28;
    g.beginPath(); g.moveTo(-hw + notch, -hh); g.lineTo(hw - notch, -hh); g.lineTo(hw, 0); g.lineTo(hw - notch, hh); g.lineTo(-hw + notch, hh); g.lineTo(-hw, 0); g.closePath();
    const gr = g.createLinearGradient(0, -hh, 0, hh); gr.addColorStop(0, fill); gr.addColorStop(1, fill2);
    g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = stroke; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); g.moveTo(-hw + notch, -hh); g.lineTo(-hw + notch + 16, -hh + 12); g.lineTo(-hw + notch + 16, hh - 12); g.lineTo(-hw + notch, hh); g.closePath(); g.fillStyle = 'rgba(90,52,16,0.18)'; g.fill();
    g.beginPath(); g.moveTo(hw - notch, -hh); g.lineTo(hw - notch - 16, -hh + 12); g.lineTo(hw - notch - 16, hh - 12); g.lineTo(hw - notch, hh); g.closePath(); g.fill();
    const tx = arrow ? (arrow > 0 ? -aw / 2 : aw / 2) : 0;
    inkText(g, text, tx, 2, px, { fill: ink, dir });
    if (arrow) {
      const ax = arrow > 0 ? tx - tw / 2 - aw * 0.62 : tx + tw / 2 + aw * 0.62, ay = 0, s = hh * 0.52, d = arrow > 0 ? -1 : 1;
      g.beginPath(); g.moveTo(ax + d * s * 1.0, ay); g.lineTo(ax - d * s * 0.15, ay - s); g.lineTo(ax - d * s * 0.15, ay - s * 0.34); g.lineTo(ax - d * s * 1.05, ay - s * 0.34); g.lineTo(ax - d * s * 1.05, ay + s * 0.34); g.lineTo(ax - d * s * 0.15, ay + s * 0.34); g.lineTo(ax - d * s * 0.15, ay + s); g.closePath();
      g.fillStyle = arrowCol; g.fill(); g.lineWidth = 4; g.strokeStyle = stroke; g.lineJoin = 'round'; g.stroke();
    }
  }, { outline: 12, blur: 20, offsetY: 10, doubleOutline: 4 });
}

// ---------- rubber stamp (ink frame + text) ----------
export function stampSt(text, opt = {}) {
  const { px = 92, color = '#c62828', W = 520, H = 190, weight = 900 } = opt;
  return makeSticker(W, H, g => {
    const p = fitPx(text, W - 90, px, weight);
    g.beginPath(); g.roundRect(-W / 2 + 8, -H / 2 + 8, W - 16, H - 16, 22); g.lineWidth = 11; g.strokeStyle = color; g.stroke();
    g.beginPath(); g.roundRect(-W / 2 + 24, -H / 2 + 24, W - 48, H - 48, 12); g.lineWidth = 3.5; g.strokeStyle = color; g.stroke();
    inkText(g, text, 0, 3, p, { fill: color, weight });
  }, { outline: 10, blur: 16, offsetY: 8, doubleOutline: 0, shadow: 'rgba(20,12,6,0.3)' });
}

// ---------- wax seal ----------
export function sealSt(text, opt = {}) {
  const { r = 110, px = 56, c0 = '#d24a3a', c1 = '#8f1c16', line = '#4a0d0a', ink = '#ffe9a8' } = opt;
  return makeSticker(r * 2.5, r * 2.5, g => {
    g.beginPath();
    for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2; const rr = r * (1.0 + 0.07 * Math.sin(a * 9 + 1) + 0.04 * Math.sin(a * 17)); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath();
    const gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.1); gr.addColorStop(0, c0); gr.addColorStop(0.7, c1); gr.addColorStop(1, '#5a0f0c');
    g.fillStyle = gr; g.fill(); g.lineWidth = 6; g.strokeStyle = line; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.74, 0, 7); g.lineWidth = 5; g.strokeStyle = 'rgba(255,220,170,0.55)'; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.68, 0, 7); g.lineWidth = 3; g.strokeStyle = 'rgba(60,8,6,0.6)'; g.stroke();
    if (text) inkText(g, text, 0, 2, fitPx(text, r * 1.24, px), { fill: ink });
    else { g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-r * 0.34, 0); g.lineTo(-r * 0.08, r * 0.28); g.lineTo(r * 0.4, -r * 0.3); g.lineWidth = r * 0.2; g.strokeStyle = ink; g.stroke(); }
  }, { outline: 12, blur: 22, offsetY: 12, doubleOutline: 4 });
}

// ---------- spark / starburst (4-point sparkle) ----------
export function sparkSt(r = 90, opt = {}) {
  const { c = '#ffe27a', c2 = '#ffb02e', line = '#7a3a08' } = opt;
  return makeSticker(r * 2 + 16, r * 2 + 16, g => {
    g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.28 : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath();
    const gr = g.createRadialGradient(0, 0, r * 0.05, 0, 0, r); gr.addColorStop(0, '#fffbe6'); gr.addColorStop(0.5, c); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = line; g.lineJoin = 'round'; g.stroke();
  }, { outline: 10, blur: 18, offsetY: 10, doubleOutline: 3 });
}

// ---------- radial burst (celebration / pop) ----------
export function burstSt(seed = 1, c1 = '#ffd24a', c2 = '#ff8a3a', c3 = '#fff3c4', n = 22, R = 190, line = '#7a2a08') {
  const c = makeCanvas(R * 2 + 60, R * 2 + 60), g = c.getContext('2d'); g.translate(R + 30, R + 30); const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + (r() - 0.5) * 0.10, w = 0.035 + r() * 0.02, l = R * (0.78 + r() * 0.22);
    g.beginPath(); g.moveTo(Math.cos(a - w) * R * 0.3, Math.sin(a - w) * R * 0.3); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.lineTo(Math.cos(a + w) * R * 0.3, Math.sin(a + w) * R * 0.3); g.closePath();
    const gr = g.createLinearGradient(Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3, Math.cos(a) * l, Math.sin(a) * l); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = line; g.stroke();
  }
  g.beginPath(); g.arc(0, 0, R * 0.16, 0, 7); g.fillStyle = c3; g.fill(); g.lineWidth = 5; g.strokeStyle = line; g.stroke();
  return makeStickerFromCanvas(c, { outline: 10, blur: 18, offsetY: 8, doubleOutline: 0 });
}

// ---------- hand-drawn wavy arrow (points along +x from tail to head; rot to aim) ----------
export function arrowSt(opt = {}) {
  const { len = 360, col = '#b03a2a', line = '#3a1408', lw = 22, curve = 0.28 } = opt;
  const W = len + 80, H = Math.round(len * Math.abs(curve) + 160);
  return makeSticker(W, H, g => {
    const x0 = -W / 2 + 30, x1 = W / 2 - 80, y0 = 0, amp = -H * 0.5 * Math.sign(curve || 1) * Math.min(1, Math.abs(curve) * 2.4);
    const path = () => { g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + (x1 - x0) * 0.35, amp, x0 + (x1 - x0) * 0.65, amp, x1, 0); };
    g.lineCap = 'round'; g.lineJoin = 'round';
    path(); g.lineWidth = lw + 12; g.strokeStyle = line; g.stroke();
    path(); g.lineWidth = lw; g.strokeStyle = col; g.stroke();
    // head
    const hs = 46;
    g.beginPath(); g.moveTo(x1 + hs, 0); g.lineTo(x1 - hs * 0.55, -hs); g.lineTo(x1 - hs * 0.15, 0); g.lineTo(x1 - hs * 0.55, hs); g.closePath();
    g.fillStyle = col; g.fill(); g.lineWidth = 10; g.strokeStyle = line; g.stroke();
  }, { outline: 13, blur: 22, offsetY: 12, doubleOutline: 4 });
}

// ---------- round icon chip (circle with a drawn glyph) ----------
export function chipSt(r, draw, opt = {}) {
  const { c0 = '#ffffff', c1 = '#e8dcc0', rim = '#3a2410' } = opt;
  return makeSticker(r * 2 + 12, r * 2 + 12, g => {
    const gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 6; g.strokeStyle = rim; g.stroke();
    g.save(); g.beginPath(); g.arc(0, 0, r - 4, 0, 7); g.clip(); draw(g, r); g.restore();
  }, { outline: 12, blur: 20, offsetY: 12, doubleOutline: 4 });
}

// ---------- cloud ----------
export function cloudSt(s = 1.1, opt = {}) {
  const { color = '#fbf6ea', line = '#3a4a5e', flip = 1 } = opt;
  const W = Math.round(400 * s), H = Math.round(190 * s);
  return makeSticker(W, H, g => {
    g.save(); g.scale(flip, 1);
    const lobes = [[-110, 10, 78], [-40, -30, 92], [40, -18, 86], [112, 14, 74]];
    g.beginPath();
    for (const [x, y, r] of lobes) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); }
    g.rect(-110, 10, 224, 76); g.fillStyle = color; g.fill(); g.lineWidth = 9; g.strokeStyle = line; g.stroke();
    g.restore();
  }, { outline: 13, blur: 20, offsetY: 12 });
}

// ---------- paper tag (luggage tag with a hole + string) ----------
export function tagSt(text, opt = {}) {
  const { px = 110, fill = '#ffd84a', fill2 = '#f0a82a', rim = '#5a3410', ink = '#3a1e06', hole = 'left' } = opt;
  const tw = textW(text, px, 900);
  const W = Math.round(tw + px * 1.7), H = Math.round(px * 1.75);
  return makeSticker(W, H + 70, g => {
    g.lineCap = 'round';
    // shape
    const hw = W / 2, hh = H / 2, cut = H * 0.28, y0 = 18;
    g.beginPath(); g.moveTo(-hw + cut, y0 - hh); g.lineTo(hw - 16, y0 - hh); g.quadraticCurveTo(hw, y0 - hh, hw, y0 - hh + 16); g.lineTo(hw, y0 + hh - 16); g.quadraticCurveTo(hw, y0 + hh, hw - 16, y0 + hh); g.lineTo(-hw + cut, y0 + hh); g.lineTo(-hw, y0); g.closePath();
    const gr = g.createLinearGradient(0, y0 - hh, 0, y0 + hh); gr.addColorStop(0, fill); gr.addColorStop(1, fill2); g.fillStyle = gr; g.fill(); g.lineWidth = 7; g.strokeStyle = rim; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); g.moveTo(-hw + cut + 16, y0 - hh + 14); g.lineTo(hw - 22, y0 - hh + 14); g.lineTo(hw - 22, y0 + hh - 14); g.lineTo(-hw + cut + 16, y0 + hh - 14); g.lineTo(-hw + 22, y0); g.closePath(); g.lineWidth = 3; g.strokeStyle = 'rgba(90,52,16,0.5)'; g.stroke();
    // hole + string loop
    const hx = -hw + cut * 0.72 + 10, hy = y0;
    g.beginPath(); g.moveTo(hx - 4, hy - 6); g.quadraticCurveTo(hx - 40, y0 - hh - 74, hx + 40, y0 - hh - 66); g.lineWidth = 7; g.strokeStyle = '#6a4424'; g.stroke();
    g.beginPath(); g.arc(hx, hy, 13, 0, 7); g.fillStyle = '#3a2410'; g.fill(); g.lineWidth = 5; g.strokeStyle = rim; g.stroke();
    inkText(g, text, 14, y0 + 2, fitPx(text, W - cut - 70, px), { fill: ink });
  }, { outline: 13, blur: 22, offsetY: 12, doubleOutline: 4 });
}

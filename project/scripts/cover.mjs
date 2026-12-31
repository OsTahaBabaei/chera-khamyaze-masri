// COVER: 1080x1920 sticker-collage poster for «چرا خمیازه مسریه؟»
// Usage: node scripts/cover.mjs <out.png> [title] [pose]
import puppeteer from 'puppeteer-core';
import path from 'path'; import fs from 'fs'; import http from 'http'; import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url)); const root = path.resolve(__dirname, '..');
const out = process.argv[2];
const title = process.argv[3] || 'چرا خمیازه مسریه؟';
const pose = process.argv[4] || 'explain';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Vazirmatn';src:url('Vazirmatn-Black.woff2') format('woff2');font-weight:900}
@font-face{font-family:'Vazirmatn';src:url('Vazirmatn-Bold.woff2') format('woff2');font-weight:700}
body{margin:0;background:#000}canvas{display:block;width:1080px;height:1920px}
</style></head><body><canvas id="c" width="1080" height="1920"></canvas>
<script type="module">
import { paperTexture } from './js/style/paint.js';
import { makeCanvas, rng } from './js/style/util.js';
import { charSt } from './js/topic/chars.js';
import { assetsReady } from './js/topic/assets.js';
import { fitPx } from './js/topic/kit.js';
import { photoSt, yawnMouthSt, breathArcsSt, zzzSt, boardSt, BOARD, digitSt, eyeSt } from './js/topic/art.js';
import { sparkSt, stampSt } from './js/topic/deco.js';
import { drawTazhibFrame, drawShamseh } from './js/style/sticker.js';
const c = document.getElementById('c'), g = c.getContext('2d');
await document.fonts.load('900 60px Vazirmatn'); await document.fonts.load('700 40px Vazirmatn'); await document.fonts.ready;
await assetsReady;
// ---- background: sleepy indigo → cool blue → turquoise → warm → gold
paperTexture(g, 1080, 1920, { base: '#efe6d0', seed: 12, veins: true });
const gr = g.createLinearGradient(0, 0, 0, 1920);
gr.addColorStop(0.00, 'rgba(22,26,84,0.92)'); gr.addColorStop(0.26, 'rgba(40,86,150,0.80)'); gr.addColorStop(0.50, 'rgba(42,167,160,0.72)'); gr.addColorStop(0.74, 'rgba(240,160,70,0.72)'); gr.addColorStop(1.00, 'rgba(255,210,110,0.80)');
g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
g.save(); g.globalAlpha = 0.10; drawShamseh(g, 540, 860, 560, { tone: 'gold', petals: 28, lw: 4 }); g.restore();
// tazhib frame (drawn full-canvas then cropped)
const frame = makeCanvas(1400, 2320), fg = frame.getContext('2d'); fg.translate(160, 200); drawTazhibFrame(fg, { tone: 'gold' });
g.drawImage(frame, -160, -200, 1400, 2320, 0, 0, 1080, 1920);
const r = rng(5); for (let i = 0; i < 70; i++) { const x = r() * 1080, y = r() * 620, s = 1 + r() * 2.4; g.fillStyle = 'rgba(255,243,207,' + (0.3 + r() * 0.5) + ')'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
// ---- sticker stamps
const stamp = (st, cx, cy, sc, rot = 0, sx = null, sy = null) => { g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sx ?? sc, sy ?? sc); g.drawImage(st.canvas, -st.cx, -st.cy); g.restore(); };
const cat = photoSt('cat1', 300, 300, { shape: 'oval', mat: 12 }); stamp(cat, 150, 800, 0.8, -0.14);
const dog = photoSt('dog1', 250, 250, { shape: 'oval', mat: 12 }); stamp(dog, 932, 800, 0.8, 0.12);
const chimp = photoSt('chimp', 300, 210, { shape: 'rect', mat: 12, caption: 'شامپانزه', capH: 54 }); stamp(chimp, 897, 1215, 0.48, 0.08);
const baby = photoSt('baby', 230, 190, { shape: 'rect', mat: 12, caption: 'نوزاد', capH: 50 }); stamp(baby, 142, 1235, 0.52, -0.08);
const mouth = yawnMouthSt(560); stamp(mouth, 540, 1020, 0.95, 0.02);
const arcs1 = breathArcsSt({ col: '#ffe9a8', line: '#5a3410' }); stamp(arcs1, 930, 1020, 0.82, 0); stamp(arcs1, 150, 1020, -0.82, 0);
const zz = zzzSt(); stamp(zz, 925, 600, 0.6, 0.12);
const BS = 0.84, BY = 720;
const board = boardSt(); stamp(board, 540, BY, BS, -0.012);
stamp(digitSt('۰', 300, 420), 540 - BOARD.dX * BS, BY + BOARD.dY * BS, BS, 0, 0.46, 0.46);
stamp(digitSt('۴', 300, 420), 540 + BOARD.dX * BS, BY + BOARD.dY * BS, BS, 0, 0.46, 0.46);
const eye2 = eyeSt(420); stamp(eye2, 765, 1480, 0.7, 0.07);
const stp = stampSt('قطعی نیست!', { px: 104, color: '#c62828', W: 660, H: 200 }); stamp(stp, 775, 1690, 0.62, -0.09);
const ch = charSt('${pose}', 640); stamp(ch, 235, 1705, 1.12, -0.03);
const sp = sparkSt(80, { c: '#ffe27a', c2: '#ff9a2e', line: '#7a3a08' }); stamp(sp, 985, 1300, 0.7, 0.3); stamp(sp, 85, 1300, 0.6, 0.6); stamp(sp, 990, 520, 0.55, 0.2); stamp(sp, 92, 520, 0.5, 0.5);
// ---- title block: 2 lines, gold with dark outline
g.save(); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
const drawTitleLine = (txt, y, px) => {
  g.font = '900 ' + px + 'px Vazirmatn'; g.lineJoin = 'round';
  const w = g.measureText(txt).width;
  g.save(); g.fillStyle = 'rgba(10,7,24,0.95)'; const rx = 540 - w / 2 - 40, ry = y - px * 0.68, rw = w + 80, rh = px * 1.36; g.beginPath(); g.roundRect(rx, ry, rw, rh, 40); g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(249,226,154,0.9)'; g.stroke(); g.restore();
  g.save(); g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 16; g.shadowOffsetY = 8; g.strokeStyle = '#1a0f08'; g.lineWidth = px * 0.16; g.strokeText(txt, 540, y); g.shadowColor = 'transparent'; g.restore();
  g.fillStyle = '#1a0f08'; g.strokeText(txt, 540, y);
  const tg = g.createLinearGradient(0, y - px * 0.55, 0, y + px * 0.55); tg.addColorStop(0, '#fff6c4'); tg.addColorStop(0.35, '#ffd24a'); tg.addColorStop(0.62, '#e89a22'); tg.addColorStop(0.82, '#ffe08a'); tg.addColorStop(1, '#c57a1a');
  g.fillStyle = tg; g.fillText(txt, 540, y);
};
const parts = '${title}'.split(' ');
const l1 = parts.length > 2 ? parts.slice(0, 2).join(' ') : '${title}';
const l2 = parts.length > 2 ? parts.slice(2).join(' ') : '';
drawTitleLine(l1, 128, fitPx(l1, 860, 104));
if (l2) drawTitleLine(l2, 248, fitPx(l2, 860, 118));
g.restore();
window.__done = true;
</script></body></html>`;
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); if (u === '/cover.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(html); return; } const f = path.join(root, 'video', u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--hide-scrollbars', '--allow-file-access-from-files'] });
const page = await browser.newPage(); await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
page.on('pageerror', e => console.log('[pageerror]', e.message.slice(0, 400)));
await page.goto(`http://127.0.0.1:${port}/cover.html`, { waitUntil: 'networkidle0' });
await page.waitForFunction('window.__done === true', { timeout: 90000 });
await page.screenshot({ path: out, type: 'png' });
console.log('cover saved', out);
await browser.close(); server.close();

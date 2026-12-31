import puppeteer from 'puppeteer-core';
import path from 'path'; import fs from 'fs'; import http from 'http'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); const f = path.join(root, 'video', u === '/' ? 'index.html' : u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--no-sandbox', '--allow-file-access-from-files'] });
const page = await browser.newPage(); await page.setViewport({ width: 1080, height: 1920 });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html`, { waitUntil: 'networkidle0' });
await page.waitForFunction('window.__ready===true', { timeout: 60000 });
for (const t of process.argv.slice(2).map(Number)) {
  const out = await page.evaluate((tt) => { try { window.DirectorTimeline.setTime(tt); return 'ok'; } catch (e) { return String(e.stack || e).slice(0, 900); } }, t);
  console.log('t=' + t, out);
}
await browser.close(); server.close();

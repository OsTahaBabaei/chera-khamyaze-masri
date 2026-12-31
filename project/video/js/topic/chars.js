// topic/chars.js — the narrator: the user's 10 character PNGs as die-cut stickers (makeSticker, white outline + soft shadow). Never redrawn.
import { makeSticker } from '../style/sticker.js';
import { img } from './assets.js';

const MOODS = { think: 'c01', explain: 'c02', point: 'c03', side: 'c04', peek: 'c05', shush: 'c06', bored: 'c07', surprise: 'c08', shrug: 'c09', smug: 'c10' };
// content height in design px; the source PNGs are ~400px tall so each sticker is supersampled 2x and downscaled for crisp edges.
export const CHAR_H = 640;
const cache = {};
export function charSt(key, H = CHAR_H) {
  const id = key + '_' + H;
  if (cache[id]) return cache[id];
  const im = img(MOODS[key] || key);
  const W = Math.round(H * im.width / im.height);
  const SS = 2;
  const c = document.createElement('canvas'); c.width = W * SS + 4; c.height = H * SS + 4;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(im, 2, 2, W * SS, H * SS);
  const st = makeSticker(W, H, gg => {
    gg.imageSmoothingEnabled = true; gg.imageSmoothingQuality = 'high'; gg.drawImage(c, -W / 2 - 1, -H / 2 - 1, W + 2, H + 2);
  }, { outline: 14, blur: 26, offsetY: 14, doubleOutline: 5 });
  cache[id] = st;
  return st;
}

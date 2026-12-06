#!/usr/bin/env node
/**
 * Генератор иконок и заставок Zoosistant. Без зависимостей.
 *
 *   node tools/make-icons.mjs
 *
 * Создаёт assets/*.png (apple-touch-icon, favicon, PWA-иконки),
 * assets/splash/*.png (заставки iPhone) и прописывает ссылки на них в index.html.
 */
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'assets');
const SPLASH_DIR = join(ASSETS, 'splash');
mkdirSync(SPLASH_DIR, { recursive: true });

/* ---------- raster ---------- */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a, b, t) => a + (b - a) * t;
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

function image(w, h) {
  return { w, h, data: new Uint8ClampedArray(w * h * 4) };
}

function blend(img, x, y, color, alpha) {
  if (alpha <= 0 || x < 0 || y < 0 || x >= img.w || y >= img.h) return;
  const d = img.data;
  const i = (y * img.w + x) * 4;
  const da = d[i + 3] / 255;
  const ia = 1 - alpha;
  const oa = alpha + da * ia;
  if (oa <= 0) { d[i] = d[i + 1] = d[i + 2] = d[i + 3] = 0; return; }
  d[i] = (color[0] * alpha + d[i] * da * ia) / oa;
  d[i + 1] = (color[1] * alpha + d[i + 1] * da * ia) / oa;
  d[i + 2] = (color[2] * alpha + d[i + 2] * da * ia) / oa;
  d[i + 3] = oa * 255;
}

const sdRoundRect = (px, py, cx, cy, hw, hh, r) => {
  const qx = Math.abs(px - cx) - (hw - r);
  const qy = Math.abs(py - cy) - (hh - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};

const sdEllipse = (px, py, cx, cy, rx, ry) =>
  (Math.hypot((px - cx) / rx, (py - cy) / ry) - 1) * Math.min(rx, ry);

const sdSegment = (px, py, ax, ay, bx, by) => {
  const vx = bx - ax, vy = by - ay;
  const wx = px - ax, wy = py - ay;
  const len = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, (vx * wx + vy * wy) / len));
  return Math.hypot(wx - vx * t, wy - vy * t);
};

function fillShape(img, bounds, sdf, colorAt) {
  const x0 = Math.max(0, Math.floor(bounds[0]));
  const y0 = Math.max(0, Math.floor(bounds[1]));
  const x1 = Math.min(img.w - 1, Math.ceil(bounds[2]));
  const y1 = Math.min(img.h - 1, Math.ceil(bounds[3]));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = sdf(x + 0.5, y + 0.5);
      const a = clamp01(0.5 - d);
      if (a > 0) blend(img, x, y, colorAt(x, y), a);
    }
  }
}

function roundRect(img, cx, cy, hw, hh, r, colorAt) {
  fillShape(img, [cx - hw - 2, cy - hh - 2, cx + hw + 2, cy + hh + 2],
    (x, y) => sdRoundRect(x, y, cx, cy, hw, hh, r), colorAt);
}

function ellipse(img, cx, cy, rx, ry, color) {
  fillShape(img, [cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2],
    (x, y) => sdEllipse(x, y, cx, cy, rx, ry), () => color);
}

function polyline(img, points, width, color) {
  const half = width / 2;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    fillShape(img,
      [Math.min(ax, bx) - half - 2, Math.min(ay, by) - half - 2, Math.max(ax, bx) + half + 2, Math.max(ay, by) + half + 2],
      (x, y) => sdSegment(x, y, ax, ay, bx, by) - half,
      () => color);
  }
}

/* ---------- brand mark ---------- */

const G1 = hex('#12C2B0');
const G2 = hex('#3FD9C4');
const G3 = hex('#5EEAD4');
const WHITE = [255, 255, 255];
const PULSE = hex('#0A8F84');

function brandGradient(x, y, w, h) {
  const t = clamp01((x / w + y / h) / 2);
  const a = t < 0.5 ? G1 : G2;
  const b = t < 0.5 ? G2 : G3;
  const k = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
}

function drawMark(img, size, opts = {}) {
  const scale = opts.scale ?? 0.84;
  const rounded = opts.rounded ?? false;
  const background = opts.background !== false;

  if (background) {
    const r = rounded ? size * 0.225 : 0;
    roundRect(img, size / 2, size / 2, size / 2, size / 2, r, (x, y) => brandGradient(x, y, size, size));
  }

  const s = (size / 100) * scale;
  const off = (size - 100 * s) / 2;
  const P = (x, y) => [off + x * s, off + y * s];

  const toes = [[30, 44, 7, 9], [43, 34, 6.5, 9], [57, 34, 6.5, 9], [70, 44, 7, 9]];
  toes.forEach(([cx, cy, rx, ry]) => {
    const [px, py] = P(cx, cy);
    ellipse(img, px, py, rx * s, ry * s, WHITE);
  });
  const [padX, padY] = P(50, 63);
  ellipse(img, padX, padY, 16 * s, 13 * s, WHITE);

  if (size >= 40) {
    const path = [[34, 63], [39, 63], [42, 57], [46, 69], [50, 61], [53, 64], [66, 64]].map(([x, y]) => P(x, y));
    polyline(img, path, Math.max(1.6, 3 * s), PULSE);
  }
}

function makeIcon(size, opts) {
  const img = image(size, size);
  drawMark(img, size, opts);
  return img;
}

function makeSplash(w, h) {
  const img = image(w, h);
  const A = hex('#E4FBF6'), B = hex('#F3F6F8'), C = hex('#FFF3E1');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const t = clamp01((x * 0.38 + y) / (w * 0.38 + h));
      const a = t < 0.52 ? A : B;
      const b = t < 0.52 ? B : C;
      const k = t < 0.52 ? t / 0.52 : (t - 0.52) / 0.48;
      const i = (y * w + x) * 4;
      img.data[i] = mix(a[0], b[0], k);
      img.data[i + 1] = mix(a[1], b[1], k);
      img.data[i + 2] = mix(a[2], b[2], k);
      img.data[i + 3] = 255;
    }
  }
  const side = Math.round(Math.min(w, h) * 0.26);
  const cx = w / 2;
  const cy = h * 0.44;
  const tile = image(side, side);
  drawMark(tile, side, { scale: 0.84, rounded: true });
  const ox = Math.round(cx - side / 2);
  const oy = Math.round(cy - side / 2);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const si = (y * side + x) * 4;
      const a = tile.data[si + 3] / 255;
      if (a > 0) blend(img, ox + x, oy + y, [tile.data[si], tile.data[si + 1], tile.data[si + 2]], a);
    }
  }
  return img;
}

/* ---------- png ---------- */

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePNG(img, level = 9) {
  const { w, h, data } = img;
  const stride = w * 4 + 1;
  const raw = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    raw[y * stride] = 0;
    Buffer.from(data.buffer, y * w * 4, w * 4).copy(raw, y * stride + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

function save(path, img, level) {
  writeFileSync(path, encodePNG(img, level));
  console.log('  ✓', path.replace(ROOT + '/', ''));
}

/* ---------- build ---------- */

console.log('\nZoosistant · генерация иконок\n');

save(join(ASSETS, 'apple-touch-icon.png'), makeIcon(180, { scale: 0.84, rounded: false }));
save(join(ASSETS, 'apple-touch-icon-167.png'), makeIcon(167, { scale: 0.84, rounded: false }));
save(join(ASSETS, 'apple-touch-icon-152.png'), makeIcon(152, { scale: 0.84, rounded: false }));
save(join(ASSETS, 'apple-touch-icon-120.png'), makeIcon(120, { scale: 0.84, rounded: false }));
save(join(ASSETS, 'icon-192.png'), makeIcon(192, { scale: 0.84, rounded: true }));
save(join(ASSETS, 'icon-512.png'), makeIcon(512, { scale: 0.84, rounded: true }));
save(join(ASSETS, 'icon-maskable-512.png'), makeIcon(512, { scale: 0.62, rounded: false }));
save(join(ASSETS, 'favicon-32.png'), makeIcon(32, { scale: 0.9, rounded: true }));
save(join(ASSETS, 'favicon-16.png'), makeIcon(16, { scale: 0.94, rounded: true }));

const SPLASHES = [
  [1320, 2868, 440, 956, 3],
  [1206, 2622, 402, 874, 3],
  [1290, 2796, 430, 932, 3],
  [1179, 2556, 393, 852, 3],
  [1170, 2532, 390, 844, 3],
  [1242, 2688, 414, 896, 3],
  [1125, 2436, 375, 812, 3],
  [1080, 2340, 360, 780, 3],
  [828, 1792, 414, 896, 2],
  [1242, 2208, 414, 736, 3],
  [750, 1334, 375, 667, 2]
];

console.log('\nЗаставки iPhone:\n');
const links = [];
for (const [w, h, dw, dh, dpr] of SPLASHES) {
  const file = `${w}x${h}.png`;
  save(join(SPLASH_DIR, file), makeSplash(w, h), 6);
  links.push(
    `<link rel="apple-touch-startup-image" href="./assets/splash/${file}" ` +
    `media="(device-width: ${dw}px) and (device-height: ${dh}px) and (-webkit-device-pixel-ratio: ${dpr}) and (orientation: portrait)">`
  );
}

const indexPath = join(ROOT, 'index.html');
if (existsSync(indexPath)) {
  const html = readFileSync(indexPath, 'utf8');
  const block = `<!-- IOS-SPLASH:START -->\n${links.map((l) => '    ' + l).join('\n')}\n    <!-- IOS-SPLASH:END -->`;
  const re = /<!-- IOS-SPLASH:START -->[\s\S]*?<!-- IOS-SPLASH:END -->/;
  const next = re.test(html) ? html.replace(re, block) : html.replace('</head>', `    ${block}\n</head>`);
  writeFileSync(indexPath, next);
  console.log('\n  ✓ index.html — ссылки на заставки обновлены');
}

console.log('\nГотово. Закоммитьте assets/ и index.html.\n');

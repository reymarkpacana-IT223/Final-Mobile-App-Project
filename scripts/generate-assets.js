/**
 * Generates the QuickOrder app icon, adaptive icon layers, splash image and favicon.
 * No extra packages: draws with signed-distance shapes and writes PNGs with zlib.
 * Run: npm run assets
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ORANGE = [255, 107, 53];
const WHITE = [255, 255, 255];

// ---------- PNG writer ----------
const CRC_TABLE = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function writePng(file, size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = pixel((x + 0.5) / size, (y + 0.5) / size, 1 / size);
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r;
      raw[o + 1] = g;
      raw[o + 2] = b;
      raw[o + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(file, png);
  console.log('wrote', path.relative(process.cwd(), file), `${size}x${size}`);
}

// ---------- shapes (signed distance, <0 = inside) ----------
const roundRect = (x, y, cx, cy, hw, hh, r) => {
  const qx = Math.abs(x - cx) - hw + r;
  const qy = Math.abs(y - cy) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};
const segment = (x, y, ax, ay, bx, by, r) => {
  const px = x - ax, py = y - ay, dx = bx - ax, dy = by - ay;
  const h = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - dx * h, py - dy * h) - r;
};
const cover = (d, px) => Math.max(0, Math.min(1, 0.5 - d / px)); // anti-aliasing

/**
 * The logo (shopping bag with a check mark) in a unit square.
 * scale < 1 shrinks it around the centre (for adaptive icon safe zone / splash).
 * Returns { bag, check } coverage 0..1.
 */
function logo(x, y, px, scale = 1) {
  const u = (x - 0.5) / scale + 0.5;
  const v = (y - 0.5) / scale + 0.5;
  const p = px / scale;
  const body = roundRect(u, v, 0.5, 0.6, 0.27, 0.22, 0.06);
  const ring = Math.abs(Math.hypot(u - 0.5, v - 0.38) - 0.12) - 0.032;
  const handle = v < 0.4 ? ring : 1;
  const bag = cover(Math.min(body, handle), p);
  const check = Math.min(
    segment(u, v, 0.39, 0.6, 0.47, 0.68, 0.035),
    segment(u, v, 0.47, 0.68, 0.62, 0.52, 0.035),
  );
  return { bag, check: cover(check, p) };
}
const mix = (a, b, t) => a.map((c, i) => Math.round(c + (b[i] - c) * t));

const out = (name) => path.join(__dirname, '..', 'assets', name);

// Full icon: orange rounded background + white bag + orange check
writePng(out('icon.png'), 1024, (x, y, px) => {
  const { bag, check } = logo(x, y, px, 0.9);
  let c = mix(ORANGE, WHITE, bag);
  c = mix(c, ORANGE, check * bag);
  return [...c, 255];
});

// Adaptive icon (Android): background layer + transparent foreground in the 66% safe zone
writePng(out('android-icon-background.png'), 512, () => [...ORANGE, 255]);
writePng(out('android-icon-foreground.png'), 1024, (x, y, px) => {
  const { bag, check } = logo(x, y, px, 0.62);
  const c = mix(WHITE, ORANGE, check);
  return [...c, Math.round(bag * 255)];
});
writePng(out('android-icon-monochrome.png'), 1024, (x, y, px) => {
  const { bag, check } = logo(x, y, px, 0.62);
  return [255, 255, 255, Math.round(bag * (1 - check) * 255)];
});

// Splash: white logo on transparent (background colour is set in app.json)
writePng(out('splash-icon.png'), 1024, (x, y, px) => {
  const { bag, check } = logo(x, y, px, 0.95);
  return [255, 255, 255, Math.round(bag * (1 - check) * 255)];
});

writePng(out('favicon.png'), 48, (x, y, px) => {
  const { bag, check } = logo(x, y, px, 1);
  let c = mix(ORANGE, WHITE, bag);
  c = mix(c, ORANGE, check * bag);
  return [...c, 255];
});

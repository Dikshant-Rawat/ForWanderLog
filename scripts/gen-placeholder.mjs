// Generates real raster placeholder PNGs (then converted to WebP by the caller).
// Pure Node (zlib built-in) — no dependencies.
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c & 0xffffffff;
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
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

// Make a smooth vertical gradient with a subtle vignette so it looks intentional.
function makePng({ w, h, top, bottom, label }) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    const rowOff = y * (w * 3 + 1);
    raw[rowOff] = 0; // filter type: none
    for (let x = 0; x < w; x++) {
      const t = y / (h - 1);
      // ease the blend
      const e = t * t * (3 - 2 * t);
      // radial vignette: dim toward the edges for depth
      const cx = (x - w / 2) / (w / 2);
      const cy = (y - h / 2) / (h / 2);
      const vig = Math.min(1, Math.sqrt(cx * cx + cy * cy));
      const shade = 1 - 0.35 * vig;
      const r = Math.round((top[0] + (bottom[0] - top[0]) * e) * shade);
      const g = Math.round((top[1] + (bottom[1] - top[1]) * e) * shade);
      const b = Math.round((top[2] + (bottom[2] - top[2]) * e) * shade);
      const o = rowOff + 1 + x * 3;
      raw[o] = r;
      raw[o + 1] = g;
      raw[o + 2] = b;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 2;  // color type: RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);

  writeFileSync(label, png);
  console.log('wrote', label, png.length, 'bytes', `(${w}x${h})`);
}

// Warm "stepwell in late afternoon" palette for the hero.
makePng({
  w: 1200,
  h: 600,
  top: [59, 41, 33],      // #3b2921
  bottom: [26, 20, 16],   // #1a1410
  label: 'public/assets/wander-stepwell.png',
});

// Portrait placeholder (sepia tone, 520x650 as used by the license card).
makePng({
  w: 520,
  h: 650,
  top: [214, 187, 155],   // #d6bb9b
  bottom: [167, 139, 107], // #a78b6b
  label: 'public/assets/wander-portrait.png',
});

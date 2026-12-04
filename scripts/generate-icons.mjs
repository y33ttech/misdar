import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve('public/icons');
fs.mkdirSync(outDir, { recursive: true });

// Minimal pure-Node PNG encoder (RGBA)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function inRoundedRect(x, y, rx, ry, rw, rh, r) {
  const cx = Math.max(rx + r, Math.min(x, rx + rw - r));
  const cy = Math.max(ry + r, Math.min(y, ry + rh - r));
  return Math.hypot(x - cx, y - cy) <= r;
}

function renderIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const s = size / 128;

  const setPixel = (x, y, r, g, b, a = 255) => {
    const idx = (y * size + x) * 4;
    if (a >= 255) {
      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = 255;
    } else if (a > 0) {
      const alpha = a / 255;
      rgba[idx] = Math.round(r * alpha + rgba[idx] * (1 - alpha));
      rgba[idx + 1] = Math.round(g * alpha + rgba[idx + 1] * (1 - alpha));
      rgba[idx + 2] = Math.round(b * alpha + rgba[idx + 2] * (1 - alpha));
      rgba[idx + 3] = 255;
    }
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const ux = x / s;
      const uy = y / s;

      // Navy background #172635
      setPixel(x, y, 0x17, 0x26, 0x35, 255);

      // Clipboard body (subtle fill + white outline)
      const outerClip = inRoundedRect(ux, uy, 22, 26, 64, 78, 9);
      const innerClip = inRoundedRect(ux, uy, 26, 30, 56, 70, 5);
      if (outerClip) {
        if (innerClip) {
          setPixel(x, y, 0x25, 0x3a, 0x4f, 255);
        } else {
          setPixel(x, y, 0xff, 0xff, 0xff, 255);
        }
      }

      // Azure top clip bar #0495f8
      if (inRoundedRect(ux, uy, 40, 18, 28, 15, 5)) {
        setPixel(x, y, 0x04, 0x95, 0xf8, 255);
      }

      // Checklist lines inside clipboard
      const d1 = distToSegment(ux, uy, 36, 52, 72, 52);
      const d2 = distToSegment(ux, uy, 36, 68, 64, 68);
      const d3 = distToSegment(ux, uy, 36, 84, 56, 84);
      if (d1 <= 2.6 || d2 <= 2.6 || d3 <= 2.6) {
        setPixel(x, y, 0xff, 0xff, 0xff, 255);
      }

      // Badge cutout + IDF Green circle #4e9f3d
      const distBadge = Math.hypot(ux - 90, uy - 86);
      if (distBadge <= 24) {
        setPixel(x, y, 0x17, 0x26, 0x35, 255);
      }
      if (distBadge <= 20) {
        setPixel(x, y, 0x4e, 0x9f, 0x3d, 255);
      }

      // White checkmark inside green badge
      const ck1 = distToSegment(ux, uy, 80, 86.5, 87, 93.5);
      const ck2 = distToSegment(ux, uy, 87, 93.5, 101, 79);
      if (Math.min(ck1, ck2) <= 2.9) {
        setPixel(x, y, 0xff, 0xff, 0xff, 255);
      }
    }
  }

  return encodePNG(size, size, rgba);
}

for (const [filename, size] of [
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
]) {
  fs.writeFileSync(path.join(outDir, filename), renderIcon(size));
  console.log(`Generated ${filename} (${size}x${size})`);
}

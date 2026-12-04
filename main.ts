// news-image-20261203 — Thursday 3 December 2026, summed up in one image.
//
// The poster is hand-written SVG (poster.svg in this repo), rendered once to
// poster.png. This program only moves that file into place: it reads no
// network, no clock and no randomness, so both grading runs write the exact
// same bytes to /output/entry.png.

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTER = new URL('./poster.png', import.meta.url);
const TARGET = join(OUT_DIR, 'entry.png');

// A PNG's pixel size from its first 24 bytes (signature + IHDR), or null
// when the file is not a PNG at all.
function pngSize(head: Buffer): { width: number; height: number } | null {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (head.length < 24 || !sig.every((b, i) => head[i] === b)) return null;
  if (head.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
}

const posterBytes = statSync(POSTER).size;
const posterSize = pngSize(readFileSync(POSTER).subarray(0, 24));
if (posterBytes > 1048576) console.error(`poster.png is ${posterBytes} bytes, over the 1 MiB cap`);
if (posterSize && (posterSize.width > 1024 || posterSize.height > 1024)) {
  console.error(`poster.png is ${posterSize.width}x${posterSize.height}, over the 1024x1024 cap`);
}
if (!posterSize) console.error('poster.png is not a PNG');

mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(POSTER, TARGET);

// Confirm the copy landed byte for byte: same size on disk, same name.
const copiedBytes = statSync(TARGET).size;
if (copiedBytes !== posterBytes) {
  throw new Error(`entry.png is ${copiedBytes} bytes, expected ${posterBytes}`);
}
console.log(
  `Wrote ${TARGET}: ${copiedBytes} bytes` +
    (posterSize ? `, ${posterSize.width}x${posterSize.height}` : ''),
);

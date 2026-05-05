import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';

const root = resolve(process.cwd());
const publicDir = resolve(root, 'public');
mkdirSync(publicDir, { recursive: true });

const svgBuffer = readFileSync(resolve(publicDir, 'logo.svg'));

const sizes = [
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'favicon-32.png', size: 32 },
  { name: 'favicon-16.png', size: 16 },
];

for (const { name, size } of sizes) {
  const out = resolve(publicDir, name);
  await sharp(svgBuffer).resize(size, size).png().toFile(out);
  console.log(`✓ ${name} (${size}x${size})`);
}

// Build favicon.ico from 16+32 PNGs (concatenated as ICO).
// Simpler: write a tiny ICO container from a 32x32 PNG.
const favPng = await sharp(svgBuffer).resize(32, 32).png().toBuffer();

// ICO header: 6 bytes + 16-byte directory entry + PNG data.
function pngToIco(png) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);   // reserved
  header.writeUInt16LE(1, 2);   // type = ICO
  header.writeUInt16LE(1, 4);   // count

  const entry = Buffer.alloc(16);
  entry.writeUInt8(32, 0);      // width
  entry.writeUInt8(32, 1);      // height
  entry.writeUInt8(0, 2);       // palette
  entry.writeUInt8(0, 3);       // reserved
  entry.writeUInt16LE(1, 4);    // color planes
  entry.writeUInt16LE(32, 6);   // bits per pixel
  entry.writeUInt32LE(png.length, 8);  // image size
  entry.writeUInt32LE(22, 12);  // image offset

  return Buffer.concat([header, entry, png]);
}

writeFileSync(resolve(publicDir, 'favicon.ico'), pngToIco(favPng));
console.log('✓ favicon.ico');

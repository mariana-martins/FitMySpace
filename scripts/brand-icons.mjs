/*
 * Draws every app icon from the one mark, src/app/icon.svg (the SVG favicon itself):
 *   src/app/favicon.ico      16, 32 and 48px, for browsers without SVG favicons
 *   src/app/apple-icon.png   180px, square: iOS rounds the corners itself
 *   public/icons/*.png       192 and 512px for the web manifest, plus a 512px maskable one
 *   .storybook/favicon.svg   a copy: Storybook links its tab icon by the file's own name
 * Run `npm run brand:icons` after changing the mark, and commit what it writes.
 * sharp comes with Next.js, which uses it to optimise images.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Buffer } from 'node:buffer';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const mark = readFileSync(path.join(root, 'src/app/icon.svg'), 'utf8');

// Full-bleed: the platform masks the square (iOS rounds it, Android cuts its own shape).
const squareMark = mark.replace('rx="8"', 'rx="0"');

// A maskable icon keeps what matters inside the centre 80% circle: shrink the drawing into it.
const maskableMark = squareMark
  .replace(/<path /, '<g transform="translate(3.2 3.2) scale(0.8)"><path ')
  .replace('</svg>', '</g></svg>');

function render(svg, size) {
  // Rasterise at the target size from the vector, never by scaling a bitmap down.
  return sharp(Buffer.from(svg), { density: (72 * size) / 32 })
    .resize(size, size)
    .png()
    .toBuffer();
}

/** An ICO file that holds PNG images, which every browser since IE 11 reads. */
function toIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);

  let offset = 6 + 16 * pngs.length;
  const entries = pngs.map(({ size, data }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size === 256 ? 0 : size, 0);
    entry.writeUInt8(size === 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });

  return Buffer.concat([header, ...entries, ...pngs.map(({ data }) => data)]);
}

const icoSizes = [16, 32, 48];
const icoImages = await Promise.all(
  icoSizes.map(async (size) => ({ size, data: await render(mark, size) })),
);
writeFileSync(path.join(root, 'src/app/favicon.ico'), toIco(icoImages));

writeFileSync(path.join(root, 'src/app/apple-icon.png'), await render(squareMark, 180));

const manifestIcons = path.join(root, 'public/icons');
mkdirSync(manifestIcons, { recursive: true });
writeFileSync(path.join(manifestIcons, 'icon-192.png'), await render(mark, 192));
writeFileSync(path.join(manifestIcons, 'icon-512.png'), await render(mark, 512));
writeFileSync(path.join(manifestIcons, 'icon-maskable-512.png'), await render(maskableMark, 512));

writeFileSync(path.join(root, '.storybook/favicon.svg'), mark);

console.log('Brand icons written from src/app/icon.svg.');

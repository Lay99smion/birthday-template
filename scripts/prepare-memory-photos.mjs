import { mkdir, readFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const publicDir = new URL('../public/', import.meta.url);
const { memories } = JSON.parse(await readFile(new URL('../config/photos.json', import.meta.url), 'utf8'));
// This directory contains generated copies only. Drop photos removed from the config.
await rm(new URL('memories/', publicDir), { recursive: true, force: true });
await mkdir(new URL('memories/', publicDir), { recursive: true });
let totalBytes = 0;
for (const [index, photo] of memories.entries()) {
  const output = await sharp(fileURLToPath(new URL(photo.src.slice(1), publicDir)))
    .rotate()
    .resize({ width: 960, height: 960, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 76, effort: 5 })
    .toFile(fileURLToPath(new URL(`memories/${index + 1}.webp`, publicDir)));
  totalBytes += output.size;
}
console.log(`Prepared ${memories.length} slideshow photos (${Math.round(totalBytes / 1024)} KiB).`);

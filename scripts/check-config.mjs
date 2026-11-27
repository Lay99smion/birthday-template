import { readFile, access } from 'node:fs/promises';
import { resolveConfiguration } from '../src/configuration.js';

const root = new URL('../', import.meta.url);
const read = async name => JSON.parse(await readFile(new URL(`config/${name}.json`, root), 'utf8'));
try {
  const [site, letters, photos] = await Promise.all(['site', 'letters', 'photos'].map(read));
  resolveConfiguration(site, letters, photos);
  const paths = new Set([
    ...photos.memories.map(photo => photo.src), ...photos.album.map(photo => photo.src),
    photos.puzzle, photos.ticket, photos.character, site.audio.background, site.audio.memoryFilm, site.audio.letter,
  ].filter(Boolean));
  for (const path of paths) {
    try { await access(new URL(`public/${path.slice(1)}`, root)); }
    catch { throw new Error(`找不到文件 public${path}，请检查配置中的路径与文件名大小写。`); }
  }
  console.log(`配置检查通过：${site.recipient.name}，生日 ${site.birthday.date}，${photos.memories.length} 张回忆照片。`);
} catch (error) {
  console.error(`配置检查失败：${error.message}`);
  process.exitCode = 1;
}

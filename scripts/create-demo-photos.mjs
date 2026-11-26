// Original, non-personal placeholders. Run only when restoring the demo assets.
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const publicDir = new URL('../public/', import.meta.url);
await mkdir(new URL('photos/', publicDir), { recursive: true });
await mkdir(new URL('illustrations/', publicDir), { recursive: true });

const palettes = [
  ['#392d59', '#e6a17c', '#f5ce9a', '#56516e', '#292d4d'],
  ['#172f49', '#9eb2bc', '#e1d5ac', '#526e78', '#253e54'],
  ['#17526b', '#c6d8cd', '#f3dcaa', '#689aa6', '#236476'],
  ['#09172f', '#404a72', '#e7d2a0', '#344260', '#15253f'],
];
for (const [index, [top, bottom, light, middle, foreground]] of palettes.entries()) {
  const stars = Array.from({ length: 30 }, (_, star) => {
    const x = 40 + (star * 137) % 820;
    const y = 60 + (star * 83) % 590;
    return `<circle cx="${x}" cy="${y}" r="${star % 3 + 1}" fill="${light}" opacity=".55"/>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
    <linearGradient id="water" x2="0" y2="1"><stop stop-color="${middle}"/><stop offset="1" stop-color="${foreground}"/></linearGradient></defs>
    <rect width="900" height="1200" fill="url(#sky)"/>${stars}
    <circle cx="${index % 2 ? 635 : 280}" cy="350" r="85" fill="${light}" opacity=".9"/>
    <path d="M0 740L150 530L290 660L480 425L720 685L900 560V1200H0Z" fill="${middle}"/>
    <path d="M410 510L480 425L570 525L495 490L467 512L446 490Z" fill="${light}" opacity=".65"/>
    <path d="M0 810Q180 750 365 815T900 790V1200H0Z" fill="url(#water)"/>
    <g fill="none" stroke="${light}" opacity=".22" stroke-width="3"><path d="M330 880H600M240 930H680M320 980H620M180 1040H740M280 1090H650"/></g>
    <path d="M0 1030Q160 960 260 1080T560 1190H0Z" fill="${foreground}"/>
    <g stroke="${light}" fill="none" opacity=".6"><path d="M40 40H860V1160H40Z"/><path d="M65 65H835V1135H65Z" opacity=".35"/></g>
    <path d="M450 109L456 128L475 134L456 140L450 159L444 140L425 134L444 128Z" fill="${light}"/>
  </svg>`;
  await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(new URL(`photos/memory-${index + 1}.webp`, publicDir).pathname);
}

await writeFile(new URL('illustrations/star.svg', publicDir), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 440">
  <defs><linearGradient id="gold" x2=".7" y2="1"><stop stop-color="#fff3c8"/><stop offset="1" stop-color="#d5a75f"/></linearGradient></defs>
  <path d="M200 38L246 148L365 160L275 241L300 360L200 299L100 360L125 241L35 160L154 148Z" fill="url(#gold)" stroke="#fff4ce" stroke-width="5" stroke-linejoin="round"/>
  <ellipse cx="157" cy="206" rx="9" ry="13" fill="#57415b"/><ellipse cx="242" cy="206" rx="9" ry="13" fill="#57415b"/>
  <path d="M176 238Q200 263 224 238" fill="none" stroke="#57415b" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="139" cy="232" rx="17" ry="9" fill="#df9b8b" opacity=".65"/><ellipse cx="260" cy="232" rx="17" ry="9" fill="#df9b8b" opacity=".65"/>
  <path d="M58 55L62 69L76 73L62 77L58 91L54 77L40 73L54 69ZM342 315L346 329L360 333L346 337L342 351L338 337L324 333L338 329Z" fill="#f3db9f"/>
</svg>`);
console.log('Created four demo landscapes and a star character.');

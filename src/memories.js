import { assetUrl } from './assets.js';
import { photosConfig } from './config.js';

export const memories = photosConfig.memories.map((photo, index) => ({
  ...photo,
  originalSrc: photo.src,
  src: assetUrl(`/memories/${index + 1}.webp`),
}));

export const albumPhotos = photosConfig.album.map(photo => ({ ...photo, src: assetUrl(photo.src) }));

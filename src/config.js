import site from '../config/site.json' with { type: 'json' };
import letters from '../config/letters.json' with { type: 'json' };
import photos from '../config/photos.json' with { type: 'json' };
import { resolveConfiguration } from './configuration.js';

const resolved = resolveConfiguration(site, letters, photos);
export const siteConfig = resolved.site;
export const lettersConfig = resolved.letters;
export const photosConfig = resolved.photos;
export const birthdayDateLabel = resolved.dateLabel;
export const countdownConfig = resolved.countdown;

import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolveConfiguration } from './src/configuration.js';

const read = name => JSON.parse(readFileSync(new URL(`./config/${name}.json`, import.meta.url), 'utf8'));
const escapeHtml = value => value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const configuredBase = process.env.VITE_BASE_PATH || env.VITE_BASE_PATH;
  const repository = process.env.GITHUB_REPOSITORY?.split('/')[1] || 'birthday-template';
  const defaultBase = mode === 'pages' ? (repository.endsWith('.github.io') ? '/' : `/${repository}/`) : '/';
  const base = configuredBase ? `${configuredBase.replace(/\/+$/, '')}/` : defaultBase;
  const { site } = resolveConfiguration(read('site'), read('letters'), read('photos'));
  return {
    base,
    plugins: [
      vue(),
      {
        name: 'birthday-page-metadata',
        transformIndexHtml(html) {
          return {
            html: html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(site.page.title)}</title>`),
            tags: [{ tag: 'meta', attrs: { name: 'description', content: site.page.description }, injectTo: 'head' }],
          };
        },
      },
    ],
    build: { target: 'es2020' },
  };
});

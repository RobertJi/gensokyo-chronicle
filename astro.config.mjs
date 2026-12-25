import { writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';

const site = 'https://gensokyo.robertji.com';

// 构建完把所有页面写进 sitemap.xml，新页面自动收录。404 和旧作的空符卡页不进。
const sitemap = {
  name: 'sitemap',
  hooks: {
    'astro:build:done': async ({ pages, dir }) => {
      const urls = pages
        .map(({ pathname }) => pathname)
        .filter((path) => !/^404|^th0[1-5]\/spellcards/.test(path))
        .sort()
        .map((path) => `  <url><loc>${new URL(path, site + '/').href}</loc></url>`);
      await writeFile(
        new URL('sitemap.xml', dir),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
      );
    },
  },
};

// 静态站点：npm run build 后输出到 dist/，由 GitHub Actions 发布到 Cloudflare。
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap],
});

import { defineConfig } from 'astro/config';

// 静态站点：npm run build 后输出到 dist/，由 GitHub Actions 发布到 Cloudflare。
export default defineConfig({
  site: 'https://gensokyo.robertji.com',
  output: 'static',
  trailingSlash: 'always',
});

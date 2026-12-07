import { defineConfig } from 'astro/config';

// 部署在 Cloudflare 上，站点挂在域名根路径。
// 绑定正式域名后，把 SITE_URL 设成它（构建环境变量），用于生成规范链接。
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
});

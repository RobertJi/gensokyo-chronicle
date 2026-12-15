import fs from 'node:fs';
import path from 'node:path';
import manifest from '../data/images.json';

const EXTS = ['webp', 'avif', 'jpg', 'jpeg', 'png'];
const publicDir = path.resolve('public');

/** R2 桶 gensokyo-assets 绑定的域名。换域名只改这一处，或者设环境变量 PUBLIC_IMAGE_BASE */
export const IMAGE_BASE = (import.meta.env.PUBLIC_IMAGE_BASE ?? 'https://gensokyo-img.robertji.com').replace(/\/$/, '');

/** 已经传到 R2 的图：key → 内容指纹。由 scripts/upload-images.mjs 维护，不要手改 */
const uploaded = manifest as Record<string, string>;

/**
 * 找一张图，没有就返回 null（页面显示占位）。
 * 先看清单：传到 R2 的图用 R2 的地址，指纹放在 ?v= 里，换图后缓存自动失效。
 * 再看本地的 public/images：还没上传的图在本地构建时也能预览。
 * 例：findImage('th06/characters/reimu') → 'https://gensokyo-img.robertji.com/th06/characters/reimu.webp?v=3fa9c1d2e0' | null
 */
export function findImage(stem: string): string | null {
  for (const ext of EXTS) {
    const key = `${stem}.${ext}`;
    if (uploaded[key]) return `${IMAGE_BASE}/${key}?v=${uploaded[key]}`;
  }
  for (const ext of EXTS) {
    const rel = `images/${stem}.${ext}`;
    if (fs.existsSync(path.join(publicDir, rel))) return `/${rel}`;
  }
  return null;
}

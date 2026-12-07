import fs from 'node:fs';
import path from 'node:path';

const EXTS = ['webp', 'avif', 'jpg', 'jpeg', 'png'];
const publicDir = path.resolve('public');

/**
 * 在 public/images 下找图。放进去就自动显示，没放就显示占位。
 * 例：findImage('th06/characters/reimu') → '/images/th06/characters/reimu.webp' | null
 */
export function findImage(stem: string): string | null {
  for (const ext of EXTS) {
    const rel = `images/${stem}.${ext}`;
    if (fs.existsSync(path.join(publicDir, rel))) return `/${rel}`;
  }
  return null;
}

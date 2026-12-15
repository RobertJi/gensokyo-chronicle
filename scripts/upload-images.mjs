#!/usr/bin/env node
// 把本地的图片传到 R2 桶 gensokyo-assets，并更新 src/data/images.json。
//
//   npm run upload-images                 传 public/images 下的全部新图和改过的图
//   npm run upload-images -- --dry-run    只列出要传什么，不上传
//   npm run upload-images -- --force      不管有没有变化，全部重传
//   npm run upload-images -- 某个目录     换一个本地目录（目录结构同 public/images）
//
// 登录用 wrangler 自己的：先跑一次 `npx wrangler login`，或者设环境变量 CLOUDFLARE_API_TOKEN。
// 传完以后把 src/data/images.json 提交并推送，站点才会换成真图。

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BUCKET = 'gensokyo-assets';
const TYPES = { webp: 'image/webp', avif: 'image/avif', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' };
// 地址里带内容指纹（?v=），所以可以让浏览器和 CDN 长期缓存
const CACHE = 'public,max-age=31536000,immutable';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(root, 'src/data/images.json');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const force = args.includes('--force');
const dir = path.resolve(root, args.find((a) => !a.startsWith('--')) ?? 'public/images');

if (!fs.existsSync(dir)) {
  console.error(`找不到目录：${dir}`);
  process.exit(1);
}

const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });

const files = walk(dir)
  .filter((f) => path.extname(f).slice(1).toLowerCase() in TYPES)
  .sort();

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const save = () => {
  const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
  fs.writeFileSync(manifestPath, JSON.stringify(sorted, null, 2) + '\n');
};

const win = process.platform === 'win32';
const quote = (a) => (win && /\s/.test(a) ? `"${a}"` : a);

let sent = 0;
let skipped = 0;
let failed = 0;

for (const file of files) {
  const key = path.relative(dir, file).split(path.sep).join('/');
  const hash = createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 10);
  if (!force && manifest[key] === hash) {
    skipped++;
    continue;
  }
  const type = TYPES[path.extname(file).slice(1).toLowerCase()];
  const cmd = ['wrangler', 'r2', 'object', 'put', `${BUCKET}/${key}`, '--file', file, '--content-type', type, '--cache-control', CACHE, '--remote'];
  if (dryRun) {
    console.log(`要传  ${key}`);
    sent++;
    continue;
  }
  console.log(`上传  ${key}`);
  const r = spawnSync(win ? 'npx.cmd' : 'npx', cmd.map(quote), { cwd: root, stdio: ['ignore', 'ignore', 'inherit'], shell: win });
  if (r.status !== 0) {
    console.error(`失败  ${key}`);
    failed++;
    continue;
  }
  manifest[key] = hash;
  save(); // 每传完一张就记一次，中途断了也不用从头来
  sent++;
}

console.log(`\n${dryRun ? '要传' : '已传'} ${sent} 张，没变化跳过 ${skipped} 张${failed ? `，失败 ${failed} 张` : ''}。`);
if (!dryRun && sent > 0) console.log('记得提交并推送 src/data/images.json。');
process.exit(failed ? 1 : 0);

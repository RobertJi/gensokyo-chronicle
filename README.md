# 幻想乡年代记 Gensokyo Chronicle

东方 Project 爱好者资料站：人物、背景故事、符卡释义。一作一作收录，每一作一套主题色。

线上地址：https://gensokyo.robertji.com/

目前收录：东方红魔乡（TH06），11 位人物，71 张符卡（64 张敌方符卡、4 张自机符卡、新典追加 3 张）。

## 本地运行

```bash
npm install
npm run dev      # http://localhost:4321/
npm run build    # 输出到 dist/
```

## 部署到 Cloudflare

和 chronicles-of-the-realm 同一套做法：推送到 `main` 后，GitHub Actions 构建并用 wrangler 发布，配置在 `wrangler.jsonc`。

仓库需要两个 Actions secrets：`CLOUDFLARE_API_TOKEN` 和 `CLOUDFLARE_ACCOUNT_ID`。

本地也可以直接发布：`npm run deploy`。

## 目录

```
src/data/games.ts          作品总表和每一作的主题色
src/data/th06/             红魔乡的内容：characters.ts / spellcards.ts / game.ts
src/data/index.ts          内容登记处
src/pages/                 首页、作品页、人物页、符卡页
src/lib/pattern.ts         按符名生成的弹幕纹样
public/images/th06/        图片（characters/ 和 scenes/）
docs/image-prompts.md      生图 prompt 清单
```

## 加图片

按 `docs/image-prompts.md` 里的文件名把图放进 `public/images/th06/characters/` 或 `scenes/`，重新构建即可，占位图会自动换成真图。

## 加新作品

1. 在 `src/data/` 下新建 `thXX/`，照 `th06/` 写 `characters.ts`、`spellcards.ts`、`game.ts`。
2. 在 `src/data/index.ts` 里登记。
3. 在 `src/data/games.ts` 里把这一作的 `ready` 改成 `true`，并补上 `theme`。

## 声明

本站是爱好者制作的非官方资料站，与上海爱丽丝幻乐团没有关系。东方 Project 及其人物、符卡名称、曲名的权利属于 ZUN 与上海爱丽丝幻乐团。

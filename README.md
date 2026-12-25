# 幻想乡年代记 Gensokyo Chronicle

东方 Project 爱好者资料站：人物、背景故事、符卡释义。一作一作收录，每一作一套主题色。

线上地址：https://gensokyo.robertji.com/

目前收录二十作：

- 东方灵异传（TH01）：8 位人物
- 东方封魔录（TH02）：6 位人物
- 东方梦时空（TH03）：9 位人物
- 东方幻想乡（TH04）：8 位人物
- 东方怪绮谈（TH05）：11 位人物

前五作是 PC-98 时代的旧作，那时还没有符卡。

- 东方红魔乡（TH06）：11 位人物，71 条符卡释义
- 东方妖妖梦（TH07）：16 位人物，102 条符卡释义
- 东方永夜抄（TH08）：16 位人物，130 条符卡释义
- 东方花映塚（TH09）：16 位人物，35 条符卡释义
- 东方风神录（TH10）：11 位人物，72 条符卡释义
- 东方地灵殿（TH11）：11 位人物，77 条符卡释义
- 东方星莲船（TH12）：10 位人物，69 条符卡释义
- 东方神灵庙（TH13）：14 位人物，65 条符卡释义
- 东方辉针城（TH14）：12 位人物，61 条符卡释义
- 东方绀珠传（TH15）：11 位人物，60 条符卡释义
- 东方天空璋（TH16）：12 位人物，57 条符卡释义
- 东方鬼形兽（TH17）：10 位人物，55 条符卡释义
- 东方虹龙洞（TH18）：12 位人物，52 条符卡释义
- 东方兽王园（TH19）：19 位人物，36 条符卡释义
- 东方锦上京（TH20）：9 位人物，51 条符卡释义

首页的年表分「正传」和「自创」两组。自创目前有《东方任侠传》一部：龙胆一华和她的九张符卡。另有一张改编符卡的通关演示。说明见 `docs/imagined-spellcards.md`。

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
src/data/cards/thXX.json   符卡的编号、原名、关卡、难度（数据表）
src/data/thXX/             每一作的内容：characters.ts / spellcards.ts / game.ts
src/data/index.ts          内容登记处
src/lib/cards.ts           把数据表和解说合成符卡条目，缺解说会让构建失败
src/lib/pattern.ts         按符名生成的弹幕纹样
src/data/orig/、src/lib/orig/  本站原创人物的资料和弹幕
src/pages/                 首页、作品页、人物页、符卡页
public/images/thXX/        图片的本地存放处（characters/ 和 scenes/），不进仓库
src/data/images.json       已传到 R2 的图片清单，由上传脚本维护
docs/image-prompts*.md     生图 prompt 清单，每作一份
scripts/card-keys.mjs      列出某一作需要写解说的符名
scripts/upload-images.mjs  把图片传到 R2 并更新清单
```

## 加图片

图片存在 Cloudflare R2 的桶 `gensokyo-assets` 里，通过 `https://gensokyo-img.robertji.com` 访问，不进仓库。

1. 按 `docs/image-prompts*.md` 里的文件名把图放进 `public/images/thXX/characters/` 或 `scenes/`。这时本地 `npm run dev` 已经能看到。
2. `npm run upload-images` 把新图和改过的图传上去，并更新 `src/data/images.json`。头一次用之前先 `npx wrangler login`。加 `-- --dry-run` 可以只看要传什么。
3. 提交并推送 `src/data/images.json`，线上的占位图换成真图。

前作登场过的人物默认沿用前作的立绘。换域名改 `src/lib/images.ts` 里的 `IMAGE_BASE`。

## 加新作品

1. 把这一作的符卡表放进 `src/data/cards/thXX.json`（格式照现有的）。
2. 在 `src/data/` 下新建 `thXX/`，照现有的写 `characters.ts`、`spellcards.ts`、`game.ts`。`node scripts/card-keys.mjs thXX` 会列出要写解说的符名。
3. 在 `src/data/index.ts` 里登记。
4. 在 `src/data/games.ts` 里把这一作的 `ready` 改成 `true`，并补上 `theme`。

## 数据来源

符卡的编号、原名、关卡和难度取自开源项目 [ThScoreFileConverter](https://github.com/y-iihoshi/ThScoreFileConverter)（BSD-2-Clause）里的定义表。译名、释义和其余文字由本站撰写。花映塚是对战作，符卡没有编号，符名对照的是 THBWiki 的符卡列表。

## 声明

本站是爱好者制作的非官方资料站，与上海爱丽丝幻乐团没有关系。东方 Project 及其人物、符卡名称、曲名的权利属于 ZUN 与上海爱丽丝幻乐团。

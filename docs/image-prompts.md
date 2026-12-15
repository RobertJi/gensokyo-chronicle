# 生图 prompt 清单（红魔乡）

给负责生图的 agent 用。照这份清单出图，按指定文件名放进对应目录，用脚本传到 R2，再推送清单，网站会自动换掉占位图，不用改代码。

## 交付规格

- 人物立绘：竖图 3:4，建议 1200×1600，放到 `public/images/th06/characters/`
- 主视觉：竖图 3:4，建议 1200×1600，放到 `public/images/th06/scenes/key-visual.webp`
- 场景图：横图 16:9，建议 1920×1080，放到 `public/images/th06/scenes/`
- 格式用 `.webp`（也认 `.avif` `.jpg` `.png`），单张尽量压到 400 KB 以内
- 文件名必须和下表完全一致，全小写
- 场景图没放就不显示，人物立绘和主视觉没放会显示占位

## 存放和上传

图片存在 Cloudflare R2 的桶 `gensokyo-assets` 里，线上地址是 `https://gensokyo-img.robertji.com/<key>`。图片文件不进 git 仓库。各作的文档都按这一节办。

1. 出图后放进仓库里的 `public/images/thXX/characters/` 或 `public/images/thXX/scenes/`，文件名照各作清单。R2 里的 key 就是去掉 `public/images/` 之后的路径，比如 `th06/characters/reimu.webp`。
2. 在仓库根目录运行 `npm run upload-images -- --dry-run`，核对列出的文件。没问题再运行 `npm run upload-images`。脚本只传新图和改过的图，传完会更新 `src/data/images.json`。
3. 提交并推送 `src/data/images.json` 到 `main`。大约一分钟后线上的占位图换成真图。
4. 打开对应的页面确认图出来了。也可以直接访问图片地址，比如 `https://gensokyo-img.robertji.com/th06/characters/reimu.webp`。

要遵守的几条：

- 上传一律用这个脚本。用别的办法直接往桶里传，清单不会更新，网站不会显示。
- 不要手改 `src/data/images.json`。
- 不要把图片文件加进 git，`.gitignore` 已经忽略了它们。
- 换一张图：用同名文件覆盖，再跑一次脚本、推送清单。地址里带内容指纹，缓存会自动失效。
- 沿用前作立绘的人物不用重复出图，各作文档的开头写了哪些人沿用。
- 上传要用仓库主人的 Cloudflare 登录：机器上先跑过 `npx wrangler login`，或者设了环境变量 `CLOUDFLARE_API_TOKEN`（要有 Workers R2 Storage 的编辑权限）。凭据不要写进仓库、文档或提交信息。

## 统一要求

每条 prompt 末尾都接上这段风格描述，保证整套图是一个调子：

```
photorealistic, cinematic live-action still, 85mm lens, shallow depth of field, natural skin texture, detailed fabric, soft volumetric light, muted film color grade with deep crimson accents, high detail, no text, no watermark, no logo
```

负面提示（支持的话加上）：

```
anime, cartoon, illustration, 3d render, text, watermark, logo, extra fingers, deformed hands, revealing clothing, gore
```

注意事项：

- 这些是爱好者的二次创作，请生成原创的写实演绎，不要临摹或复刻任何官方立绘、游戏截图或既有同人图。
- 所有人物穿着完整得体。外表年幼的角色（露米娅、大妖精、琪露诺、蕾米莉亚、芙兰朵露）按儿童的正常比例和神态来画，画面保持童话感。
- 人物占画面主体，半身到七分身，头顶留一点空。网站会把图裁成 3:4。
- 背景按各条里写的场景来，整体偏暗，方便和网站的深红底色衔接。

## 人物立绘

### reimu.webp｜博丽灵梦

```
A Japanese shrine maiden in her late teens, long dark brown hair, a very large red ribbon bow tied at the back of her head, red tube-shaped hair ornaments on her sidelocks, wearing a red and white shrine-maiden outfit: sleeveless red top with white collar and a yellow neckerchief, separate wide white sleeves tied on the upper arms with red cord, long red skirt with white trim. She holds a gohei, a wooden wand with white zigzag paper streamers. Calm, relaxed, slightly bored expression. Standing in front of an old wooden Shinto shrine and a red torii gate on a summer night, thin red mist drifting across the sky.
```

### marisa.webp｜雾雨魔理沙

```
A young woman in her late teens dressed as a classic witch, long wavy golden blonde hair with a single thin braid on one side tied with a ribbon, golden eyes, a large black pointed witch hat with a white ribbon band, black dress with short puffed white sleeves, a white frilled apron over the skirt. She leans on a wooden broom and grins confidently, a small glowing star of light floating above her open palm. Night forest of giant trees and faintly glowing mushrooms behind her, thin red mist in the air.
```

### rumia.webp｜露米娅

```
A young girl about ten years old with short bob-cut blonde hair, a small red ribbon tied on the left side of her hair, red eyes, wearing a white long-sleeved blouse, a black vest and a long black skirt, a small red necktie at the collar. She stands with both arms stretched straight out to the sides, a sleepy carefree smile. A sphere of deep darkness swirls around her, swallowing the moonlight. Night sky above a dark forest.
```

### daiyousei.webp｜大妖精

```
A young girl about ten years old as a forest fairy, green hair tied in a side ponytail with a yellow ribbon, green eyes, wearing a blue dress with a white collar and short white sleeves and a small yellow neck ribbon, a pair of delicate translucent insect-like fairy wings on her back. Shy, gentle expression, hands clasped in front of her. Hovering just above the surface of a wide lake covered in thick white mist at dawn.
```

### cirno.webp｜琪露诺

```
A young girl about ten years old as an ice fairy, short wavy light blue hair with a blue ribbon bow on top of her head, bright blue eyes, wearing a white short-sleeved blouse under a blue pinafore dress with a white zigzag trim at the hem, a red ribbon at the collar. Six sharp icicle-shaped crystal wings float behind her back. Hands on her hips, proud cheeky grin. Frost spreads across the surface of a misty lake around her, tiny ice crystals glitter in the cold air.
```

### meiling.webp｜红美铃

```
A tall young woman in her early twenties, long straight scarlet red hair down to her waist with two thin braids at the temples tied with black ribbons, blue-grey eyes, a green beret with a gold star badge on the front, wearing a green Chinese-style long dress with side slits over white trousers, white short puffed sleeves, black cloth shoes. She stands in a relaxed kung fu stance with one open palm forward, friendly confident smile, faint rainbow-colored light trailing from her hands. Behind her the tall iron gate and red brick wall of a western mansion at dusk.
```

### koakuma.webp｜小恶魔

```
A young woman about twenty as a little devil librarian, long straight dark red hair, red eyes, a pair of small black bat wings on the sides of her head and a larger pair of black bat wings on her back, wearing a white long-sleeved shirt, a black vest, a long black skirt and a red necktie. She carries a stack of old leather-bound books and smiles mischievously. Endless rows of towering dark wooden bookshelves in a windowless library lit by warm lamps.
```

### patchouli.webp｜帕秋莉·诺蕾姬

```
A pale, frail-looking young woman who appears about eighteen, very long straight purple hair with ribbons tied near the ends of two front locks, violet eyes with a tired half-lidded gaze, a soft pale lavender mob cap decorated with a gold crescent moon ornament, wearing a loose pale lavender nightgown-like robe with vertical purple stripes and small red and blue ribbons. She sits at a heavy desk reading a thick old grimoire, one hand raised, five small glowing magic crystals in red, blue, green, yellow and gold orbiting above the open book. A vast dim library with towering bookshelves and floating dust in lamplight.
```

### sakuya.webp｜十六夜咲夜

```
An elegant young woman about nineteen, short silver hair with two thin braids at the temples tied with green ribbons, blue-grey eyes, a white frilled maid headband, wearing a dark blue short-sleeved maid dress with a white apron and a green ribbon at the collar. She holds three slim silver throwing knives fanned between the fingers of one hand, a silver pocket watch hanging at her waist. Composed, cool, faint polite smile. A long mansion corridor with red carpet and tall candelabras, several knives frozen motionless in mid-air around her as if time has stopped.
```

### remilia.webp｜蕾米莉亚·斯卡蕾特

```
A girl who looks about ten years old as an aristocratic vampire child, short wavy pale blue-lavender hair, crimson red eyes, a pale pink mob cap with a red ribbon, wearing a pale pink frilled dress with a red ribbon sash and a red brooch at the collar, large black bat wings spread behind her. She stands on a stone balcony with a regal, proud, slightly mischievous smile, one hand raised. A huge blood-red full moon fills the night sky behind her, a gothic clock tower beside her.
```

### flandre.webp｜芙兰朵露·斯卡蕾特

```
A girl who looks about ten years old, short blonde hair tied in a side ponytail, crimson red eyes, a white mob cap with a red ribbon, wearing a red vest and red skirt over a pale pink short-sleeved blouse, a yellow necktie. Her wings are unusual: two thin dark curved branches extending from her back, each hung with a row of crystals in seven rainbow colors. Curious, playful, wide-eyed smile, as if she has just met a visitor for the first time. A dim stone basement room lit by the colored glow of the crystals, scattered toys and a cracked teacup on the floor.
```

## 主视觉

### key-visual.webp｜雾之湖对岸的红魔馆

```
A large scarlet-red western gothic mansion with a tall clock tower and very few windows, standing on an island in the middle of a wide lake. Thick red mist rises from the mansion and spreads across the night sky, a huge crimson full moon behind the clock tower, the red light reflected on the dark water. Seen from across the lake, vertical composition, the mansion in the upper half and the misty water in the lower half. No people.
```

## 场景图

### forest-night.webp｜1 面 夜里的森林上空

```
Aerial view low above a dense dark forest at night in midsummer, a thin veil of red mist dimming the stars, faint moonlight on the treetops, fireflies drifting between the trees. No people.
```

### misty-lake.webp｜2 面 雾之湖

```
A wide calm lake covered in thick white mist at night, the water faintly tinted red by the sky, patches of ice forming on the surface, a dark island barely visible in the distance. No people.
```

### mansion-gate.webp｜3 面 红魔馆正门

```
The tall wrought-iron front gate and red brick walls of a scarlet gothic mansion, seen from the path outside, the mansion looming behind with almost no windows, red mist overhead, warm lanterns on the gate posts. No people.
```

### library.webp｜4 面 大图书馆

```
An enormous windowless library inside a mansion, towering dark wooden bookshelves stretching into darkness in every direction, rolling ladders, old leather-bound books, warm oil lamps and dust floating in the light, a heavy reading desk covered in open grimoires. No people.
```

### corridor.webp｜5 面 走廊

```
An impossibly long mansion corridor with red carpet, dark wood panelling, tall arched windows covered by heavy curtains, rows of candelabras receding toward a distant vanishing point, a large antique wall clock. No people.
```

### clock-tower.webp｜6 面 馆顶

```
The rooftop balcony of a scarlet gothic mansion beside a tall clock tower, a gigantic blood-red full moon filling the sky, red mist flowing out over a lake far below, stone balustrade in the foreground. No people.
```

### basement.webp｜Extra 红魔馆深处

```
A dim stone basement chamber deep under a mansion, heavy iron door standing ajar, a child's bed, scattered old toys, cracked walls, rain streaking a small barred window high above, the room lit only by faint multicolored light. No people.
```

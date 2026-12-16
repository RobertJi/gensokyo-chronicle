# 生图 prompt 清单（红魔乡）

本次《红魔乡》插画采用和纸水彩与细线笔触。下列各条描述配合统一风格使用。本地预览只需按文件名放入对应目录并重新构建。发布时再按下方流程同步到 R2。

## 交付规格

- 人物立绘：竖图 3:4，建议 1200×1600，放到 `public/images/th06/characters/`
- 主视觉：约 2.1:1 横幅，主要建筑位于画面偏右，放到 `public/images/th06/scenes/key-visual.webp`
- 场景图：横图 16:9，建议 1920×1080，放到 `public/images/th06/scenes/`
- 格式用 `.webp`（也认 `.avif` `.jpg` `.png`），单张尽量压到 400 KB 以内
- 文件名必须和下表完全一致，全小写
- 没有场景图时保留曲目。没有人物立绘时展示纹样，未提供主视觉时按作品主题绘制风景。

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

## 其他作品的构图与画风

TH01–TH05、TH08–TH20 共新增 126 张人物图、18 张主视觉和 116 张场景图。每张图用内置图像生成工具单独生成。提示词由构图、对应作品清单中的画面描述和画风三段组成。TH07 见[妖妖梦插画说明](image-prompts-th07.md)。

- 人物图使用 3:4 竖幅，按作品内的英文名和服装设定绘制。旧作保留 PC-98 时期的造型。神玉、幽玄魔眼、菊理、玄爷和一轮与云山按描述构图，不套用单人半身像。
- 关卡图使用下方 16:9 横幅构图，画面从场景内部展开，保留中央视觉焦点。
- 主视觉使用以下全景构图。网页左侧有标题，地标和主要光源放在偏右区域。

```
Wide cinematic landscape, 2.1:1 horizontal panoramic banner. A majestic establishing shot from a distant vantage point. Main subject at 66 percent across the canvas, kept completely inside the frame, leave the left third quiet and atmospheric with soft mist, for a title added separately. Strong layered foreground, middle and distant depth, flowing light. No human figures.
```

将下面的 `{title}` 换成作品英文副题，`{palette}` 换成各作清单中的色调。

```
An exquisite original Japanese fantasy doujinshi illustration for a literary collector’s edition of Touhou Project, {title}. A refined hand-painted anime book plate in traditional transparent watercolors and opaque gouache on fine ivory washi. Intricate tapered sepia nib outlines, beautifully controlled edges, granulating layered washes, {palette}, tiny glints of pale gold. Fine atmosphere, graceful hand-drawn design and architecture. Natural light and shadow, woodblock-inspired silhouettes and fine textures. Prioritize the subject's specified colors, season and time of day. A single full bleed artwork, absolutely NO text, no labels, no border, no signature, no stamp, no collage, no 3D, no photograph.
```

## 统一要求

《红魔乡》的实际生成提示由三段组成。先选下列构图说明（替换人物姓名），接上条目中的场景描述，最后加统一画风。使用内置图像生成工具，原图按比例保留，发布文件编码为 WebP。

人物构图

```
Vertical 3:4 portrait. Only one character, {人物姓名} from Touhou, fully clothed in canonical costume, expressive and natural age-appropriate proportions. Wholesome storybook depiction. Medium three-quarter portrait, center focus on face and gesture, entire head and headdress in image with 8% space above, detailed eyes and hair. Keep important details inside the middle 78 percent so it works cropped on a small screen. Background visibly painted, atmospheric and softer than the figure.
```

主视觉构图

```
Wide cinematic landscape, 2.1:1 banner. The entire scene is a horizontal panoramic view with the clock tower at 63 percent across the canvas. The castle takes the middle third of the composition. Place the big full red moon behind it, entirely inside the picture. Left third airy, dark and misty, just the lake and trees; low foreground reeds at the far right. Thin concentric circular trails of tiny gold points glint in sky like distant magic.
```

关卡构图

```
Wide cinematic 16:9 horizontal landscape, richly detailed environmental storytelling for a Japanese fantasy novel. Strong focal point in center with beautiful clarity at a small scale. Luminous reflected light, atmospheric depth, crisp perspective. No frame.
```

统一画风

```
An exquisite original Japanese fantasy doujinshi illustration for a literary collector’s edition of Touhou Project, Embodiment of Scarlet Devil (東方紅魔郷). A refined hand-painted anime book plate in traditional transparent watercolors and opaque gouache on fine ivory washi. Intricate tapered sepia nib outlines, beautifully controlled edges, granulating layered washes, deep indigo shadows, cinnabar and vermilion accents, tiny glints of pale gold. Quiet, haunting summer dusk, fine atmosphere, graceful hand-drawn character design and architecture. Natural light and shadow, woodblock-inspired silhouettes and fine textures. A single full bleed artwork, absolutely NO text, no labels, no border, no signature, no stamp, no collage, no 3D, no photograph.
```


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

重绘版使用旧版立绘作参考，保留人物造型、红魔馆大门和暮色。下方是内置图像生成工具使用的完整提示词，无需再拼接统一构图和画风。

```text
Use case: identity-preserve. Create a single finished replacement portrait of Hong Meiling (紅美鈴) from Touhou 6 for a painted character dossier. Image 1 is the old illustration to REDRAW, a reference for character identity, colors, clothing, setting and watercolor technique ONLY. Reconstruct the entire anatomy, framing and pose from scratch. The old illustration has a disproportionate oversized head, compressed legs and faulty perspective that must be corrected.

Vertical 3:4 full-bleed, eye-level portrait with a normal long portrait lens. Compose her from beret down to MID-THIGH. The bottom edge cuts through BOTH upper thighs and the flowing green dress continues out of frame. Knees, lower legs, shoes and feet are entirely OUTSIDE the frame. Let the image feel like a three-quarter length portrait of a tall and athletic woman in her mid twenties. Natural anatomy, elegant seven-and-a-half head figure proportions. A modest, beautifully detailed head in proportion to the body. Across her shoulders measure a little over two actual head widths. Natural neck and sloping shoulders with a clear collarbone line, ample ribcage, elongated waist, natural hips, long anatomically articulated arms. Top edge of her green cap at roughly 7% from the top, chin at 29%, natural waist near 64%, hips near 80% of canvas height. Keep her face high, clear of any background lines. No wide-angle distortion. No large head, no tiny torso. Do not squeeze a whole body into this crop.

She is looking towards us with blue-grey eyes, warm confident closed-mouth smile and upright, grounded martial artist poise. Her shoulders turn gently in three-quarter view. Her right forearm on viewer's left rises in a relaxed graceful open palm guard at shoulder height, elbow bent visibly below and away from her ribs, all fingers together with a natural small gap before the thumb, normal hand size with minimal foreshortening. Her other hand gathered lightly near her waist. Anatomically elegant hands with one thumb and four fingers each, graceful wrists, plausible joints. A very subtle thin prismatic wisp of qi traces a soft arc around her arms. Long loose vermilion hair sweeps in a soft breeze, slim temple braids tied with black bows. Deep jade green beret, a single simple five-pointed gold star in front. High-collared jade green Chinese long dress with narrow gold piping, gold frog closures, black ribbon at throat, white short gathered sleeves, glimpse of loose white trousers in the side opening. Faithful original costume.

Paint in the exquisite traditional transparent watercolor and opaque gouache technique from the reference, fine tapered warm sepia nib lines and visible layered granulation on ivory washi. A late summer apricot and mauve sunset over the Scarlet Devil Mansion, an elegant wrought iron gate flanked by old ivy-covered brick pillars, a distant Gothic turret and warm glowing windows, a few geraniums. Softer, quieter, lower contrast background than subject, rich indigo shadows and fine copper rim light in her hair. Beautiful restrained Japanese fantasy doujinshi book illustration, fine expression, calm and spirited. A single unframed painting extending to every edge, no captions, labels, letters, watermark, seal, or inset, no 3D, no photography.
```

初版场景描述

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
A large scarlet-red western gothic mansion with a tall clock tower and very few windows, standing on an island in the middle of a wide lake. Thick red mist rises from the mansion and spreads across the night sky, a huge crimson full moon behind the clock tower, the red light reflected on the dark water. Seen from across the lake, horizontal composition, the mansion in the upper half and the misty water in the lower half. No people.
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

本关采用以下独立的完整提示，强调无人场景。

```
An uninhabited empty interior. Wide horizontal 16:9 architectural landscape painting. The viewer looks down from an upper mezzanine into an immense deserted gothic library. An endless canyon of dark mahogany bookcases, two iron spiral staircases, galleries, a ladder, ornate pointed vaults, leatherbound volumes, a cluster of miniature warm glowing oil lamps next to a tiny ancient book left open on an unoccupied wooden desk at the very bottom of the composition. Absolutely silent, forgotten and entirely unoccupied. The light comes only from lamps inside, in a room without windows. Fine dust glimmering like tiny stars deep in the vaults. Burgundy, ochre and ink-blue color harmony. A refined Japanese fantasy art book setting painting, hand-painted transparent watercolor and opaque gouache on fine ivory washi, intricate fine sepia nib lines for the architecture, traditional granulating washes, woodblock silhouettes, muted dark indigo and vermilion shadows, warm amber glow. A wide establishing shot, background painting only. Absolutely no humans, no characters, no figures, no faces, no portraits, no animals, no text, no signature, no frame.
```

插画册附录中的群像是首次生成结果，当时沿用前述统一风格与构图，场景描述如下。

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

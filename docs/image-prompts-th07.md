# 生图 prompt 清单（妖妖梦）

本作共 20 张 WebP 插画。压缩和上传流程见[红魔乡插画说明](image-prompts.md)。

- 12 张人物立绘放在 `public/images/th07/characters/`，比例为 3:4，含三姐妹合影和各自的单人图。
- 西行妖主视觉放在 `public/images/th07/scenes/key-visual.webp`，横幅比例约为 2.1:1，左侧留出标题空间。
- 7 张关卡图放在 `public/images/th07/scenes/`，比例为 16:9。Extra 和 Phantasm 共用夜樱林。

灵梦、魔理沙、咲夜、琪露诺四人默认沿用红魔乡的立绘，不用重画。想给她们换一张妖妖梦版的，按 `reimu.webp` 这样的文件名放进 `th07/characters/` 即可，会优先用这一张。

## 构图与画风

使用内置图像生成工具。每张图的提示词依次拼接构图、下方对应条目的描述和统一画风。单人立绘与关卡图沿用[红魔乡的构图说明](image-prompts.md#统一要求)，单人立绘替换为角色英文名。合影和主视觉分别使用以下构图。

三姐妹合影

```
Vertical 3:4 portrait. Exactly three characters together in one ensemble portrait, the Prismriver Sisters from Touhou, stagger their heads in a shallow triangle, keep their faces clear and distinct, all three instruments visible. fully clothed in canonical costume, expressive and natural age-appropriate proportions. Wholesome storybook depiction. Medium three-quarter portrait, center focus on face and gesture, entire head and headdress in image with 8% space above, detailed eyes and hair. Keep important details inside the middle 78 percent so it works cropped on a small screen. Background visibly painted, atmospheric and softer than the figure.
```

西行妖主视觉

```
Wide cinematic landscape, 2.1:1 horizontal banner. Panoramic distant view of Hakugyokurou. The huge twisting dark trunk is at 65 percent across the canvas, its luminous canopy fills the upper right two thirds. Left third airy, light, quiet, pale pearl-pink mist over a reflective pond and distant hills, softly dissolving at the left edge. Contrast the cascading pink blossoms against a dusky indigo twilight sky on the right. Show the immense scale of this solitary sacred tree.
```

统一画风

```
An exquisite original Japanese fantasy doujinshi illustration for a literary collector’s edition of Touhou Project, Perfect Cherry Blossom. A refined hand-painted anime book plate in traditional transparent watercolors and opaque gouache on fine ivory washi. Intricate tapered sepia nib outlines, beautifully controlled edges, granulating layered washes, deep indigo shadows, snow whites, pale cherry-blossom pink accents, spectral pale cyan, tiny glints of pale gold. The otherworldly hush of winter turning to spring, fine atmosphere, graceful hand-drawn character design and architecture. Natural light and shadow, woodblock-inspired silhouettes and fine textures. A single full bleed artwork, absolutely NO text, no labels, no border, no signature, no stamp, no collage, no 3D, no photograph.
```

前三面的场景仍在冬天，将统一画风中的 `pale cherry-blossom pink accents` 换成 `subtle muted rose accents`，避免在雪原和森林中提前画出盛开的樱树。

## 人物立绘

### letty.webp｜蕾蒂·霍瓦特洛克

```
A gentle young woman in her mid twenties as a spirit of winter, short wavy pale lavender hair, soft violet eyes, a white bonnet-like cap, wearing a long blue and white dress with a white apron-like front panel and a gold trident-shaped brooch at the chest, a white scarf. Calm sleepy smile, one hand raised with snowflakes swirling above her palm. Standing in a wide snowfield under a grey sky, heavy snow falling, a single pink cherry petal drifting past.
```

### chen.webp｜橙

```
A girl who looks about ten years old as a cat spirit, short brown hair, a pair of black cat ears with a single gold earring on one ear, amber cat-like eyes, a green mob cap, wearing a red Chinese-style vest dress with gold trim over a white long-sleeved blouse, two black cat tails behind her. Playful mischievous grin, crouched ready to pounce with one hand raised like a paw. An abandoned mountain village of old wooden houses half buried in snow, late afternoon light.
```

### alice.webp｜爱丽丝·玛格特洛依德

```
An elegant young woman about eighteen with a doll-like face, short wavy golden blonde hair with a red headband, blue eyes, wearing a blue dress with a white capelet over the shoulders and a pink ribbon sash at the waist, holding a thick locked grimoire in one arm. Several small handmade dolls in tiny dresses float around her on nearly invisible threads leading to her fingers. Cool composed expression. A snowy forest at night, warm light from the window of a small western cottage behind her.
```

### lily.webp｜莉莉白

```
A girl who looks about ten years old as a fairy of spring, long blonde hair, bright cheerful eyes, a white pointed hat with red trim, wearing a long white dress with red trim, a pair of translucent fairy wings. Arms flung wide, joyful laughing expression. Flying above a sea of clouds in bright spring sunlight, cherry blossom petals swirling all around her.
```

### prismriver.webp｜普莉兹姆利巴三姐妹

```
Three sister musicians floating side by side in the air, each instrument hovering and playing without being touched. Left: a young woman with short blonde hair, a black pointed hat topped with a crescent moon, black vest dress over a white shirt, a violin and bow floating beside her, serious expression. Center: a young woman with wavy light blue hair, a white pointed hat topped with a sun, pale pink-white vest dress, a trumpet floating beside her, wide happy smile. Right: a girl with short brown hair, a red pointed hat topped with a shooting star, red vest dress, a keyboard floating in front of her, sly grin. Above a sea of clouds at dusk, cherry petals in the air, faint ghostly glow around the instruments.
```

### lunasa.webp｜露娜萨·普莉兹姆利巴

```
A serious young woman about eighteen, short blonde hair, golden eyes, a black pointed hat topped with a small crescent moon ornament, wearing a black vest dress over a white long-sleeved shirt. A violin and its bow float in the air beside her, playing by themselves. Quiet melancholy expression. Inside a dim abandoned western mansion, moonlight through a broken window.
```

### merlin.webp｜梅露兰·普莉兹姆利巴

```
A cheerful young woman about seventeen, wavy light blue hair to the shoulders, blue eyes, a white pointed hat topped with a small sun ornament, wearing a pale pink-white vest dress over a white shirt. A brass trumpet floats in the air beside her, playing by itself. Wide beaming smile, arms raised as if conducting. Bright sky above the clouds, cherry petals.
```

### lyrica.webp｜莉莉卡·普莉兹姆利巴

```
A clever-looking girl about fourteen, short brown hair, brown eyes, a red pointed hat topped with a small shooting-star ornament, wearing a red vest dress over a white shirt. An electronic keyboard floats in the air in front of her, its keys pressing by themselves. Sly confident grin, hands behind her back. A dusty music room in an abandoned mansion.
```

### youmu.webp｜魂魄妖梦

```
A serious young swordswoman about sixteen, short silver-white bob hair with a black ribbon headband, blue-grey eyes, wearing a dark green vest and short skirt over a white short-sleeved shirt, a black bow tie. A long katana and a shorter sword are sheathed across her back, one hand on the long sword's hilt. A large translucent white ghost wisp floats beside her shoulder. Standing on an endless stone stairway lined with cherry trees in full bloom, petals falling, pale misty light.
```

### yuyuko.webp｜西行寺幽幽子

```
A graceful young woman in her early twenties as a ghost princess, wavy shoulder-length pink hair, soft pink eyes, a pale blue mob cap with a white triangular headcloth marked with a red swirl, wearing a flowing pale blue and white kimono with wide sleeves and a dark blue sash, holding an open folding fan. Gentle absent-minded smile. Glowing butterflies drift around her. Behind her an enormous ancient cherry tree almost in full bloom, its blossoms faintly luminous in the twilight of a Japanese garden.
```

### ran.webp｜八云蓝

```
A dignified young woman in her mid twenties as a nine-tailed fox spirit, short golden blonde hair, golden eyes, a white cap with two pointed peaks covering fox ears and paper talismans attached, wearing a long white robe with a blue tabard front panel with purple trim, both hands tucked into her wide sleeves. Nine large fluffy golden fox tails fan out behind her. Calm intelligent expression. A grove of cherry trees at night, blossoms lit by moonlight.
```

八云蓝的立绘生成后，以原图为参考再调整一次尾巴的数量和排列。

```
Edit the supplied portrait of Ran Yakumo, preserving her face, pose, costume, hat, dusk cherry garden, palette, washi watercolor texture and portrait framing. Change only the golden tails. Redraw the fan of tails behind her so that EXACTLY NINE golden fox tails are visible in total. On the viewer's LEFT there must be FOUR large separate tails, on the viewer's RIGHT there must be FIVE large separate tails. Each ends with a single distinctly pointed ivory tip. Arrange as two radial fans of evenly spaced tapered leaves curving outward, each tip fully inside the frame and separated from its neighbors with visible blue background. No additional partial tufts or tails at the bottom, no ambiguous overlapping tips. Keep all nine easy to count. No writing or numbers. 3:4 vertical portrait.
```

### yukari.webp｜八云紫

```
A mysterious elegant woman who appears about thirty, very long wavy golden blonde hair with the ends tied in bunches with red ribbons, violet eyes, a white mob cap with a thin red ribbon, wearing a long purple dress with a white tabard front panel printed with trigram symbols, long white gloves, holding a pink parasol. Knowing half-smile, eyes half closed. She sits on the edge of a dark rift torn open in mid-air, the rift tied at both ends with red ribbons and filled with countless watching eyes. A cherry grove at night behind her.
```

## 主视觉

### key-visual.webp｜西行妖

```
A colossal ancient cherry tree in the garden of a Japanese mansion in the land of the dead, its countless blossoms almost in full bloom and glowing pale pink against a twilight sky, petals pouring down like snow, glowing butterflies rising from its roots, a traditional veranda and stone lanterns small in the foreground. No people.
```

## 场景图

### snowfield.webp｜1 面 下着雪的山野

```
A wide desolate uninhabited mountain snowfield in heavy snowfall under a gray sky. A single weathered leafless tree with beautiful contorted ink branches at left, a ribbon of dark water meandering between deep untouched blue-white snowdrifts toward frosty distant mountains. Only three tiny stray pink petals against the cold gray-blue blizzard. Midwinter. No buildings, no torii, no manmade objects, absolutely NO flowering trees. No people.
```

### mayohiga.webp｜2 面 迷途之家

```
A hidden abandoned village deep in snowy mountains in the dead of winter, old Japanese wooden farmhouses with open doors, household items left as if the owners just vanished, thick snow on the thatched roofs, soft warm late afternoon light. A kettle above an extinguished hearth, a stray paper parasol on its side and an abandoned wooden cart by a path through deep snow. Winter conifers and bare trees only. Absolutely no blossoms, no flowers. No people.
```

### snowy-forest.webp｜3 面 魔法森林上空

```
A steep aerial view looking down from the sky onto a dense dark forest under snow at night seen from high above the treetops, a small solitary western-style cottage with one golden lit window in an isolated clearing, a curving path swallowed by the trees, snow falling. Cold cobalt blues and deep inky fir greens. Just snow-covered conifers; no flowering trees, no cherry blossoms. No horizon, no sky. No people.
```

### above-clouds.webp｜4 面 云层之上

```
Above a vast sea of clouds in bright spring light, cherry blossom petals swirling through the air, a gigantic translucent barrier gate shimmering in the sky ahead. No people.
```

### stairway.webp｜5 面 白玉楼的石阶

```
An endless wide stone stairway rising into mist, lined on both sides with cherry trees in full bloom and stone lanterns, petals covering the steps, pale ghostly wisps drifting between the trees. No people.
```

### saigyou-ayakashi.webp｜6 面 西行妖之下

```
The base of a colossal ancient cherry tree at twilight, its massive trunk wrapped with a sacred rope, blossoms glowing overhead, the ground covered in petals, glowing butterflies in the air, a Japanese garden around it. No people.
```

### night-sakura.webp｜Extra / Phantasm 夜里的樱花林

```
A wild, dense and mysterious grove of ancient cherry trees in full bloom at midnight under a bright moon, petals falling through slanting moonbeams, deep indigo shadows. The luminous moon seen through an opening in a cathedral of twisting tree trunks. A faint path of moonlit fallen petals vanishes into distant layers of spectral blue mist. Focus on the dark silhouettes and beauty of the trees. NO buildings, no lanterns, no bridges, no snow, no manmade objects. No people.
```

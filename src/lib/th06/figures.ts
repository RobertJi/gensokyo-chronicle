import { createIceFairy } from '../iceFairy.ts';
// 服饰、头饰与配色依据项目提供的各作 characters/ 同名立绘。
// 以胸前为原点，头、袖口、裙摆和翼根分别运动。
const wardrobe: Record<string, [string, string, string, string]> = {
  yuyuko: ['#ffc5d9','#bf6b96','#9cb0ed','#4e3a91'],
  youmu: ['#f7f6ff','#a599bb','#257862','#272137'],
  lunasa: ['#f9d273','#a47742','#343047','#fbc550'],
  merlin: ['#bddcff','#757ac7','#f7e9f2','#fc87a2'],
  lyrica: ['#a86554','#5f3b42','#cc344b','#fac454'],
  alice: ['#ffdb72', '#b97639', '#3e68b6', '#fc8099'],
  chen: ['#7d4937', '#43283a', '#d12232', '#ffcb4e'],
  letty: ['#d8c9ff', '#9174c6', '#6054ae', '#f9c356'],
  rumia: ['#ffca50', '#f69631', '#24203c', '#eb3544'],
  meiling: ['#f25536', '#992034', '#147e59', '#ffd25a'],
  patchouli: ['#bb83e4', '#704298', '#ebb5ed', '#ed4c6d'],
  sakuya: ['#e2eeff', '#8192c4', '#263c85', '#1db799'],
  remilia: ['#b2b2ff', '#6f65ac', '#ffd0e4', '#e02448'],
  flandre: ['#ffdb66', '#d8782c', '#e32a43', '#ffbf27'],
  reimu: ['#764138', '#39243e', '#ee293f', '#ffcd45'],
  marisa: ['#ffd451', '#e5872c', '#282337', '#fff2cf'],
};
const ink = '#241535', silk = '#fff8ef', skin = '#ffe1bf';
const shapes = new Map<string, Path2D>();

export function figure(ctx: CanvasRenderingContext2D, id: string, t: number, swing = 0) {
  if (id === 'cirno') {
    ctx.save();
    ctx.scale(.55, .55);
    createIceFairy(ctx)(t);
    ctx.restore();
    return;
  }
  const [hair, shade, dress, tie] = wardrobe[id];
  const bat = id === 'remilia', gem = id === 'flandre', book = id === 'patchouli';
  const witch = id === 'marisa', maid = id === 'sakuya', shrine = id === 'reimu';
  const musician = id === 'lunasa' || id === 'merlin' || id === 'lyrica';
  const puppeteer = id === 'alice';
  const winter = id === 'letty', cat = id === 'chen';
  const wave = Math.sin(t * 3.8), lift = (Math.cos(3.1 * t) + 1) / 2;
  const draw = (path: Path2D, color: string, line = 0.8, edge = ink) => {
    if (line) {
      ctx.lineWidth = line;
      ctx.strokeStyle = edge;
      ctx.stroke(path);
    }
    ctx.fillStyle = color;
    ctx.fill(path);
  };
  function shape(d: string, color: string, line = 0.85, edge = ink) {
    if (!shapes.has(d)) shapes.set(d, new Path2D(d));
    draw(shapes.get(d)!, color, line, edge);
  }
  function dot(x: number, y: number, w: number, h: number, color: string, line = 0) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    draw(p, color, line);
  }
  function pair(part: () => void) {
    for (const sign of [1, -1]) {
      ctx.save();
      ctx.scale(sign, 1);
      part();
      ctx.restore();
    }
  }
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.translate(0, wave * 0.94 - 1.2);
  const gardener = id === 'youmu';
  const poet = id === 'yuyuko';
  if (poet) {
    shape('M-10 -11Q-16 -6 -11 -3Q-16 6 -9 4Q-7 10 -5 5H5Q11 9 10 4Q15 6 12 -2Q15 -9 7 -13Z',shade);
    pair(()=>{
      ctx.rotate(wave*.06);
      shape('M4 1Q16 -2 17 4L15 14Q11 10 6 11Z',dress,.85);
      shape('M16 3L14 13L12 12L14 3Z',silk,.4);
      dot(10,7,.88,.88,silk);
    });
    shape('M-4 4L4 4L14 14Q0 19 -14 14Z',tie,1.1);
  }
  if (gardener) {
    ctx.save();
    ctx.translate(-20+1.9*Math.cos(t*2.4),-5+3.5*Math.sin(t*2.9));
    ctx.rotate(.15*wave);
    const aura=ctx.createRadialGradient(0,0,1,0,0,12);
    aura.addColorStop(0,'#f9fffff9');
    aura.addColorStop(.45,'#c7fcffaf');
    aura.addColorStop(1,'#99dcff00');
    ctx.fillStyle=aura;
    ctx.fillRect(-12,-12,24,24);
    shape('M2 5C-5 6 -9 15 4 15Q13 16 6 20C17 16 7 13 1 13Q-5 12 5 5Z','#dcffffab',.42,'#edffff');
    dot(0,0,5.3,5.8,'#e1f3ffad');
    ctx.restore();
    shape('M-16 11L15 -9L16 -7L-14 14Z',ink,.75,'#fce3a0');
    shape('M-10 -10Q-12 -1 -10 4L-6 5L7 3L11 4Q13 -1 10 -11Z',shade);
  }
  if (bat || gem) pair(() => {
    ctx.translate(3, 0);
    ctx.rotate(wave * 0.15);
    if (bat) {
      shape('M1 1 Q13 -17 23 -12Q18 -7 23 5 Q15 0 12 7 Q6 3 2 8Z', '#481945', 1.6, '#e55085');
      shape('M3 2Q11 -8 19 -11L12 4L12 -4Z', '#ad2455', 0);
    } else {
      shape('M1 0L14 -9L25 -4L16 -5L2 3Z', ink, 0.9, '#f29364');
      ['#fe4265','#ff983d','#ffea42','#7fff61','#49ecff','#ae81ff'].forEach((color, j) => {
        ctx.save();
        ctx.translate(8 + j * 3.1, -3.5 + Math.abs(2 - j) * 0.94);
        ctx.rotate(wave * 0.17 - 0.23);
        shape('M0 0L1.5 3L0 7L-1.5 3Z', color, 0.65, silk);
        ctx.restore();
      });
    }
  });
  if (cat) pair(() => {
    ctx.translate(4,7);
    ctx.rotate(.23 * wave);
    shape('M0 0Q10 5 12 -6Q15 -15 18 -10Q16 -11 15 -5Q12 9 0 3Z', shade, .85);
    shape('M12 -6Q15 -15 18 -10Q16 -11 15 -5Z', '#fff1ce', .45);
  });
  if (winter) pair(() => {
    dot(8, -2, 4.6, 5.1, shade, 1);
    dot(9, -1.7, 3.2, 3.8, hair);
  });
  if (book || shrine || id === 'meiling' || witch) {
    shape('M-9 -9Q-11 6 -15 11Q-8 12 -5 8L6 11L13 8Q9 3 10 -9Z', shade);
    pair(() => shape('M9 -7 Q9 6 12 9 Q7 8 6 -3Z', hair, 0));
  }
  pair(() => {
    shape('M1 9L5 10L4 16L2 16Z', silk);
    dot(3.5, 16.2, 2.2, 1.4, ink);
    ctx.translate(4, 0);
    ctx.rotate(id === 'rumia' ? -0.42 + wave * 0.055 : book ? 0.65 : 0.28 - 0.57 * lift);
    shape('M-1 -2Q4 -4 5 0L10 1L9 6L2 4Z', shrine || id === 'rumia' || witch || cat || gardener ? silk : dress);
    shape('M7 0L10 1L9 6L6 5Z', silk, 0.45);
    dot(10, 3.5, 1.8, 1.7, skin, 0.7);
    if (maid) shape('M10 2L11 -6L12 1Z', '#aceeff');
    if (id === 'meiling') shape('M2 -2L5 -1L4 4L1 2Z', silk, 0.35);
  });
  ctx.save();
  ctx.rotate(wave * 0.047);
  shape('M-5 -2L5 -2L5 4Q8 9 11 11Q0 16 -11 11Q-7 8 -5 4Z', dress, 1.3);
  shape('M-10 10 Q0 13 10 10L9 12Q0 15 -9 12Z', silk, 0.3);
  if (maid || witch) shape('M-4 -1L4 -1L3 4L7 10Q0 13 -7 10L-3 4Z', silk);
  if (book) pair(() => shape('M2 2L5 11L4 11Z', shade, 0));
  shape('M-5 3L5 3L5 4.6L-5 4.6Z', bat || gem ? '#d42242' : tie, 0.4);
  shape('M0 0L3 -1L3 2L1 2L2 5L-2 5L-1 2L-3 2L-3 -1Z', tie, 0.6);
  if (cat) {
    shape('M-6 -1Q0 2 6 -1L3 3L0 2L-3 3Z', silk, .6);
    shape('M-1 2L1 2L3 7L0 6L-2 7Z', silk, .4);
    shape('M-9 9Q0 12 9 9L10 10Q0 13 -10 10Z', tie, .3);
  }
  if (puppeteer) {
    shape('M-5 -2Q-2 1 5 -2L10 3L6 3L5 5L0 2L-5 5L-6 3L-10 3Z', silk, .6);
    shape('M-4 0L0 1L4 0L3 3L1 2L2 5L-1 4L0 2L-3 3Z', tie, .5);
    shape('M-4 4L-9 9L-6 9L-4 12L-2 4Z',tie,.4);
  }
  if (winter) {
    shape('M-4 0L4 0L3 5L7 11Q0 14 -7 11L-3 5Z', '#efe8ff', .5);
    shape('M-5 1Q-10 6 -17 2L-15 6Q-10 9 -4 4Z', '#dad8ff');
    shape('M-7 -1Q0 2 7 -1L6 2L0 4L-6 2Z', silk, .6);
    shape('M-2 2L0 4L2 2L1 5H.6V7H-.6V5H-1Z', tie, .5);
  }
  ctx.restore();
  ctx.save();
  ctx.rotate(Math.sin(t * 2.8) * 0.044);
  dot(0, -7.6, 10, 8.9, shade, 1.5);
  dot(0, -6, 8.1, 6.6, skin, 0.69);
  pair(() => {
    shape('M7 -11 Q11 -7 9 1 L6 -3Z', hair);
    const open = (t + id.length / 5) % 3.7 > 0.12;
    dot(3.6, -5.1, 1.45, open ? 2.05 : 0.44, ink);
    if (open) {
      dot(3.55, -4.18, 1.05, 0.74, bat || gem || id === 'rumia' ? '#fe284e' : puppeteer ? '#4187eb' : tie);
      dot(3.2, -6, 0.52, 0.54, silk);
    }
    dot(5.7, -3, 1.3, 0.55, '#fc9387');
    if (id === 'meiling' || maid) {
      for (let j = 0; j < 4; j++) dot(8 + j * 0.4, -2 + j * 2.5, 1.75, 1.9, hair, 0.62);
      shape('M8 4L12 5L10 8L7 6Z', dress);
    }
  });
  dot(0, -2.3, 0.7, 0.36, '#ae4251');
  shape('M-10 -7Q-11 -17 0 -17Q10 -17 10 -7L5 -10L6 -7L1 -10L0 -6L-3 -10L-6 -7L-6 -10Z', hair);
  shape('M-7 -11Q-1 -16 7 -12 Q1 -13 -7 -11', '#fff1aa', 0);
  if (poet) {
    pair(()=>shape('M6 -11Q12 -8 10 -5Q8 -2 12 0Q6 2 7 -4Q9 -8 6 -11Z',hair,.62));
    shape('M-12 -12Q-12 -18 -5 -19Q6 -24 12 -13L11 -10Q2 -16 -12 -10Z',dress,1.05);
    for(let i=-3;i<=3;i++)dot(i*3.35,-13+i*i*.29,2.16,1.84,silk,.48);
    shape('M-6 -14L1 -24L6 -14Z',silk,.75);
    shape('M-2 -15C-6 -18 2 -22 3 -18Q3 -16 1 -16Q-1 -16 0 -18Q2 -19 1 -17Q3 -18 1 -19Q-3 -18 -2 -15Z','#dc4b66',.24,'#dc4b66');
  }
  if (puppeteer) {
    shape('M-9 -12Q0 -22 9 -12L10 -9Q0 -17 -10 -9Z','#be273f',.8);
    pair(() => shape('M7 -8Q11 -5 9 -2L11 0Q8 2 6 0L7 -2Z',hair,.55));
  }
  if (winter) {
    shape('M-11 -12Q-10 -20 -1 -20Q9 -20 10 -13L4 -14L0 -13Z', '#d7d0fb', 1.1);
    for (let j = -3; j <= 3; j++) dot(j * 3.4, -15 + j * j * .38, 2.5, 2.1, silk, .4);
    shape('M-6 -16L-9 -21L-3 -19L0 -21L-1 -16Z', '#a58adf');
  }
  if (cat) {
    shape('M-11 -11Q-13 -20 -2 -20Q9 -21 11 -12L5 -14L0 -13Z', '#159b61', 1.15);
    pair(() => {
      shape('M6 -14L11 -21L12 -10Z', shade);
      shape('M8 -14L10 -18L11 -12Z', '#f49386', .4);
    });
    for (let j = -3; j <= 3; j++) dot(j * 3, -14 + j * j * .27, 2.1, 1.48, silk, .45);
    dot(-10.5,-9,1.88,2.54,tie,.6);
    dot(-10.5,-9,1,1.47,shade);
  }
  if (gardener) {
    pair(() => shape('M7 -11Q12 -9 10 2L7 3L8 -2L6 1Q9 -5 7 -11Z',hair,.65));
    shape('M-9 -12Q-2 -22 9 -12Q1 -17 -9 -10Z',tie);
    shape('M-8 -14L-11 -21L-6 -20L-5 -15L-2 -17L-3 -12L-9 -11L-14 -15L-13 -18Z',tie,.8,'#f0e6fb');
    dot(-8,-14,1.9,1.7,ink);
    shape('M-4 8Q-1 5 -2 9Q-2 11 -5 11Q-2 10 -4 8Z',silk,0);
    dot(2,6,1,1,silk);
  }
  if (musician) {
    shape('M-10 -14Q-7 -19 -1 -24L1 -24Q6 -20 10 -14L6 -12L-8 -12Z', dress, 1.1);
    shape('M-11 -13Q0 -17 11 -13L12 -11Q0 -14 -12 -11Z', silk, .72);
    if (id==='lunasa') shape('M0 -29Q-3 -25 3 -26Q1 -22 -2 -24Q-5 -27 0 -29Z','#ffe676',.5);
    else {
      shape('M0 -29L1 -26L4 -26L1.5 -24L2 -21L0 -23L-2 -21L-1.5 -24L-4 -26L-1 -26Z','#ffe36a',.5);
      if (id==='lyrica') shape('M2 -27Q10 -27 12 -22L2 -25Z','#ffc45c',.55);
    }
  }
  if (gem || book || bat) {
    shape('M-11 -11Q-12 -20 -2 -19Q8 -22 11 -12L9 -10L6 -12L3 -11L0 -13L-4 -11L-7 -12L-10 -10Z', book ? '#f4c8fa' : '#ffede5', 1.2);
    shape('M-11 -13Q0 -17 10 -13Q0 -15 -11 -12', '#da4366', 0);
    if (book) shape('M7 -18Q2 -16 7 -13Q1 -12 2 -17Z', '#ffdf5b');
  }
  if (witch) {
    shape('M-10 -13L-5 -23L5 -25L2 -22L10 -13Z', dress, 1.1, '#ffebbe');
    dot(0, -13, 15, 2.95, dress, 1.1);
    shape('M-8 -16L7 -18L8 -15L-9 -14Z', silk);
  }
  if (id === 'meiling') {
    shape('M-10 -11 Q-11 -19 0 -19Q12 -19 10 -13Q0 -16 -10 -11Z', dress, 1.1);
    shape('M0 -19L1 -17L4 -17L2 -15L3 -12L0 -14L-3 -12L-2 -15L-4 -17L-1 -17Z', tie);
  }
  if (maid) for (let j = -3; j <= 3; j++) dot(j * 2.9, -16.5 + j * j * 0.5, 2.4, 2.5, silk, 0.53);
  if (shrine) pair(() => shape('M1 -15L12 -21L12 -11L6 -12Z', '#ea183c', 1.3, silk));
  if (gem || bat || id === 'rumia' || book || witch) {
    ctx.translate(bat || book ? -8 : 8, -13.4);
    ctx.rotate(bat || book ? 0.31 : -0.31);
    shape('M0 0L-4 -4L-5 2L-1 1L-3 6L0 4L2 6L1 1L5 2L4 -4Z', witch ? silk : '#e22b4b');
  }
  ctx.restore();
  if (puppeteer) {
    ctx.translate(7,4+.5*wave);
    ctx.rotate(.19+lift*.13);
    shape('M-4 -4L4 -4L4 6L-4 6Z','#563047',1.3,'#ffc966');
    shape('M-3 -3L-3 5L3 5L3 -3Z','#7d4051',.55,'#eeb662');
    dot(0,1,1.3,1.7,'#ffd77c',.55);
    dot(3.7,3.5,1.5,1.4,skin,.6);
  }
  if (poet) {
    ctx.save();
    ctx.translate(-7,5+lift);ctx.rotate(-.34+.16*wave);
    shape('M0 0L-10 -7Q-4 -15 7 -9Z','#ffbdd5',.8);
    shape('M0 0L-6 -9L-5 -10L0 -1L2 -10L3 -10Z',tie,.4);
    shape('M-10 -7Q-4 -15 7 -9L6 -8Q-4 -13 -9 -6Z',silk,.38);
    dot(0,0,1.66,1.46,skin,.45);
    ctx.restore();
  }
  if (gardener) {
    ctx.save();
    ctx.translate(10,3+wave*.6);
    ctx.rotate(-1.04+wave*.08+swing*1.94);
    shape('M-7 -1H2V1H-7Z',ink,.6,'#ffce79');
    shape('M2 -1Q21 0 28 -4Q25 1 2 1Z','#f4ffff',.85,'#686091');
    shape('M2 0Q20 1 27 -3Q23 2 2 1Z','#96e4ff',0);
    dot(2,0,1.1,3.6,'#ffcc72',.7);
    dot(-1,0,1.65,1.55,skin,.5);
    ctx.restore();
  }
  if (musician) {
    ctx.save();
    ctx.translate(0,4+wave*.64);
    if (id==='lunasa') {
      ctx.rotate(-.31);
      shape('M-5 -3Q-12 -6 -12 0Q-11 5 -6 3Q-2 7 1 4L3 0Q2 -5 -5 -3Z','#ba5a32',1.1);
      shape('M-7 0L12 -1L15 -2L15 1L-7 1Z','#823729',.8);
      shape('M-6 -.8L13 -.9L13 -.2L-6 .1Z','#ffdb9a',0);
      ctx.translate(wave*2,0);
      shape('M-9 8L5 -10L6 -10L-8 9Z','#fff5ce',.62);
    } else if (id==='merlin') {
      ctx.rotate(-.16+.1*wave);
      shape('M-7 -2L6 -2Q13 -3 17 -7L17 5Q11 1 6 1L-7 1Z','#ffbf37',.9);
      shape('M7 0Q8 7 -2 6Q-9 6 -8 1L-6 0Q-7 5 -1 4Q6 4 5 0Z','#ef9a33',.7);
      for (let j=0;j<3;j++) dot(-4+j*3,-3,1.2,2.1,'#fff3a0',.5);
      dot(17,-1,1.9,6,'#ffed77',.77);
    } else {
      ctx.rotate(-.13+.04*wave);
      shape('M-15 -2L15 -2L17 5L-17 5Z',ink,1,'#ec9585');
      for (let j=-6;j<=6;j++) {
        ctx.fillStyle=j===Math.round(wave*5)?'#ffdc78':silk;
        ctx.fillRect(j*2.34-1,0,2,4);
        if ((j+7)%7!==3 && j%7!==0) ctx.fillRect(j*2.34+.45,-1,.7,2);
      }
    }
    ctx.restore();
  }
  if (book) {
    ctx.translate(0, lift);
    shape('M-9 3L0 5L9 3L8 10L0 12L-8 10Z', '#653552', 1.3, '#ffdb79');
    shape('M-8 3L0 4L8 3L0 6Z', silk, 0);
  }
  ctx.restore();
}

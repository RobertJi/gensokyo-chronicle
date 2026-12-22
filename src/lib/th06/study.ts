import { classic } from '../longplay/classic.ts';
import type { Sequence } from '../longplay/data.ts';
import routes from './routes.json';
import pcbRoutes from '../th07/routes.json';
import { createIceFairy } from '../iceFairy';
import { foxLights } from '../th07/shikigami.ts';
import { boundaryField, gapSeal } from '../th07/boundaryArt.ts';
import { foxField, foxSeal } from '../th07/foxArt.ts';
import { blossomField } from '../th07/blossomArt.ts';
import { swordCue } from '../th07/netherworld.ts';
import { swordField, swordTrace } from '../th07/paint.ts';
import { musicians } from '../th07/ensemble.ts';
import { visitDolls, visitPulses } from '../th07/puppetry.ts';
import { paintBullet, lightTrails, redRay, prismBeam, noteFlash, marionette, pulseLight } from '../th07/paint.ts';
import { phoenixLights } from '../th07/mayohiga.ts';
import { snowLights } from '../th07/snowfield.ts';
import { type XY, type Path, type Hue, type Rank, type Shape, type Script, type Brush, makeChart, tau, clamp } from './chart.ts';
import { figure } from './figures.ts';
import { actionTime, stopped, wallTime } from './scarlet.ts';
import { stoneColors, stone, labyrinth } from './extra.ts';
import { clockCenter, trap, quartet, phaseAt } from './measuredExtra.ts';
import { marks, user, burstAt } from './player.ts';
import { crane, feathers, finish, gauge, glow } from '../icicleFall';

type Pen = CanvasRenderingContext2D;
const palette: Record<Hue, string> = {
  red: '#ff163f', rose: '#ff4baf', violet: '#9941ff', blue: '#296bff', cyan: '#11d5ff',
  green: '#0ff58e', gold: '#ffcf15', orange: '#ff7716', silver: '#cddfff',
};
const tiles = new Map<string, HTMLCanvasElement>();
// 按形状和颜色复用小画布。轮廓、描边都在单位半径内，外层柔光不参与判定。
function tile(kind: Shape, color: Hue) {
  const key = kind + color;
  if (!tiles.has(key)) {
    const image = document.createElement('canvas');
    image.width = image.height = 96;
    const pen = image.getContext('2d')!;
    pen.translate(48, 48);
    const tint = palette[color];
    glow(pen, 47, tint + 'ca');
    const path = new Path2D();
    switch (kind) {
      case 'arrow': path.addPath(new Path2D('M32 0Q20 -16 -19 -25L-11 0L-19 25Q20 16 32 0Z')); break;
      case 'grain': path.ellipse(0, 0, 30, 13, 0, 0, tau); break;
      case 'gem': path.addPath(new Path2D('M30 0L0 -16L-30 0L0 16Z')); break;
      case 'dart': path.addPath(new Path2D('M30 0Q17 -12 -13 -10L-15 -5L-29 -4L-29 4L-15 5L-13 10Q17 12 30 0Z')); break;
      case 'flame': path.addPath(new Path2D('M-30 0Q-9 -3 -16 -17Q-4 -10 -2 -23C41 -21 31 27 -3 23Q-1 13 -20 12Z')); break;
      case 'star':
        for (let j = 0; j < 10; j++) {
          const a = j * tau / 10, r = j % 2 ? 14 : 30;
          path.lineTo(r * Math.cos(a), r * Math.sin(a));
        }
        path.closePath();
        break;
      default: path.arc(0, 0, 29.7, 0, tau);
    }
    pen.strokeStyle = '#101435';
    pen.lineJoin = 'round';
    pen.lineWidth = 4;
    pen.stroke(path);
    pen.fillStyle = tint;
    pen.fill(path);
    if (kind === 'arrow') {
      pen.strokeStyle = '#d5eaff';
      pen.lineWidth = 3;
      pen.stroke(path);
      pen.scale(.56, .49);
    } else pen.scale(0.68, kind === 'dart' ? 0.48 : 0.63);
    pen.fillStyle = '#fffef9';
    if (kind === 'ring') {
      pen.globalCompositeOperation = 'destination-out';
      pen.fill(path);
    } else pen.fill(path);
    tiles.set(key, image);
  }
  return tiles.get(key)!;
}

// 按光束半径归一化，柱身与两端使用同一条亮度曲线。半径 1 以外只有柔光。
const halo = 2.5;
const lights = new Map<Hue, { shaft: CanvasGradient; end: CanvasGradient }>();
function beamLight(ctx: Pen, color: Hue) {
  const cached = lights.get(color);
  if (cached) return cached;
  const tone = palette[color];
  const shoulder = color === 'blue' ? '#76dfff' : color === 'red' ? '#ff8e71' : tone;
  const shaft = ctx.createLinearGradient(0, -halo, 0, halo);
  const end = ctx.createRadialGradient(0, 0, 0, 0, 0, halo);
  function stop(radius: number, tint: string) {
    const u = radius / halo;
    shaft.addColorStop((1 - u) / 2, tint);
    if (u) shaft.addColorStop((1 + u) / 2, tint);
    end.addColorStop(u, tint);
  }
  stop(0, '#ffffff');
  stop(0.19, '#ffffff');
  stop(0.32, color === 'blue' ? '#daf8ff' : '#fff5f4');
  stop(0.54, shoulder);
  stop(0.86, tone);
  stop(0.95, tone + 'ed');
  stop(1.04, tone + 'a6');
  stop(1.18, tone + '62');
  stop(1.42, tone + '34');
  stop(1.78, tone + '16');
  stop(2.16, tone + '06');
  stop(halo, tone + '00');
  const light = { shaft, end };
  lights.set(color, light);
  return light;
}

function flares(ctx: Pen, x: number, y: number, a: number, r: number, length: number, color: Hue, guide: boolean, time: number, bomb: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  if (guide) {
    ctx.strokeStyle = '#ffedc8';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(length, 0);
    ctx.stroke();
  } else if (r > 0) {
    const { shaft, end } = beamLight(ctx, color);
    const span = length / r;
    ctx.scale(r, r);
    // 交汇处保留两道光的亮芯。自机多层彩虹光束仍按原来的顺序覆盖。
    if (!bomb) ctx.globalCompositeOperation = 'lighten';
    ctx.fillStyle = end;
    ctx.fillRect(-halo, -halo, halo, halo * 2);
    ctx.fillStyle = shaft;
    ctx.fillRect(0, -halo, span, halo * 2);
    ctx.translate(span, 0);
    ctx.fillStyle = end;
    ctx.fillRect(0, -halo, halo, halo * 2);
    ctx.translate(-span, 0);

    // 让一层很淡的高光沿粗光柱移动，使用演示时钟以支持暂停和回拖。
    if (!bomb && r > 8) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha *= clamp((r - 8) / 8);
      const reach = 150;
      const center = (time * 360) % (length + reach * 2) - reach;
      ctx.beginPath();
      ctx.rect(0, -halo, span, halo * 2);
      ctx.clip();
      ctx.translate(center / r, 0);
      ctx.scale(reach / r, 1.75);
      glow(ctx, 1, '#ffffff40');
    }
  }
  ctx.restore();
}

function sigil(ctx: Pen, p: XY, angle: number, r: number, tint: string) {
  ctx.save();
  ctx.translate(p.x, p.y);
  glow(ctx, r * 1.8, tint + 'b0');
  ctx.rotate(angle);
  ctx.strokeStyle = tint;
  ctx.lineWidth = 0.87;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, tau);
  ctx.stroke();
  ctx.setLineDash([r * 0.16, r * 0.29]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.86, 0, tau);
  ctx.stroke();
  ctx.restore();
}

function shots(c: Script) {
  if (c.bomb || c.survival) return [];
  // 按命中时刻回推，最后一对光羽命中时正好收取。瞬移时也不穿过两个发射点。
  const clear = actionTime(c, c.clear);
  return Array.from({length: Math.floor((clear - 0.7) / 0.15) + 1}, (_, i) => {
    const hit = clear - i * 0.15;
    const { x: endX, y: endY } = c.boss(wallTime(c, hit));
    let start = hit;
    for (let k = 0; k < 8; k++) {
      const from = c.point(wallTime(c, start));
      start = hit - Math.hypot(from.x - endX, from.y - 13 - endY) / 820;
    }
    const { x, y } = c.point(wallTime(c, start));
    return { x, y: y - 13, start, hit, endX, endY };
  }).sort((a, b) => a.start - b.start);
}
export function study(id: string, rank: Rank, owner: string, poster = false, long?: Sequence) {
  const paths: Record<string, Path> = id.startsWith('th07-') ? pcbRoutes : routes;
  const path = paths[id + '-' + rank];
  if (!path && rank !== 'Bomb') throw new Error('缺少演示路径 ' + id + ' ' + rank);
  const c = long ? classic(id,rank,long) : makeChart(id, rank, path ?? [[0, user.x, user.y]]);
  return studyChart(c, owner, { poster });
}

type StudyOptions = { poster?: boolean; bulletScale?: Partial<Record<Hue, number>>; rankLabel?: string };

export function studyChart(c: Script, owner: string, { poster, bulletScale, rankLabel = c.rank }: StudyOptions = {}) {
  const { id, rank, no, clear, bomb, survival } = c;
  const phantasm = owner === 'yukari';
  const bonus = phantasm || owner === 'ran';
  const elbows = id==='th07-124' || id==='th07-136';
  const enclosure = id==='th07-127' || id==='th07-139';
  const finale = owner === 'prismriver' && Number(id.slice(5)) >= 65;
  const prisonSword = ['th07-73','th07-75','th07-76'].includes(id);
  const humanSword = ['th07-81','th07-83','th07-84'].includes(id);
  const trails = id.startsWith('th07-') ? lightTrails(id) : undefined;
  const volleys = poster ? [] : shots(c);
  function draw(ctx: Pen, seconds: number, replay: boolean) {
    const t = Math.min(seconds, clear), after = seconds - clear;
    const observe = !replay && !poster;
    const boss = c.boss(t);
    const cue = swordCue(c,t);
    ctx.setTransform(ctx.canvas.width / 432, 0, 0, ctx.canvas.height / 504, 0, 0);
    ctx.clearRect(0, 0, 432, 504);
    ctx.save();
    ctx.globalAlpha = clamp(1 - after * 3);
    if (bonus) {
      if (phantasm) boundaryField(ctx,c,t);
      else foxField(ctx,c,t);
      foxLights(c,t,(kind,p,hue,size,opacity,from) => {
        ctx.save();
        ctx.globalAlpha*=opacity;
        if (kind==='seal') sigil(ctx,p,-t*1.6,size,'#ffd5df');
        if (from && (kind==='cat' || kind==='fox')) {
          ctx.strokeStyle='#f4e0ff';
          ctx.lineWidth=4.2;
          ctx.beginPath();
          ctx.moveTo(from.x,from.y);
          ctx.lineTo(p.x,p.y);
          ctx.stroke();
        }
        if (from && kind==='trail') {
          ctx.globalCompositeOperation='lighter';
          for(let i=0;i<10;i++) {
            ctx.save();
            ctx.translate(p.x+(from.x-p.x)*i/10,p.y+(from.y-p.y)*i/10);
            ctx.globalAlpha*=1-i/10;
            glow(ctx,size,palette[hue]+'b0');
            ctx.restore();
          }
        }
        ctx.translate(p.x,p.y);
        if (kind==='cat' || kind==='fox') {
          ctx.scale(.76,.76);
          if (kind==='fox') foxSeal(ctx,t);
          else figure(ctx,'chen',t);
        } else if (kind==='flash') {
          ctx.globalCompositeOperation='lighter';
          glow(ctx,size,palette[hue]+'ee');
          ctx.strokeStyle=palette[hue];
          ctx.lineWidth=4;
          ctx.beginPath();ctx.arc(0,0,size*.9,0,tau);ctx.stroke();
        }
        ctx.restore();
      });
    }
    if (owner === 'yuyuko') blossomField(ctx,c,t);
    if (cue) {
      swordField(ctx,t,boss,cue.slow,cue.swing);
      if (!humanSword) drawFlares();
    }
    function drawFlares() {
      for (const {p,frame,h} of cue?.flares ?? []) {
        const age=(t*30-frame)/10;
        ctx.save();
        ctx.translate(p.x,p.y);
        ctx.globalAlpha*=.75*(1-age);
        if (humanSword) {
          glow(ctx,78-30*age,'#fc3444ff');
          glow(ctx,57-27*age,'#ffe5ddff');
        } else {
          glow(ctx,26+32*age,palette[h]+'c9');
          glow(ctx,14+12*age,'#fffaffd9');
        }
        ctx.restore();
      }
    }
    if (id.startsWith('th07-')) snowLights(c, t, (p, radius, alpha) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha *= alpha;
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, radius, '#cfe5ffef');
      ctx.restore();
    });
    if (id === 'th07-11' || id === 'th07-13') phoenixLights(c, t, (p,r,hue,alpha) => {
      ctx.save();
      ctx.globalAlpha *= alpha * .58;
      ctx.translate(p.x,p.y);
      glow(ctx, 1.7 * r, palette[hue] + '99');
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, tau);
      ctx.strokeStyle = palette[hue];
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r - 2, 3.6, 4.35);
      ctx.strokeStyle = '#fff';
      ctx.stroke();
      ctx.restore();
    });
    if (owner === 'alice') visitDolls(c,t,(p,hue,age,fade) =>
      marionette(ctx,hue,age,p.x,p.y,fade));
    if (stopped(c, t)) {
      ctx.fillStyle = '#673e8980';
      ctx.fillRect(0, 0, 432, 504);
      sigil(ctx, { x: 216, y: 254 }, -Math.PI / 2, 182, '#ceb2ef');
    }
    const phase = phaseAt(no,t);
    if (no === 62 && phase<4.62) for (const k of [0,1]) sigil(ctx,clockCenter(phase,k),phase*(k ? -1.22 : 1.22),26,'#e6a7cf');
    if (no === 16 || no === 24) {
      const period = c.clip?.period ?? 4.1;
      const start = .32 + Math.floor((t - .32) / period) * period;
      if (t >= start + .04 && t <= start + period * .68) sigil(ctx, c.boss(start), -t, 17, '#80f4ff');
    }
    if (no === 55) for (let j = 0; j < 2; j++) {
      sigil(ctx, trap(t, j), t, 17, j ? '#80cfff' : '#e8aaff');
      if (phase >= 6.66) sigil(ctx, trap(t, j, true), -t, 17, '#e8aaff');
    }
    if (no === 54) stoneColors.forEach((h, j) => {
      const p = stone(t, j);
      sigil(ctx, p, t, 14, palette[h]);
      ctx.drawImage(tile('gem', h), p.x - 13, p.y - 13, 26, 26);
    });
    if (bomb) {
      for (const p of marks) sigil(ctx, p, t, 16 + 3 * Math.sin(6 * t), '#ffe3b2');
      if (id === 'P2' && t > burstAt && t < burstAt + 0.84) {
        ctx.strokeStyle = '#fff1d688';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(user.x, user.y, (t - burstAt) * 620, 0, tau);
        ctx.stroke();
      }
    }
    ctx.restore();
    const clock = actionTime(c, seconds);
    const hp = replay && volleys.length ? feathers(ctx, clock, volleys) : 1;
    if (observe && after < 0) {
      ctx.strokeStyle = '#d1fbff7f';
      ctx.lineWidth = 1.14;
      ctx.beginPath();
      c.visit(t, (_, color, r, x, y, angle, speed) => {
        if (!speed) return;
        if (cue?.slow) speed *= .25;
        ctx.moveTo(x, y);
        ctx.lineTo(x - Math.cos(angle) * speed * 0.14, y - Math.sin(angle) * speed * 0.14);
      });
      ctx.stroke();
    }
    const kyoto = id === 'th07-40';
    // 花心会从爱丽丝身前穿过。新弹先在光中显形，较早射出的弹仍可横穿下一轮闪光。
    const light = (front: boolean) => {
      if (kyoto && after < 0) visitPulses(c,t,(sources,hue,age) => pulseLight(ctx,sources,hue,age,front));
    };
    const drawBoss = () => {
      if (after < 0.25 && (!survival || owner === 'yuyuko')) {
        const players=musicians(c,t);
        const cast = players ?? (no === 57 ? quartet(t) : [boss]);
        cast.forEach((p, i) => {
          ctx.save();
          ctx.globalAlpha = clamp(1 - after * 4) * (i && !players ? 0.85 : 1);
          if (!survival) sigil(ctx, p, t * 1.12 + i, poster ? 41 : 23, i ? '#cc9afa' : '#bee8ff');
          ctx.translate(p.x, p.y);
          if (poster) ctx.scale(1.86, 1.86);
          if (survival && owner !== 'ran') {
            ctx.filter='brightness(0)';
            ctx.globalAlpha*=.84;
          }
          if (phantasm) {
            gapSeal(ctx,t);
          } else if (owner === 'ran') {
            foxSeal(ctx,t);
          } else if (owner === 'cirno') {
            ctx.scale(.55, .55);
            createIceFairy(ctx)(t, 'blizzard', rank === 'Hard' ? 'Hard' : 'Lunatic');
          } else figure(ctx, players?.[i].owner ?? owner, t + i * 0.4, cue?.swing);
          ctx.restore();
        });
      }
    };
    // 连线先于弹体绘制。三姐妹站在光束前方，飞过的弹体仍能遮住人物。
    let bossDrawn = (kyoto || humanSword) && !poster;
    if (bossDrawn) drawBoss();
    // 人界剑一组的蓄力光遮住剑尖，弹列从红光中展开。
    if (humanSword) drawFlares();
    light(false);
    const beams: [number,number,number,number,Hue][] = [];
    const paint: Brush = (shape, color, r, x, y, angle, speed, length, scale, age) => {
      if (length) {
        if (after > 0) return;
        if (cue && shape === 'guide') swordTrace(ctx,x,y,angle,length,scale);
        else if (id === 'th07-27') redRay(ctx,x,y,angle,length,r,shape === 'guide');
        else if (owner === 'prismriver') {
          prismBeam(ctx,x,y,angle,length,color,finale);
          if (finale) beams.push([x,y,angle,length,color]);
        }
        else if (owner === 'yuyuko' || bonus) {
          if (shape === 'guide') {
            ctx.save();
            ctx.strokeStyle = '#eedbf6ac';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x,y);ctx.lineTo(x+length*Math.cos(angle),y+length*Math.sin(angle));
            ctx.stroke();ctx.restore();
          } else {
            // 亮带比判定芯宽。P47 稳定段约 20 px，P55 的双色光约 11 px。
            const width=id==='th07-93'?r*1.62:id==='th07-113'?r*1.23:r;
            if (elbows) prismBeam(ctx,x,y,angle,length,color,true);
            else flares(ctx,x,y,angle,width,length,color,false,clock,false);
            if (bonus && r>0) {
              ctx.save();
              ctx.translate(x,y);
              ctx.globalCompositeOperation='lighter';
              glow(ctx,enclosure?38:elbows?28:15,palette[color]+'d4');
              glow(ctx,enclosure?19:10,'#fffde9ff');
              ctx.restore();
            }
          }
        }
        else if (trails && shape === 'beam') trails.add(x,y,angle,r,length);
        else flares(ctx, x, y, angle, r, length, color, shape === 'guide', clock, bomb);
        return;
      }
      if (!poster && owner === 'prismriver' && !bossDrawn) {
        drawBoss();
        bossDrawn = true;
      }
      const fade = after < 0 ? 1 : clamp(1 - (after - Math.hypot(x - boss.x, y - boss.y) / 690) / 0.16);
      if (!fade || !scale) return;
      if (trails) {
        trails.finish(ctx);
        const tint = cue?.slow && shape !== 'ring' && shape !== 'orb' ? 'silver' : color;
        if ((id==='th07-109'||id==='th07-113'||bonus) && shape==='ring') {
          ctx.save();
          ctx.globalCompositeOperation='lighten';
          paintBullet(ctx,shape,tint,r,x,y,angle,scale*fade);
          ctx.restore();
          return;
        }
        let magnify = bulletScale?.[color] ?? 1;
        if (bonus && shape==='orb') magnify=r>=6 ? 1.66 : r>=5 ? 1.43 : r>4 ? 1.2 : 1;
        if (bonus && shape==='butterfly') magnify=.92;
        paintBullet(ctx, shape, tint, r, x, y, angle, scale * fade * magnify, kyoto ? age : undefined, owner === 'prismriver' || !!cue, prisonSword && shape==='orb');
        if (shape === 'note' && age !== undefined && after < 0) noteFlash(ctx,x,y,color,age);
        return;
      }
      const image = tile(shape, color);
      const w = r * 1.5 * scale * fade * (poster ? 1.34 : 1);
      if (shape === 'orb' || shape === 'ring') ctx.drawImage(image, x - w, y - w, w * 2, w * 2);
      else {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.drawImage(image, -w, -w, w * 2, w * 2);
        ctx.restore();
      }
    };
    if (after < 1.1) c.visit(t, paint);
    trails?.finish(ctx);
    if (beams.length) {
      // 前景长弹穿过亮芯时仍能看清光束方向。
      ctx.save();
      ctx.globalAlpha *= .4;
      ctx.globalCompositeOperation = 'lighter';
      for (const beam of beams) prismBeam(ctx,...beam,true);
      ctx.restore();
    }
    light(true);
    if (!bossDrawn) drawBoss();
    if (replay && !bomb) {
      crane(ctx, clock, c.point(t), c.point(t - 0.05), after);
      if (after < 0) {
        if (!survival) {
          ctx.save();
          if (id==='th07-109') {
            ctx.translate(0,-12);
            ctx.scale(1,.75);
          }
          gauge(ctx,t,hp,clear);
          ctx.restore();
        }
        else {
          ctx.fillStyle = '#fff4d1';
          ctx.font = 'bold 14px system-ui';
          ctx.fillText('耐久  ' + Math.ceil(clear - t), 22, 33);
        }
      }
    }
    if (!bomb && after >= 0) finish(ctx, after, rankLabel, clear, no === 63 ? labyrinth : boss);
  }
  return { draw, chart: c };
}

export function cover(canvas: HTMLCanvasElement, id: string, rank: Rank, owner: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const sample: Record<string, number> = {
    'th07-131': 1.93, 'th07-132': 7.18, 'th07-133': 8.6, 'th07-134': 5.38,
    'th07-135': 1.38, 'th07-136': 5.71, 'th07-137': 1.68, 'th07-138': 6.62,
    'th07-139': 10.2, 'th07-140': 15.35, 'th07-141': 26.14,
    'th07-119': 1.83, 'th07-120': 7.05, 'th07-121': 2.88, 'th07-122': 5.94,
    'th07-123': 1.51, 'th07-124': 5.23, 'th07-125': 1.59, 'th07-126': 8.43,
    'th07-127': 9.58, 'th07-128': 15.4, 'th07-129': 3.03, 'th07-130': 5.44,
    'th07-89': 4.76, 'th07-93': 5.62, 'th07-97': 6.83, 'th07-101': 3.8,
    'th07-102': 4.67, 'th07-103': 4.93, 'th07-104': 5.26, 'th07-105': 2.74,
    'th07-109': 11.4, 'th07-113': 2.86,
    'th07-69': 4.35, 'th07-71': 5.16, 'th07-72': 5.12, 'th07-73': 7.94, 'th07-75': 8.88,
    'th07-76': 8.92, 'th07-77': 6.08, 'th07-79': 6.36, 'th07-81': 7.96, 'th07-83': 7.76,
    'th07-84': 9.88, 'th07-85': 3.55, 'th07-87': 3.72, 'th07-88': 3.62,
    'th07-45': 5.51, 'th07-47': 5.8, 'th07-49': 4.17, 'th07-51': 2.89, 'th07-52': 4.46,
    'th07-53': 5.04, 'th07-55': 5.2, 'th07-56': 5.05, 'th07-57': 2.85, 'th07-59': 2.3,
    'th07-61': 9.62, 'th07-63': 5.1, 'th07-65': 7.82, 'th07-67': 12.6, 'th07-68': 12.6,
    'th07-1': 3.24, 'th07-3': 3.48, 'th07-7': 3.03, 'th07-9': 2.04, 'th07-10': 2.46,
    'th07-11': 4.38, 'th07-13': 4.18, 'th07-15': 1.15, 'th07-17': 1.56, 'th07-18': 5.91,
    'th07-19': 2.73, 'th07-21': 3.51, 'th07-22': 3.91, 'th07-23': 2.19, 'th07-25': 4.29, 'th07-26': 3.29,
    'th07-27': 1.81, 'th07-29': 3.36, 'th07-32': 4.71, 'th07-33': 2.09, 'th07-35': 2.44,
    'th07-37': 4.18, 'th07-39': 2.28, 'th07-40': 4.71, 'th07-41': 3.52, 'th07-44': 4.78,
    1: 1.65, 3: 2.65, 8: 2.5, 10: 2.14, 16: 2.9, 24: 2.9, 33: 2.95, 34: 2.95, 42: 2.85, 47: 2.85, 52: 6.6, 53: 2.7, 56: 1.14, 57: 3.45, 58: 4.7, 61: 1.38, 62: 2.7, 64: 5.8, 63: 17,
    P1: 3.76, P2: 3.05, P3: 4.2, P4: 3.15,
  };
  const n = Number(id);
  const at = sample[id] ?? (n >= 35 && n <= 40 ? 3.96 : 4.47);
  study(id, rank, owner, true).draw(ctx, at, false);
}

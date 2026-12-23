import { type Script, type Hue, type XY, clamp, ease, pi, tau, polar, towards } from '../th06/chart.ts';
import { flash, layer } from './shikigami.ts';

// Extra 道中的橙。录像有效区 384 × 448，几何演示 432 × 504，时间按录像秒数。
const u = 9/8;
const point = (x: number, y: number) => ({ x:x*u, y:y*u });

// 鬼符「青鬼赤鬼」。橙停在上方，青球朝右、赤球朝左，交替贴着水平方向推出去，越走越慢，停稳后笔直落下。
// 球落过的地方隔半秒留下成串小弹，四散慢飘。球落出画面后，三分之一的小弹掉头加速，追向那一刻的纸鹤。
// 一轮两青两赤，每轮之间的间隔越来越短。
const reach=[[158,127],[142,166],[148,115],[142,140],[156,157],[141,142],[122,133],[130,139],[147,120],[152,160]];
function demons(c: Script) {
  c.motion(t => point(188+7*ease(t/12),76));
  const rounds=[.4,5.4,9.95,14.1,17.7,21,24];
  rounds.forEach((start,n) => [0,1,2,3].forEach(k => {
    const t=start+.65*k, blue=k%2===0, hue: Hue=blue ? 'blue' : 'red';
    const from=c.boss(t), y=62*u, side=blue ? 1 : -1;
    const far=reach[(n*2+(k>>1))%reach.length][blue ? 0 : 1]*u;
    const turn=t+1.17, fall=240*u, x=from.x+side*far;
    const at=(s: number): XY => s<turn
      ? { x:from.x+side*far*(1-(1-clamp((s-t)/1.17))**2), y }
      : { x, y:y+fall*(s-turn)-14*u*(1-Math.exp(-(s-turn)*9)) };
    const gone=turn+(504-y)/fall+.2;
    flash(c,t-.18,{x:from.x,y},hue,46,.34);
    layer(c,(now,draw) => {
      const head=now-turn;
      if(head<.02 || now>turn+1.65) return;
      const p=at(Math.min(now,gone)), tail=at(Math.max(turn,turn+Math.min(head-.52,1.13)));
      draw('trail',p,hue,30*u,.9*clamp(head*6)*clamp((turn+1.65-now)*5),tail);
    });
    c.effects.push((now,paint) => {
      const w=now-t;
      if(w<0 || now>gone) return;
      const p=at(now);
      paint('ring',hue,28,p.x,p.y,blue ? 0 : pi,(now<turn ? 2*far*(1-w/1.17)/1.17 : fall),0,.35+.65*clamp(w*5),w);
    });
    const hunt=t+3.1, prey=c.target(hunt);
    c.repeat(1/12,(s,j) => {
      const p=at(s-.52);
      for(let i=0;i<4;i++) {
        const q={x:p.x+c.spread(26*u),y:p.y+c.spread(16*u)}, a=c.random()*tau, v=(40+c.random()*9)*u;
        if((j*4+i)%3) { c.shoot(s,q,a,v,hue,'orb',4,8); continue; }
        c.shoot(s,q,a,v,hue,'orb',4,hunt-s);
        const r=polar(q,a,v*(hunt-s)), aim=towards(r,prey);
        c.effects.push((now,paint) => {
          const w=now-hunt;
          if(w<0 || w>4) return;
          const d=(w<.65 ? 50*w+135*w*w : 89.5+225*(w-.65))*u, o=polar(r,aim,d);
          if(o.x<-9 || o.x>441 || o.y<-9 || o.y>513) return;
          paint('orb',hue,4,o.x,o.y,aim,(w<.65 ? 50+270*w : 225)*u,0,1,now-s);
        });
      }
    },turn+.42,Math.min(turn+1.6,c.clear));
  }));
}

// 鬼神「飛翔毘沙門天」。橙从下方正中起飞，绕场一大圈，再到中央转一小圈，十六秒走完一趟。
// 沿途朝前进方向两侧撒下慢速鳞弹。十秒以后，每隔一又三分之二秒在身后炸开一圈紫玉。
const flight=[[192,384],[146,373],[95,350],[57,303],[34,243],[35,204],[63,126],[100,89],
  [169,66],[226,75],[270,121],[284,163],[279,213],[258,237],[231,247],[205,247],[192,231],[188,213],[171,198],[149,196],
  [120,215],[102,245],[104,290],[130,336],[173,375],[237,376],[290,348],[326,310],[350,246],[350,196],[322,128],[284,88],
  [214,64],[164,66],[94,96],[58,135],[34,201],[36,250],[66,320],[109,356],[171,380],[210,371],[269,324],[284,278],
  [278,235],[260,207],[230,194],[207,199],[190,215],[176,233],[158,246],[135,247],[114,230],[102,192],[103,152],[119,118],
  [173,75],[220,66],[288,94],[327,130],[350,199],[350,254],[322,322],[284,356],[216,380],[166,380],[98,350],[58,312],
  [32,245],[36,192],[64,128]].map(([x,y])=>point(x,y));
function vaisravana(c: Script) {
  const take=.35;
  c.motion(t => {
    const s=Math.max(0,t-take)*4, j=Math.floor(s), f=s-j;
    // 开头七步只走一次，此后每六十四步回到同一处。
    const p=(i: number) => { const k=j+i; return flight[k<0 ? 0 : k<71 ? k : 7+(k-7)%64]; };
    const a=p(-1),b=p(0),d=p(1),e=p(2);
    const smooth=(a: number,b: number,d: number,e: number) =>
      b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a)));
    return { x:smooth(a.x,b.x,d.x,e.x), y:smooth(a.y,b.y,d.y,e.y) };
  });
  flash(c,0,flight[0],'violet',70,.5);
  // 身后先是一团白光，再拖出一道细长的弧。
  layer(c,(t,draw) => {
    const at=(s: number) => c.boss(Math.max(take,t-s));
    if(t<take) return;
    draw('trail',at(.06),'silver',20*u,.95,at(.17));
    for(let i=0;i<6;i++) draw('trail',at(.12+.09*i),'blue',(10-i)*u,.6-.08*i,at(.21+.09*i));
  });
  c.repeat(1/15,(t,_,p) => {
    const heading=towards(c.boss(t-.04),c.boss(t+.04));
    for(let k=0;k<6;k++) {
      const a=heading+(k-2.5)*.4+c.spread(.12), v=(52+c.random()*12)*u;
      c.effects.push((now,paint) => {
        const w=now-t;
        if(w<.08 || w>9) return;
        const q=polar(p,a,v*w+12*u*(1-Math.exp(-3*w)));
        if(q.x<-8 || q.x>440 || q.y<-8 || q.y>512) return;
        paint('arrow','blue',2.95,q.x,q.y,a,v,0,1,w);
      });
    }
  },take+.1);
  c.repeat(5/3,t => {
    const p=c.boss(t-.25);
    flash(c,t-.25,p,'orange',44,.45);
    c.ring(t,p,12,pi/2,95*u,'rose','orb',6);
  },10.63);
}

export function familiar(c: Script) {
  (c.id==='th07-117' ? demons : vaisravana)(c);
}

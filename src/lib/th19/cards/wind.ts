import {clip,tau} from '../../th17/field.ts';
import {Barrage,dice,route,type Card} from '../../th10/shots.ts';
import type {Sprites} from '../../th18/art.ts';
import type {Table} from '../../th18/engine.ts';
type Pen=CanvasRenderingContext2D;

const disc=(g:Pen,r:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,tau);g.fill()};
export const sprites:Sprites={
  // Blue amulet, upright on its way down
  220:{radius:1.9,half:6,draw:g=>{
    g.fillStyle='#04182ab0';g.fillRect(-3.75,-3.45,7.5,6.9);
    g.fillStyle='#c4f2fa';g.fillRect(-3.4,-3.1,6.8,6.2);
    g.fillStyle='#74c8e2';g.fillRect(-2.3,-2,4.6,4);
    g.strokeStyle='#1c7fa2';g.lineWidth=.8;g.beginPath();g.moveTo(-1.1,-1);g.lineTo(1.1,1);g.moveTo(1.2,-.9);g.lineTo(-.8,1.1);g.moveTo(-1.3,.2);g.lineTo(.4,-1.3);g.stroke();
  }},
  221:{radius:1.6,half:3.4,turn:'none',draw:g=>{disc(g,2.5,'#20100c80');disc(g,2.1,'#ffeef0');disc(g,1.6,'#fff')}},
  222:{radius:4.2,half:8,turn:'none',draw:g=>{disc(g,6.5,'#30101890');disc(g,6,'#ffd9d6');disc(g,5.4,'#fff1ee');disc(g,4.6,'#fffaf8')}},
};

// 風符「ウィンドライダー」 and 「ウィンドマスター」. Amulets, one in 2.4 frames, and small balls,
// one in 3, fall from anywhere along the top at 3.5 to 3.9 and gain .0205 a frame. The
// Master adds big balls, one in 3.6. A gust blows for two and a half seconds, lulls and returns: what
// enters during it drifts sideways at .82, so whole sheets of rain cross at a slant.
function rain(no:number,end:number):Card{
  const b=new Barrage(end,60),r=dice(no*53),master=no===8;
  const gusts=master?[[132,1],[302,-1],[472,1],[642,-1],[812,1]]:[[148,-1],[315,-1],[482,1],[649,-1],[816,1]];
  const wind=(t:number)=>{
    let w=0;
    for(const [s,side] of gusts)if(t>=s)w=side*(t<s+36?.82*clip((t-s)/36)+(s>gusts[0][0]?.05*(1-(t-s)/36):0):.82-.74*clip((t-s-102)/16));
    return w;
  };
  for(const [k,gap] of master?[2.7,3,3.6].entries():[2.4,3].entries())for(let t=58;t<end;t+=gap){
    const s=t+gap*r(),w=wind(s),v=r.span(3.45,3.9),x=r.span(20-Math.max(0,46*w),172-Math.min(0,46*w));
    b.fire(s,x,-7,Math.atan2(v,w),220+k,[{v:Math.hypot(v,w),g:[0,.0205]}],1,0);
  }
  // Sanae is carried a little way along by every gust
  const boss=master?route([[0,96,92],[140,96,94],[170,108,93],[223,117,85],[260,114,84],[304,108,86],[331,100,80],[385,96,70],[430,88,76],[520,100,84],[580,112,80],[690,94,76],[750,82,82],[825,88,86]],50):
    route([[0,96,90],[150,96,96],[178,83,100],[238,75,102],[300,74,100],[330,67,92],[390,58,87],[450,63,91],[530,80,96],[590,92,92],[700,76,88],[760,68,92],[825,74,94]],55);
  return {visit:b.visit.bind(b),boss};
}
export const table:Table=[[7,8,rain]];

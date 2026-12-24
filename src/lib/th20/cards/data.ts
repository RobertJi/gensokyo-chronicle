import {cs,sn,tau,type Ink} from '../../th08/rule/field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Point,type Step} from '../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

const near=(x:number,y:number,m:number)=>x> -m&&x<192+m&&y> -m&&y<224+m;

// 鹿符「ディアジェノサイダー」. Every 245 frames a ring of arrows, eight at first and one more each time. They speed
// up from 1 to 3 within 30 frames. From then on each leaves a pearl on its track every 1.5 frames,
// 41 in all, which drifts back within 45 degrees of the way the arrow came. Many start outside the field.
function deer(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,16),roll=dice(no),starts=[7.5,12,2];
  const boss=route(roam(no,[[0,96,72],[244,78.7,85.5],[490,59.2,74.8],[735,78.5,67]],245,end),30);
  const reach=(s:number)=>s<30?9+s+s*s/30:69+3*(s-30);
  for(let k=0;k*245<end;k++){
    const t=9+k*245.2,p=boss(t),n=8+k,start=starts[k]??roll()*360/n;
    for(let i=0;i<n;i++){
      const a=(start+i*360/n)*rad,u=cs(a),v=sn(a);
      b.fire(t,p.x+9*u,p.y+9*v,a,731,[{v:1,a:1/15,d:30},{v:3}],1,1);
      for(let j=0;j<41;j++){
        const s=27.5+1.5*j,r=reach(s);
        b.fire(t+s+3.3,p.x+r*u,p.y+r*v,a+tau/2+roll.span(-45,45)*rad,725,roll.span(1,1.5),1,1);
      }
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 蛇姫「スネークランダー」. Rows of snakes 17.45 units apart rise from below the field, a new row every 88 and 91
// frames by turns, each shifted sideways at random and no snake quite level with
// the next. A snake is 60 frames long and its body follows the head exactly. The heading swings 24 degrees to either side once in 60 frames, the speed stays 1 for
// two swings and then grows. She lets go a ring of 64 kunai every 50 frames, five frames after aiming it.
const trail:number[][]=(()=>{
  const out:number[][]=[];
  for(let x=0,y=227,s=0;y> -110;s+=.5){
    const a=s<17?.25:.4215*sn(.1035*(s-12.5)),v=1.02+.0199*Math.max(0,s-60.6);
    out.push([x,y,sn(a),-cs(a),v]);
    x+=.5*v*sn(a);y-=.5*v*cs(a);
  }
  return out;
})();
const gap=192/11,body=60;
type Row={t:number,shift:number,late:number[]};
function snakes(f:number,rows:Row[],ink:Ink){
  for(const {t,shift,late} of rows){
    if(f<t-4||f-t>trail.length/2+body+4)continue;
    late.forEach((wait,i)=>{
      const head=f-t-wait,dx=shift+i*gap;
      if(head<0||head>trail.length/2+body)return;
      for(let s=Math.max(0,head-body);s<=head;){
        const j=Math.round(s*2);
        if(j>=trail.length)break;
        const q=trail[j],u=(head-s)/body,w=.5+.5*Math.min(1,Math.min(u,1-u)/.16),x=q[0]+dx;
        if(x> -10&&x<202&&q[1]> -12&&q[1]<232){
          ink(755,x,q[1],q[2],q[3],1,w);
          if(u<.03||u>.97)ink(756,x,q[1],q[2],q[3],1,w);
        }
        s+=Math.max(.5,2.2*w/q[4]);
      }
    });
  }
}
function snake(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),roll=dice(no),rows:Row[]=[],shifts=[-5.1,0,10.6,20.3,21,32.9,33.1];
  for(let w=0;w<20;w++)rows.push({t:57.8+179*(w>>1)+91*(w%2),shift:((shifts[w]??roll()*gap)-.6+gap)%gap-2*gap,late:Array.from({length:15},()=>roll.span(-3.5,3.5))});
  const boss=route(roam(no,[[0,96,72],[135,64.2,87.8],[231,100.8,63.2],[315,128.2,71.8],[408,88.8,56],[496,64.2,56],[586,107.5,62]],90,end,[62,130,42,88],44),24);
  for(let t=119.5;t<end;t+=50){const p=boss(t-5);b.ring(t,p.x,p.y,64,roll()*tau/64,730,1)}
  return {visit(f,ink){snakes(f,rows,ink);b.visit(f,ink)},boss};
}

// 「ゾルタクスコミュニケーション」. Rings of 56 at speed 1.5, the first two 140 frames apart and each wait ten frames shorter.
// Clockwise they are circle, knife, capsule, heart, blossom, square, star and arrow over and over. Sixty frames on
// the knives stop and set out for the player, the hearts brake and go on later, and the blossoms split
// in two that curl apart. Stars bounce twice. Arrows that touch the top or a side set out for the player.
// Under every bullet lies a square that bounces off the wall, stops there and is gone 90 frames later.
type Wall={d:number,x:number,y:number,side:boolean,low:boolean};
function wall(x:number,y:number,a:number):Wall{
  const u=cs(a),v=sn(a),h=u>0?(192-x)/u:u<0?-x/u:1e9,w=v>0?(224-y)/v:v<0?-y/v:1e9,d=Math.min(h,w);
  return {d,x:x+d*u,y:y+d*v,side:h<w,low:h>=w&&v>0};
}
const bounce=(a:number,w:Wall)=>w.side?tau/2-a:-a;
function zoltax(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),roll=dice(no),starts=[-18.4,-3.3,-15.3,6.3,25.1,3.5],v=1.5;
  const boss=route(roam(no,[[0,96,72],[129,106.2,70.8],[258,97.2,65.8],[379,106.2,61.2],[488,97.8,66.8],[590,88,66],[690,79,74]],85,end),25);
  for(let k=0,t=8.5,wait=140;t<end;k++,t+=wait,wait=Math.max(60,wait-10)){
    const p=boss(t),start=starts[k]??roll()*360/7,late=61.5;
    const heading=(i:number)=>(start+i*360/56)*rad;
    const aimed=(at:number,q:Point,top:number,time:number):Step[]=>[{v:0,a:top/time,d:time,face:toward(q,lane(at))},{v:top}];
    const shoot=(i:number,id:number,steps:Step[]|number)=>b.fire(t,p.x,p.y,heading(i),id,steps);
    for(let i=0;i<56;i++){
      const a=heading(i),kind=i%8;
      if(kind===0)shoot(i,727,v);
      if(kind===3)shoot(i,745,[{v,d:late},{v,a:-v/30,d:30},{v:0,d:60},{v:0,a:v/30,d:30},{v}]);
      if(kind===6){
        const w=wall(p.x,p.y,a),c=bounce(a,w),z=wall(w.x+.01*cs(c),w.y+.01*sn(c),c);
        shoot(i,726,[{v,d:w.d/v},{v,face:c,d:z.d/v},{v,face:bounce(c,z)}]);
      }
    }
    for(let i=0;i<56;i++){
      const a=heading(i),w=wall(p.x,p.y,a),s=w.d/v;
      b.fire(t,p.x,p.y,a,742,[{v,d:s},{v,a:-.1,d:15,face:bounce(a,w)},{v:0}],1,3,s+90);
    }
    for(let i=0;i<56;i++){
      const a=heading(i),kind=i%8,q={x:p.x+v*late*cs(a),y:p.y+v*late*sn(a)};
      if(kind===1)shoot(i,740,[{v,d:late},...aimed(t+late,q,2.5,90)]);
      if(kind===2)shoot(i,744,v);
      if(kind===4)for(const way of [-1,1])shoot(i,723,[{v,d:late},...Array.from({length:30},():Step=>({v,turn:4*way*rad,d:2})),{v}]);
      if(kind===5)shoot(i,742,[{v,d:wall(p.x,p.y,a).d/v}]).e=t+wall(p.x,p.y,a).d/v;
      if(kind===7){
        const w=wall(p.x,p.y,a),s=w.d/v;
        shoot(i,737,w.low?v:[{v,d:s},...aimed(t+s,w,3,90)]);
      }
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 真実「テトラモノアイ」. Every 190 frames a line through her points at the player, at most 30 degrees off the vertical.
// 44 frames later it swells to a beam 59 wide and stays for 60. Meanwhile two hidden hands run down each side
// along the beam, 120 and 130 units off and five frames apart, at ten units a frame, and drop two scales in that
// time. These cross the field square to the beam, up to ten degrees astray.
function eye(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,140),roll=dice(no),beams:{t:number,x:number,y:number,u:number,v:number}[]=[];
  const boss=route(roam(no,[[0,96.2,63.8],[200,82.2,58.2],[392,94.8,49.8],[582,110,50]],190,end,[66,126,46,68]),25);
  const aim=route([[0,186,176],[33,172,191],[72,89,182],[92,90,143],[168,91,168],[190,90,181],[222,87.7,181],[240,107,172],[300,172,165],[345,185,175],[404,184,203],[416,171.8,202],[440,146,194],[484,105,188],[560,107,198],[603,136,207],[640,112,198]],26);
  const path=(f:number)=>f<640?aim(f):lane(f);
  for(let t=33.5;t<end;t+=190){
    const p=boss(t),q=path(t),a=Math.max(60*rad,Math.min(120*rad,toward(p,q))),u=cs(a),v=sn(a);
    beams.push({t,x:p.x,y:p.y,u,v});
    for(const side of [-1,1])for(const row of [0,1])for(let s=-230;s<=230;s+=5){
      const far=side*(120+10*row),x=p.x+s*u+far*v,y=p.y+s*v-far*u;
      if(!near(x,y,130))continue;
      b.fire(t+29+5*row+s/10,x,y,a+side*tau/4+roll.span(-10,10)*rad,734,roll.span(.9,1.1),1,1);
    }
  }
  return {boss,aim:path,visit(f,ink){
    for(const {t,x,y,u,v} of beams){
      const s=f-t,w=59*Math.min(1,(s-44)/15,(128.5-s)/10);
      if(s<0||s>128.5)continue;
      if(s<44)ink(145,x-90*u,y-90*v,300*u,300*v,Math.min(1,s/2),.2);
      else if(w>0){const size=w/39;for(let r=-90;r<230;r+=Math.max(2,13*size))ink(765,x+r*u,y+r*v,u,v,1,size)}
    }
    b.visit(f,ink);
  }};
}

// 真実「オールドイルミナティ」. Every 143 frames 250 squares leave in pairs, two in a frame, each turned by the golden angle
// from the one before. They fly at 2 and brake to .15 within 24 frames, each a quarter of a frame later than
// the one before, so the later ones stop farther out. A hundred frames on they gain speed again, up to .8.
function lodge(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),roll=dice(no),starts=[91.5,229,271,343];
  const boss=route(roam(no,[[0,96.2,63.8],[153,110.8,65.2],[296,102.8,52.8],[438,89.2,48.2]],143,end,[66,126,46,68]),25);
  for(let k=0;k*143<end;k++){
    const t=21.5+142.8*k,p=boss(t),start=starts[k]??roll()*360;
    for(let i=0;i<250;i++){
      const a=(start-137.50776*i)*rad;
      b.fire(t+.5*(i>>1),p.x+2.5*cs(a),p.y+2.5*sn(a),a,747,[{v:2,d:19+.25*i},{v:2,a:-1.85/24,d:24},{v:.15,d:103},{v:.15,a:.65/30,d:30},{v:.8}],1,0);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 真実「ケムトレイルクラウド」. Every 170 frames five lights leave her at speed 2.2, one straight up and two to each side, 22.5
// degrees above and below the level. Each sheds two grains of rice a frame for 40
// frames, the last of them outside the field. A grain starts at speed 1 in any direction and is pulled
// down for 90 frames, then keeps the speed it has.
const ways=[[-90,8],[-22.5,3],[-157.5,3],[22.5,2],[157.5,2]];
function cloud(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,30),roll=dice(no);
  const boss=route(roam(no,[[0,96.2,63.8],[187,83.2,71.2],[355,93.2,80.2]],170,end,[66,126,54,82]),27);
  for(let t=20;t<end;t+=170.5){
    const p=boss(t);
    for(const [way,k] of ways){
      const a=way*rad,u=cs(a),v=sn(a);
      b.fire(t+2,p.x+13*u,p.y+13*v,a,770+k,2.2,1,6);
      for(let s=.5;s<=40;s+=.5){
        const x=p.x+2.2*s*u,y=p.y+2.2*s*v;
        b.fire(t+s,x,y,roll()*tau,730+k,[{v:roll.span(.92,1.04),g:[0,1/60],d:90},{v:0,keep:true}],1,0);
      }
    }
  }
  return {visit:b.visit.bind(b),boss};
}

export const data:Table=[[[101],deer],[[102],snake],[[103],zoltax],[[104],eye],[[105],lodge],[[106],cloud]];

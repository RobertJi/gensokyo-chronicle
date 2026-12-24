import {clip,cs,sn,tau} from '../../../th08/rule/field.ts';
import {Barrage,dice,lane,rad,toward,type Point,type Step} from '../../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

/** Bosses of this game dash off and brake gently. Stops are [departure, x, y], each reached after span frames. */
function stroll(x:number,y:number,stops:number[][],span=66,brake=4){
  return (f:number):Point=>{
    let p={x,y};
    for(const [s,u,v] of stops){
      if(f<s)break;
      const e=1-(1-clip((f-s)/span))**brake;
      p={x:p.x+(u-p.x)*e,y:p.y+(v-p.y)*e};
    }
    return p;
  };
}

type Pen=CanvasRenderingContext2D;
/** Shards of light that fly in (way 1) or out (way -1), n frames before or after the centre */
function shards(ctx:Pen,x:number,y:number,n:number,way:number){
  const r=dice(Math.round(x*7+y)+(way>0?0:9));
  ctx.fillStyle='#ffeef4';
  for(let k=0;k<15;k++){
    const lag=way>0?-r.span(-1,9):r.span(0,2),a=r()*tau,spin=r.span(-.16,.16),q=n-lag,long=r.span(11,22),wide=r.span(4,9);
    if(q<=0||q>17)continue;
    const far=way>0?7.4*q:26+6*q;
    ctx.save();ctx.translate(x+far*cs(a),y+far*sn(a));ctx.rotate(a*3+spin*q);
    ctx.globalAlpha=(way>0?.5:.3)*clip((17-q)/5);ctx.beginPath();ctx.moveTo(long,0);
    ctx.quadraticCurveTo(0,wide,-long*.8,wide*.5);ctx.quadraticCurveTo(-long*.4,0,-long*.6,-wide*.8);ctx.closePath();ctx.fill();ctx.restore();
  }
}
/** The charge before a wave: a disc of light collapses onto the caster, left frames from now */
function charge(ctx:Pen,x:number,y:number,left:number,colour:string){
  if(left>17||left< -11)return;
  ctx.save();ctx.globalCompositeOperation='lighter';
  if(left>0){ctx.globalAlpha=clip((17-left)/6)*(.24+.5*clip(1-left/9));ctx.fillStyle=colour;ctx.beginPath();ctx.arc(x,y,6.6*left,0,tau);ctx.fill();ctx.strokeStyle=colour;ctx.lineWidth=2;ctx.globalAlpha*=.7;ctx.stroke()}
  shards(ctx,x,y,left,1);ctx.restore();
}

// 虹符「アンブレラサイクロン」. The umbrella spins 63.7 degrees every seven ticks and sheds
// sixteen rounds per turn of the crank on each arm: balls in three speeds, grains between them.
// Twenty turns make a wave, one wave every 160 frames.
//             kind, angle, frame, speed layer
const spokes=[[0,0,0,0],[1,-9.2,-.5,0],[1,9.2,.5,0],[3,18.3,.95,0],[1,27.3,1.45,0],[2,36.5,1.9,0],[1,45.6,2.4,0]];
function cyclone(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),hard=d===2,arms=hard?2:3;
  const speeds=hard?[2.01,1.8,1.59]:[2.149,1.575,1];
  const outer:number[][]=spokes.map(([c,a,s])=>[c,a+(hard?167.4:109.1),s+(hard?1.75:1.05),0]);
  // The two inner layers have fewer grains
  const inner=hard?[[5,169.3,.9,1],[2,188,1.8,1],[1,206.2,2.8,1],[6,225.8,3.4,1],[5,171.3,-.2,2],[2,189.4,1,2],[1,207.6,2,2],[6,202.3,.75,2],[6,220.4,1,2]]
    :[[5,111,-.2,1],[2,129.6,.6,1],[1,147.9,1.6,1],[6,167.8,2.5,1],[5,57.3,.2,2],[2,75.4,1.4,2],[1,93.5,2.4,2],[6,88.2,1.4,2],[6,106.3,1.6,2]];
  const table=[...outer.map(([c,a,s,q])=>[[5,6,1,2][c],a,s,q]),...inner];
  const waves=hard?[[0,96,72,0],[160.4,143,48,7.4],[320.9,83.4,51.2,5.2],[481.3,122,58,3],[641.8,70,46,8],[802,112,60,2]]
    :[[0,96,72,0],[160,154,80,0],[320,108,49.5,11],[480,66,62,4],[640,112,76,8],[800,136,52,2]];
  for(const [s,x,y,w] of waves){
    b.span(s+3,s+82,(age,ink)=>ink(426,x,y,1,0,clip(age/8)*clip((79-age)/8),hard?.95:1.3));
    for(let j=1;j<=20;j++)for(const [c,a,h,q] of table){
    const t=s+3.5*j+h;
    for(let m=0;m<arms;m++){
      const e=(a+w+63.7*j+m*360/arms)*rad;
      b.fire(t,x,y,e,c===6?416:400+c,speeds[q]);
    }
  }}
  return {visit:b.visit.bind(b),boss:stroll(96,72,waves.slice(1).map(([s,x,y])=>[s-85.5,x,y])),
    back:(ctx,f)=>{for(const [s,x,y] of waves)charge(ctx,x,y,s-9.6-f,'#ff4860')}};
}

/** Footage that ran slow: film frames against the frames the game had really counted */
function lagged(film:number[],late:number[]){
  return (f:number)=>{
    let i=0;
    while(i<film.length-1&&f>=film[i+1])i++;
    const n=i+1;
    return f-late[i]-(n<film.length?(late[n]-late[i])*Math.max(0,f-film[i])/(film[n]-film[i]):0);
  };
}

// 回復「ヒールバイデザイア」. Spirits circle fixed points on both sides, 36 frames for a sway and
// 60 for a rise. Each fires four rounds at right angles, one of them within 16 degrees of the
// player. The pause
// shrinks by five frames with every shot, and at ten frames the slow blue rounds turn red and fast.
const posts=[[32,72],[160,72],[48,104],[144,104],[40,112],[152,112]];
//               arrival, first shot, phase across, phase down
const spirits=[[[-2,35.7,.43,.47],[18,60.2,0,2.03]],
  [[-28,41.2,2.95,3.5],[-8,51.8,5.2,2.5],[12,85.5,4.05,5.15],[32,69.9,3.4,1.8]],
  [[-2,51.3,1.15,5.8],[18,84.4,.6,1.65],[39,99.6,4.75,3.1],[59,119.3,1.55,6.05],[79,108.9,.45,2.25],[99,164.8,6,1.95]],
  [[0,32.2,2.58,.89],[20,69.2,4.41,1.94],[40,82.7,2.21,.27],[60,128.7,3.7,2.71],[80,111.6,3.54,4.85],[100,170.1,4.2,4.06]]];
const petals=[[],[],[-5.2,-2.2,7.2,-2,1.8,2.7,7,5.2,-2.5,-5,1.5],[3.2,2.5,4.5,-5.2,5.2,-3.5,2.5,-3.2,5.7,-1,6.3,.8,-4,3.4]];
const bloom:Step[]=[{v:5,a:-.533,d:9},{v:.2,d:61},{v:.2,a:.035,d:62},{v:2.37}];
function heal(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*17+2);
  const clock=d===1?lagged([0,80,281.4,431.2,523.7,549.4],[0,0,1.4,1.2,3.7,4.4]):d===2?lagged([0,100,838.6],[0,0,3.6]):(f:number)=>f;
  spirits[d].forEach(([s,first,p,q],k)=>{
    const [x,y]=posts[k],at=(t:number)=>({x:x+8*cs(t*tau/36+p),y:y+8*cs(t*tau/60+q)});
    for(let t=first,shot=0;t<end;t+=Math.max(10,(d===3?20:35)-5*shot++)){
      const o=at(t),hot=shot>=(d===3?3:6);
      b.ring(t,o.x,o.y,4,toward(o,lane(t))+r.span(-16,16)*rad,hot?440:441,hot?1.3:1);
      if(hot)b.span(t-3,t+2,(age,ink)=>{const o=at(t-3+age);ink(460,o.x,o.y,1,0,.6,.42-.05*age)});
    }
    b.span(s,end,(age,ink)=>{const o=at(s+age);ink(436,o.x,o.y,1,0,clip((age+1)/2),1.5-.5*clip(age/3))});
  });
  // Hard and Lunatic: Yoshika opens a flower of 24 long grains that lingers before it bursts
  petals[d].forEach((turn,n)=>{
    const s=d===2?4.3+80*n:5.3+60*n;
    b.ring(s,96,72,24,turn*rad,450,bloom);
    b.span(s-6,s+1,(age,ink)=>ink(460,96,72,1,0,1,1-.12*age));
  });
  return {visit:(f,ink)=>b.visit(clock(f),ink),boss:()=>({x:96,y:72})};
}

// 毒爪「ポイズンレイズ」, 「ポイズンマーダー」 and 「死なない殺人鬼」. Every 153.5 frames Yoshika claws the
// air. Each stroke is one Bézier path seen from her, or its mirror image, with a knot every tick. The
// first knot sends its round at the player and every later one turns by a fixed angle: 111.24 degrees
// in some strokes, 139 to 159 drawn once per stroke in others. The rounds creep for 66 frames and
// then gather speed for 30. From Hard up a second round leaves the other way. Lunatic and OverDrive
// add a slower pair on every other knot.
const swipes=[[-64.4,-18.9,-56.3,38.6,46.1,42.6,69.7,29.7],[95.6,-2.3,79.3,46.7,-85.9,-33.7,-101,-32.6],
  [95.5,33,79.5,69,-85.7,-74,-101,-71],[94.5,-1.2,79.4,64,-85.5,110,-101,94.5]];
//             path, mirrored, lowered by, start, step drawn anew, colour
const strokes=[[0,0,0,.8,0,7],[0,1,18,8.3,0,7],[0,0,36,15.8,1,7],[0,1,54,23.3,1,7],[1,0,0,4,0,1],
  [1,1,-18,11.5,0,1],[2,0,0,19,1,1],[2,1,-18,19,1,1],[3,0,0,8,0,8],[3,1,-18,15.5,0,8]];
type Hunt={starts:number[],spots:number[][],turns:number[][]};
const hunts:Hunt[]=[
  {starts:[0],spots:[[96,72],[63.2,74.5],[90.3,56.5],[57.5,59.3],[77.5,80],[52.3,59.3]],turns:[[139.5],[147.2],[147.7],[154.7],[154.6],[158.1]]},
  {starts:[2.4,156,311.9,467.1],spots:[[96,72],[63.3,67],[31.1,59.4],[63,52.8],[94,66],[126,58]],turns:[[152.9,147.8],[150.2,149.5],[157.8,147],[147,143.3]]},
  {starts:[.2,154.7,308.5,466.7,622],spots:[[96,72],[68.1,54.7],[100,61.3],[67.3,55.7],[38,70],[70,62]],
    turns:[[152.4,147.5,155.1,158.3],[149,148.5,153.3,144.8],[149.5,142.2,157.1,142.2],[150.3,149.5,148.5,158.3]]},
  {starts:[0],spots:[[96,72],[127.5,80],[96.5,80],[66,66],[94,58],[124,70]],turns:[[149.9,154.6,150.4,148.3],[141,153.9,140.3,141.2],[152.7,141.5,152.4,153.5]]},
  {starts:[0],spots:[[96,72],[68,56],[36.8,64.5],[68.8,62],[96,80],[66,68]],
    turns:[[144.6,143.3,156.8,151.2],[151.8,142.6,146.8,157.3],[153.3,142.5,143.5,149.3],[139.8,157.6,147.7,145.3]]}];
const creep=(v:number):Step[]=>[{v,d:66.5},{v,a:1/30,d:30},{v:v+1}];
function claws(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*13+4),{starts,spots,turns}=hunts[Math.min(d,4)],stops:number[][]=[];
  for(let w=0,s=0;s<end;w++,s=starts[w]??s+153.57){
    const [x,y]=spots[w%spots.length];
    if(w)stops.push([s-79.5,x,y]);
    let own=0;
    for(const [path,flip,low,late,free,colour] of strokes.slice(0,[3,4,8,8,10,10][d])){
      const q=swipes[path],m=flip?-1:1,right=(path===0)===(flip===1);
      const turn=(right?1:-1)*(free?turns[w]?.[own++]??r.span(139,159):111.24)*rad;
      let heading=0;
      for(let j=0;j<28;j++){
        const u=j/30,o=1-u,mix=(k:number)=>o*o*o*q[k]+3*o*o*u*q[k+2]+3*o*u*u*q[k+4]+u*u*u*q[k+6];
        const t=s+late+.5*j,px=x+m*mix(0),py=y+low+mix(1);
        heading=j?heading+turn:toward({x:px,y:py},lane(t));
        b.span(t,t+6.6,(age,ink)=>ink(480+colour,px,py,1,0,.4+.6*clip(age/3),1.25-.14*age));
        for(const side of d>1?[1,-1]:[1])for(const v of d>2&&j%2===0?[.3,.1]:[.3]){
          const g=v===.3?-.5:.5,cu=side*cs(heading),cv=side*sn(heading);
          b.fire(t,px+g*cu,py+g*cv,Math.atan2(cv,cu),470+colour,creep(v),1,0).show=t+6.2;
        }
      }
    }
  }
  return {visit:b.visit.bind(b),boss:stroll(96,72,stops),
    back:(ctx,f)=>{for(const [s,x,y] of stops)charge(ctx,x,y,s+68-f,'#f050c8')}};
}

// 欲符「稼欲霊招来」 and 欲霊「スコアデザイアイーター」. Nine bursts, five frames apart, leave random points
// 16 units from Yoshika. Each has more rounds than the last. They spring 22 units outwards, creep on
// and gather speed after 40 frames. Hard and Lunatic double them, the slower twin six degrees behind.
// Then a disc collapses onto her and bursts again, and a wheel of beams opens, one beam more in every
// wave. Its heads race out, all but stop at 50 units and speed up once more, with the tails 30 frames
// behind. On Hard and Lunatic every spoke is a pair that bends two degrees a frame to either side.
type Feast={starts:number[],every:number,wheel:number[],spots:number[][],phases:number[],first:number,more:number,creep:number[]};
const feasts:Feast[]=[
  {starts:[.9],every:220,wheel:[108.9],spots:[[96,80],[113.8,71.5],[94.5,71],[78.3,58.3]],phases:[43.5,0,7,23],first:4,more:1,creep:[.2]},
  {starts:[1.7,222.4,444.9,666],every:220,wheel:[108.2],spots:[[96,80],[80,80],[95,69],[78.3,60]],phases:[14.8,6.3,8.8,18],first:10,more:2,creep:[.2]},
  {starts:[.3,220.1,438.7,657.6],every:220,wheel:[110.4,109,108.5,108.7],spots:[[96,80],[76.5,80],[62.3,67],[76.5,54]],phases:[4.6,10.5,9.6,1],first:10,more:2,creep:[1,.6]},
  {starts:[5.1],every:200,wheel:[83.1],spots:[[96,80],[76.8,80],[96.3,78],[114.3,74]],phases:[16.9,14.4,10.3],first:14,more:2,creep:[1,.875]}];
/** Path of a beam's head: x, y, heading and length by quarter frames */
function track(bend:number){
  const out=[[0,0,0,0]];
  for(let k=0,x=0,y=0,l=0;l<260;k++){
    const q=(k+.5)/4,v=(q<7.6?2.84:q<22.1?2.84-2.423*(q-7.6)/14.5:.417)+.09*Math.max(0,q-47.4),w=bend*2*rad*Math.max(0,Math.min(100,q)-47);
    x+=v/4*cs(w);y+=v/4*sn(w);l+=v/4;out.push([x,y,w,l]);
  }
  return out;
}
function feast(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*19+8),{starts,every,wheel,spots,phases,first,more,creep}=feasts[d];
  const waves:number[][]=[];
  for(let w=0,s=starts[0];s<end;w++,s=starts[w]??s+every)waves.push([s,...spots[w%spots.length],s+(wheel[w]??wheel[wheel.length-1])]);
  const boss=stroll(96,80,waves.slice(1).map(([s,x,y])=>[s-11,x,y]),24,2);
  const tracks=(d>1?[1,-1]:[0]).map(track);
  waves.forEach(([s,x,y,h],w)=>{
    for(let j=0;j<9;j++){
      const t=s+5*j,n=first+more*j,o=boss(t),a=r()*tau,px=o.x+16*cs(a),py=o.y+16*sn(a),turn=r()*tau;
      b.span(t-5,t+1,(age,ink)=>ink(460,px,py,1,0,.85,.7-.09*age));
      creep.forEach((v,k)=>b.ring(t,px,py,n,turn-6*k*rad,470,[{v:4.48+v,a:-.448,d:10},{v,d:30},{v,a:1/30,d:65},{v:v+2.17}]));
    }
    const n=(d?16:8)+w,open=(phases[w]??r.span(0,360/n))*rad;
    b.span(h,h+145,(age,ink)=>tracks.forEach((path,side)=>{
      const head=path[Math.min(path.length-1,Math.round(age*4))][3],from=Math.max(0,Math.round((age-30)*4));
      if(from>=path.length-1)return;
      const tail=path[from][3],long=head-tail,step=Math.max(1.05,long/56),thin=.6+.4*clip(long/34);
      for(let k=from,l=tail+.6,gap=0;l<head-.4&&k<path.length;l+=gap){
        while(k<path.length-1&&path[k][3]<l)k++;
        const [u,v,turn]=path[k],edge=Math.min(l-tail,head-l)/long,z=thin*(.24+.76*Math.sqrt(clip(edge*4)));
        gap=step*(.5+.5*clip(edge*5));
        for(let i=0;i<n;i++){
          const a=open+i*tau/n+(side?(180/n-.6)*rad:0),c=cs(a),q=sn(a);
          ink(497,x+u*c-v*q,y+u*q+v*c,cs(a+turn),sn(a+turn),1,z);
        }
      }
    }));
    b.span(h,h+36,(age,ink)=>{for(let k=0;k<2;k++)ink(426,x,y,1,0,clip((age+1)/3)*clip((36-age)/5),.5)});
  });
  return {visit:b.visit.bind(b),boss,back:(ctx,f)=>{
    for(const [,x,y,h] of waves){
      const age=f-h;
      charge(ctx,x,y,-10.6-age,'#ffe070');
      if(age<0||age>19)continue;
      ctx.save();ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=(.2+.6*clip(1-age/7))*clip((17-age)/5);ctx.fillStyle=ctx.strokeStyle='#f4e84c';ctx.lineWidth=2.5;
      ctx.beginPath();ctx.arc(x,y,9.3*age+1,0,tau);ctx.fill();ctx.stroke();ctx.globalAlpha=1;shards(ctx,x,y,age-1,-1);ctx.restore();
    }
  }};
}

export const yoshika:Table=[[[31,32],cyclone],[[33,34,35,36],heal],[[37,38,39,40,122],claws],[[41,42,43,44],feast]];

import {clip,cs,sn,tau,type Ink} from '../../../th08/rule/field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Step} from '../../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

// 幽蝶「ゴーストスポット」 and 「ゴーストスポット　- 桜花 -」. Everything is a wheel of blossoms: they glide
// from its hub onto a circle of 20 in 49 frames, turning 2.045 degrees per frame, and then let go
// along the tangent, speeding up to a pace of their own. A round of 246 frames opens with two
// blue wheels turning against each other round Yuyuko. They let go as red blossoms, in two paces
// on Easy and three above, the quicker ones swung round 8 degrees further. Five purple wheels
// follow from left to right, ten frames apart and in turn against and with the clock. Each of
// their blossoms falls apart into a string, two long on Easy and five above.
const petals=[6,6,10,16];
// Bearings of the two blue wheels, clockwise first, and [hub x, hub y, bearing] of the purple ones
const blues=[[[30.2,-.6],[57.1,55.3],[10.3,42.6],[4.6,7.6]],[[18.4,32.7],[20.8,10.3]],[[20.9,32.6],[5.1,20.8]],[[13.9,14.4]]];
const wheels=[
  [[[41.9,78.5,17.6],[55.1,79.3,56.9],[107,58.6,28.7],[140.8,76.1,43.5],[154.7,50.9,25.8]],
    [[32,48.5,6.1],[56,69,42.6],[91.4,49.2,27.4],[119.7,53,27.1],[172.8,76.2,56.7]],
    [[44.2,50.3,1.1],[53,55.6,23.7],[90.6,55,54.1],[120.1,69.1,37.6],[155.3,61.1,53.1]]],
  [[[42.1,52,35.6],[61.4,60.7,6.7],[106,54.6,-2.6],[131,67,8.5],[150.2,69.6,35.1]]],
  [[[32,56.5,24.2],[61.9,50.9,28.3],[94.4,65.2,8.2],[136,74,16.1],[156.6,63.1,33.6]]],
  [[[31,63.2,11],[57.5,63.6,18.1],[81.2,79.3,4],[136,48,6.8],[158.7,63.1,20.8]]],
];
const stands=[[[96,88],[115,86],[95.5,81.5],[81.5,68],[100,64]],[[96,88],[76.5,91.5]],[[96,88],[79,77.5]],[[96,88],[76,93]]];
function blossoms(no:number,end:number):Scene{
  const d=no-5,b=new Barrage(end,20),r=dice(no*19+4),w=petals[d],round=[246,247.6,247.4,246][d],start=[-4.7,-3.9,-4.1,-4.7][d];
  const stops=stands[d].map(([x,y],k)=>[k?start+round*(k-1)+110:start,x,y]);
  const boss=route(roam(no,stops,round,end+300,[70,122,62,92],26),27);
  /** A wheel seen h frames after its birth: angle, turn, side and pace of one blossom */
  function blossom(ink:Ink,id:number,h:number,x:number,y:number,a:number,side:number,turn:number,pace:number,late:number,climb:number,a0=1){
    const u=Math.min(1,h/49),q=20*(1-(1-u)**2),w=(a+side*turn*Math.min(h,49))*rad,first=20*turn*rad;
    const t=Math.max(0,h-49),l=Math.min(climb,Math.max(0,t-late)),s=side*(first*t+(pace-first)*(l*l/(2*climb)+Math.max(0,t-late-climb)));
    const c=cs(w),v=sn(w),px=x+q*c-s*v,py=y+q*v+s*c,spin=side*h*.05+a;
    if(px>-9&&px<201&&py>-9&&py<233)ink(id,px,py,cs(spin),sn(spin),a0,1);
  }
  for(let k=0,s=start;s<end;k++,s+=round){
    const p=boss(s),[one,two]=blues[d][k]??[r()*360,r()*360],paces=d?[0,1,2]:[0,1];
    b.span(s,s+220,(h,ink)=>{
      const red=h>=49.5,fresh=red?1-clip((h-49.5)/7):0;
      for(const m of red?paces:[0])for(const [side,a] of [[-1,two],[1,one]])for(let j=0;j<w;j++){
        const at=a+j*360/w,turn=2.045+.162*m;
        blossom(ink,red?800:801,h,p.x,p.y,at,side,turn,1.71+m,.7,43.3,clip((h+1)/3)*(1-.8*fresh));
        if(fresh&&!m)blossom(ink,810,h,p.x,p.y,at,side,turn,1.71,.7,43.3,fresh*.8);
      }
      if(h<7)ink(811,p.x,p.y,1,0,1-clip((h-2)/5),1.5-.12*h);
    });
    for(let i=0;i<5;i++){
      const [x,y,a]=wheels[d][k]?.[i]??[r.span(16,48)+32*i,r.span(48,80),r()*360],side=i%2?1:-1,t=s+151.2+10*i;
      b.span(t-3,t+240,(age,ink)=>{
        const h=age-3;
        if(h>0)for(let m=h<49?0:(d?4:1);m>=0;m--)for(let j=0;j<w;j++)
          blossom(ink,804,h,x,y,a+j*360/w,side,2.045,1.5+.6*m,3.7,37.5,clip((h+1)/3));
        if(h<4)ink(814,x,y,1,0,clip((age+1)/2)*(1-clip((h-1)/3)),1.1-.12*Math.max(0,h));
      });
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 眼光「十七条のレーザー」 and 神光「逆らう事なきを宗とせよ」. Seventeen beams leave a point high above
// Miko, each 137.5 degrees back from the last and one frame later. A line shows the way for 30
// frames. As the beam opens a double helix 100 units long races along it at 7.75 per frame, and
// its tail sheds talismans in the colours of the twelve cap ranks, two bands of 18 units to each
// colour. They drift off anywhere at .6 and pick up speed after 160 frames. Easy and Normal fire
// one fan every 255 frames, Hard and Lunatic three, 75 frames apart and 4 degrees further on.
const fans={
  99:{first:26,round:254.7,waves:1,stay:97,shed:1,tilt:[332,138.1,346.6,83.5]},
  100:{first:35.6,round:256.6,waves:1,stay:173,shed:2.6,tilt:[266.8,340.8,269.2]},
  101:{first:23,round:255.4,waves:3,stay:73,shed:1.05,tilt:[347.2,268.5,13.1,206.8]},
  102:{first:23,round:254.7,waves:3,stay:125,shed:1.45,tilt:[241.1,14.2,15.3]},
} as Record<number,{first:number,round:number,waves:number,stay:number,shed:number,tilt:number[]}>;
const ranks=[829,839,829,839,825,835,820,830,821,831,824,834];
const drift:Step[]=[{v:.6,d:160},{v:.6,a:.0137,d:105},{v:2.04}];
function articles(no:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*23+9),{first,round,waves,stay,shed,tilt}=fans[no],ox=96,oy=24;
  const inside=(x:number,y:number,m:number)=>x> -m&&x<192+m&&y> -m&&y<224+m;
  function beam(s:number,a:number){
    const u=cs(a),v=sn(a);
    b.span(s-31,s+stay+2,(age,ink)=>{
      const h=age-31;
      if(h<-1)return ink(142,ox,oy,290*u,290*v,.55*clip(age/6),.16);
      ink(212,ox,oy,290*u,290*v,1,.1+.52*clip((h+1)/13)*clip((stay+2-h)/14));
    });
    // Two strands cross every 36.3 units and bulge in turn by 6 and by 9
    b.span(s-1.2,s+42,(age,ink)=>{
      const head=Math.min(250,7.75*age),tail=Math.max(2.6,head-100);
      const wide=(q:number)=>{const w=(q-2.6)/36.3;return (Math.floor(w)%2?6:9)*Math.abs(sn(w*Math.PI))};
      for(let q=tail;q<head;q+=4){
        const e=Math.min(head,q+4),x=ox+q*u,y=oy+q*v;
        if(!inside(x,y,12))continue;
        const thin=.75*clip((head-q)/26)**.6*clip((q-tail+9)/16);
        for(const side of [-1,1]){
          const m=side*wide(q),n=side*wide(e);
          ink(144,x-m*v,y+m*u,1.08*((e-q)*u-(n-m)*v),1.08*((e-q)*v+(n-m)*u),.9,Math.max(.2,thin));
        }
      }
    });
    for(let k=0;k<30*shed;k++){
      const q=7.75*(k+r())/shed,x=ox+q*u,y=oy+q*v,t=s+12+q/7.75;
      if(!inside(x,y,3))continue;
      const o=r.span(-1.5,1.5),px=x-o*v,py=y+o*u;
      b.fire(t,px,py,r()*tau,ranks[Math.min(11,Math.floor(q/18.1))],drift,1,4);
      b.span(t-3,t+4,(age,ink)=>ink(840,px,py,1,0,.75*clip(age/3)*clip((7-age)/4),1));
    }
  }
  for(let g=0,t=first;t-31<end;g++,t+=round){
    const a=tilt[g]??r()*360;
    for(let w=0;w<waves;w++)for(let k=0;k<17;k++)beam(t+75*w+k,(a+(g%2?-4:4)*w-137.5*k)*rad);
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:64}),back(ctx){
    const g=ctx.createRadialGradient(ox,oy,1,ox,oy,9);
    g.addColorStop(0,'#fff');g.addColorStop(.6,'#ffffffd0');g.addColorStop(1,'#ffe0f000');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(ox,oy,9,0,tau);ctx.fill();
  }};
}

// 「星降る神霊廟」 and 「生まれたての神霊」. Purple spirits rain straight down at an even beat, left
// and right of the middle, and the beat quickens step by step. Every 259 frames or so all of
// them wake at once, as does any that comes within 24 units of the player: they turn white, come
// to rest in 17 frames and after 29 more set out for the player, .0365 quicker every frame. After
// the last common awakening blue spirits rain far more densely and only wake close to the player.
//        first spirit, its beat, first step and every how many frames, pace, common awakenings, blue beat
const showers={
  104:{first:-6,beat:7,step:172,every:130,pace:2.49,wake:[172,432,691,952,1141],blue:1.5},
  105:{first:1,beat:5.5,step:177,every:200,pace:3.19,wake:[177,435,694,953,1128],blue:1.5},
  106:{first:-2,beat:3.5,step:380,every:400,pace:3.19,wake:[176,434,691,949,1047],blue:1},
} as Record<number,{first:number,beat:number,step:number,every:number,pace:number,wake:number[],blue:number}>;
function newborn(no:number,end:number):Scene{
  const b=new Barrage(end,20),r=dice(no*29+6),{first,beat,step,every,pace,wake,blue}=showers[no],last=wake[wake.length-1];
  for(let t=first;t<end;t+=t>last?blue:beat-.5*Math.max(0,Math.floor((t-step)/every)+1)){
    const x=96+(r()<.5?-1:1)*r.span(15,95),y=-10,down=Math.PI/2;
    let c=t;
    for(;c<t+236/pace;c+=.5){
      const h=y+pace*(c-t),p=lane(c);
      if(h>0&&wake.some(w=>Math.abs(w-c)<.26)||Math.hypot(x-p.x,h-p.y)<24)break;
    }
    b.fire(t,x,y,down,t>last?851:854,pace,1,0,c-t);
    const s=y+pace*(c-t),stop=s+pace*8.5;
    if(s>226)continue;
    b.fire(c,x,s,down,860+Math.floor(r()*8),[{v:pace,a:-pace/17,d:17},{v:0,d:29},{v:0,a:.0365,face:toward({x,y:stop},lane(c+46))}],1,8);
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:96})};
}

// No. 5–8、99–102、104–106
export const spirits:Table=[
  [[5,6,7,8],(no,_,end)=>blossoms(no,end)],
  [[99,100,101,102],(no,_,end)=>articles(no,end)],
  [[104,105,106],(no,_,end)=>newborn(no,end)],
];

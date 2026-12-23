import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,ease,lane,rad,roam,route,type Card,type Point} from '../../th10/shots.ts';
import type {Table} from './index.ts';

// Walk the edge of a unit square once, n points a side and no corner twice.
function square(n:number,turn:number,point:(u:number,v:number)=>void){
  for(let side=0;side<4;side++){
    const a=turn+side*tau/4;
    for(let k=0;k<n;k++){const q=2*k/n-1;point(cs(a)-q*sn(a),sn(a)+q*cs(a))}
  }
}

// 方形「方形造形術」 and 「スクエアクリーチャー」. Two large squares open first, the
// second turned by 45°. Twenty small ones follow at a steady beat, each turned 8°
// further, so their sides line up into curved arms. The next set winds back.
function squares(no:number,end:number):Card{
  const b=new Barrage(end),d=no-61,r=dice(no*83),v=2,easy=d<2;
  const first=[46.5,49,51,47][d],cycle=easy?300:240,id=easy?11:15;
  const [big,small]=[[10,6],[16,14],[24,16],[28,16]][d];
  const lead=[[4.6,-3,6],[0,1.6,-7.4],[50,5,10],[1.5,13.1,-4]][d],spin=[[.7,0,-3],[0,0,-2],[1.7,1,0],[0,-4,2]][d];
  const boss=route(roam(no,[[0,96,64],[first+cycle-3,...[[109,70],[81,60],[82,54],[110,62]][d]]],cycle,end,[78,114,54,72],22),34);
  for(let t0=first,i=0;t0<end;t0+=cycle,i++){
    const row=(t:number,deg:number,n:number)=>{
      const p=boss(t0);
      square(n,deg*rad,(x,y)=>b.fire(t,p.x,p.y,Math.atan2(y,x),id,v*Math.hypot(x,y),1,4));
    };
    const from=lead[i]??r.span(-9,9),beat=easy?7.5:5.5,start=easy?90:70;
    row(t0,from,big);row(t0+(easy?30:20),from+45,big);
    for(let j=0;j<20;j++)row(t0+start+j*beat,(spin[i]??r.span(-3,3))+(i%2?-8:8)*j,small);
    b.span(t0-14,t0+4,(age,ink)=>{const p=boss(t0);ink(easy?81:84,p.x,p.y,0,0,.8*clip(age/8)*clip((18-age)/5),.9)});
  }
  return {visit:b.visit.bind(b),boss};
}

// 円形「真円造形術」 and 「サークルクリーチャー」. A ring of radius 32 hangs round the boss.
// Every bead splits in five and glides, over 100 frames, to a random place on five
// large circles, waits there and glides home. The second time the circles are
// sent out one after another, each centred on where the player stood.
function circles(no:number,end:number):Card{
  const b=new Barrage(end),d=no-65,r=dice(no*89),n=[20,40,48,64][d],home={x:96,y:64},R=32,glide=100;
  const cycle=[850,850,740,700][d];
  const [out,back,again,gap,close]=[[174,352,515,42,795],[174,352,515,42,795],[137,268,406,39,674],[129,246,378,37,640]][d];
  // The player keeps on the move while the circles are being aimed.
  const aim=(f:number):Point=>{
    const p=lane(f),u=(f%cycle-again)/(4*gap),w=clip((u+.25)*4)*clip((1.6-u)*2.5);
    return {x:p.x+w*(62*cs(u*3.6)+96-p.x),y:p.y-w*6};
  };
  const seat=(j:number)=>{const a=-tau/4+j*tau/n;return {x:home.x+R*cs(a),y:home.y+R*sn(a)}};
  const mix=()=>{const o=Array.from({length:n},(_,i)=>i);for(let i=n-1;i;i--){const k=Math.floor(r()*(i+1));[o[i],o[k]]=[o[k],o[i]]}return o};
  type Goal={c:Point,q:number,t:number};
  const spread=(goals:Goal[],from:number,until:number)=>{
    const legs=goals.map(({c,q,t})=>{
      const to=mix(),turn=r()*tau;
      return {t,a:to.map(k=>({x:c.x+q*cs(turn+k*tau/n),y:c.y+q*sn(turn+k*tau/n)}))};
    });
    const seats=Array.from({length:n},(_,j)=>seat(j)),rest=legs.map(()=>mix());
    b.span(from,until+glide,(age,ink)=>{
      const f=from+age;
      legs.forEach(({t,a},i)=>{
        if(f<t)return;
        const w=f<until?ease((f-t)/glide):1-ease((f-until)/glide);
        for(let j=0;j<n;j++){
          const p=seats[f<until?j:rest[i][j]],g=a[j],x=p.x+(g.x-p.x)*w,y=p.y+(g.y-p.y)*w;
          if(x> -6&&x<198&&y> -6&&y<230)ink(0,x,y,0,1,1,1);
        }
      });
    });
  };
  const ring=(s:number,e:number)=>b.span(s,e,(age,ink)=>{
    for(let j=0;j<n;j++){const p=seat(j);ink(0,p.x,p.y,0,1,s>50?1:clip((age-20*j/n)/4),1)}
  });
  for(let t0=0;t0<end;t0+=cycle){
    ring(t0?t0+close-cycle+glide:50,t0+out);
    spread([[48,110.5,64],[96,110.5,64],[144,110.5,64],[48,0,95.3],[143.5,0,95.3]].map(([x,y,q])=>({c:{x,y:64+y},q,t:t0+out})),t0+out,t0+back);
    ring(t0+back+glide,t0+again+4*gap);
    spread([0,1,2,3,4].map(k=>({c:aim(t0+again+k*gap),q:80,t:t0+again+k*gap})),t0+again,t0+close);
    if(t0+cycle>=end)ring(t0+close+glide,end);
  }
  return {visit:b.visit.bind(b),boss:()=>home,aim};
}

// 線形「線形造形術」 and 「リニアクリーチャー」. The beads of a slightly tilted square
// fly on until they meet a wall. There each one shows a thin line in the
// mirrored direction, which swells into a laser one second later.
function lines(no:number,end:number):Card{
  const b=new Barrage(end),d=no-69,r=dice(no*97);
  const [first,every,n0,cap,v,wait,keep]=[[61.5,141,6,10,2.05,35,48],[71,140.5,10,14,1.98,36,48],[60,122,14,18,3,35,50],[57,111,16,21,3.92,38,44]][d];
  const bead=d<2?135:131,beam=d<2?145:141,light=d<2?84:83;
  const seen=[[[0,96,64]],[[0,96,64],[190,72,60]],[[0,96,64],[190,104,48]],[[0,96,64],[148,120,56]]][d];
  const boss=route(roam(no,[...seen,[first+2*every-6,96+r.span(-14,14),58]],every,end,[74,118,46,68],24),26);
  for(let t0=first,i=0;t0<end;t0+=every,i++){
    const p=boss(t0),n=Math.min(cap,n0+2*i),tilt=(i?r.span(-1,1)*[16,16,14,16][d]:-2)*rad;
    square(n,tilt,(x,y)=>{
      const l=Math.hypot(x,y),u=x/l,w=y/l,sx=u?((u>0?192:0)-p.x)/u:1e9,sy=w?((w>0?224:0)-p.y)/w:1e9;
      const far=Math.min(sx,sy),pace=v*l,hold=9,hit=t0+hold+(far-15*l)/pace,ox=p.x+u*far,oy=p.y+w*far;
      b.span(t0,hit,(age,ink)=>{
        const q=15*l*ease(age/hold)+Math.max(0,age-hold)*pace;
        ink(bead,p.x+u*q,p.y+w*q,u,w,clip(age/4),1);
      });
      const dx=sx<=sy?-u:u,dy=sy<=sx?-w:w;
      const run=Math.min(dx?((dx>0?192:0)-ox)/dx:1e9,dy?((dy>0?224:0)-oy)/dy:1e9);
      b.span(hit,hit+wait+keep,(age,ink)=>{
        const grown=ease((age-wait+3)/6)*ease((wait+keep-age)/8);
        ink(light,ox,oy,0,0,clip(age/4)*clip((wait+keep-age)/6),.55+.3*grown);
        ink(beam,ox,oy,dx*run,dy*run,clip(age/5)*(.5+.5*grown),.12+.7*grown);
      });
    });
    b.span(t0-10,t0+6,(age,ink)=>ink(light,p.x,p.y,0,0,.8*clip(age/6)*clip((16-age)/6),.8));
  }
  return {visit:b.visit.bind(b),boss};
}
export const shapes:Table=[[61,64,squares],[65,68,circles],[69,72,lines]];

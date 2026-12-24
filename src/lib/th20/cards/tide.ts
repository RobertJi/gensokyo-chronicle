import {clip,cs,sn,tau,type Ink} from '../../th08/rule/field.ts';
import {Barrage,dice,rad,route,type Step} from '../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

type Pen=CanvasRenderingContext2D;
type Dice=ReturnType<typeof dice>;
const golden=137.50776405,down=tau/4;
function lamp(ctx:Pen,x:number,y:number,r:number,stops:[number,string][],alpha=1){
  if(r<=0||alpha<=0)return;
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  for(const [at,c] of stops)g.addColorStop(at,c);
  ctx.save();ctx.globalAlpha*=clip(alpha);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();ctx.restore();
}
/** Go on with hops to either side of the middle, as many as there are waves */
function wander(roll:Dice,hubs:number[][],count:number,box=[66,128,50,80]){
  const out=hubs.slice();
  while(out.length<count){
    const [x,y]=out[out.length-1],side=x>110?-1:x<82?1:roll()<.5?-1:1;
    out.push([x+side*roll.span(12,28),Math.max(box[2],Math.min(box[3],y+roll.span(-12,12)))]);
  }
  return out;
}

// 宝珠「潮盈珠」. Toyohime pours drops one after the other, each a golden angle further to the left,
// for two seconds out of every 130 frames. A drop is thrown back once by any edge of the field.
const flood=[
  {v:1,step:1.5,n:40,hubs:[[95.8,63.7],[83.3,55.6],[98,57.3]],turns:[243.4,247.1,20]},
  {v:1,step:.5,n:120,hubs:[[95.8,63.8],[84.8,73.7],[70.8,77.4],[84.7,74.9]],turns:[97.5,203.6,251.4,240.8]},
  {v:1.1,step:.5,n:130,hubs:[[95.7,64],[106.8,73.2],[120.7,71.5]],turns:[6.4,41.7,187.1]},
  {v:1.6,step:.5,n:160,hubs:[[95.8,63.8],[83.9,72.5],[98.3,71.3]],turns:[357.8,303.9,155.6]},
];
function pearl(no:number,d:number,end:number):Scene{
  const m=flood[d],b=new Barrage(end),roll=dice(no*97),first=23.5,every=130.3;
  const hubs=wander(roll,m.hubs,Math.ceil((end-first)/every)+1);
  hubs.forEach(([x,y],k)=>{
    const from=m.turns[k]??roll()*360;
    for(let i=0;i<m.n;i++){
      const a=(from-golden*i)*rad,u=cs(a),v=sn(a);
      const side=u>0?(192-x)/u:-x/u,level=v>0?(224-y)/v:-y/v;
      const back=side<level?Math.atan2(v,-u):Math.atan2(-v,u);
      b.fire(first+k*every+i*m.step,x,y,a,540,[{v:m.v,d:Math.min(side,level)/m.v},{v:m.v,face:back}],1,2);
    }
  });
  const boss=route(hubs.map(([x,y],k)=>[k?first+k*every-12:0,x,y]),30);
  return {visit:b.visit.bind(b),boss,back(ctx,f){
    hubs.forEach(([x,y],k)=>{const u=f-first-k*every;if(u> -4&&u<m.n*m.step)lamp(ctx,x,y,13,[[0,'#ffffffd0'],[.5,'#e8ecff90'],[1,'#c0c8ff00']],.8*clip((u+4)/4))});
  }};
}

// 災禍「山津波」, 「長い山津波」, 「終わらない山津波」. Every five frames ten drops start side by side on the
// top edge, the next group a golden section of the width further on. They fall at .08 up to a
// speed of 5. On Easy the ranks stay level. From Normal on the outer drops of a group get less
// and less of it, down to 2, right and left by turns, so the ranks bend into a U. On the ground
// a drop comes to rest, floats up some 29 units and sinks away.
const slide=[
  {burst:30,period:260,bend:false,from:[39.1,35.7]},
  {burst:30,period:260,bend:true,from:[166.6,46.1]},
  {burst:50,period:360,bend:true,from:[121.7,74.9]},
  {burst:1e4,period:1e6,bend:true,from:[8.6]},
];
const rebound:Step[]=[{v:0,a:.0165,d:40,face:-down},{v:.66,d:18},{v:.66,a:-.05,d:13.2},{v:0,a:.05,d:15,face:down},{v:.75}];
const rest=[[[96,64],[85,51]],[[96,64],[111,64]],[[96,64],[110,65]],[[96,64]]];
function landslide(no:number,d:number,end:number):Scene{
  const m=slide[d],b=new Barrage(end),roll=dice(no*89),first=21.6,floor=221.5;
  for(let k=0;first+k*m.period<end;k++){
    const from=m.from[k]??roll()*192;
    for(let i=0;i<m.burst;i++){
      const t=first+k*m.period+5*i,mid=(from+i*118.6656)%192,low=m.bend?Math.max(2,Math.min(5,5.1-i/6)):5;
      if(t>end)break;
      for(let j=0;j<10;j++){
        // j counts from the slow rim to the fast middle, even ones on the right
        const x=mid+(j%2?-1:1)*(18-4*(j>>1)),v=low+(5-low)*j/9,a=.08*roll.span(.985,1.015),fall=v*v/a/2;
        b.fire(t,x,0,down+roll.span(-1.3,1.3)*rad,541,[{v:0,a,d:v/a},{v,d:(floor-fall)/v},...rebound],1,0);
      }
    }
  }
  // She stands still while the slide goes on and moves a second after it
  const hubs=wander(roll,rest[d],d<3?Math.ceil(end/m.period)+1:1,[78,116,50,68]);
  const boss=route(hubs.map(([x,y],k)=>[k?first+k*m.period+5*m.burst-m.period+92:0,x,y]),32);
  return {visit:b.visit.bind(b),boss};
}

// 宝珠「潮乾珠」. Every 50 frames a large drop rises on either side, in three places by turns from the
// inner to the outer one. After 95 frames it bends over to the left or the right and falls back at
// the speed of the level. Every 90 frames Toyohime moves and lets a volley of dense rings go.
// Rice that meets a drop is gone.
const ebb=[
  {v:3,n:64,sink:.5,rings:[2,3,4,5,6],hubs:[[64.5,52.5],[100.5,61],[128,48.5],[108,59]]},
  {v:4,n:192,sink:1,rings:[2,3,4,5,6],hubs:[[63,75.5],[87.5,48.5],[123,51.5],[97,77.5]]},
  {v:5,n:192,sink:1.3,rings:[4,5,6],hubs:[[69.5,48],[88,79],[64,79],[95,59.5],[108,46]]},
  {v:6,n:192,sink:1.64,rings:[6],hubs:[[127.5,61.5],[98,48.5],[128,68.5],[97,80],[127,71.5]]},
];
// Lean off the vertical in degrees and side of the bend for the drops of the footage, left and right
const leans:number[][][]=[
  [[5.7,1,5.7,1],[-5.2,-1,1.7,1],[7.9,1,-3.3,-1],[-.4,1,4,1],[3.8,1,5.3,1]],
  [[3.2,1,4.4,1],[-8.9,-1,-6,-1],[-5.9,-1,-7,-1],[-10.3,-1,-5.2,-1],[-5.7,-1,-9.4,-1]],
  [[8.4,1,6.9,1],[-6.2,-1,8.1,1],[2.6,1,1,1],[-8.7,-1,-5.2,-1],[5.7,1,-8.6,-1],[.7,1,0,1]],
  [[-5,-1,-8.5,-1],[9.6,1,-.9,-1],[-10.5,-1,0,1],[.4,1,.5,1],[5.6,1,-6.1,-1],[-1.2,-1,-7.8,-1]],
];
type Drop={t:number,x:Float32Array,y:Float32Array,u:Float32Array,v:Float32Array};
function ebbing(no:number,d:number,end:number):Scene{
  const m=ebb[d],b=new Barrage(end),splash=new Barrage(end),roll=dice(no*83),drops:Drop[]=[],H=2;
  for(let k=0;9.5+50*k<end;k++)for(const side of [0,1]){
    const known=leans[d][k],lean=known?.[2*side]??roll.span(-10,10),turn=known?.[2*side+1]??(roll()<.5?-1:1);
    const from=-down+lean*rad,to=turn>0?down:-3*down,n=520*H,drop:Drop={t:9.5+50*k,x:new Float32Array(n),y:new Float32Array(n),u:new Float32Array(n),v:new Float32Array(n)};
    let x=96+(side?1:-1)*[35,55.5,80][k%3],y=224;
    for(let i=0;i<n;i++){
      const s=clip(((i+.5)/H-95)/60),a=from+(to-from)*s,v=1+(m.sink-1)*s;
      drop.x[i]=x;drop.y[i]=y;drop.u[i]=cs(a);drop.v[i]=sn(a);x+=v*cs(a)/H;y+=v*sn(a)/H;
    }
    drops.push(drop);
  }
  const spot=(p:Drop,f:number)=>Math.min(p.x.length-1,Math.max(0,Math.round((f-p.t)*H)));
  const volleys=Math.ceil((end-60)/90),hubs=wander(roll,m.hubs,volleys+1),rings:number[][]=[];
  for(let k=0;k<volleys;k++)for(let r=0,[x,y]=hubs[k];r<(m.rings[k]??m.rings[m.rings.length-1]);r++){
    const t=97.8+90*k+10*r,start=roll()*tau;
    if(t>end)break;
    rings.push([t,x,y]);
    const met=new Set<Drop>(),near=drops.filter(p=>p.t<t+70&&p.t+500>t);
    for(let j=0;j<m.n;j++){
      const a=start+j*tau/m.n,u=cs(a),v=sn(a);
      let life=1e9;
      for(let s=2;s<240/m.v&&life>1e8;s+=.5){
        const px=x+m.v*s*u,py=y+m.v*s*v;
        if(px< -8||px>200||py< -8||py>232)break;
        for(const p of near){
          if(t+s<p.t)continue;
          const i=spot(p,t+s);
          if(Math.hypot(p.x[i]-px,p.y[i]-py)<7.5){
            life=s;
            if(!met.has(p)){met.add(p);const s0=t+s,id=580+met.size%3,w=roll.span(.75,.95);
              splash.span(s0,s0+20,(age,ink)=>{const q=spot(p,s0+age);ink(id,p.x[q],p.y[q],1,0,clip((age+1)/3)*clip((20-age)/10),w*(.6+.45*clip(age/9)))})}
            break;
          }
        }
      }
      b.fire(t,x,y,a,561,m.v,1,2,life);
    }
  }
  const boss=route([[0,96,72],...hubs.map(([x,y],k)=>[88+90*k,x,y])],28);
  return {boss,visit(f,ink:Ink){
    b.visit(f,ink);
    for(const p of drops){
      const i=Math.round((f-p.t)*H);
      if(i>=0&&i<p.x.length&&p.y[i]<236)ink(550+Math.floor(((f-p.t-2)/2+8)%4),p.x[i],p.y[i],p.u[i],p.v[i],1,1);
    }
    splash.visit(f,ink);
  },back(ctx,f){
    // A ball of light shrinks into her before every ring
    for(const [t,x,y] of rings){const u=t-f;if(u>0&&u<6)lamp(ctx,x,y,4+3.6*u,[[0,'#fff'],[.3,'#c8c4ff'],[.45,'#8478f4e0'],[.85,'#6050e8c0'],[1,'#5040e000']],clip((6-u)/1.5))}
  }};
}

// 「ムーンドラゴン」. Two even wheels of curved lasers cross in a web that stands still while the lasers
// run through it. The light starts at 1.12, gains .018 a frame and turns 2° a frame, one wheel to
// the right and the other to the left, for 93 frames, after that it goes straight. A laser is 61
// frames long. Every wave has one laser more, up to twenty, and comes about ten frames sooner
// than the one before. From Normal on drops fall from random places on the top edge, on Normal
// and Hard in showers of five more every time, on Lunatic without end.
const moon=[
  {gap:140,less:10,rain:0,hubs:[[96,72],[104,78],[94.5,83]],turns:[[11.7,1.7],[4.9,14.1],[4.7,15.3]]},
  {gap:140,less:10,rain:10,hubs:[[96,72],[106,69],[115,65]],turns:[[13.5,6.8],[1.4,15.5],[2,8.7]]},
  {gap:137.5,less:10,rain:30,hubs:[[96,72],[106,70],[114,76]],turns:[[21.8,21.8],[12,19.8],[10,10]]},
  {gap:135,less:12.5,rain:1e4,hubs:[[96,72],[105,69],[97.5,62]],turns:[[13.5,15],[4.2,19.8],[8,16.7]]},
];
const LONG=61,FINE=4;
const track=(()=>{
  const x=[0],y=[0],h=[0];
  let a=0;
  for(let i=0;i<150*FINE;i++){
    const t=(i+.5)/FINE,v=(1.12+.018*t)/FINE,turn=t<93?2*rad/FINE:0;
    a+=turn/2;x.push(x[i]+v*cs(a));y.push(y[i]+v*sn(a));a+=turn/2;h.push(a);
  }
  return (t:number)=>{const q=Math.min(t*FINE,x.length-1.01),i=Math.floor(q),u=q-i;return {x:x[i]+(x[i+1]-x[i])*u,y:y[i]+(y[i+1]-y[i])*u,h:h[i],v:1.12+.018*t}};
})();
function dragon(no:number,d:number,end:number):Scene{
  const m=moon[d],b=new Barrage(end),roll=dice(no*79),starts:number[]=[];
  for(let t=3.2,k=0;t<end;t+=m.gap-m.less*Math.min(4,k),k++)starts.push(t);
  const hubs=wander(roll,m.hubs,starts.length,[70,126,58,84]);
  starts.forEach((t,k)=>{
    const n=Math.min(20,16+k),[x,y]=hubs[k],turns=m.turns[k]??[roll()*360/n,roll()*360/n];
    b.span(t,t+195,(age,ink)=>{
      const tail=Math.max(0,age-LONG),long=age-tail;
      for(let s=age-.4;s>tail;){
        const q=track(s),u=clip((s-tail)/LONG+Math.max(0,1-long/LONG)),w=clip((age-s)*q.v/12+.2),shade=570+Math.min(7,Math.floor(u*10));
        for(const side of [0,1])for(let j=0;j<n;j++){
          const a=(turns[side]+j*360/n)*rad,c=cs(a),e=sn(a),v=side?-q.y:q.y,X=x+c*q.x-e*v,Y=y+e*q.x+c*v,g=a+(side?-q.h:q.h);
          if(X> -6&&X<198&&Y> -6&&Y<230)ink(shade,X,Y,cs(g),sn(g),1,w);
        }
        s-=35/12*w/q.v;
      }
    });
  });
  for(let k=0;m.rain&&85.5+130*k<end&&(!k||m.rain<1e3);k++)for(let i=0;i<m.rain+5*k;i++){
    const t=85.5+130*k+2.5*i;
    if(t>end)break;
    b.fire(t,roll.span(3,189),0,down,542,[{v:0,a:.022}],1,0);
  }
  const boss=route(hubs.map(([x,y],k)=>[k?starts[k]-22:0,x,y]),26);
  return {visit:b.visit.bind(b),boss};
}

export const tide:Table=[[[57,58,59,60],pearl],[[61,62,63,64],landslide],[[65,66,67,68],ebbing],[[69,70,71,72],dragon]];

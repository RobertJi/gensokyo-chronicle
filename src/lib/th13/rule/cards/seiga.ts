import {clip,cs,sn,tau,type Ink} from '../../../th08/rule/field.ts';
import {Barrage,dice,lane,rad,route,toward,type Point,type Step} from '../../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

type Pen=CanvasRenderingContext2D;
type Place=(f:number)=>Point;
type Stops=number[][];
/** Halos lie under every light, the ghosts themselves on top */
const layers=(under:Barrage,b:Barrage)=>(f:number,ink:Ink)=>{under.visit(f,ink);b.visit(f,ink)};
/** Glide through [frame, x, y] stops, on the way all the time between two of them */
const drift=(stops:Stops)=>route(stops,1e4);
function lamp(ctx:Pen,x:number,y:number,r:number,stops:[number,string][],alpha=1){
  if(r<=0||alpha<=0)return;
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  for(const [at,c] of stops)g.addColorStop(at,c);
  ctx.save();ctx.globalAlpha*=clip(alpha);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();ctx.restore();
}

// 邪符「ヤンシャオグイ」, 「グーフンイエグイ」. Curved lasers grow out of Seiga in an even wheel. The
// heading of the mouths swings off faster and faster while they pour, so the tails bend. The light
// runs at speed 1 for half a second and then gathers way up to 5. When the wheel lets go a ghost
// is left in its hub. Ghosts turn after the player, and every three and a half seconds they
// brake, stop and set out again a little faster.
const wheels=[
  {n:19,every:280,pour:50,cycle:104,pace:()=>1.26,ghosts:[[-15,.82],[14.5,1.41]],
    hubs:[[96,56.5],[81.2,43.5]],turns:[[-1.29,.0052],[3,.007]]},
  {n:25,every:170,pour:40,cycle:102,pace:(k:number)=>1.55+.12*k,ghosts:[[-30,1.77],[-15,.82],[14.5,1.41],[30,1.98]],
    hubs:[[95.8,56.8],[77,48.8],[59,57.2],[76.5,50]],turns:[[1.25,.0141],[6.32,.0099],[1.95,.0168]]},
  {n:35,every:140,pour:28.4,cycle:100,pace:()=>2,ghosts:[[-30,1.77],[-15,.82],[14.5,1.41],[30,1.98]],
    hubs:[[95.8,56.8],[80,44],[60,44.8],[79.2,46.2],[98.8,44.5],[84,40]],turns:[[9.55,.0092],[5,-.0126],[3.3,-.0138],[8.38,.0161],[.88,-.003]]},
];
const run=(t:number)=>{const q=Math.max(0,t-31.6),u=Math.min(q,30);return Math.min(t,31.6)+u+u*u/15+5*(q-u)};
/** The age at which light of the wheel has gone r units, the inverse of run */
const reached=(r:number)=>r<31.6?r:r<121.6?31.6+(Math.sqrt(1+4*(r-31.6)/15)-1)*7.5:61.6+(r-121.6)/5;
function wheel(no:number,_d:number,end:number):Scene{
  const w=wheels[no-45],b=new Barrage(end),under=new Barrage(end),roll=dice(no*131),first=114;
  const hubs=w.hubs.slice(),turns=w.turns.slice();
  for(let k=hubs.length;first+k*w.every<end+100;k++){
    const [x]=hubs[k-1],side=x>96?-1:1;hubs.push([x+side*roll.span(14,24),roll.span(43,56)]);
  }
  for(let k=turns.length;k<hubs.length;k++)turns.push([roll()*360/w.n,roll.span(.005,.017)*(roll()<.5?-1:1)]);
  // Seiga stands with her head in the hub and moves on 94 frames before the next wheel
  const at=route(hubs.map(([x,y],k)=>[k?first+k*w.every-54:-99,x,y+15]),42);
  hubs.forEach(([x,y],k)=>{
    const s=first+k*w.every+.7,[from,bend]=turns[k];
    b.span(s,s+130,(age,ink)=>{
      const far=run(age),near=age>w.pour?run(age-w.pour):0,count=Math.ceil((far-near)/3);
      for(let i=0;i<=count;i++){
        const r=near+1.2+(far-near-2.4)*(1-i/count);
        if(r<0||r>300)continue;
        const mouth=age-reached(r),a=(from+bend*mouth*mouth)*rad,later=age-reached(r+2),slip=(from+bend*later*later)*rad-a;
        const h=a+Math.atan2(r*slip,2),tip=i?0:1;
        for(let j=0;j<w.n;j++){
          const q=a+j*tau/w.n,e=h+j*tau/w.n;
          ink(500+tip,x+r*cs(q),y+r*sn(q),cs(e),sn(e),1,1);
        }
      }
    });
  });
  // The ghosts. A round is: get up speed in 15 frames, chase, brake along a straight line, rest.
  const chase=(t0:number,x:number,y:number,pace:number,show:number)=>{
    const X:number[]=[],Y:number[]=[],h=.5;
    let start=t0,round=0,dir=0,v=pace;
    for(let f=t0;f<end+1;f+=h){
      const long=round?0:4;
      if(f-start>=w.cycle+long){start+=w.cycle+long;round++;v+=.11}
      const g=f-start,hold=w.cycle-22+(round?0:4),aim=toward({x,y},lane(f));
      if(g<h)dir=aim;
      else if(g<hold)dir+=.08*h*Math.atan2(sn(aim-dir),cs(aim-dir));
      const s=v*(g<hold?Math.min(1,g/15):Math.max(0,1-(g-hold)/19));
      X.push(x);Y.push(y);x+=s*h*cs(dir);y+=s*h*sn(dir);
    }
    for(const [layer,id] of [[under,576],[b,526]] as const)layer.span(show,end,(age,ink)=>{
      const q=clip((show+age-t0)*2/X.length)*X.length,i=Math.min(X.length-1,Math.floor(q)),j=Math.min(X.length-1,i+1),u=q-i;
      ink(id,X[i]+(X[j]-X[i])*u,Y[i]+(Y[j]-Y[i])*u,1,0,clip((age+1)/6),1);
    });
  };
  for(const [dx,v] of w.ghosts)chase(15.5,96+dx,57,v,-2);
  hubs.forEach(([x,y],k)=>chase(first+k*w.every+61.5,x,y,w.pace(k),first+k*w.every+47));
  return {visit:layers(under,b),boss:at,back(ctx,f){
    hubs.forEach(([x,y],k)=>{
      const u=f-first-k*w.every;
      if(u> -7&&u<16)lamp(ctx,x,y,14,[[0,'#fff'],[.25,'#dffaff'],[.4,'#7cc0dcd0'],[.85,'#68aed0b0'],[1,'#68aed000']],clip((u+7)/4)*clip((16-u)/6));
    });
  }};
}

// 入魔「ゾウフォルゥモォ」. Seiga opens rings of eleven balls, one of them at the player, and floats on
// every seventy frames. Yoshika shuffles about with two arms that start at the top and turn 10° a
// shot in opposite ways, each kunai born 16 units off her and flying outwards. They close to ring
// after ring round her.
const mad=[
  {every:30,first:19.2,ball:2.43,step:5,start:32.5,kunai:.5,hop:22,walk:34},
  {every:30.15,first:18.9,ball:2.43,step:2.51,start:33.5,kunai:.5,hop:22,walk:30},
  {every:22.6,first:1.9,ball:3.4,step:1.505,start:16.7,kunai:1,hop:4,walk:18},
  {every:15,first:.7,ball:3.82,step:1,start:15,kunai:1.5,hop:2,walk:14},
];
const madSeiga=[
  [[95,65],[65,82],[96,53],[61,47],[24,48],[66,51],[102,65],[138,50],[99,54],[132,73],[103,47],[71,48],[100,75]],
  [[95,63],[59,47],[99,50],[127,76],[88,76],[48,80],[82,61],[55,80],[91,50],[91,50],[70,62]],
  [[95,61],[65,46],[101,63],[135,46],[96,49],[57,63],[96,69],[57,60],[96,66],[66,81],[100,65],[87,51],[87,51],[87,51]],
  [[96,63],[56,66],[90,47],[127,61],[166,64],[128,79],[163,60],[124,52],[90,72],[51,79],[79,56]],
];
const madYoshika=[
  [[95,128],[81,122],[64,132],[81,123],[99,130],[81,122],[98,128],[79,129],[97,133],[77,128]],
  [[97,128],[76,133],[90,122],[77,122],[92,134],[95,132],[95,132],[80,126]],
  [[96,130],[79,138],[90,122],[109,124],[90,122],[107,128],[93,139],[88,134],[88,134],[88,134]],
  [[95,130],[113,122],[95,127],[74,125],[90,134],[109,132],[126,138],[108,131]],
];
/** Stops left at a steady beat with a glide that starts at once and dies away */
function hops(stops:number[][],start:number,every:number,glide:number,box:number[],end:number,seed:number):Place{
  const roll=dice(seed),all=stops.slice();
  while(start+(all.length-1)*every<end){
    const [x,y]=all[all.length-1],to=x+(x>96?-1:1)*roll.span(20,40);
    all.push([to,Math.max(box[0],Math.min(box[1],y+roll.span(-18,18)))]);
  }
  return f=>{
    const k=Math.floor((f-start)/every);
    if(k<0)return {x:all[0][0],y:all[0][1]};
    const u=1-clip((f-start-k*every)/glide),s=1-u*u,[x,y]=all[k],[p,q]=all[k+1]??all[k];
    return {x:x+(p-x)*s,y:y+(q-y)*s};
  };
}
function possessed(no:number,d:number,end:number):Scene{
  const m=mad[d],b=new Barrage(end),roll=dice(no*17);
  const seiga=hops(madSeiga[d],m.hop,70,60,[47,80],end,no*3),yoshika=hops(madYoshika[d],m.walk,no===49?102:100,80,[122,138],end,no*5);
  // On Normal and Hard Yoshika is struck down in the footage. Seiga goes on for a while, falls
  // silent and calls her back. Then everything starts over.
  const [fall,hush,call]=no===49?[429,520,568]:no===50?[614,704,760]:[1e9,1e9,1e9],back=call+66;
  const arms:number[][]=[];
  for(const [from,to] of [[m.start,fall],[back+4,end]])for(let n=0;from+n*m.step<Math.min(end,to);n++)arms.push([from+n*m.step,n]);
  for(const [t,n] of arms){
    const p=yoshika(t);
    for(const s of [1,-1]){const a=(270+10*n*s)*rad;b.fire(t,p.x+16*cs(a),p.y+16*sn(a),a,545,m.kunai,1,2)}
  }
  const rings:number[]=[];
  for(const [from,to] of [[m.first,hush],[back,end]])for(let t=from;t<Math.min(end,to);t+=m.every)rings.push(t);
  for(const t of rings){const p=seiga(t);b.ring(t,p.x,p.y,11,toward(p,lane(t)),533,m.ball)}
  if(call<end){
    // Two white lasers round Seiga in a wide bow and down into the body, which bursts into grain
    const mid=seiga(call),body=yoshika(call),go=(q:number)=>3*q+.031*q*q,trace=(l:number,side:number)=>{
      const arc=Math.min(l,118),a=arc/50,r=Math.max(0,l-118);
      return {x:mid.x-side*(50*sn(a)+r*cs(a)),y:mid.y+13-50*cs(a)+r*sn(a),h:Math.atan2(sn(a),-side*cs(a))};
    };
    b.span(call,end,(age,ink)=>{
      for(let l=Math.min(go(age),162);l>go(Math.max(0,age-30));l-=3)for(const side of [1,-1]){
        const p=trace(l,side);ink(502,p.x,p.y,cs(p.h),sn(p.h),1,1);
      }
    });
    if(back<end)b.ring(back,body.x,body.y,36,0,530,1.5);
    for(let t=call+40;t<Math.min(end,call+68);t+=.5)for(const side of [0,1])b.fire(t,body.x-10+20*side,body.y-10,roll()*tau,560+side,[{v:roll.span(1.4,2.4),a:-.05,d:20},{v:roll.span(.4,1.4)}],1,2);
  }
  const down=(f:number)=>f>fall+30&&f<back;
  return {visit:b.visit.bind(b),boss:seiga,cast:f=>[{...yoshika(f),who:'yoshika',alpha:down(f)?.35:1}],back(ctx,f){
    for(const t of rings){
      const u=f-t;
      if(u> -7&&u<2){const p=seiga(t);lamp(ctx,p.x,p.y,8+1.3*(u+7),[[0,'#fff'],[.3,'#e8ffd8'],[.6,'#a4ea8cd0'],[1,'#78d06000']],clip((u+7)/3)*clip((2.5-u)/2))}
    }
    for(const [t,i] of arms)if(f>=t&&f-t<Math.min(12,9*m.step)){
      const p=yoshika(t);
      for(const s of [1,-1]){const a=(270+10*i*s)*rad;lamp(ctx,p.x+15*cs(a),p.y+15*sn(a),8,[[0,'#fff8c8b0'],[.5,'#f4e88a60'],[1,'#e8d86000']],.7*(1-(f-t)/12))}
    }
    if(f>call-16&&f<call+8)for(const side of [-1,1]){const p=seiga(call);lamp(ctx,p.x+side*12,p.y-20,9,[[0,'#fff'],[.5,'#fffff0'],[1,'#d8ffc800']],clip((f-call+16)/6)*clip((call+8-f)/6))}
    if(call<end){const p=yoshika(fall);blow(ctx,p.x,p.y,f-fall);blow(ctx,p.x,p.y,f-fall-30)}
  }};
}

// Bows of light, shared by 降霊「死人タンキー」, 通霊「トンリン芳香」 and 道符「タオ胎動」. A volley is two even
// rings of curved lasers ten frames apart that bend to opposite sides. The light keeps speed 1.2
// for eleven frames and then gathers way without end. A bow is eighteen frames long.
const TAIL=18,LAG=9.8,FINE=4;
function bend(turn:number){
  const x=[0],y=[0],h=1/FINE;
  for(let i=0;i<110*FINE;i++){
    const t=(i+.5)*h,v=1.19+.0545*Math.max(0,t-11);
    x.push(x[i]+v*h*cs(turn*t));y.push(y[i]+v*h*sn(turn*t));
  }
  return (t:number)=>{const q=Math.min(t*FINE,x.length-1.01),i=Math.floor(q),u=q-i;return {x:x[i]+(x[i+1]-x[i])*u,y:y[i]+(y[i+1]-y[i])*u,h:turn*t,v:1.19+.0545*Math.max(0,t-11)}};
}
function bows(b:Barrage,t:number,p:Point,n:number,start:number,path:ReturnType<typeof bend>){
  b.span(t,t+100,(age,ink:Ink)=>{
    const long=Math.min(age,TAIL);
    for(let s=long*.985;s>long*.015;){
      const q=path(age-s),u=1-s/long,k=Math.min(7,Math.floor(u*8)),w=(4*u*(1-u))**.42;
      for(let j=0;j<n;j++){
        const a=start+j*tau/n,c=cs(a),e=sn(a),X=p.x+c*q.x-e*q.y,Y=p.y+e*q.x+c*q.y;
        if(X> -8&&X<200&&Y> -8&&Y<232)ink(510+k,X,Y,cs(a+q.h),sn(a+q.h),1,.12+.88*w);
      }
      s-=Math.max(1.1,2.6*w)/q.v;
    }
  });
}
/** Both rings. sign tells which way the first one bends, gap how far the second is turned. */
function volley(b:Barrage,t:number,at:Place,n:number,sign:number,start:number,turn:number,gap:number,paths:Record<number,ReturnType<typeof bend>>){
  bows(b,t,at(t),n,start*rad,paths[sign]??=bend(sign*turn));
  bows(b,t+LAG,at(t+LAG),n,(start-sign*gap)*rad,paths[-sign]??=bend(-sign*turn));
}
/** Darkness that falls in on the caster while the ghosts of a volley swell in the middle */
function gloom(ctx:Pen,p:Point,u:number,ghosts=true){
  if(u<0||u>18)return;
  const r=Math.max(13,44-2.1*u);
  if(ghosts)lamp(ctx,p.x,p.y,r,[[0,'#000'],[.9,'#000000e8'],[1,'#00000000']],.82*clip(u/2)*clip((18-u)/4));
  lamp(ctx,p.x,p.y,6+.25*u,[[0,'#fff'],[.72,'#fff'],[1,'#ffffff00']],clip(u/4)*clip((18-u)/3));
}
/** Seiga calls the fallen Yoshika back: at age 0 light falls in on the body, at 84 it bursts out of herself */
function recall(ctx:Pen,{x,y}:Point,caller:Point,u:number){
  if(u> -10&&u<14)lamp(ctx,x,y,Math.max(8,84-5.6*(u+10)*.9),[[0,'#c8fbf8'],[.8,'#58d8d8b0'],[.96,'#a8f4f0c0'],[1,'#68e0e000']],.6*clip((u+10)/4)*clip((14-u)/6));
  if(u>68&&u<98)lamp(ctx,caller.x,caller.y,14+(u-68)*4.4,[[0,'#ffffffd0'],[.3,'#48e0dcc0'],[.8,'#40e4e0c0'],[.95,'#b8fcf8d0'],[1,'#48e0dc00']],clip((u-68)/4)*clip((98-u)/14)*.8);
}
/** The blow that fells Yoshika */
function blow(ctx:Pen,x:number,y:number,u:number){
  if(u>=0&&u<14)lamp(ctx,x,y,14+3.4*u,[[0,'#fff0e8'],[.5,'#ffb0a0c0'],[.85,'#f08838a0'],[1,'#e0702000']],.8*(1-u/14));
}

// 降霊「死人タンキー」, 通霊「トンリン芳香」. Every hundred frames Yoshika sends out eight ghosts that only
// gather speed, and the bows with them. Seiga wanders above and throws fans of five knives at the
// player, each pause a frame shorter than the one before, down to fifteen. When Yoshika is struck
// down Seiga throws until she has to go to her, and calls her back 84 frames later.
type Medium={n:number,pause:number,knife:number,
  volleys:number[][],                       // frame, x, y, first angle of the bows and of the ghosts
  fans:number[][],                          // first and last frame of each run of fans
  falls:number[][],                         // struck down, light falls in, back on her feet
  seiga:Stops,yoshika:Stops};
const media:Medium[]=[
  {n:4,pause:60,knife:2,falls:[],fans:[[17,900]],
    volleys:[[-5,96,60,25.5,41],[95,96,70,2.2,22],[195,96,82,88.5,33],[295,96,92,30.7,1],[395,96,102,17.2,24],[495,96,110,30.4,36],[595,96,110,78.8,17],[695,96,110,74.2,4],[795,96,110,60,16]],
    seiga:[[0,96,48],[52,143,78],[74,146,78],[116,109,48],[150,104,48],[194,51,50],[214,55,51],[264,99,69],[284,101,70],[342,44,80],[356,44,80],[404,88,48],[428,90,48],[472,35,66],[484,36,67],[540,87,72],[566,87,91],[618,41,80],[638,40,80],[690,79,48],[710,79,48],[760,27,72],[782,29,73],[824,71,81],[860,73,80]],
    yoshika:[[0,96,60],[90,96,69],[290,96,92],[480,96,110]]},
  {n:8,pause:30,knife:3,falls:[[392,464,548]],fans:[[16.5,430],[545,900]],
    volleys:[[-5,96,61,10.5,44],[95,96,81.2,7.5,36],[195.5,96,101.2,29.2,26],[296,96,121.2,43.5,7],[548,95,64.5,20,30],[648,95,84,35,12],[748,95,104,8,25]],
    seiga:[[0,96,50],[48,148,61],[78,153,62],[102,131,80],[120,122,81],[150,120,80],[190,163,56],[208,162,54],[258,114,71],[288,110,73],[324,159,80],[354,164,81],[402,109,65],[432,107,65],[458,99,107],[476,97,106],[506,93,90],[544,97,77],[576,133,48],[604,134,48],[650,82,60],[684,80,60],[730,128,72],[760,130,72],[806,84,58],[830,84,58]],
    yoshika:[[0,96,62],[360,96,133],[474,96,130],[524,97,60],[548,95,64],[748,95,104],[830,95,120]]},
  {n:8,pause:30,knife:3,falls:[[204,258,342],[500,588,676]],fans:[[16.5,218],[338,553],[669.5,900]],
    volleys:[[-5,95.8,60,11.2,1],[95.5,86.3,88,11.2,20],[342,87.3,97,5.2,38],[443,86.5,134,2.2,38],[676,86,124,17,10],[776,88,136,30,27]],
    seiga:[[0,96,47],[44,52,68],[54,53,70],[76,69,77],[90,56,80],[126,76,80],[152,77,81],[194,128,56],[216,130,56],[256,88,102],[346,87,100],[380,94,84],[410,96,79],[452,49,50],[464,49,53],[518,99,51],[548,106,54],[584,86,129],[680,86,124],[716,104,96],[760,128,62],[784,128,62],[830,82,58]],
    yoshika:[[0,95.8,60],[60,87,77],[168,88,116],[320,88,102],[352,88,101],[464,86,142],[540,88,133],[670,86,124],[800,88,138]]},
  {n:10,pause:30,knife:3.5,falls:[[192,256,340],[664,726,810]],fans:[[16.5,216],[337.5,690],[807,900]],
    volleys:[[-5,96.2,57,23.4,37],[95.5,106,91,5.4,28],[340.5,105.8,113,32.4,9],[440.5,106,171,2.4,27],[541.5,63,189,0,26],[810,100,142,14,8]],
    seiga:[[0,97,50],[18,110,58],[50,138,79],[80,140,79],[106,102,72],[122,99,84],[134,97,82],[158,97,69],[198,139,80],[218,140,80],[262,106,117],[340,104,114],[384,96,85],[412,98,79],[450,142,52],[486,148,56],[530,100,79],[558,77,85],[588,47,80],[620,42,80],[654,80,49],[684,87,50],[696,91,64],[728,98,140],[800,98,140],[840,100,110]],
    yoshika:[[0,97,53],[30,107,57],[60,105,75],[162,105,132],[320,105,118],[338,105,114],[448,105,176],[472,94,182],[526,65,191],[546,62,186],[586,82,173],[632,99,172],[720,102,172],[800,100,144],[830,100,146]]},
];
function medium(no:number,d:number,end:number):Scene{
  const m=media[d],b=new Barrage(end),under=new Barrage(end),seiga=drift(m.seiga),yoshika=drift(m.yoshika),paths={},turn=.0287;
  for(const [t,x,y,a] of m.volleys)if(t<end)volley(b,t,()=>({x,y}),m.n,1,a,turn,28,paths);
  for(const [t,x,y,,a] of m.volleys)if(t<end){under.ring(t-10.4,x,y,8,a*rad,576,[{v:0,a:.054}]);b.ring(t-10.4,x,y,8,a*rad,526,[{v:0,a:.054}])}
  const fans:number[]=[];
  for(const [from,to] of m.fans)for(let t=from,k=0;t<Math.min(end,to);t+=Math.max(15,m.pause-++k))fans.push(t);
  for(const t of fans){
    const p=seiga(t),aim=toward(p,lane(t));
    for(let j=-2;j<=2;j++)b.fire(t,p.x+3*cs(aim+j*20*rad),p.y+3*sn(aim+j*20*rad),aim+j*20*rad,551,m.knife,1,2);
  }
  const down=(f:number)=>m.falls.some(([a,,c])=>f>a&&f<c);
  return {visit:layers(under,b),boss:seiga,cast:f=>[{...yoshika(f),who:'yoshika',alpha:down(f)?.35:1}],
    back(ctx,f){
      for(const [t,x,y] of m.volleys)gloom(ctx,{x,y},f-t+10.4);
      for(const t of fans)if(f>t-8&&f<t+1){const p=seiga(t);lamp(ctx,p.x,p.y+3,11-.7*(f-t+8),[[0,'#fff'],[.45,'#fff'],[.7,'#a8a4ff'],[1,'#5450f000']],clip((f-t+8)/2))}
    },
    front(ctx,f){
      for(const [a,c] of m.falls){const p=yoshika(a);blow(ctx,p.x,p.y,f-a);blow(ctx,p.x,p.y,f-a+32);recall(ctx,yoshika(c),seiga(c+80),f-c)}
    }};
}

// 道符「タオ胎動」 and OverDrive 「ＴＡＯ胎動　～道～」. Seiga stands in the middle, Yoshika sways overhead,
// and each lets a volley go in turn, every hundred frames, on OverDrive every seventy. Both rings
// of bows may come in either order. The ghosts swell out to 67 units, stop dead and set out
// again: on Easy off their ray by up to 30°, otherwise straight at the player. Seiga has one ghost
// more every second volley, Yoshika always eight and only from Hard on.
const womb=[
  {n:4,ghosts:4,own:0,pace:2,every:100},{n:8,ghosts:6,own:0,pace:2,every:100},
  {n:8,ghosts:6,own:8,pace:2,every:100},{n:10,ghosts:8,own:8,pace:2.35,every:100},
];
// Sign of the first ring, first angle of the bows and of the ghosts, volley by volley as in the footage
const signs:Record<number,[number[][],number[][]]>={
  56:[[[1,58.5,3],[1,51.7,30],[-1,28.9,35],[1,26.6,31],[1,46.9,34],[-1,28.5,3],[-1,17.6,2],[-1,76.1,47],[-1,15.4,24]],
    [[1,10.5],[-1,13.5],[-1,48],[-1,6],[1,79.5],[-1,16.5],[-1,34.5],[-1,52.5],[-1,87]]],
  57:[[[1,42,58],[1,33.8,12],[1,6,41],[-1,21,30],[-1,15.7,10]],[[1,20.2],[1,32.2],[-1,5.2],[1,2.2],[-1,36.8]]],
  58:[[[1,15.7,30],[1,20.2,9],[1,13.5,2],[-1,25.5,9],[-1,27.8,19],[-1,21.8,11],[-1,1.5,35]],
    [[1,35.2,11],[-1,37.5,27],[1,24.8,23],[1,35.2,31],[1,2.2,40],[1,5.2,3],[-1,28.5,20]]],
  59:[[[-1,13.2,1],[1,22.2,25],[1,18,27],[-1,21.6,36],[1,4.2,27]],[[1,10.8,38],[-1,15,27],[1,28.2,35],[-1,32.4,43],[1,34.8,26]]],
};
/** Ghosts that swell out, stop and go for the player */
function swellGhosts(under:Barrage,b:Barrage,t:number,p:Point,n:number,start:number,pace:number,roll:ReturnType<typeof dice>|null){
  const out:Step[]=[{v:0,a:.0235,d:65},{v:1.527,a:-.066,d:23.1},{v:0,d:3}];
  for(let j=0;j<n;j++){
    const a=start+j*tau/n,q={x:p.x+67.3*cs(a),y:p.y+67.3*sn(a)},face=roll?a+roll.span(-31,31)*rad:toward(q,lane(t+91));
    for(const [layer,id] of [[under,576],[b,526]] as const)layer.fire(t,p.x,p.y,a,id,[...out,{v:0,a:.067,d:pace/.067,face},{v:pace}]);
  }
}
// frame, x, y, ghosts, sign of the first ring, first angle of the bows and of the ghosts
type Cast=number[];
/** fall holds the frame Yoshika is struck down and the one when the light falls in */
function births(no:number,d:number,end:number,rows:Cast[],seiga:Place,yoshika:Place,sway:boolean,fall=[1e9,1e9]):Scene{
  const m=womb[Math.min(3,d)],b=new Barrage(end,20),under=new Barrage(end,20),roll=dice(no*37),paths={},[felled,call]=fall;
  // Yoshika's two rings leave from where she has got to
  for(const [t,x,y,,s,a] of rows)if(t<end){
    const p=yoshika(t-5),dx=sway&&y<90?yoshika(t+LAG-5).x-p.x:0;
    volley(b,t,f=>({x:x+(f>t?dx:0),y}),m.n,s,a,.021,20,paths);
  }
  for(const [t,x,y,n,,,a] of rows)if(n&&t-12<end)swellGhosts(under,b,t-12,{x,y},n,a*rad,m.pace,d?null:roll);
  const from=yoshika(Math.min(felled+12,2e3)),body=yoshika(Math.min(call,2e3)),caller=seiga(Math.min(call+80,2e3));
  return {visit:layers(under,b),boss:seiga,cast:f=>[{...yoshika(f),who:'yoshika',alpha:f>felled&&f<call+82?.35:1}],
    back:(ctx,f)=>{for(const [t,x,y,n] of rows)gloom(ctx,{x,y},f-t+12,!!n)},
    front(ctx,f){blow(ctx,from.x,from.y,f-felled);recall(ctx,body,caller,f-call)}};
}
const middle={x:96.4,y:112};
function tao(no:number,d:number,end:number):Scene{
  const m=womb[d],roll=dice(no*41),[own,hers]=signs[no],rows:Cast[]=[];
  const chance=()=>[roll()<.5?-1:1,roll()*360/m.n,roll()*60];
  // On Lunatic Yoshika is felled after five volleys and Seiga goes up to call her back
  const cut=no===59?5:1e9,again=581;
  const yoshika=drift(no===59
    ?[[-22,95,50],[132,130,51],[284,64,50],[434,130,51],[446,128,50],[560,128,40],[600,126,38],[740,129,50],[890,66,50]]
    :[[-22,95,50],[132,130,51],[284,64,50],[434,130,51],[586,65,50],[738,129,50],[890,65,50]]);
  const seiga=no===59?drift([[0,96.4,112],[462,96.4,112],[492,127,38],[566,127,38],[602,96.4,112]]):()=>middle;
  for(let k=0;k<cut&&100*k-5<end;k++){
    const [s,a,g]=own[k]??chance(),[v,c,h=0]=hers[k]??chance(),t=-5+100*k;
    rows.push([t,yoshika(t-5).x,50.3,m.own,v,c,h],[t+25,middle.x,middle.y,m.ghosts+(k>>1),s,a,g]);
  }
  if(cut<9){
    rows.push([again,127,39,m.own,...chance()],[again+10,109,81,0,...chance()]);
    for(let t=again+100,k=0;t<end;t+=100,k++)rows.push([t,yoshika(t-5).x,yoshika(t-5).y,m.own,...chance()],[t+.5,middle.x,middle.y,m.ghosts+3+(k>>1),...chance()]);
  }
  return births(no,d,end,rows,seiga,yoshika,true,cut<9?[437,497]:undefined);
}
// On OverDrive Yoshika is felled after two volleys and Seiga after three goes up to her. From her
// return on both let go at the same moment.
function over(no:number,d:number,end:number):Scene{
  const roll=dice(no*37),yoshika=drift([[-22,95,50],[116,127,50],[128,128,44],[270,128,33],[300,126,34],[400,129,50],[430,128,53],[560,72,50],[590,66,50],[740,129,50],[890,65,50]]);
  const seiga=drift([[0,96.4,112],[158,96.4,112],[208,126,36],[264,126,36],[300,97,112]]);
  const rows:Cast[]=[[-5,96.5,50,8,1,31.2,37],[20,96.4,112,8,-1,7.2,2],[65,112.4,50,8,1,7.2,15],[90,96.4,112,8,-1,12.6,20],[160,96.4,112,9,-1,11.4,7],[279.5,124.3,38.5,8,-1,4.2,12],[289,108.5,81,0,1,23.4,0]];
  for(let k=0;349.5+70*k<end;k++){
    const t=349.5+70*k,q=yoshika(t),chance=()=>[roll()<.5?-1:1,roll()*36,roll()*36];
    const a=[[1,13.2,5],[-1,8.4,31],[1,9,18]][k]??chance(),c=[[1,25.2,30],[-1,0,37],[-1,6,14]][k]??chance();
    rows.push([t,q.x,q.y,8,...a],[t+.5,middle.x,middle.y,10+(k>>1),...c]);
  }
  return births(no,d,end,rows,seiga,yoshika,false,[118,195.5]);
}

export const seiga:Table=[[[45,46,47],wheel],[[48,49,50,51],possessed],[[52,53,54,55],medium],[[56,57,58,59],tao],[[123],over]];

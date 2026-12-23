import {clip,cs,sn,tau,type Ink} from '../field.ts';
import {Barrage,dice,ease,lane,rad,route,toward,type Point} from '../../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

// Stars spin while they fly, four degrees a frame, whatever their heading
const spun=(visit:(f:number,ink:Ink)=>void)=>(f:number,ink:Ink)=>visit(f,(id,x,y,u,v,a,s)=>{
  if(id>=170&&id<190){const w=Math.atan2(v,u)-4*f*rad;u=cs(w);v=sn(w)}
  ink(id,x,y,u,v,a,s);
});

// 魔符「ミルキーウェイ」 and 魔空「アステロイドベルト」. Rings of great stars, red and blue
// in turn, each ring turned a little further. Five familiars circle her and
// every two seconds throw four rows of three small stars outward. From both
// side walls small stars drift in, sinking at fifteen to twenty-five degrees.
function milkyWay(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),boss=()=>({x:96,y:64});
  const [first,step,ways,start,turn]=[[8.08,10,4,56.03,-7.5],[7.64,7.5,9,15.1,-7.5],[7.5,6.5,17,10.03,7.5],[7.35,6,21,5.76,7.5]][d];
  for(let k=0,t=first;t<end;t=first+step*++k)b.ring(t,96,64,ways,(start+k*turn)*rad,180+k%2,d===3?2.083:1.8);
  const tints=[1,3,5,0,4],late=[-41,66,30,2,-13];
  const familiar=(i:number,f:number)=>{
    const u=clip((f-8)/68),r=48*(1-(1-u)**2),a=(-35+.75*f+72*i+late[i]*(1-u))*rad;
    return {x:96+r*cs(a),y:64+r*sn(a),a};
  };
  for(let k=0;62+120*k<end;k++)for(let j=0;j<4;j++)for(let i=0;i<5;i++){
    const t=62+120*k+5*j,p=familiar(i,t);
    for(const w of [-1,0,1])b.fire(t,p.x,p.y,p.a+w*7.5*rad,170+tints[i],2.3);
  }
  const r=dice(810+no),every=[8,5,4.2,4.2][d];
  for(let t=92;t<end;t+=every)for(const s of [1,-1])
    b.fire(t+r.span(0,every),96-97*s,r.span(-6,214),(s>0?0:tau/2)+s*r.span(15,25)*rad,s>0?175:172+(r()<.5?1:0),r.span(.83,1.3));
  b.span(8,end,(age,ink)=>{for(let i=0;i<5;i++){const p=familiar(i,age+8);ink(428,p.x,p.y,1,0,clip(age/10),1)}});
  // The light at her hands takes the colour of each volley, and gives way to the
  // next one as the stars come out of it
  const [lag,glow]=[[10,1],[6.8,1.1],[4.6,1.2],[4.4,1.3]][d];
  const visit=(f:number,ink:Ink)=>{
    b.visit(f,ink);
    const q=(f-first-lag)/step,k=Math.floor(q),age=(q-k)*step;
    ink(430+(k&1),96,64,1,0,.92*clip((f+4)/8),glow*(.88+.12*clip(age/3)));
  };
  return {visit:spun(visit),boss};
}

// 魔符「スターダストレヴァリエ」, 黒魔「イベントホライズン」. A ring of familiars spirals out
// and leaves stars at rest behind it. Each star waits its time and then
// leaves square to the path that laid it. At the rim the familiars circle and
// throw half-rings outward, then spiral back in, laying stars that later fly out.
// After that they dash out bare and come back on the other hand, over and over.
type Pose={r:number,a:number,vr:number,va:number};
const turns=[[53.5,89.2],[58.5,70.1],[63.5,51.1],[68.5,32],[73.5,17],[78.5,6.4],[83.5,-.8],[88.5,-7.3]];
function pose(t:number):Pose{
  const at=(r:number,a:number,vr:number,va:number)=>({r,a,vr,va});
  if(t<88.5){
    const r=Math.min(48,4+.83*t);
    if(t<53.5)return at(r,89.2-4.6*(t-53.5),.83,-4.6);
    const i=Math.floor((t-53.5)/5),[s,a]=turns[i],w=(turns[i+1][1]-a)/5;
    return at(t<84?r:48+1.6*(t-84)/4.5,a+w*(t-s),0,w);
  }
  if(t<206)return at(49.6+.537*(t-88.5),-7.3-1.13*(t-88.5),.537,-1.13);
  if(t<356)return at(112.6,-140-1.525*(t-206),0,-1.525);
  if(t<476.5)return at(112-.93*(t-356),-368.8-1.6*(t-356),-.93,-1.6);
  // From the second round on the hand changes each time
  const k=Math.floor((t-502)/240),s=k%2?1:-1,q=t-502-240*k,base=k%2?-453:-600;
  if(t<502)return at(.01,-561.6,0,0);
  if(q<62)return at(1.8*q,base+s*1.6*q,1.8,s*1.6);
  if(q<91){const w=q-62;return at(112,base+s*(99.2+1.6*w-1.6*w*w/29),0,s*(1.6-3.2*w/29))}
  if(q<214)return at(112-.91*(q-91),base+s*(99.2-1.63*(q-91)),-.91,-s*1.63);
  return at(.01,base-s*101.3,0,0);
}
function stardust(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,60),n=[4,7,9,10][d],every=d===3?4.5:5;
  // Bearing of the red arm against the clock of `pose`
  const phase=[88.8,164.9,123.7,240.8][d];
  const tint=[0,4,2,1,3,5,8,3,5,8];
  const boss=(f:number):Point=>({x:96,y:64+48*ease(f/12)});
  const spot=(p:Pose,i:number)=>{const a=(p.a+phase+360/n*i)*rad;return {x:96+p.r*cs(a),y:112+p.r*sn(a),a}};
  const puff=(t:number,x:number,y:number,c:number)=>b.span(t,t+15,(age,ink)=>ink(80+c,x,y,0,0,.3+.55*(age/15)**2,.8-.4*age/15));
  const lay=(t:number,wait:number,v:number,inward:boolean)=>{
    const p=pose(t),lean=Math.atan2(Math.abs(p.vr),Math.abs(p.va)*rad*p.r)*Math.sign(p.va)*Math.sign(p.vr||1);
    for(let i=0;i<n;i++){
      const q=spot(p,i),s=b.fire(t,q.x,q.y,q.a+(inward?tau/2:0)-lean,170+tint[i],[{v:0,d:wait},{v:0,a:.0375,d:v/.0375},{v}],1,0);
      s.show=t+15;puff(t,q.x,q.y,tint[i]);
    }
  };
  const spray=(t:number)=>{
    const p=pose(t);
    for(let i=0;i<n;i++){
      const q=spot(p,i);
      for(let w=-3;w<=3;w++){const s=b.fire(t+4,q.x,q.y,q.a+w*tau/12,170+tint[i],1,1,0);s.show=t+15}
      puff(t,q.x,q.y,tint[i]);
    }
  };
  for(let t=53.5;t<204;t+=every)lay(t,159,1,true);
  for(let t=206;t<356;t+=2)spray(t);
  for(let t=358;t<500;t+=every)lay(t,115,1.5,false);
  for(let k=0;502+240*k<end;k++){
    for(let t=62;t<92;t+=2)spray(502+240*k+t);
    for(let t=94;t<238;t+=every)lay(502+240*k+t,115,1.5,false);
  }
  b.span(5,end,(age,ink)=>{
    const f=age+5,p=pose(f);
    if(p.r<14)return;
    // At first they stand closer together than even spacing
    const lag=.36*clip((84-f)/64)**2*360/n;
    for(let i=0;i<n;i++){const q=spot({...p,a:p.a-lag*(i-(n-1)/2)},i);ink(425,q.x,q.y,1,0,clip((p.r-12)/6),1)}
  });
  return {visit:spun(b.visit.bind(b)),boss};
}

// 恋符「ノンディレクショナルレーザー」 and 恋風「スターライトタイフーン」. Two crews of five
// familiars circle her in opposite senses, each with a beam pointing straight out.
// The crews take turns: a hairline first, then the open beam. All the while they
// throw great stars through the centre, and she lets go rings of six small stars
// that slow to a halt and then make for the player one by one.
const crew=[3,5,0,4,1],second=[5,3,1,4,0];
// Great stars change colour from one volley to the next in this order
const cycle=[0,4,1,2,3,5];
function typhoon(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,60),wide=d>1,rim=wide?128:32,boss=()=>({x:96,y:64});
  const at=(s:number,j:number,f:number)=>{
    const lag=(2-j)*(wide?2:5.5)*clip((110-f)/46)**1.5;
    const a=((wide?[-5.5+.426*f,20.5-.426*f]:[14.5+.435*f,44.6-.435*f])[s]+72*j+(s?-lag:lag))*rad;
    const r=Math.min(rim,wide?2.12*(f+1):.6*(f-2));
    return {x:96+r*cs(a),y:64+r*sn(a),a,r};
  };
  const [period,opens,open]=wide?[150,[78,107],118]:[165,[77,136],98];
  const beam=(s:number,f:number)=>{
    const age=f-opens[s]+17,q=age<0?-1:age%period;
    return q<0||q>=17+open?0:q<17?.08+.1*clip(q/5):clip((q-15)/5)*clip((17+open-q)/4);
  };
  b.span(2,end,(age,ink)=>{
    const f=age+2;
    for(let s=0;s<2;s++)for(let j=0;j<5;j++){
      const p=at(s,j,f),w=beam(s,f),c=(s?second:crew)[j],u=cs(p.a),v=sn(p.a);
      if(w)for(const [from,to,k] of [[0,22,.5],[22,50,.75],[50,wide?160:270,1]])
        ink(140+c,p.x+from*u,p.y+from*v,(to-from)*u,(to-from)*v,w<.2?.5:.95,w<.2?w:w*k);
      ink(w?440+(c===4||c===0?0:c):426,p.x,p.y,1,0,clip(p.r/9),w?1.2:1);
    }
  });
  const [first,every]=[[168.5,16.4],[168.6,6.5],[159.5,14],[159.8,9]][d];
  for(let k=0,t=first;t<end;t=first+every*++k){
    const c=cycle[k%6];
    for(let s=0;s<2;s++)for(let j=0;j<5;j++){
      const p=at(s,j,t);
      // Those outside the field hold their fire
      if(p.x< -2||p.x>194||p.y< -2||p.y>226)continue;
      const shot=b.fire(t,p.x,p.y,p.a+tau/2,180+c,2);
      if(wide)continue;
      shot.show=t+5;
      b.span(t-6,t+7,(age,ink)=>{
        const q=age<6?at(s,j,t-6+age):{x:p.x-2*(age-6)*cs(p.a),y:p.y-2*(age-6)*sn(p.a)};
        ink(80+c,q.x,q.y,0,0,.8*clip(age/4)*clip((14-age)/5),1.15-.03*age);
      });
    }
  }
  const r=dice(880+no),[start,gap,v,after]=[[153,60,3,1.4],[153,30,3,1.4],[156,30,2.1,1],[156,30,2.1,1]][d];
  for(let t=start;t<end;t+=gap){
    const a=r()*60*rad,shift=Math.floor(r()*6);
    for(let j=0;j<6;j++){
      const w=a+j*tau/6,x=96+v*15.5*cs(w),y=64+v*15.5*sn(w);
      b.fire(t,96,64,w,170+cycle[(j+shift)%6],[{v,a:-v/31,d:31},{v:0,a:after/8,d:8,face:toward({x,y},lane(t+31))},{v:after}]);
    }
  }
  return {visit:spun(b.visit.bind(b)),boss};
}

/** Half the width of a great beam at distance d from her hands, before it reaches full width */
const swell=(d:number,wide:number,reach:number)=>{const g=clip(d/reach);return wide*Math.sqrt(g*(2-g))};
type Flood={x:number,y:number,a:number,wide:number,reach:number,power:number};
/** The body of the beam: soft rose borders, then solid white */
function flood(ctx:CanvasRenderingContext2D,{x,y,a,wide,reach,power}:Flood){
  if(power<=0)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  const shape=(k:number,fill:string)=>{
    ctx.beginPath();ctx.moveTo(0,0);
    for(let d=0;d<=330;d+=d<4?.4:d<reach?3:30)ctx.lineTo(d,swell(d,wide*k,reach));
    for(let d=330;d>=0;d-=d<=4?.4:d<=reach?3:30)ctx.lineTo(d,-swell(d,wide*k,reach));
    ctx.fillStyle=fill;ctx.fill();
  };
  for(const [k,fill] of [[1.16,'#ffd8ea1c'],[1.1,'#f8b8d450'],[1.03,'#fbc6de70'],[.97,'#ffe2f0a0'],[.9,'#fff4f9f4'],[.86,'#ffffff']] as const){ctx.globalAlpha=k>1?power:power**2;shape(k,fill)}
  if(power<.98){ctx.globalAlpha=power*(1-power);shape(.95,'#ff9cc4')}
  ctx.restore();
}
/** What of it can hit: narrow lanes side by side that never leave the white */
function core({x,y,a,wide,reach,power}:Flood,ink:Ink){
  if(power<.7)return;
  for(let o=-Math.floor(wide*.86/8)*8+8;o<wide*.86-7;o+=8){
    let d=6;
    while(d<reach&&swell(d,wide*.86,reach)<Math.abs(o)+10)d+=4;
    if(d<reach)ink(216,x+d*cs(a)-o*sn(a),y+d*sn(a)+o*cs(a),(320-d)*cs(a),(320-d)*sn(a),1,2);
  }
}
/** The hairline that runs ahead of a beam, reaching out ten units a frame */
const hairline=(x:number,y:number,a:number,age:number,ink:Ink)=>{const n=Math.min(330,10*age);ink(146,x,y,n*cs(a),n*sn(a),.75,.3)};
const veil=(ctx:CanvasRenderingContext2D,a:number)=>{if(a>0){ctx.fillStyle='#fff';ctx.globalAlpha=a;ctx.fillRect(0,0,192,224);ctx.globalAlpha=1}};

// 恋符「マスタースパーク」 and 恋心「ダブルスパーク」. A great beam every eight seconds, the
// first straight down and the rest at the player as she takes aim. Hard and
// Lunatic split it in two. Rings of stars pour out without a pause, one half of
// each ring slow and steady, the other quick and gathering speed.
function spark(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),stops=[[[57.5,47],[76,46],[97,38],[111,49]],[[66,37],[86.5,42],[100,28],[119,37.5]],
    [[57,53],[77,48],[97,50],[111,40]],[[56,62],[75,56],[94,49],[109,41]]][d];
  const boss=(f:number):Point=>{
    const k=Math.min(3,Math.max(0,Math.floor((f-204)/247)+1)),[x,y]=stops[Math.max(0,k-1)],[u,v]=stops[k],s=k?ease((f-204-247*(k-1))/34):0;
    return {x:x+(u-x)*s,y:y+(v-y)*s};
  };
  const [ways,every]=[[10,30],[11,12],[13,12],[15,12]][d],r=dice(900+no);
  for(let k=0,t=61;t<end;t=61+every*++k){
    const p=boss(t),c=180+cycle[k%6];
    b.ring(t,p.x,p.y,ways,r()*tau,c,1);
    b.ring(t,p.x,p.y,ways,r()*tau,c,[{v:2,a:.026,d:46},{v:3.2}]);
  }
  const beams=(f:number):Flood[]=>{
    const k=Math.floor((f-8)/247),age=f-8-247*k;
    if(k<0||age>178)return [];
    const start=8+247*k,p=boss(f),q=boss(start),aim=k?toward(q,lane(start)):tau/4;
    const power=age<24?0:age<48?.3+.7*((age-24)/24)**2:clip((180-age)/22),grown=clip((age-20)/28);
    return (d>1?[-11,11]:[0]).map(w=>({...p,a:aim+w*rad,wide:51*(age<50?.35+.65*grown:1),reach:140,power}));
  };
  const visit=(f:number,ink:Ink)=>{
    const age=f-8-247*Math.floor((f-8)/247);
    for(const beam of beams(f)){if(age<34)hairline(beam.x,beam.y,beam.a,age,ink);core(beam,ink)}
    b.visit(f,ink);
    const p=boss(f),k=Math.round((f-61)/every),near=f-61-k*every,c=cycle[Math.max(0,k)%6];
    if(f>=54)ink(430+(c===4?0:c===2?1:c),p.x,p.y,1,0,.95*clip((f-54)/4)*(d?1:clip((near+6)/3)*clip((9-near)/4)),d?1:.95);
  };
  const back=(ctx:CanvasRenderingContext2D,f:number)=>{
    const age=(f-8)%247;
    veil(ctx,f<8?0:.13*clip(age/8)*clip((90-age)/30));
    for(const beam of beams(f))flood(ctx,beam);
  };
  return {visit:spun(visit),boss,back};
}

// 光符「アースライトレイ」 and 光撃「シュート・ザ・ムーン」. Familiars drop to the lower edge in
// rows, settle one after another and send a beam straight up. Rows run left to
// right in blue and back in red, with more of them as time goes on,
// and the later ones lean at random by a few degrees. Easy and
// Normal: two spirals of small stars at a time, mirror images either side of the
// player, their speed falling along the arm. Hard and Lunatic: five-way fans.
// Row: frame of its first beam, first column, step to the next, how many
const rows:[number,number,number,number][][]=[
  [[175,16,40,5],[289,168,-40,5],[416,15,32.6,6],[539,168,-32.6,6],[663,19,26,7],[788,165,-25.8,7]],
  [[174,2,40,5],[289,173,-40,5],[412,19,32,6],[539,186,-32.4,6],[663,14,27,7],[792,169,-27,7]],
  [[174,4,40,5],[221,165,-39.7,5],[269,12,31.6,6],[316,165,-31.4,6],[364,2,27.5,7],[412,186,-26,7],[462,2,27,8],
    [517,187,-25,8],[576,12,24.2,8],[622,192,-24.5,8],[681,15,26.8,7],[736,189,-26.8,7],[789,10,25.2,8]],
  [[175,21,40,5],[200,167,-40,5],[236,23,31.5,6],[271,177,-32,6],[306,5,29,7],[338,185,-27,7],[376,9,27,7],[414,191,-25,8],
    [449,8,25.5,8],[485,174,-25,7],[512,23,27,7],[569,183,-26,7],[606,13,26.5,7],[645,175,-25,7],[688,23,27,7],[722,166,-26.5,7],[758,0,27,8],[800,185,-26,7]],
];
const walks=[
  [[0,96,64],[118,115.5,66.5],[262,101,54],[406,83.5,65],[550,100,76],[622,90,73],[694,80,72],[766,98,68]],
  [[0,96,64],[118,77.5,70],[262,92.5,60],[406,110.5,71.5],[550,93,62],[622,103,58],[694,113,56],[766,95,49]],
  [[0,96,64],[88,75,69],[188,88,57],[238,75,45],[298,92,47],[348,79,60],[390,65,69],[438,79,61],[494,66,67],[558,76,61],[618,60,58],[728,97,47],[788,76,39],[820,68,46]],
  [[0,96,64],[88,80,52],[168,67,51],[208,77,54],[248,64,57],[288,78,55],[328,66,60],[362,75,50],[398,66,49],[448,87,39],[488,88,51],[548,95,51],[588,80,50],[628,93,55],[668,81,51],[708,94,51],[768,89,63]],
];
function moonshot(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),boss=route(walks[d],[40,40,34,32][d]);
  const column=(on:number,x:number,red:boolean,lean=0)=>{
    if(x<0||x>192)return;
    const slant=234*Math.tan(lean*rad);
    const from=boss(on-65),tint=red?0:1,fall=(t:number)=>Math.min(158,.657*t+.0755*t*t)/158;
    b.span(on-65,on+36,(age,ink)=>{
      const u=fall(age),y=from.y+(222-from.y)*u,px=from.x+(x-from.x)*u,dx=x-from.x,dy=222-from.y,n=Math.hypot(dx,dy);
      if(u<1)for(let i=7;i>0;i--)ink(80+tint,px-dx/n*i*4.2*u,y-dy/n*i*4.2*u,0,0,.5*(1-i/8),.36-.035*i);
      ink(age>48?440+tint:420+tint,px,y,1,0,clip(age/4)*clip((101-age)/5),age>48?1.05:1);
      const q=age-65;
      if(q>-17&&q<0)ink(140+tint,x,224,slant,-234,.32+.1*sn(q*2.3),.32);
      // It opens from below and closes evenly
      if(q>=0){const h=clip((q+3)/6);if(h<1)ink(140+tint,x,224,slant,-234,.45,.4);ink(140+tint,x,224,slant*h,-234*h,.96,1.45*clip((q+2)/5)*clip((35-q)/11))}
    });
  };
  const r=dice(940+no);
  [15,31,159,175].forEach((x,i)=>column(68,x,i%3===0));
  rows[d].forEach(([t,x,step,n],k)=>{for(let j=0;j<n;j++)column(t+(d<2?4:3.8)*j,x+step*j,k%2===1,(r()*2-1)*(d<2?Math.max(0,1.6*k-1.4):Math.min(5,.9*k)))});
  const orb=(t:number)=>b.span(t-3,t+5,(age,ink)=>{const p=boss(t-3+age);ink(435,p.x,p.y,1,0,.9*clip((age+1)/3)*clip((8-age)/3),.55)});
  if(d>1)for(let t=47.9;t<end;t+=10){
    const p=boss(t),aim=toward(p,lane(t));
    orb(t);
    for(let j=-2;j<=2;j++)for(const v of [.75,1,1.5])b.fire(t,p.x,p.y,aim+j*30*rad,175,v);
  }else for(let t=48;t<end;t+=72){
    const [count,step]=d?[32,9]:[28,360/28];
    for(const side of [1,-1]){
      const s=side>0?t:t+10,p=boss(s),back=toward(p,lane(s))+tau/2;
      orb(s);
      for(let i=0;i<count;i++)for(const v of [.09,.065])b.fire(s,p.x,p.y,back+side*(60+i*step)*rad,175,(39-i)*v);
    }
    if(d)for(let k=0;k<4;k++){
      const s=t+39+8*k,p=boss(s),aim=toward(p,lane(s));
      orb(s);
      for(const w of [-6.5,0,6.5])for(const v of [2.2,1.8,1.4])b.fire(s,p.x,p.y,aim+w*rad,175,v);
    }
  }
  return {visit:spun(b.visit.bind(b)),boss};
}

// 魔砲「ファイナルスパーク」 and 「ファイナルマスタースパーク」. The greatest beam: she takes
// aim along a hairline, then the beam opens and turns by some fifty degrees; the
// first one opens upwards, away from the player. Meanwhile eight streams of stars, red and blue in turn, wind
// round her. Each star glides to a halt on a circle, rests there for some
// three seconds and leaves at an eighth of a turn from its spoke, so that the
// circle unravels: into open arms or, as the winding changes hands from one
// cast to the next, into close ripples.
function finalSpark(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),n=d-1,period=[246,226,211][n],solid=[126,107,92][n],every=[3,2.625,2.5][n];
  const stops=[[[113.3,54],[22,25.5],[42,23.5],[129.5,62]],[[115.5,61],[20.5,28.5],[41,32.5],[116.5,65.5]],[[116,61.5],[32,24],[44.5,37.5],[118.5,64]]][n];
  const leave=[[0,220,492,722],[0,218,456,674],[0,201,432,630]][n],glide=[40,36,34][n];
  const boss=(f:number):Point=>{
    let k=3;
    while(k&&f<leave[k])k--;
    const [x,y]=stops[Math.max(0,k-1)],[u,v]=stops[k],s=k?ease((f-leave[k])/glide):0;
    return {x:x+(u-x)*s,y:y+(v-y)*s};
  };
  const r=dice(980+no);
  for(let k=0;36+period*k<end;k++){
    const start=39+period*k,hand=k%2?1:-1,a=r()*45*rad;
    for(let i=0;i*every<[176,176,166][n];i++){
      const t=start+i*every,p=boss(t),w=a+hand*1.5*i*every*rad;
      for(let j=0;j<8;j++)
        b.fire(t,p.x,p.y,w+j*tau/8,180+i%2,[{v:2.32,a:-2.32/33,d:33},{v:0,d:103},{v:0,a:.032,d:100,turn:-tau/8},{v:3.2}]);
    }
  }
  const from=[[-49,104,-6,153],[-62,105,-12,158],[-62,120,-21,155]][n],sweep=[-1,-1,1,-1];
  const beam=(f:number):Flood|null=>{
    const k=Math.floor((f-36)/period),age=f-36-period*k;
    if(k<0||age>54+solid)return null;
    const start=36+period*k,a=(from[k%4]+sweep[k%4]*54*clip((age-34)/(solid+4)))*rad;
    const power=age<22?0:age<42?.25+.75*((age-22)/20)**2:clip((54+solid-age)/15);
    return {...boss(f),a,wide:74*(age<46?.4+.6*clip((age-20)/26):1),reach:80,power};
  };
  const visit=(f:number,ink:Ink)=>{
    const q=beam(f),age=(f-36)%period;
    if(q){if(f>=36&&age<30)hairline(q.x,q.y,q.a,age,ink);core(q,ink)}
    b.visit(f,ink);
    const p=boss(f);
    if(f>=33&&age<180)ink(431-Math.floor(Math.max(0,age)/5)%2,p.x,p.y,1,0,.95*clip((age<0?f-32:age+3)/5)*clip((180-age)/5),.98);
  };
  const back=(ctx:CanvasRenderingContext2D,f:number)=>{
    const age=(f-36)%period,q=beam(f);
    veil(ctx,f<36?0:.13*clip(age/8)*clip((75-age)/25));
    if(q)flood(ctx,q);
  };
  return {visit:spun(visit),boss,back};
}

// 「ブレイジングスター」. Marisa rides her own Master Spark down the field, now on the
// right, now on the left. She gathers speed as she comes and lets a light fall
// every four frames, blue and red in turn. Each light opens into a ring of lights
// and then of great stars, four more of them after every second ride. The stars
// halt and rest for three seconds, then leave at an eighth of a turn from their
// spoke. The rides follow one another without a pause until time runs out.
const rides=[[103.6,.265],[23,-.02],[119,.216],[71.5,-.165],[132,.19],[22.5,-.01],[170,.01],[61,-.108],[160,.04],[57,-.075],[137.5,.09]];
function blazing(no:number,end:number):Scene{
  const b=new Barrage(end),r=dice(760+no),every=95,first=61.8,last=1027;
  const down=(s:number)=>s<-9.4?-11:28+8.25*s+.4375*s*s;                         // her height, s frames after the first light in view
  const lights:{t:number,x:number,y:number,a:number,ways:number,c:number}[]=[];
  for(let k=0;first+every*k<end;k++){
    const [x,m]=rides[k%rides.length],ways=4+4*(k>>1);
    for(let j=-2;j<6;j++){
      const t=first+every*k+4*j,y=down(4*j),a=r()*tau,c=j%2?0:1;
      if(t>last)break;
      lights.push({t,x:x+m*y,y,a,ways,c});
      for(let i=0;i<ways;i++){
        const w=a+i*tau/ways;
        b.fire(t+13,x+m*y+16*cs(w),y+16*sn(w),w,180+c,[{v:2.5,a:-2.5/33,d:33},{v:0,d:93},{v:0,a:.032,d:100,turn:-tau/8},{v:3.2}]);
      }
    }
  }
  const ride=(f:number)=>{const k=Math.max(0,Math.floor((f-first+26)/every));return {s:f-first-every*k,x:rides[k%rides.length][0],m:rides[k%rides.length][1]}};
  // Half the breadth of the spark, how far its tip runs ahead of her, and its strength
  const breadth:[number,number][]=[[-25,.5],[-14,1.3],[-12,7],[-8,19],[-4,31],[0,43],[4,51],[8,62],[14,77],[20,88]];
  const wide=(s:number)=>{for(let i=1;i<breadth.length;i++){const [a,u]=breadth[i-1],[c,v]=breadth[i];if(s<c)return u+(v-u)*Math.max(0,s-a)/(c-a)}return 88};
  const spark=(f:number)=>{
    const {s,x,m}=ride(f),tip=s<-13?64+5.5*(s+14):down(s)+109+3*Math.min(0,s),l=Math.hypot(1,m);
    return {x:x-70*m,y:-70,a:Math.atan2(1,m),wide:wide(s),long:(tip+70)*l,power:s<-25?0:clip((42-s)/13)*clip(last+1-f)};
  };
  const taper=(d:number,long:number,w:number)=>{const g=clip((long-d)/90);return w*Math.sqrt(g*(2-g))};
  const boss=(f:number):Point=>{const {s,x,m}=ride(f),y=Math.min(260,down(s));return {x:x+m*y,y}};
  const visit=(f:number,ink:Ink)=>{
    const q=spark(f),w=q.wide*.86;
    if(q.power>.7&&w>9)for(let o=-Math.floor(w/8)*8+8;o<w-7;o+=8){
      let d=Math.min(330,q.long);
      while(d>50&&taper(d,q.long,w)<Math.abs(o)+8)d-=4;
      if(d>50)ink(216,q.x-o*sn(q.a),q.y+o*cs(q.a),d*cs(q.a),d*sn(q.a),1,2);
    }
    b.visit(f,ink);
    // A light flares up, draws together and parts into its ring
    for(const p of lights){
      const u=f-p.t;
      if(u<0||u>=13)continue;
      const g=clip((u-4)/9),n=u<4?1:p.ways,size=u<3?1.32-.11*u:.99-.36*g;
      for(let i=0;i<n;i++){const w=p.a+i*tau/p.ways;ink(430+p.c,p.x+16*g*cs(w),p.y+16*g*sn(w),1,0,(n>1?.72-.014*n:.8)*clip((u+1)/4),size)}
    }
  };
  const back=(ctx:CanvasRenderingContext2D,f:number)=>{
    const q=spark(f);
    if(q.power<=0)return;
    ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);
    for(const [k,fill] of [[1.16,'#ffd8ea1c'],[1.1,'#f8b8d450'],[1.03,'#fbc6de70'],[.97,'#ffe2f0a0'],[.9,'#fff4f9f4'],[.86,'#ffffff']] as const){
      const n=Math.min(340,q.long);
      ctx.globalAlpha=k>1?q.power:q.power**2;ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(0,-taper(0,q.long,q.wide*k));
      for(let d=0;d<=n;d+=3)ctx.lineTo(d,-taper(d,q.long,q.wide*k));
      ctx.lineTo(n,0);
      for(let d=n;d>=0;d-=3)ctx.lineTo(d,taper(d,q.long,q.wide*k));
      ctx.fill();
    }
    if(q.power<.98){ctx.globalAlpha=q.power*(1-q.power);ctx.fillStyle='#ff9cc4';ctx.fillRect(0,-q.wide*.95,340,q.wide*1.9)}
    ctx.restore();
  };
  return {visit:spun(visit),boss,back,hidden:f=>{const {s}=ride(f);return s<-10||s>14||f>last}};
}

export const magic:Table=[
  [[78,79,80,81],(no,d,end)=>milkyWay(no,d,end)],
  [[82,83,84,85],(no,d,end)=>stardust(no,d,end)],
  [[86,87,88,89],(no,d,end)=>typhoon(no,d,end)],
  [[90,91,92,93],(no,d,end)=>spark(no,d,end)],
  [[94,95,96,97],(no,d,end)=>moonshot(no,d,end)],
  [[98,99,100],(no,d,end)=>finalSpark(no,d,end)],
  [[216],(no,_,end)=>blazing(no,end)],
];

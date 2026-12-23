import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,ease,lane,rad,route,toward,type Point,type Step} from '../../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

type Pen=CanvasRenderingContext2D;
/** A square border of lightning, half as wide as r */
function border(ctx:Pen,x:number,y:number,r:number,f:number,color:string,seed:number,alpha=1,core='#f2ecff'){
  const tick=Math.floor(f/2),roll=dice(seed*7919+tick*31);
  ctx.save();ctx.translate(x,y);ctx.globalAlpha*=alpha;ctx.lineJoin='bevel';
  ctx.beginPath();
  for(let side=0;side<4;side++)for(let j=0;j<18;j++){
    const s=(j/9-1)*r,d=r+roll.span(-2.2,2.2),a=side*tau/4;
    ctx.lineTo(d*cs(a)-s*sn(a),d*sn(a)+s*cs(a));
  }
  ctx.closePath();
  ctx.strokeStyle=color+'58';ctx.lineWidth=4.4;ctx.stroke();
  ctx.strokeStyle=core;ctx.lineWidth=1.5;ctx.stroke();
  ctx.restore();
}

// 夢符「二重結界」, 夢境「二重大結界」. Two square borders round Reimu. Whatever reaches the
// inner one leaps out to the outer one on the same ray and comes back, and from the inner one it
// leaps to the outer one again and flies off. Two arms turn 4° a frame, the cards in groups of
// red and slower white. From Normal on there are volleys at the player with strays around them.
function double(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,30),x=96,y=104,open=44.9,roll=dice(no*101);
  const [inner,outer]=d<2?[35,68]:[40,79],back=inner-4;
  const send=(t:number,a:number,id:number,v:number)=>{
    const u=cs(a),w=sn(a),p=Math.max(Math.abs(u),Math.abs(w)),far=outer/p;
    const t1=t+inner/p/v,t2=t1+(outer-back)/p/v;
    b.fire(t,x,y,a,id,v,1,3,t1-t);
    b.fire(t1,x+far*u,y+far*w,a+tau/2,id,v,1,1,t2-t1);
    b.fire(t2,x+far*u,y+far*w,a,id,v,1,1);
  };
  for(let j=0;open+j/2<end;j++){
    const t=open+j/2,phase=(((t-open-2.9)%7.15)+7.15)%7.15,slow=phase<2.6;
    for(const s of [0,1])send(t,(4*(t-open)+180*s)*rad,slow?156:150,slow?1.088:1.2);
  }
  const period=[0,45,35,30][d],strays=[0,2,3.5,5][d],width=[0,80,145,205][d];
  if(period)for(let s=245.4;s<end;s+=period){
    const aim=toward({x,y},lane(s));
    for(let j=0;j<11;j++){
      send(s+j*1.5,aim,156,2.1);
      for(let i=0;i<strays+(j%2?-.5:.5)*(strays%1?1:0);i++)send(s+j*1.5+.5*(i%3),aim+width*roll.span(-1,1)*Math.sqrt(roll.span(.55,1))*rad,156,2.1);
    }
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y}),back(ctx,f){
    const g=clip((f-12)/40);
    if(!g)return;
    for(const r of [d<2?36:41.5,d<2?70:81])border(ctx,x,y,r*g+3*(1-g),f,'#8a78ff',r|0,clip((f-6)/14));
  }};
}

/** Petals drawn in from all round for 34 frames, then a red ball of light that swells with the burst at age 0 */
function gather(ctx:Pen,x:number,y:number,age:number,seed:number,over=false){
  if(age< -40||age>27)return;
  ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
  const disc=(r:number,stops:[number,string][],alpha:number)=>{
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    for(const [at,c] of stops)g.addColorStop(at,c);
    ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fill();
  };
  if(over){
    // The light lies over the first rings while the cards pour out
    if(age> -3){
      ctx.globalCompositeOperation='source-over';
      const show=clip((age+3)/4)*clip((21-age)/9);
      disc(23+clip(age/14)*12,[[0,'#ffd0c4'],[.3,'#f79a94e0'],[.72,'#f08c88b8'],[1,'#e8787800']],.85*show);
      disc(7,[[0,'#ffe6d8'],[1,'#ffb0a000']],.8*show);
    }
  }else if(age< -3){
    const q=clip((age+40)/35),far=15+112*(1-q**1.7),show=clip((age+40)/7)*clip((-3-age)/4),hole=clip((-22-age)/14);
    disc(far*1.05,[[0,hole>.02?'#d87a9c00':'#ffe4fc'],[Math.max(.05,.55*hole),hole>.02?'#d87a9c20':'#f4b0cc'],[.5+.26*hole,'#c8688fd8'],[.85,'#93426490'],[1,'#70304800']],.9*show);
    const roll=dice(seed*977+5);
    for(let i=0;i<280;i++){
      const a=roll()*tau+age*.022,r=far*(.12+.88*Math.sqrt(roll()))*(.66+.34*roll())+20*hole,w=roll.span(2,5.6),pale=roll();
      ctx.globalAlpha=show*roll.span(.22,.62);ctx.fillStyle=pale<.4?'#ffdcec':pale<.85?'#ec90b4':'#9a7cf0';
      ctx.beginPath();ctx.ellipse(r*cs(a),r*sn(a),w,w*.6,a*3+age*.15,0,tau);ctx.fill();
    }
  }
  if(!over&&age> -4){
    const r=27+14*clip(age/12),show=clip((age+4)/2)*clip((27-age)/8);
    disc(r*1.2,[[0,'#ff8c8c'],[.6,'#f05058d0'],[.82,'#c0202c90'],[1,'#80101800']],.85*show);
    disc(r*.62,[[0,'#ffe8e0'],[.45,'#ffc4b8c0'],[1,'#ff888000']],.8*show*clip((14-age)/12));
  }
  ctx.restore();
}

// 霊符「夢想封印　散」, 散霊「夢想封印　寂」. Every 92 frames four rings of white cards of
// different speeds leave at once, one card in line with the player. For the next twenty frames
// balls and red cards scatter from the same spot, and Reimu glides to the next one.
const scattered=[
  [[97,63],[134,49],[101,26],[141,36],[113,62],[143,39],[103,43],[142,33],[105,47],[140,42]],
  [[97,63],[137,58],[171,37],[134,51],[104,26],[144,33],[101,33],[142,39],[105,27],[140,42]],
  [[97,63],[137,59],[104,35],[136,60],[97,58],[126,33],[86,37],[121,59],[81,47],[118,40]],
  [[97,63],[128,36],[92,54],[128,37],[91,45],[120,30],[156,40],[118,32],[153,47],[116,40]],
];
function scatter(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),spots=scattered[d],roll=dice(no*211),every=92;
  const n=[20,32,36,40][d],slow=1.35+.25*d,step=[.55,.8,1.05,1.28][d];
  const balls=[52,104,156,216][d],cards=[41,98,184,279][d];
  // White balls keep their speed to the edge. The slow ones are still about when the next ring opens.
  for(let k=0;k*every+16<end;k++){
    const t=k*every+16.9,[x,y]=spots[k];
    for(let i=0;i<balls;i++)b.fire(t+1+20.5*(i+roll())/balls,x,y,roll()*tau,380,roll.span(.8,5),1,2);
  }
  // Cards are drawn over the balls
  for(let k=0;k*every+16<end;k++){
    const t=k*every+16.9,[x,y]=spots[k],aim=toward({x,y},lane(t));
    for(let j=0;j<4;j++)b.ring(t,x,y,n,aim,156,slow+j*step);
    for(let i=0;i<cards;i++)b.fire(t+1+20.5*(i+roll())/cards,x,y,roll()*tau,150,roll.span(1,5),1,2);
  }
  const burst=(ctx:Pen,f:number,over:boolean)=>{
    const k=Math.max(0,Math.round((f-10)/every)),spot=spots[k];
    if(spot&&k*every+16<end)gather(ctx,spot[0],spot[1],f-16.9-k*every,k,over);
  };
  return {visit:b.visit.bind(b),boss(f){
    const k=Math.max(0,Math.floor(f/every)),u=1-clip((f-k*every-33)/50),[x,y]=spots[k],[p,q]=spots[k+1]??spots[k],s=1-u**3;
    return {x:x+(p-x)*s,y:y+(q-y)*s};
  },back:(ctx,f)=>burst(ctx,f,false),front:(ctx,f)=>burst(ctx,f,true)};
}

// 神技「八方鬼縛陣」, 「八方龍殺陣」. Eight spokes of cards stand still, then swing 22.5° to either
// side. On each spoke a card bursts into five at a fixed distance, and the four outer ones turn
// once more by the same angle. In every cycle a wheel of glowing balls opens upwards and rings of
// sixty pearls come to rest, become cards one after the other and drift off.
function eight(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,60),x=96,y=64,roll=dice(no*307);
  const [reach,step,v0,t1,v1,t2,v2,bend]=[
    [48.5,20.3,2.97,13.67,2.54,29.85,2,19.6],[48,20.3,2.67,14.37,2.53,30.69,2,19.5],
    [51.9,60,5.84,7.64,4.81,18.12,4.4,60],[52.2,60,5.86,7.67,4.82,18.21,4.4,60]][d];
  const gap=[6,6,5,4][d],quiet=[20,20,30,30][d],base=d<2?11.25:22.5,way=d<2?1:-1,near=reach-v0*t1;
  for(let k=0;k*gap<end;k++){
    const t=k*gap,m=((k-quiet)%80+80)%80,swing=k<quiet?0:(m<20?m:m<60?40-m:m-80)*1.125*way;
    for(let j=0;j<8;j++){
      const a=(base+45*j+swing)*rad,px=x+near*cs(a),py=y+near*sn(a);
      for(let l=-2;l<=2;l++){
        const id=d>1&&Math.abs(l)===1?155:150;
        if(!l)b.fire(t,px,py,a,id,[{v:v0,d:t1},{v:v1,d:t2-t1},{v:v2}]);
        else b.fire(t+t1,x+reach*cs(a),y+reach*sn(a),a+l*step*rad,id,[{v:v1,d:t2-t1},{v:v2,turn:l*bend*rad}],1,1);
      }
    }
  }
  const period=[103,103,88,58][d],rings=[1,6,6,6][d],first=[190,140,139,131][d],apart=[0,10,8,2.4][d];
  for(let c=0;c*period+110<end;c++){
    // The balls fly straight for 35 frames, then those at the sides wheel round and drop
    for(let i=0;i<24;i++){
      const a=25-10*i,right=a>-90,down=right?90-a:-270-a,t=c*period+113.6+i/2;
      if(Math.abs(down)>140){b.fire(t,x,y,a*rad,400,1.88,1,3,34);continue}
      const n=Math.ceil(Math.abs(down)/11),steps:Step[]=[{v:1.88,d:35}];
      for(let j=0;j<n;j++)steps.push({v:1.95,turn:down/n*rad,d:2});
      steps[steps.length-1]={v:1.95,turn:down/n*rad};
      b.fire(t,x,y,a*rad,400,steps);
    }
    for(let h=0;h<rings;h++){
      const t=c*period+first+h*apart,r=rings>1?92.5-6.6*h:59.5,start=roll()*6;
      for(let j=0;j<60;j++){
        const a=(start+6*j)*rad,off=1-Math.abs(((start+6*j-90)%180+180)%180/90-1);
        // They turn at the foot and the head of the ring first
        const turn=[60,52,55,57][d]+20*off,go=turn+27+roll()*6,v=roll.span(1,2.2);
        b.fire(t,x,y,a,6,[{v:r/13,a:-r/338,d:26},{v:0}],.62,3,turn);
        b.fire(t+turn,x+r*cs(a),y+r*sn(a),a,410,[{v:0,d:go-turn}],1,1,go-turn);
        b.fire(t+go,x+r*cs(a),y+r*sn(a),a,150,[{v:0,a:.045,d:v/.045},{v}],1,1);
      }
    }
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y})};
}

// 回霊「夢想封印　侘」. Nine yin-yang orbs circle Reimu and fire trains of five cards along the
// tangent. A train brakes, its cards turn into balls, wait, and set out for the player as red
// cards; they stop once more and leave as purple ones that no longer brake. From Normal on every
// row is five cards wide and Reimu sends out a ring of great balls every 30 frames.
const strolls=[
  [],
  [[94,64],[84,54],[70,50],[60,40],[70,48],[56,46],[68,36],[56,42],[68,36],[84,38],[96,46],[108,38],[124,40],[136,46],[124,42],[138,38],[124,40],[108,40],[94,44],[80,38],[66,42],[52,34],[66,38],[54,44],[68,40],[80,48],[94,44]],
  [[94,64],[82,58],[68,52],[54,48],[64,40],[50,42],[62,34],[76,40],[88,50],[98,40],[110,32],[126,34],[142,38],[126,38],[112,44],[100,36],[86,42],[70,40],[54,40],[66,50],[52,44],[68,44],[82,40],[96,42],[110,38],[124,40],[138,32]],
  [[96,64],[82,58],[96,50],[82,48],[70,38],[54,40],[70,42],[82,34],[94,42],[106,34],[120,38],[136,40],[124,50],[136,40],[122,40],[108,44],[92,42],[78,42],[62,38],[74,46],[60,40],[72,32],[86,36],[98,44],[110,38],[126,36],[140,42]],
];
const quietWalk=[[0,96,64],[84,75,57],[122,53,56],[162,65,45],[200,61,41],[240,58,41],[300,77,53],[330,92,50],[370,114,46],[420,134,43],[450,125,42],[520,122,45],[552,130,50],[590,112,45],[625,97,40],[652,80,43],[700,66,46],[745,82,40],[790,98,44],[830,110,40]];
// Waves: first frame, place of the first orb and step to the next in degrees, side of the tangent, frames between orbs,
// number of trains if not all nine
const wheels=[
  [120,29,27.5,-1,3],[219,-8,61,1,3],[318,33,20,-1,3],[411,5,56,1,3],[503,12,52,1,3],[577,48,24,-1,3],[641,303,62,1,3],[714,309,60,1,3],[779,153,26,-1,3],
];
const slowWheels=[
  [82,245,-19,-1,10,6],[203,350,123,1,6.3],[283,238,-19,-1,10],[385,12,67,1,8],[455,351,57,1,8],[520,160,-19,-1,8,7],[620,12,67,1,8],[688,348,123,1,6.3],[745,238,-19,-1,10],
];
function lonely(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,20),across=d?2:0,slow=d>1;
  const spots=strolls[d],boss=d?(f:number)=>{
    const s=Math.max(0,f-46),k=Math.min(spots.length-2,Math.floor(s/30)),u=ease((s-30*k-1)/27);
    return {x:spots[k][0]+(spots[k+1][0]-spots[k][0])*u,y:spots[k][1]+(spots[k+1][1]-spots[k][1])*u};
  }:route(quietWalk,34);
  const waves=slow?slowWheels:wheels;
  const steps=(way:number,pause:number):Step[]=>[{v:way/12,a:-way/288,d:24},{v:0,d:pause}];
  // One card or ball through its three flights
  const send=(t:number,x:number,y:number,a:number,way:number)=>{
    b.fire(t,x,y,a,156,steps(way,3),1,2,27);
    let px=x+way*cs(a),py=y+way*sn(a);
    b.fire(t+27,px,py,a,6,0,1,1,21);b.fire(t+48,px,py,a,0,0,1,0,9);
    if(px< -8||px>200||py< -8)return;
    a=toward({x:px,y:py},lane(t+57));
    b.fire(t+57,px,py,a,150,steps(62,3),1,1,27);
    px+=62*cs(a);py+=62*sn(a);
    b.fire(t+84,px,py,a,0,0,1,1,22);b.fire(t+106,px,py,a,4,0,1,0,8);
    b.fire(t+114,px,py,toward({x:px,y:py},lane(t+114)),154,2,1,1);
  };
  const orbs:number[][]=[[40,waves[0][1]-waves[0][2]*(waves[0][0]-40)/waves[0][4]/3]];
  for(const [t0,from,step,side,apart,count=9] of waves){
    orbs.push([t0,from],[t0+9*apart-1,from+(step-40*Math.round(step/40))*(9*apart-1)/apart]);
    for(let k=0;k<count;k++){
      const t=t0+k*apart,a=(from+k*step)*rad,p=boss(t),x=p.x+32*cs(a),y=p.y+32*sn(a);
      if(t<end)for(let i=0;i<5;i++)for(let l=-across;l<=across;l++)send(t,x,y,a+(90*side+3.4*l)*rad,34+15*i);
    }
  }
  // Between two waves the wheel turns on by the shortest way
  for(let i=1;i<orbs.length;i++)orbs[i][1]-=40*Math.round((orbs[i][1]-orbs[i-1][1])/40-(i%2?.6:0));
  b.span(40,end,(age,ink)=>{
    const f=age+40;
    let i=0;
    while(i<orbs.length-2&&orbs[i+1][0]<=f)i++;
    const [t0,a0]=orbs[i],[t1,a1]=orbs[i+1]??orbs[i],a=a0+(a1-a0)*(t1>t0?Math.min(1,(f-t0)/(t1-t0)):0),r=32*clip(age/45),p=boss(f);
    for(let j=0;j<9;j++)ink(390+[0,4,6][j%3],p.x+r*cs((a+40*j)*rad),p.y+r*sn((a+40*j)*rad),1,0,clip(age/8),1.2);
  });
  if(d)for(let j=0;j*30+44.6<end;j++){
    const t=j*30+44.6,p=boss(t-2);
    b.ring(t,p.x,p.y,[0,32,36,48][d],(j*7.3+[0,0,2,3][d])*rad,386,1+.5*d);
    b.span(t-18,t+5,(age,ink)=>{
      const q=boss(t-18+age),h=clip(age/3)*clip((23-age)/5);
      ink(86,q.x,q.y,0,0,.5*h,1.6);ink(86,q.x,q.y,0,0,.9*h,.75);
    });
  }
  return {visit:b.visit.bind(b),boss};
}

// 境界「二重弾幕結界」, 大結界「博麗弾幕結界」. Streams of white and red cards leave the orbs at the
// centre. At the blue border a card leaps out to an unseen border as far off as the field is high
// and comes back on the same ray until it meets the blue one from outside. White starts to turn
// against the clock after a while, red follows with the clock two seconds later.
const flights=[
  [[0,96,112],[100,103,107],[230,119,117],[248,126,120],[268,112,119],[290,100,113],[360,76,95],[458,114,99],[480,122,98],[500,114,94],[540,97,81],[580,79,80],[600,69,80],[640,87,87],[680,84,87],[720,71,78],[760,91,85],[780,99,86],[806,85,93]],
  [[0,96,112],[100,98,110],[240,119,127],[262,115,122],[340,117,113],[362,123,105],[460,109,89],[600,127,99],[620,120,105],[680,115,118],[700,124,125],[722,131,127],[742,121,123],[800,128,112],[822,123,108]],
  [[0,96,112],[100,105,107],[220,117,118],[282,64,101],[362,68,130],[400,79,125],[440,107,131],[462,115,131],[482,115,125],[600,66,113],[722,68,130],[742,79,126],[782,72,142],[822,68,107]],
  [[0,96,112],[100,104,108],[240,119,111],[282,73,88],[400,96,57],[420,89,80],[462,78,75],[482,71,68],[520,89,56],[560,107,52],[602,123,54],[640,105,67],[682,115,71],[722,129,70],[802,113,81]],
];
function barrage(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,70),x=96,y=112.5,near=68.5,far=112,roll=dice(no*401);
  const send=(t:number,px:number,py:number,a:number,id:number,v:number,size=1)=>{
    const u=cs(a),w=sn(a),way=Math.min(((u>0?near:-near)-px)/u,((w>0?near:-near)-py)/w),k=far/near;
    const t1=t+way/v,ex=(px+u*way)*k,ey=(py+w*way)*k,p=Math.max(Math.abs(u),Math.abs(w));
    b.fire(t,x+px,y+py,a,id,v,size,3,t1-t);
    b.fire(t1,x+ex,y+ey,a+tau/2,id,v,size,1,(far-near)/p/v);
  };
  // Direction of the orbs, the fan of each, speed, first turn and turning rate for both colours
  const [white,red]=([
    [[33.3,[0],1.17,207,-.482],[78.9,[0],1.18,260,.516]],
    [[33.6,[0],1.45,207,-.482],[33.6,[-27,27],1.52,260,.518]],
    [[78.9,[-28,28],1.56,207,-.481],[33.6,[-27,27],1.6,260,.516]],
    [[78.9,[-28,28],1.65,207,-.483],[78.9,[-52,0,52],1.75,261,.52]],
  ] as [number,number[],number,number,number][][])[d];
  for(const [id,[from,fan,v,turn,rate]] of [[156,white],[150,red]] as const)
    for(let t=149;t<end;t+=2.5)for(let k=0;k<4;k++){
      const o=(from+90*k+rate*Math.max(0,t-turn))*rad;
      for(const l of fan)send(t,11*cs(o),11*sn(o),o+l*rad,id,v);
    }
  // From Normal on balls stray out of the centre later
  const every=[0,6,4.6,3.6][d];
  if(every)for(let t=385;t<end;t+=every)send(t,0,0,roll()*tau,6,roll.span(1.45,1.75),1.1);
  const boss=route(flights[d],40);
  b.span(56,end,(age,ink)=>{
    const f=age+56,r=13*clip((age-10)/50),a=.5*Math.max(0,f-207);
    ink(85,x,y,0,0,.35*clip(age/20),.55);
    for(let j=0;j<8;j++)ink(f<140?(j%2?390:396):j%2?400:86,x+r*cs((33.5+45*j+(j%2?a:-a))*rad),y+r*sn((33.5+45*j+(j%2?a:-a))*rad),1,0,(f<140||j%2?.9:.6)*clip(age/10),f<140||j%2?1:.42);
  });
  return {visit:b.visit.bind(b),boss,back(ctx,f){
    const g=clip((f-12)/48);
    if(g)border(ctx,x,y,70.5*g,f,'#2018ff',5,clip((f-10)/12),'#4a48ff');
    if(g&&g<.9)border(ctx,x,y,112*g,f,'#8a78ff',9,clip((f-10)/12)*clip((.9-g)*6));
  }};
}

// 神霊「夢想封印　瞬」. Reimu dashes in a straight line and comes back in at the opposite edge until
// she runs out of speed. Every 4 frames she leaves a fan of cards pointing away from the player;
// it comes to rest and flies at the player 116 frames later. After two dashes she turns into a
// ball of fire that rushes at the player and leaves balls of three speeds behind.
type Dash={from:number,till:number,at:(f:number)=>Point};
const wide=224,high=256;
const wrap=(x:number,y:number):Point=>({x:((x+16)%wide+wide)%wide-16,y:((y+16)%high+high)%high-16});
/** A dash known by where and when it ends */
function brake(x:number,y:number,till:number,a:number,angle:number,span:number):Dash{
  return {from:till-span,till,at:f=>{const s=a/2*Math.max(0,till-f)**2;return wrap(x-s*cs(angle*rad),y-s*sn(angle*rad))}};
}
// For each cycle the ends of both dashes, then start, heading and time of the rush
const dashes=[
  [[162,90,93,120,28,249,78,50,49,291],[164,21,500.5,187,194,655,164,152,186,697.5],[183,156,904.5,175,40,1057,190,81,134,1105]],
  [[162,90,93,185,-1,248.5,178,200,195,295],[11,148,499.5,35,60,654.5,24,100,38,697],[84,86,905,88,202,1059,36,198,284,1101.5]],
  [[162,90,93,125,29,248.5,113,58,107,289.5],[126,91,498,139,-20,653.5,158,183,352,697.5],[119,150,903,127,16,1060,88,200,235,1105]],
];
function flash(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,20),n=d-1,runs:Dash[]=[],fires:Dash[]=[];
  const cards=[6,8,8][n],rows=[[20,29.7],[20,29.7],[20,24.9,29.8]][n],speeds=[[1.85,2.9,3.95],[2.1,3.39,4.68],[2.35,3.9,5.45]][n];
  for(const [x1,y1,t1,x2,y2,t2,x3,y3,angle,t3] of dashes[n]){
    runs.push(brake(x1,y1,t1,.1296,202.5,100.5),brake(x2,y2,t2,.12,337.5,125));
    fires.push({from:t3,till:t3+101,at:f=>{const q=Math.max(0,Math.min(101,f-t3)),s=6.1*(q-q*q/202);return wrap(x3+s*cs(angle*rad),y3+s*sn(angle*rad))}});
  }
  const moves=[...runs,...fires].sort((p,q)=>p.from-q.from);
  const boss=(f:number):Point=>{
    let i=0;
    while(i<moves.length-1&&moves[i+1].from<=f)i++;
    const m=moves[i],next=moves[i+1];
    if(f<=m.till||!next)return m.at(f);
    const p=m.at(m.till),q=next.at(next.from),u=ease((f-m.till-2)/Math.min(18,next.from-m.till-3));
    return {x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u};
  };
  for(const [i,m] of runs.entries()){
    for(let t=m.from;t<m.from+(i%2?112:88)&&t<end;t+=4){
      const p=m.at(t),away=toward(lane(t),p);
      for(const r of rows)for(let j=0;j<cards;j++){
        const a=away+(j-(cards-1)/2)*12*rad,x=p.x+r*cs(a),y=p.y+r*sn(a);
        b.fire(t,p.x,p.y,a,156,[{v:2*r/29,a:-2*r/841,d:29},{v:0}],1,4,116);
        b.fire(t+116,x,y,toward({x,y},lane(t+116)),150,1.62,1,1);
      }
    }
    // After-images close up behind her
    b.span(m.from,m.till,(age,ink)=>{
      for(let k=5;k>0;k--){const p=m.at(Math.max(m.from,m.from+age-k*.9));ink(80,p.x,p.y,0,0,.3*clip(age/4)*clip((m.till-m.from-age)/20),.95-k*.06)}
    });
  }
  for(const m of fires){
    for(let t=m.from+2;t<m.till&&t<end;t+=4){
      const p=m.at(t),aim=toward(p,lane(t));
      // Each ball starts as a flame that shrinks for 16 frames
      b.span(t,t+16,(age,ink)=>{ink(400,p.x,p.y,0,0,.95,2.9-1.9*age/16)});
      for(const v of speeds)b.fire(t+7,p.x,p.y,aim,384,v,1,0).show=t+13;
    }
    b.span(m.from,m.till,(age,ink)=>{const p=m.at(m.from+age);ink(80,p.x,p.y,0,0,.9*clip(age/3)*clip((101-age)/14),1.35)});
    // Petals drawn together before the rush
    b.span(m.from-34,m.from+3,(age,ink)=>{
      const p=m.at(m.from),k=clip(age/8)*clip((38-age)/8);
      for(let j=0;j<46;j++){
        const a=j*2.4,r=18+(38+62*((j*.618)%1))*(1-age/37);
        ink(j%3?87:84,p.x+r*cs(a+age*.025),p.y+r*sn(a+age*.025),0,0,.42*k,.45);
      }
    });
  }
  return {visit:b.visit.bind(b),boss};
}

// 「夢想天生」. The orbs circle a Reimu who cannot be touched. In each wave eight of them in turn let
// go a train of sixteen cards along the tangent. It stops, turns into balls, edges towards the
// player as red cards, stops again and strikes as purple ones. Waves follow faster and faster.
// The film pauses six times and shows part of the spell twice; times here are those of the game.
const trains:[number,number,number[]][]=[
  [97,-1,[186,204,225,249,270,297,321,345]],
  [196,1,[183,258,331,33,105,183,258,331]],
  [293,-1,[186,216,243,270,297,318,339,357]],
  [383,1,[-294,-339,24,69,114,165,219,279]],
  [467,1,[81,150,222,291,348,45,108,177]],
  [546,-1,[90,111,129,150,171,189,210,228]],
  [621,1,[-298,-342,21,69,119,177,226,276]],
  [692,1,[318,33,102,168,237,309,21,87]],
  [757,-1,[243,279,318,354,30,63,90,114]],
  [814,-1,[195,213,231,249,273,294,321,348]],
  [870,1,[297,348,39,90,141,201,264,324]],
  [919,1,[231,303,12,81,150,222,300,12]],
  [966,1,[276,324,15,66,123,171,220,270]],
  [1005,-1,[216,246,276,306,333,0,25,50]],
];
function innate(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,60);
  const spots=[[0,96,112],[60,90,104],[120,88,92],[180,90,88],[260,89,99],[300,88,91],[340,80,91],[430,78,101],[520,79,110],[580,78,101],[620,78,96],[690,83,95],[755,79,99],[818,81,113],[880,80,107],[960,79,101],[1000,77,107],[1048,78,121]];
  const boss=route(spots,80);
  for(let k=0;;k++){
    // Past the filmed end the last waves would go on in the same rhythm
    const [t0,side,angles]=k<trains.length?trains[k]:[1005+44*(k-13),trains[10+(k-10)%4][1],trains[10+(k-10)%4][2]] as [number,number,number[]];
    if(t0>=end)break;
    angles.forEach((q,i)=>{
      const t=t0+3*i,o=Math.abs(q)*rad,dir=o+(q<0?-1:side)*tau/4,c=boss(t),x=c.x+32*cs(o),y=c.y+32*sn(o);
      b.span(t-5,t+5,(age,ink)=>{ink(86,x,y,0,0,.85*clip(age/3)*clip((10-age)/4),.8)});
      for(let j=0;j<16;j++){
        const r=45.7+4.4*j;
        b.fire(t,x,y,dir,156,[{v:r/12,a:-r/288,d:24},{v:0}],1,2,28);
        let px=x+r*cs(dir),py=y+r*sn(dir);
        b.fire(t+28,px,py,dir,386,0,.72,1,6);b.fire(t+34,px,py,dir,0,0,1,0,5);
        let a=toward({x:px,y:py},lane(t+39));
        b.fire(t+39,px,py,a,150,[{v:18.5/12,a:-18.5/288,d:24},{v:0}],1,1,28);
        px+=18.5*cs(a);py+=18.5*sn(a);
        b.fire(t+67,px,py,a,0,0,1,1,5);b.fire(t+72,px,py,a,4,0,1,0,5);
        a=toward({x:px,y:py},lane(t+77));
        b.fire(t+77,px,py,a,154,6.3,1,1);
      }
    });
  }
  b.span(38,end,(age,ink)=>{
    const p=boss(age+38),r=32*clip(age/42),turn=age*.045*(1+.4*sn(age*.011));
    ink(81,p.x,p.y,0,0,.3*clip(age/20),1.6);ink(86,p.x,p.y,0,0,.55*clip(age/20),.8);
    for(let j=0;j<9;j++)ink(390+[4,6,0][j%3],p.x+r*cs(turn+j*tau/9),p.y+r*sn(turn+j*tau/9),1,0,.92*clip(age/20),1.2);
  });
  return {visit:b.visit.bind(b),boss};
}

// No. 55–77、215
export const shrine:Table=[
  [[55,56,57,58],double],
  [[59,60,61,62],scatter],
  [[63,64,65,66],eight],
  [[67,68,69,70],lonely],
  [[71,72,73,74],barrage],
  [[75,76,77],flash],
  [[215],innate],
];

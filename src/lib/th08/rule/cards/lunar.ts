import {clip,cs,sn,tau,type Ink} from '../field.ts';
import {Barrage,dice,lane,rad,route,toward,type Step} from '../../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

// Reisen's eyes light up for 50 frames at a time. Every round she has in the air then
// turns transparent and harmless, drifts as the card dictates and flies on afterwards.
const HOLD=50,GHOST=.34;
type Pen=CanvasRenderingContext2D;
/** Red night and the pair of eyes, age counted from the moment they open */
function gaze(ctx:Pen,age:number){
  if(age<0||age>=HOLD)return;
  ctx.save();
  const night=ctx.createRadialGradient(96,112,10,96,112,130);
  night.addColorStop(0,'#a0183090');night.addColorStop(.62,'#a0142c90');night.addColorStop(1,'#4c040e90');
  ctx.fillStyle=night;ctx.fillRect(0,0,192,224);
  // They slide in from the sides, long at first, and shrink to their proper width
  const near=58+14*clip((age-3)/14),far=near-72+34*clip((age-20)/16)+8*clip((age-34)/14),w=near-far;
  ctx.globalAlpha=.95*clip((age-1.5)/9);
  for(const side of [-1,1]){
    ctx.save();ctx.translate(side<0?0:190,121);ctx.scale(side<0?1:-1,1);
    const g=ctx.createLinearGradient(far,0,near,0);
    g.addColorStop(0,'#ff102000');g.addColorStop(.3*clip((40-age)/12)+.02,'#fc1020');g.addColorStop(1,'#ff3a34');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(far,2);
    ctx.quadraticCurveTo(far+w*.2,-12,near-24,-13);ctx.quadraticCurveTo(near-6,-11,near,1);
    ctx.quadraticCurveTo(near-3,11,near-18,14);ctx.quadraticCurveTo(far+w*.25,13,far,2);ctx.fill();
    ctx.strokeStyle='#fff0e8';ctx.lineWidth=2.6;ctx.lineCap='round';ctx.beginPath();
    ctx.moveTo(near-24,-11.4);ctx.quadraticCurveTo(near-14,-11,near-8,-6.6);ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// 幻波「赤眼催眠」 and 散符「真実の月」. The volley between two glances is one tight ring,
// then two rings each of red and blue pairs. In the first card the two rounds of a pair
// belong to a left and a right half, which drift apart at 45 degrees below the horizontal
// whenever the eyes are open. In the second all rounds vanish and creep outwards.
//        start after the eyes close, speed, speed once the eyes have been open, colour
const volley=[[10,1.39,1.4,0],[10.7,1.115,1.125,0],[18,1.12,1.2,1],[21.4,.935,.94,1]];
function halo(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),moon=no>112,r=dice(no*7+3);
  const open=(moon?[28.8,29.3,28.8,28.5]:[27.5,27.8,27.8,28.3])[d];
  const pairs=(moon?[32,44,48,56]:[24,32,48,64])[d],tight=moon?[80,128,130,144][d]:48;
  const drift=moon?.3:[.31,.8,.9,1][d],pace=moon?1:.96;
  const eye=(f:number)=>(((f-open)%105)+105)%105;
  /** Frames of open eyes between s and f */
  const held=(s:number,f:number)=>{const g=(x:number)=>{const k=Math.floor((x-open)/105);return k*HOLD+Math.min(HOLD,x-open-105*k)};return g(f)-g(s)};
  const veil=(f:number)=>{
    const e=eye(f);
    if(f<open||e>=HOLD)return 1;
    return moon?.6*clip((e-37)/13)**1.3:GHOST+.3*clip(1-e/3);
  };
  function band(s:number,n:number,start:number,v:number,after:number,id:number,sides:number[],gap:number){
    const first=open+105*Math.max(0,Math.ceil((s-open)/105)),born=first-s;
    b.span(s,Math.min(end,s+430),(age,ink)=>{
      const f=s+age,off=held(s,f),fly=age-off,a=veil(f)*clip((age+.5)/3);
      if(a<=0)return;
      const q=fly<born?v*fly:v*born+after*(fly-born)+(moon?drift*off:0),z=1.35-.35*clip(age/3);
      for(const side of sides){
        const x=96+(moon?0:side*drift*off*.7071),y=64+(moon?0:drift*off*.7071);
        for(let j=0;j<n;j++){
          const w=start+j*tau/n+side*gap,u=cs(w),t=sn(w);
          ink(id,x+q*u,y+q*t,u,t,a,z);
        }
      }
    });
  }
  for(let s=open-25;s<end;s+=105)band(s,tight,r()*tau,pace,pace,200,moon?[0]:[-1,1],0);
  for(let e=open+HOLD;e<end;e+=105){
    for(const [t,v,w,c] of volley)band(e+t,pairs,r()*tau,v,w,200+c,[-1,1],1.8*rad);
    if(moon&&d)beads(e+20);
  }
  // From Normal up sixteen bright rounds race through the rings. Each leaves a blue ball
  // behind every ten frames. After 150 frames the balls set off outwards, one after another.
  function beads(s:number){
    const w=r()*tau;
    for(let j=0;j<16;j++){
      const a=w+j*tau/16,u=cs(a),v=sn(a);
      b.fire(s,96,64,a,467,2,1.6,2);
      for(let i=0;i<9;i++){
        const q=-1.3+20*i;
        b.fire(s+10*i,96+q*u,64+q*v,a,1,[{v:0,d:150},{v:0,a:.078,d:25.6},{v:2}],1,2);
      }
    }
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:64}),back:(ctx,f)=>gaze(ctx,f<open?-1:eye(f))};
}

// 狂符「幻視調律」 and 視符「狂視調律」. Lamps glide in from both sides and shed a pair of
// rounds every four pixels, one flying straight up and one straight down. On Hard and
// Lunatic a second, slower pair follows every fifteen pixels. The first pair may fall while
// the lamp is still outside the field. While the eyes are open the lamps halt and the rounds
// slide back 30 pixels. Whatever lies beyond one side of the field turns up at the other.
const easyLamps=[[-4,99,6.5],[22,121,6.5],[59,116,-6],[71,112,7.6],[107,123,-6],[121,122,8.4],[143,112],[172,97],[193,112],[227,119],[256,106],[277,121],[304,117],[322,95],[357,107],[376,117],[397,109],[430,127],[446,113],[478,127]];
const fromLeft=new Set([22,71,143,193,256,304,357,397,446]);
function tuning(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*31+5),open=d>1?127.7:127.4;
  const eye=(f:number)=>f<open?-1:(f-open)%100;
  /** Frames of open eyes before f */
  const shut=(f:number)=>{const k=Math.floor((f-open)/100);return f<open?0:k*HOLD+Math.min(HOLD,f-open-100*k)};
  /** From the lamps' own clock back to the frame */
  const frame=(c:number)=>c<open?c:c+HOLD*(Math.floor((c-open)/50)+1);
  const lamps:number[][]=[];
  if(d)for(let k=0;25*k-6<end-shut(end);k++)for(const side of [1,0])
    lamps.push([25*k-(side?3:-6)+r.span(0,15),r.span(96,127),r.span(-8,8),side]);
  else for(const [c,y,q] of easyLamps)lamps.push([c,y,q??r.span(-8,8),fromLeft.has(c)?0:1]);
  const slide=.6;
  for(const [c,y,start,right] of lamps){
    const s=right?-1:1,edge=right?192:0;
    b.span(frame(c-6),frame(c+200),(age,ink)=>{
      const f=frame(c-6)+age,x=edge+s*(f-shut(f)-c);
      if(x>-9&&x<201)ink(right?471:470,x,y,s,0,1,1);
    });
    const shed=(step:number,v:number,first:number)=>{
      for(let q=first;q<200;q+=step){
        const at=c+q+2.3,s0=frame(at);
        if(s0>end)break;
        const back=shut(s0),x0=edge+s*q;
        b.span(s0,s0+400,(age,ink)=>{
          const f=s0+age,off=shut(f)-back,h=v*(age-off),e=eye(f),x=x0-s*slide*off,w=(x%192+192)%192;
          const a=(e>=0&&e<HOLD?GHOST:1)*clip((age+1)/3);
          if(y-h>-6)ink(right?201:200,w,y-h,0,-1,a,1);
          if(y+h<230)ink(right?201:200,w,y+h,0,1,a,1);
        });
      }
    };
    shed(4,1.3,start);
    if(d>1)shed(15,1,start+3);
  }
  return {visit:b.visit.bind(b),boss:strolls[no],back:(ctx,f)=>gaze(ctx,eye(f))};
}
function stroll(start:number,every:number,path:number[][],end=1000){
  const stops=[[0,96,64]];
  for(let k=0;start+k*every<end;k++)stops.push([start+k*every+26,...path[k%path.length]]);
  return route(stops,26);
}
const strolls:Record<number,ReturnType<typeof route>>={
  105:stroll(177,100,[[122,54],[97,45],[70,32]]),106:stroll(177,100,[[117,48],[92,30],[64,44]]),
  107:stroll(177,100,[[125,66],[100,57],[123,68]]),108:stroll(177,100,[[69,51],[96,42],[124,54]]),
  117:stroll(93,100,[[123,51],[145,36],[124,51]]),118:stroll(93,100,[[121,54],[95,51],[123,41]]),119:stroll(93,100,[[126,63],[100,69],[126,60]]),
  109:stroll(175,180,[[68,48],[96,52]]),110:stroll(175,180,[[123,54],[93,45]]),111:stroll(175,180,[[125,57],[94,51]]),112:stroll(175,180,[[125,57],[95,45]]),
};

// 懶符「生神停止」 and 懶惰「生神停止」. Lamps stand in the corners, on Normal in pairs beside
// them and from Hard up in both places. All open one ring together, then the eyes stop
// every round dead in the air. The later rings are faster, and on Hard and Lunatic each
// is followed by eight quick rounds from every lamp, aimed at the player.
const corners=[[8,8],[184,8],[8,216],[184,216]],pairs=[[40,8],[152,8],[40,216],[152,216],[8,40],[184,40],[8,184],[184,184]];
function idling(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*17+1),open=124.8;
  const eye=(f:number)=>f<open?-1:(f-open)%180;
  const lamps=d?d>1?[...pairs,...corners]:pairs:corners,ways=[56,56,48,64][d];
  /** Straight flight at speed v that rests while the eyes are open */
  const halting=(t:number,v:number)=>{
    const out:Step[]=[];
    for(let e=open;e<end;e+=180)if(e>t){out.push({v,d:e-t},{v:0,d:HOLD});t=e+HOLD}
    return [...out,{v}];
  };
  const visit=(f:number,ink:Ink)=>{
    for(const [x,y] of lamps)ink(474,x,y,0,0,clip(f/12+.5),1.05);
    const e=eye(f);
    b.visit(f,e>=0&&e<HOLD?(id,x,y,u,v,a,s)=>ink(id,x,y,u,v,a*GHOST,s):ink);
  };
  for(let k=0,t=28.5;t<end;k++,t=53.7+180*k){
    const v=k?1.2:1,steps=halting(t,v);
    for(const [x,y] of lamps){
      const id=200+(y<112?x<96?3:7:x<96?2:1);
      for(let j=0,w=r()*tau;j<ways;j++)b.fire(t,x,y,w+j*tau/ways,id,steps);
      if(d>1&&k)for(let j=0;j<8;j++){
        const s=t+28.7+5*j;
        b.fire(s,x,y,toward({x,y},lane(s)),id,halting(s,2.2));
      }
    }
  }
  return {visit,boss:strolls[no],back:(ctx,f)=>gaze(ctx,eye(f))};
}

// 月眼「月兎遠隔催眠術」. Lamps race down the left edge and up the right one, about ten frames
// apart, and drop a slow and a fast round into the field at every stop, the first right at
// their start. Open eyes push the fast rounds 30 pixels on in the direction of their lamp and
// the slow ones 30 back. What leaves at the top returns at the bottom and the other way round.
function remote(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*13+2),open=[43.4,42.7,42.7][d-1];
  const quick=[1.6,1.9,2.3][d-1],stop=[10,8.8,8][d-1];
  const eye=(f:number)=>f<open?-1:(f-open)%100;
  const shut=(f:number)=>{const k=Math.floor((f-open)/100);return f<open?0:k*HOLD+Math.min(HOLD,f-open-100*k)};
  const frame=(c:number)=>c<open?c:c+HOLD*(Math.floor((c-open)/50)+1);
  for(let k=0;10.3*k-28<end-shut(end);k++)for(const side of [1,-1]){
    const c=10.3*k-28+(side<0?3:0)+r.span(-2.5,2.5),pace=r.span(2.15,3),x0=side>0?0:192;
    const y=(q:number)=>side>0?q-2:226-q;
    b.span(frame(c-3),frame(c+224/pace+4),(age,ink)=>{
      const f=frame(c-3)+age,q=pace*(f-shut(f)-c);
      ink(481,x0+side*2,y(q),0,side,.95,1);
    });
    for(let j=0;pace*stop*j<222;j++){
      const s0=frame(c+stop*j),back=shut(s0),at=y(pace*stop*j);
      if(s0>end)break;
      for(const v of [.8,quick])b.span(s0,s0+260/v*1.9,(age,ink)=>{
        const f=s0+age,off=shut(f)-back,x=x0+side*(v*(age-off)-6),e=eye(f);
        if(x<-6||x>198)return;
        const h=at+(v===.8?-side:side)*.6*off;
        ink(side>0?201:200,x,(h%224+224)%224,side,0,(e>=0&&e<HOLD?GHOST:1)*clip((age+1)/3),1);
      });
    }
  }
  return {visit:b.visit.bind(b),boss:strolls[no],back:(ctx,f)=>gaze(ctx,eye(f))};
}

// 「幻朧月睨」. The full moon at four times the pace: four rings of pairs, a tight one and a
// star of lamps between two glances. The rings stop for 59 frames and vanish for most of
// them. The lamps leave a lattice of great blue balls, which turn red 92 frames after they
// were dropped and drift outwards from the middle of the lattice on.
const moonStops=[[0,96,64],[92,126,62],[182,102,43],[272,130,30],[362,102,46],[452,134,39],[542,105,50],[632,135,46],[722,104,46],[812,132,44]];
function lunatic(end:number):Scene{
  const b=new Barrage(end),r=dice(209),boss=route(moonStops,30),first=40.3,stay=59.3;
  const star=Array.from({length:12},()=>r()*tau),ripe:number[][]=[];
  const ring=(open:number,lead:number,v:number,n:number,id:number,gap:number)=>{
    const s=open-lead,w=r()*tau,p=boss(s);
    b.span(s,open+stay+50,(age,ink)=>{
      const e=s+age-open,q=v*(age-Math.max(0,Math.min(stay,e))),a=e<0||e>=stay?1:clip((e-42)/17);
      if(a<=0)return;
      for(let j=0;j<n;j++)for(const side of gap?[-1,1]:[0]){
        const k=w+j*tau/n+side*gap,u=cs(k),t=sn(k);
        ink(id,p.x+q*u,p.y+q*t,u,t,a*clip((age+1)/2),1);
      }
    });
  };
  for(let k=-1;first+90*k-27<end;k++){
    const open=first+90*k;
    if(k<0){ring(open,16,5.15,128,200,0);continue}
    b.span(open-21.1,open+30,(age,ink)=>{
      const p=boss(open-21.1),q=4*age,fade=clip(age/9);
      for(let j=0;j<24;j++){
        const a=star[k]+j*tau/24,u=cs(a),v=sn(a);
        ink(481,p.x+q*u,p.y+q*v,0,0,.55*fade,.8);ink(467,p.x+(q-3)*u,p.y+(q-3)*v,u,v,.8*fade,1.15);
      }
    });
    ring(open,16,5.15,128,200,0);
    ring(open,26.4,5.2,44,200,1.8*rad);ring(open,26.1,4.1,44,200,1.8*rad);
    ring(open,20.6,5.2,44,201,1.8*rad);ring(open,20.3,4,44,201,1.8*rad);
    const s=open-21.1,p=boss(s);
    for(let j=0;j<24;j++){
      const a=star[k]+j*tau/24,u=cs(a),v=sn(a);
      for(let i=0;i<13;i++){
        const q=19.8*i-1.5,t=s+5*i,x=p.x+q*u,y=p.y+q*v;
        if(x<-8||x>200||y<-8||y>232)continue;
        b.fire(t,x,y,a,51,[{v:0,d:200},{v:0}],1,2,92);
        ripe.push([t+92,x,y,a]);
      }
    }
  }
  // Red balls lie on top of all blue ones
  for(const [t,x,y,a] of ripe)b.fire(t,x,y,a,50,[{v:0,a:.075,d:21.3},{v:1.6}],1,0);
  return {visit:b.visit.bind(b),boss,back:(ctx,f)=>gaze(ctx,f<first?-1:(f-first)%90)};
}

// 「エンシェントデューパー」. Tewi stands between two lamps. Both send a beam out sideways, which
// splits and swings round until four beams form a corridor towards the player. Outside it
// runners trace half circles from beam to beam and pave them with grains, four pairs of them
// per lamp. 110 frames after its runner set out a whole trail flies off along its own curve.
// Inside, rings of fifteen slanted spokes of five balls, leaning to either side in turn. The
// quickest ball of one spoke heads almost straight for the player. Every corridor brings the
// rings closer together and makes the balls quicker, the lamps and runners keep their pace.
//           first ring, frames between rings, pace of the balls
const hurry=[[29,15,1],[30.2,14.5,1.1],[30.2,14,1.2],[28.3,13.5,1.285]];
const dens=[[97,63],[140,79],[100,64],[140,74]],round=223.8;
function duper(end:number):Scene{
  const b=new Barrage(end,30),r=dice(213);
  const boss=route(dens.map(([x,y],k)=>[k?round*k-6:0,x,y]),26);
  for(let k=0;round*k-4<end;k++){
    const c=round*k-4,[x,y]=dens[k%4],aim=toward({x,y},lane(Math.max(0,c))),u=cs(aim),v=sn(aim);
    // side -1 stands to the left of someone looking along the corridor
    for(const side of [-1,1]){
      const p={x:x+32*side*v,y:y-32*side*u},out=Math.atan2(-side*u,side*v);
      b.span(c,c+221,(age,ink)=>{
        const swing=Math.PI/2*clip((age-24.4)/11),w=age<13?.12:age<16?.12+1.73*(age-13)/3:1.85*(1-clip((age-203)/14));
        const thin=age<13||w<.4;
        for(const j of swing?[-1,1]:[1]){
          const a=out+j*swing;
          // The red border is light only
          if(!thin)for(let m=0;m<3;m++)ink(140,p.x,p.y,300*cs(a),300*sn(a),.33,1.65*w);
          ink(thin?140:210,p.x,p.y,300*cs(a),300*sn(a),1,Math.max(.12,w));
        }
        const flare=clip((age+2)/4)*clip((222-age)/3);
        ink(490,p.x,p.y,0,0,flare,1+.03*sn(age*1.7));
      });
      for(let n=0;n<4;n++)for(const j of [-1,1]){
        const s=c+[24.4,41,56,71][n],size=r.span(31.5,39.5),turn=4.14/size;
        // The runner's place after a frames, heading included
        const at=(a:number)=>{
          const half=Math.floor(a*turn/Math.PI),w=a*turn-half*Math.PI;
          const g=out+j*w,h=size*(2*half+1-cs(w))*j,q=size*sn(w);
          const e=out+Math.PI/2;
          return {x:p.x+q*cs(out)+h*cs(e),y:p.y+q*sn(out)+h*sn(e),dir:g};
        };
        const inside=(q:{x:number,y:number},m:number)=>q.x> -m&&q.x<192+m&&q.y> -m&&q.y<224+m;
        let last=0;
        for(let a=1;a<90;a++){
          const q=at(a);
          if(inside(q,40))last=a;
          if(inside(q,12)&&s+a<end)b.fire(s+a,q.x,q.y,q.dir,20,[{v:0,d:110-a},{v:0,a:.27,d:14.8},{v:4}],1,2);
        }
        b.span(s,s+last,(age,ink)=>{
          const q=at(age),h=at(Math.max(0,age-5));
          ink(80,h.x,h.y,0,0,.3*clip(age/4),.5);ink(480,q.x,q.y,0,0,.25*clip(age/4),1);
        });
      }
    }
    const [first,gap,pace]=hurry[Math.min(3,k)];
    for(let n=0;first+gap*n<191;n++){
      const s=c+first+gap*n,lean=n%2?1:-1,to=toward({x,y},lane(s));
      for(let j=0;j<15;j++)for(let q=0;q<5;q++)b.fire(s,x,y,to+(24*j+lean*(2.75*q-9.85))*rad,1,pace*(3+.25*q),1,2);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 「無何有浄化」. Two crosses of four hidden runners set out from Keine and turn against each
// other, one round trip in 120 frames, the other in 140. They move 3 pixels further out per
// frame up to a circle of 190 and lay a grain every frame. Grains fly inwards at speed 3, the
// first of every eight right at the centre, the others a little further past it each. They
// live 27 frames at first, three more with every eight, 78 at the most, and burst into a
// ring one after the other. From frame 220 on rows of one to four great balls, 7.5 degrees
// apart and aimed at the start of the volley, come every 90 frames.
const study=[[0,96.6,62],[208,67.4,58],[298,97,52],[386,67.7,38],[476,93,34],[567,66,37],[657,97,50],[747,68,54]];
function purge(end:number):Scene{
  const b=new Barrage(end,30),boss=route(study,22),cx=96.6,cy=64,first=-15.87;
  for(const [pace,id] of [[3,1],[-18/7,0]]){
    const place=(t:number,q:number)=>(37.9+pace*t-(pace<0&&t>=60?180/7:0)+90*q)*rad;
    for(let t=0;t+first<end;t++){
      const j=t%8,r=Math.max(0,Math.min(190,3*t-.3)),life=Math.min(78,26.5+3*(t-j)/8),s=t+first;
      for(let q=0;q<4;q++){
        const a=place(t,q),w=a+Math.PI+j*pace/2*rad,x=cx+r*cs(a),y=cy+r*sn(a);
        const u=x+3*life*cs(w),v=y+3*life*sn(w);
        b.fire(s,x,y,w,id?11:17,3,1,1,life);
        if(u>-5&&u<197&&v>-5&&v<229)b.span(s+life,s+life+6,(age,ink)=>ink(482+id,u,v,0,0,1-age/6,1));
      }
    }
    b.span(first,first+66,(age,ink)=>{
      for(let q=0;q<4;q++)for(let i=0;i<3;i++){
        const t=age-i+2,a=place(Math.min(t,59.9),q);
        if(t>0)ink(80+id,cx+3*t*cs(a),cy+3*t*sn(a),0,0,.34-.1*i,.42);
      }
    });
  }
  for(let c=219.6;c<end;c+=89.4){
    const p=boss(c),aim=toward(p,lane(c));
    for(let n=0;n<4;n++)for(let i=0;i<=n;i++)b.fire(c+10*n,p.x,p.y,aim+(i-n/2)*7.5*rad,74,4,1,8);
  }
  return {visit:b.visit.bind(b),boss};
}

// No. 101–119、209、213、214
export const lunar:Table=[
  [[101,102,103,104],(no,d,end)=>halo(no,d,end)],
  [[105,106,107,108],(no,d,end)=>tuning(no,d,end)],
  [[109,110,111,112],(no,d,end)=>idling(no,d,end)],
  [[113,114,115,116],(no,d,end)=>halo(no,d,end)],
  [[117,118,119],(no,d,end)=>remote(no,d,end)],
  [[209],(_no,_d,end)=>lunatic(end)],
  [[213],(_no,_d,end)=>duper(end)],
  [[214],(_no,_d,end)=>purge(end)],
];
export type {Ink};

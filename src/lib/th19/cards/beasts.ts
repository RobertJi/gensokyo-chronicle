import {clip,cs,sn,tau,type Ink} from '../../th17/field.ts';
import {Barrage,dice,rad,roam,route,toward,type Card,type Point,type Step} from '../../th10/shots.ts';
import type {Sprites} from '../../th18/art.ts';
import type {Table} from '../../th18/engine.ts';
type Pen=CanvasRenderingContext2D;

const oval=(g:Pen,x:number,y:number,a:number,b:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()};
const bloom=(g:Pen,r:number,stops:[number,string][])=>{
  const c=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,shade] of stops)c.addColorStop(at,shade);
  oval(g,0,0,r,r,c);
};

const pearl=(pale:string,deep:string)=>(g:Pen)=>bloom(g,4.4,[[0,'#fffff2'],[.35,pale],[.62,pale],[.8,deep+'90'],[1,deep+'00']]);

export const sprites:Sprites={
  // Yachie: great pale ball, tip of a fading beam, bead of a chain and the puff it leaves
  280:{radius:4.6,half:8,turn:'none',draw:g=>{bloom(g,7.4,[[0,'#0c3018'],[.8,'#0c3018e0'],[1,'#0c301800']]);oval(g,0,0,6.1,6.1,'#a9e6b4');oval(g,0,0,5.4,5.4,'#e6fde2');oval(g,-.4,-.5,4.2,4.2,'#f8fff2')}},
  281:{radius:0,half:9,light:true,draw:g=>{
    g.save();g.scale(1,.42);bloom(g,8.4,[[0,'#e8fffa'],[.4,'#8ffbe6d0'],[1,'#38e8d800']]);g.restore();
    oval(g,-1.5,0,3.6,1.7,'#eafff8');oval(g,2.6,0,2.6,1.2,'#f6fffb');
  }},
  282:{radius:1.9,half:6,draw:g=>{oval(g,0,0,4.6,3.6,'#0b4a1c90');oval(g,0,0,4.35,3.25,'#5ed868');oval(g,-.35,0,3.5,2.5,'#a2f59c');oval(g,-.6,0,2.7,1.75,'#eaffe2')}},
  283:{radius:0,half:9,draw:g=>{g.scale(1,.5);bloom(g,8.6,[[0,'#ffffff'],[.6,'#f8fff8'],[.8,'#dcffe8b0'],[1,'#a8ffd000']])}},
  284:{radius:0,half:4,turn:'none',draw:g=>bloom(g,2.3,[[0,'#fff'],[.7,'#f2fff4'],[1,'#c8ffd800']])},
  // Saki: glowing heads of the needles in the colours of the four sweeps, and the light of their source
  285:{radius:2,half:5,turn:'none',draw:pearl('#fbfabf','#c9c850')},
  286:{radius:2,half:5,turn:'none',draw:pearl('#c6fbe6','#2fc9a0')},
  287:{radius:2,half:5,turn:'none',draw:pearl('#c4f6ff','#27a8dc')},
  288:{radius:2,half:5,turn:'none',draw:pearl('#dcfbc4','#6fc85a')},
  289:{radius:0,half:9,turn:'none',draw:g=>bloom(g,8.5,[[0,'#fff'],[.62,'#fffffb'],[1,'#ffffee00']])},
  290:{radius:4.2,half:7,turn:'none',draw:g=>bloom(g,6.6,[[0,'#fff'],[.83,'#fff'],[.91,'#fff6f4b0'],[1,'#ffe0dc00']])},
  931:{radius:0,beam:'#fff6a8'},932:{radius:0,beam:'#b4f7e0'},933:{radius:0,beam:'#a8ecff'},934:{radius:0,beam:'#d8f8b8'},
  930:{radius:0,beam:'#8ae89c'},
};

// The tortoiseshell both her cards draw. A line leaves the boss towards the player.
// At every joint, 51.2 units apart, two branches part at 120° and do the same, five
// beats in all. Older lines hide younger ones that share their track, so each is
// handed on once, with its birth, place, heading and full length.
const edge=51.2;
function shell(t0:number,beat:number,from:Point,angle:number,streak:(t:number,x:number,y:number,a:number,far:number)=>void){
  type Tip={x:number,y:number,a:number};
  let tips:Tip[]=[{...from,a:angle}];
  streak(t0,from.x,from.y,angle,5*edge);
  for(let k=1;k<5;k++){
    tips=tips.map(q=>({x:q.x+edge*cs(q.a),y:q.y+edge*sn(q.a),a:q.a})).filter(q=>q.x>14&&q.x<178&&q.y> -8&&q.y<232);
    const mark=(q:Tip)=>[q.x/4,q.y/4,((q.a-angle)/tau%1+1.02)%1*12].map(Math.round).join(),taken=new Set(tips.map(mark));
    for(const q of tips.slice())for(const s of [-1,1]){
      const c={x:q.x,y:q.y,a:q.a+s*tau/3};
      if(taken.has(mark(c)))continue;
      taken.add(mark(c));tips.push(c);streak(t0+k*beat,c.x,c.y,c.a,(5-k)*edge);
    }
  }
}

// 亀符「亀甲地獄」. The shell is drawn in light at 1.6 units a frame and fades again
// from behind 1.6 beats later, a new one every 170 frames. Against that, every 90
// frames, eight great balls run in file to where the player was at the first of them.
function carapace(no:number,end:number):Card{
  const b=new Barrage(end),v=1.6,beat=edge/v,wait=1.6*beat;
  const boss=route([[0,96,64],[212,107,56],[381,95,49],[551,81,48],[721,92,58],[891,100,60]],30);
  // The player of the footage shuttles between the two corners and draws the aim there
  const player=route([[0,27,162],[93,27,162],[99,40,184],[111,70,190],[120,106,191],[126,131,190],[133,165,177],[225,165,173],[234,159,186],[258,143,177],[280,136,178],[294,104,184],[306,60,182],[314,28,176],[330,27,174],[354,30,181],[378,27,166],[390,27,153],[402,29,174],[414,37,183],[450,50,173],[462,92,174],[474,133,174],[486,162,175],[570,165,176],[582,153,190],[594,138,187],[606,99,176],[618,60,170],[630,31,170],[666,27,178],[714,40,174],[750,36,163],[762,54,171],[774,93,174],[786,113,169],[798,154,169],[810,164,169],[900,164,169]],12);
  for(let t0=42;t0<end;t0+=170){
    const p=boss(t0);
    shell(t0,beat,p,toward(p,player(t0)),(t,x,y,a,far)=>{
      const u=cs(a),w=sn(a);
      b.span(t,t+far/v+wait+3,(age,ink)=>{
        const head=Math.min(far,v*age),back=Math.min(far,Math.max(0,v*(age-wait)));
        if(head-back>.5)ink(930,x+u*back,y+w*back,u*(head-back),w*(head-back),1,.95);
        if(age>wait)ink(281,x+u*back,y+w*back,-u,-w,clip((far/v+wait+3-age)/3),1.2);
        else if(head<far)ink(284,x+u*head,y+w*head,u,w,1,.8);
      });
    });
  }
  for(let t0=95;t0<end;t0+=90){
    const a=toward(boss(t0),player(t0));
    for(let i=0;i<8;i++){const p=boss(t0+5*i);b.fire(t0+5*i,p.x,p.y,a,280,3)}
  }
  return {visit:b.visit.bind(b),boss,aim:player};
}

// 亀符「吉弔大結界」. The same shell in beads, twice as fast: one bead each 1.5 frames
// stands where the tip has passed. Fifty frames later it goes up in a white puff.
function barrier(no:number,end:number):Card{
  const b=new Barrage(end),v=3.2,gap=4.8,stay=50;
  const boss=route([[0,96,64],[213,107,57],[383,96,65],[553,107,57],[723,94,58],[893,100,62]],30);
  const player=route([[0,27,168],[54,27,168],[66,36,176],[78,59,196],[90,113,196],[102,156,196],[114,165,190],[222,162,174],[234,131,172],[246,90,173],[258,79,173],[270,39,173],[282,31,174],[330,31,174],[342,42,176],[354,31,174],[390,31,161],[402,31,161],[414,63,167],[426,93,198],[438,128,212],[450,141,204],[462,158,188],[474,165,180],[558,163,171],[582,155,170],[594,120,168],[606,113,181],[618,99,208],[654,65,208],[666,38,202],[678,31,169],[702,27,160],[750,27,160],[762,54,162],[774,90,174],[786,128,174],[798,162,174],[900,165,174]],12);
  for(let t0=43.4;t0<end;t0+=170){
    const p=boss(t0),puffs:number[][]=[];
    shell(t0,edge/v,p,toward(p,player(t0)),(t,x,y,a,far)=>{
      const u=cs(a),w=sn(a),n=Math.ceil(far/gap),dots:number[]=[];
      for(let i=0;i<n;i++){const s=gap*(i+.5),px=x+u*s,py=y+w*s;if(px>14&&px<178&&py> -8&&py<232)dots.push(s)}
      if(!dots.length)return;
      for(const s of dots)puffs.push([t+s/v+stay-t0,x+u*s,y+w*s,u,w]);
      b.span(t,t+far/v+stay,(age,ink)=>{
        for(let i=dots.length-1;i>=0;i--){
          const s=dots[i],d=age-s/v;
          if(d>=0&&d<stay)ink(282,x+u*s,y+w*s,u,w,1,1+.25*clip(1-d/3));
        }
      });
    });
    puffs.sort((m,n)=>m[0]-n[0]);
    b.span(t0+stay,t0+5*edge/v+stay+10,(age,ink)=>{
      for(const [at,x,y,u,w] of puffs){const d=age+stay-at;if(d<0)break;if(d<7.5)ink(283,x,y,u,w,clip((7.5-d)/2.5),1.08-.03*d)}
    });
  }
  return {visit:b.visit.bind(b),boss,aim:player};
}

// 龍符「龍紋弾」. Every scale adds a drift of one unit a frame to a round of the same
// speed that turns 3° a frame, so a ring of 24 opens into a circle and meets again in
// one point after 120 frames. Two spirals of rings run in turn: red against green, 19
// each, stepping 84.7°, then from a little to the left blue against yellow, 20 each, 170°.
function patterns(no:number,end:number):Card{
  const b=new Barrage(end),w=1.04,spin=3*rad,cycle=520.5,stops=[[0,96,64]];
  for(let c=0;c*cycle<end;c++)stops.push([c*cycle+318,81.5,c%2?61:64.4],[c*cycle+446,96,65]);
  const boss=route(stops,24);
  // [start, gap, rings, first heading, step, colour, side]
  const spirals=[[51,8.13,19,313.5,84.7,23,1],[55.5,8.02,19,176.5,84.7,20,-1],[321.5,8.07,20,176,170,21,1],[325.5,8.07,20,260,170,25,-1]];
  for(let c=0;c*cycle+51<end;c++)for(const [from,gap,n,first,step,id,side] of spirals)for(let k=0;k<n;k++){
    const t=from+c*cycle+gap*k,p=boss(t),aim=(first+step*k)*rad,u=1.02*cs(aim),q=1.02*sn(aim),r=side*w/spin,turn=(k*37+id*13)*rad;
    b.span(t,t+235,(age,ink)=>{
      const cx=p.x+u*age,cy=p.y+q*age;
      if(cx< -24||cx>216||cy< -46||cy>270)return;
      const a=clip((age+.5)/3);
      for(let j=0;j<24;j++){
        const h=turn+j*tau/24,g=h+side*spin*age,x=cx+r*(sn(g)-sn(h)),y=cy-r*(cs(g)-cs(h));
        if(x>16&&x<176&&y> -6&&y<230)ink(id,x,y,u+w*cs(g),q+w*sn(g),a,1);
      }
    });
  }
  return {visit:b.visit.bind(b),boss};
}

// Saki's needle of light: it grows to 43 units, waits, then darts off and trails
// 68 units or more behind its head. A light stands at every root until its needle has gone.
type Root=[number,number,number,number,number,number?];// birth, x, y, heading, frames until it leaves, length in flight
function needles(b:Barrage,t0:number,roots:Root[],hue:number){
  // Frames the foot starts after the head
  const lag=(long:number)=>long>77.4?23+(long-77.4)/3:Math.sqrt((long-43)/.065);
  for(const [s,x,y,a,wait,long=68] of roots){
    const u=cs(a),v=sn(a);
    b.span(t0+s,t0+s+wait+100,(age,ink)=>{
      const c=Math.max(0,age-wait),m=Math.min(c,23),head=Math.min(43,3.05*age)+.065*m*m+3*(c-m),tail=Math.max(0,head-long);
      if(tail>230)return;
      // Four beams inside one another give the pointed shape
      const back=clip(tail/8);
      for(let j=0;j<4;j++){
        const p=tail+(head-tail)*.13*j*back,q=tail+(head-tail)*(1-.13*j);
        ink(931+hue,x+u*p,y+v*p,u*(q-p),v*(q-p),1,.5+.19*j);
      }
      ink(285+hue,x+u*head,y+v*head,0,0,1,1);
    });
  }
  const lights=roots.map(([s,x,y,,wait,long=68])=>[s,x,y,s+wait+lag(long)+7]);
  b.span(t0,t0+Math.max(...lights.map(l=>l[3])),(age,ink)=>{for(const [s,x,y,e] of lights)if(age>s&&age<e)ink(289,x,y,0,0,clip((e-age)/6),.94)});
}

// 天星馬「ペガサスクロス」. Two sources run in from the sides to Saki, laying a needle of
// light every 1.4 frames while their heading turns, and once arrived whirl a last seven
// round her. Each needle darts off 53 frames after its birth. Four sweeps, 93 frames
// apart: from below, leaning right, from above, leaning left.
const wing=[...[0,1,2,3,4,5].map(i=>[1.4*i,-41.5+2.6*i,42-2.16*i,155-15.5*i]),[8.4,-28,27.5,62],[9.8,-25.5,25.2,46.5],[11.2,-22.5,23.2,31],
  [13,-17,20,20],[14.6,-13,16,10],[16.2,-10,13,3],[18,-7,9,-5],[20.5,-3,6,-14],[22.5,1,4,-28],[24.3,2,4,-50],[25.8,2,4,-73],[27.2,2,4,-96],[28.6,1,4,-118],[30,1,4,-141],[31.4,1,4,-163]];
const upper=Array.from({length:20},(_,i)=>[1.5*i,-38+33*Math.min(1,i/19.3),-35+47*Math.min(1,i/19.3),20+15.4*i]);
function cross(no:number,end:number):Card{
  const b=new Barrage(end),gap=93.2,seats=[[96,62],[124,63],[90,62],[60,68]],stops=[[0,96,62]];
  for(let k=1;60+gap*k<end+gap;k++)stops.push([60+gap*k-8,...seats[k%4]]);
  for(let k=0;60+gap*k<end;k++){
    const hue=k%4,lean=[0,17,0,-17][hue]*rad,[bx,by]=seats[hue],roots:Root[]=[];
    for(const [s,x0,y0,h] of hue===2?upper:wing)for(const side of [1,-1])
      roots.push([s,bx+side*x0*cs(lean)-y0*sn(lean),by+side*x0*sn(lean)+y0*cs(lean),(side>0?h*rad:tau/2-h*rad)+lean,53,80]);
    needles(b,60+gap*k,roots,hue);
  }
  return {visit:b.visit.bind(b),boss:route(stops,18)};
}

// 天星馬「ペガサススターマイン」. A source runs round Saki at 32 units from the lower left
// by the bottom, right and top and lays 25 needles outwards, one a frame. Then two more
// start from the lower left in opposite ways, a needle every 20°, and go right round,
// so that a crossed pair stands on every root. All leave in the order of their birth.
// The next wheel follows 197 frames later.
function starmine(no:number,end:number):Card{
  const b=new Barrage(end),gap=197,seats=[[96,64],[129,65],[106,48],[72,48]],stops=[[0,96,64]];
  for(let k=1;gap*k<end+gap;k++)stops.push([gap*k+22,...seats[k%4]]);
  for(let k=0;59.5+gap*k<end;k++){
    const [x,y]=seats[k%4],roots:Root[]=[];
    const lay=(s:number,p:number,h:number,wait:number,long?:number)=>roots.push([s,x+32*cs(p*rad),y+32*sn(p*rad),h*rad,wait,long]);
    for(let s=0;s<25;s++)lay(s,136-10.3*s,163-13.6*s,59,92);
    for(let i=0;i<26;i++){
      const s=26+1.35*i,p=145+20*i,q=145-20*i;
      if(i<20)lay(s,p,p+30-2.75*i,86+1.1*i-s);
      lay(s,q,q-30+2.75*i,87.5+1.3*i-s);
    }
    roots.sort((m,n)=>m[0]-n[0]);
    needles(b,59.5+gap*k,roots,0);
  }
  return {visit:b.visit.bind(b),boss:route(stops,25)};
}

// 「ラストシュート」. Seven arms of great white balls turn 15.7° between volleys, one
// every six frames. Of the four balls that leave along an arm together the slower ones
// hang back round Saki, then all gather speed to 4.5, so the arms bend into a wheel.
// A burst is over after 80 frames and the next one starts 155 frames after the last.
function last(no:number,end:number):Card{
  const b=new Barrage(end),gap=155.1,seats=[[96,64],[97.5,71],[91.5,70.5],[95,54],[95,61]],stops=[[0,96,64]];
  for(let k=1;gap*k<end+gap;k++)stops.push([gap*k+50,...seats[k%5]]);
  const rush=(v:number,a:number)=>[{v,a,d:(4.5-v)/a},{v:4.5}],halt={v:2.4,a:-.24,d:10};
  const kinds:[number,number,Step[]][]=[[0,11,rush(1.36,.087)],[0,12,rush(.42,.089)],[1,13,[halt,...rush(0,.0958)]],[2,13,[halt,{v:0,d:5.8},...rush(0,.0855)]]];
  for(let c=0;75.7+gap*c<end;c++){
    const [x,y]=seats[c%5],t0=75.7+gap*c;
    kinds.forEach(([from,to,steps],j)=>{for(let k=from;k<=to;k++)b.ring(t0+6*k,x,y,7,(23.3+15.73*k+1.03*j)*rad,290,steps)});
    b.span(t0-20,t0+76,(age,ink)=>ink(80,x,y,0,0,clip(age/8)*clip((96-age)/14),1.15+.1*sn(age*1.3)));
  }
  return {visit:b.visit.bind(b),boss:route(stops,25)};
}
export const table:Table=[[18,18,carapace],[19,19,barrier],[20,20,patterns],[21,21,cross],[22,22,starmine],[23,23,last]];

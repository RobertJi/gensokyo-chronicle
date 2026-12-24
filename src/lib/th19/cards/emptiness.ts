import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,rad,route,type Card} from '../../th10/shots.ts';
import type {Sprites} from '../../th18/art.ts';
import type {Table} from '../../th18/engine.ts';
type Pen=CanvasRenderingContext2D;

const disc=(g:Pen,r:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,tau);g.fill()};
const bloom=(g:Pen,r:number,stops:[number,string][])=>{
  const c=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,shade] of stops)c.addColorStop(at,shade);
  disc(g,r,c);
};

export const sprites:Sprites={
  // Pure spirits: white cores whose light adds up
  360:{radius:5,half:15,turn:'none',light:true,draw:g=>bloom(g,14.5,[[0,'#fff'],[.43,'#fff'],[.48,'#a0b0ff'],[.55,'#3038ffd0'],[.75,'#1810e060'],[1,'#1000a000']])},
  361:{radius:2.4,half:8,turn:'none',light:true,draw:g=>bloom(g,7.6,[[0,'#fff'],[.39,'#fff'],[.46,'#ff9cff'],[.54,'#d808e8d8'],[.76,'#a000c070'],[1,'#60008000']])},
  362:{radius:1.2,half:4,turn:'none',draw:g=>{disc(g,2.1,'#30204080');disc(g,1.8,'#fff')}},
  363:{radius:0,half:44,turn:'none',light:true,draw:g=>bloom(g,43,[[0,'#fff'],[.42,'#fff'],[.49,'#ff90ff'],[.58,'#d000f8b0'],[.8,'#8000c050'],[1,'#40008000']])},
  364:{radius:4.8,half:17,turn:'none',light:true,draw:g=>bloom(g,16,[[0,'#fff'],[.39,'#fff'],[.44,'#ffb0a0'],[.5,'#f83028d0'],[.72,'#c0101060'],[1,'#80000000']])},
  // Stray lamb: a pale cyan ring round a dark teal heart
  365:{radius:1.6,half:5,draw:g=>{
    const egg=(a:number,b:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.ellipse(0,0,a,b,0,0,tau);g.fill()};
    egg(3.7,2.45,'#1c5a7090');egg(3.45,2.2,'#6cc4d2');egg(3.05,1.8,'#93dfe6');egg(2.4,1.2,'#5cb8c4');egg(1.95,.85,'#0f6470');
  }},
  366:{radius:0,half:24,turn:'none',light:true,draw:g=>bloom(g,23,[[0,'#fff'],[.3,'#e4ffff'],[.52,'#80e4f4c0'],[.78,'#3cb8dc48'],[1,'#2090c000']])},
};
const fly=[{v:1.8,a:.0575,d:62},{v:5.3}];

// 「純霊弾」. Her light swells, then 14 great spirits burst out, evenly spread, and behind
// each comes a trail of small ones, one a frame for 22 frames, strewn a little to
// both sides. All start at 1.8 and gather speed. After 30 frames the next burst goes into
// the gaps of the one before. Four bursts, a pause,
// and she begins again elsewhere, one spirit always aimed close to the player.
function pure(no:number,end:number):Card{
  const b=new Barrage(end,14),r=dice(no*53);
  const first=[90,274,467,661],spots=[[95.5,62],[109,67],[98,62],[113,63]];
  const boss=route([[0,96,44],[40,95.5,62],...spots.slice(1).map(([x,y],i)=>[first[i+1]-34,x,y])],22);
  first.forEach((t0,w)=>{
    const [x,y]=spots[w],turn=w?90+r.span(-6,6):90;
    b.span(t0-24,t0+118,(age,ink)=>ink(363,x,y,0,0,clip(age/5)*clip((142-age)/12),(.9+.14*sn(age*.5))*clip(.3+age/9)*(age<24?.95:1.1)));
    for(let k=0;k<4;k++){
      const t=t0+30*k;
      for(let j=0;j<14;j++){
        const a=(turn+12.857*k+25.714*j)*rad;
        b.fire(t,x,y,a,360,fly,1,3);
        for(let i=1;i<=22;i++){const q=r()*tau,z=9*r();b.fire(t+i,x+z*cs(q),y+z*sn(q),a,361,fly,1,3)}
        // Splinters of the dying light run ahead of the next burst
        for(let i=0;i<3;i++){const q=r()*tau,z=13*Math.sqrt(r());b.fire(t+26+r()*4,x+z*cs(q),y+z*sn(q),a+r.span(-13,13)*rad,362,fly,1,2)}
      }
    }
  });
  const aim=route([[0,96,190],[70,96,180],[92,96,140],[125,98,165],[150,110,198],[210,116,204],[256,102,196],[300,100,180],[420,84,196],[467,100,190],[600,112,200],[661,108,186],[790,90,196]],99);
  return {visit:b.visit.bind(b),boss,aim};
}

// 「無心純霊弾」. The same light, but now eight arms pour out of it without a break for
// 173 frames: a great red-rimmed spirit every five frames, wrapped in small ones,
// and every frame another small one that strays up to 27° off, mostly ahead of the arm. One arm starts on the player and
// turns after them, about 50° in all, and the others keep their 45° from it.
const turns=[ // frame of firing and direction of one arm
  [[89,88],[109,87.5],[134,80],[154,73],[174,62],[194,52],[214,48],[234,45],[254,38],[262,37]],
  [[318,54],[344,62],[364,70],[384,77],[404,85],[424,90],[444,92],[464,98],[491,104]],
  [[547,99],[574,85],[594,75],[614,62],[634,50],[654,48],[684,45],[720,43]],
  [[776,71],[796,74],[816,81],[840,92],[860,103],[880,110],[900,113],[925,118],[949,120]]];
function mindless(no:number,end:number):Card{
  const b=new Barrage(end,15),r=dice(no*59),spots=[[95.5,63],[86,64],[96,64],[104,62]];
  const boss=route([[0,96,46],[34,95.5,63],[300,86,64],[530,96,64],[758,104,62]],24);
  turns.forEach((list,w)=>{
    const t0=list[0][0],last=list[list.length-1][0],[x,y]=spots[w],ahead=w%2?1:-1;
    const arm=(f:number)=>{let i=0;while(i<list.length-2&&f>=list[i+1][0])i++;const [a,u]=list[i],[c,v]=list[i+1];return u+(v-u)*clip((f-a)/(c-a))};
    b.span(t0-19,last+12,(age,ink)=>ink(363,x,y,0,0,clip(age/5)*clip((last+31-t0-age)/12),(1+.1*sn(age*.5))*clip(.3+age/9)*(age<19?.9:1.25)));
    for(let k=0;k<=last-t0;k++)for(let j=0;j<8;j++){
      const t=t0+k,main=arm(t)+45*j;
      if(k%5===0)b.fire(t,x+r.span(-1.5,1.5),y+r.span(-1.5,1.5),main*rad,364,fly,1,3);
      // The strays come in strings that swing out from the arm and back
      const wide=12+12*sn(k*.42+j*1.9)+r.span(-6,6),q=r()*tau,z=5*r();
      b.fire(t+1,x+z*cs(q),y+z*sn(q),(main+ahead*(k%4?wide:-.7*wide))*rad,361,fly,1,3);
      b.fire(t+.5,x-1.6*z*cs(q),y-1.6*z*sn(q),(main+r.span(-5,5))*rad,361,fly,1,3);
      if(k>90&&(k*3+j)%11===0)b.fire(t+1,x+z*sn(q),y+z*cs(q),(main+ahead*r.span(8,38))*rad,362,fly,1,2);
    }
  });
  const aim=route([[0,96,205],[60,96,196],[92,46,136],[130,40,146],[170,56,196],[215,96,208],[262,146,200],[318,136,164],[345,133,172],[385,102,206],[440,71,200],[491,42,203],[547,50,128],[580,60,150],[620,96,190],[660,130,196],[720,150,190],[776,132,150],[830,110,190],[900,80,204]],99);
  return {visit:b.visit.bind(b),boss,aim};
}

// 「亡羊のキングダム」. Every 29 frames all bullets of a wave leave her at the same instant,
// from rest. What sets them apart is their acceleration. A fan of five arms,
// 45° apart, steps round by 6° 24 times, each row gaining speed 4% more slowly than
// the last. Then 32 slower rows step back the other way. So the arms wind up into a
// whirl that grows by itself, open on one side. The next wave starts 85° further back.
const second=[[0,.0395],[2,.0366],[5,.0315],[10,.0238],[14,.0184],[18,.0136],[23,.0092],[27,.0062],[31,.0038]];
function kingdom(no:number,end:number):Card{
  const b=new Barrage(end,6),c={x:95.5,y:63},boss=route([[0,96,46],[38,c.x,c.y]],30);
  const gain=(m:number)=>{let i=0;while(i<second.length-2&&m>=second[i+1][0])i++;const [a,u]=second[i],[z,v]=second[i+1];return u+(v-u)*(m-a)/(z-a)};
  for(let w=0,t=78.5;t<end;t=78.5+29*++w){
    for(let j=-2;j<=2;j++){
      const arm=230.9-85*w+45*j;
      for(let m=31;m>=0;m--)b.fire(t,c.x,c.y,(arm-77.9-6.05*m)*rad,365,[{v:0,a:gain(m)}],.9,6);
      for(let n=23;n>=0;n--)b.fire(t,c.x,c.y,(arm+6.05*n)*rad,365,[{v:0,a:.094*Math.pow(.9579,n)}],.9,6);
    }
    b.span(t-1,t+19,(age,ink)=>ink(366,c.x,c.y,0,0,.95*clip(age/4)*clip((20-age)/8),.75));
  }
  return {visit:b.visit.bind(b),boss,aim:f=>({x:96+8*sn(f*.013),y:212})};
}

export const table:Table=[[34,34,pure],[35,35,mindless],[36,36,kingdom]];

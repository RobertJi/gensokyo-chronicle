import {clip,cs,sn,tau,type Ink} from '../field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Point,type Step} from '../../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

// Familiars turn once in 280 frames, 9/7 of a degree each frame, from frame 42 on.
const sweep=(f:number,s=44.4)=>Math.max(0,f-s)*9/7*rad;
const polar=(p:Point,a:number,r:number):Point=>({x:p.x+r*cs(a),y:p.y+r*sn(a)});
/** The white blaze of a familiar */
function blaze(ink:Ink,p:Point,a:number,colour=1,size=.62){
  ink(80+colour,p.x,p.y,0,0,.85*a,size);ink(86,p.x,p.y,0,0,a,size*.62);
}

// 「ファーストピラミッド」. One to four rings of three familiars go round Keine, every
// other ring backwards. Each shoots along both sides of its own triangle. Every 100
// frames three rows of great balls part at 120 degrees, one of them towards the player.
function pyramid(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),o={x:96,y:96};
  const radii=[32,48,64,72].slice(0,d+1),first=[90,30,120,60],dt=[10,7,6,6][d],v=[1.5,1.8,2,2.2][d];
  const at=(h:number,i:number,f:number,s:number)=>rad*(first[h]+120*i)+(h%2?1:-1)*sweep(f,s?45:44.4);
  // A new set of familiars comes every 550 frames, the old one stays 90 more
  for(let s=0;s<end;s+=550){
    const life=Math.min(640,end-s);
    for(let f=d>2?15.47:14.5;f<life;f+=dt)radii.forEach((r,h)=>{
      for(let i=0;i<3;i++){
        const a=at(h,i,f,s),p=polar(o,a,r);
        for(const w of [150,210])b.fire(s+f,p.x,p.y,a+w*rad,1,v);
      }
    });
    for(let f=50.5;f<600;f+=100){
      const aim=toward(o,lane(s+f));
      for(let i=0;i<3;i++)for(let l=0;l<3;l++)b.fire(s+f,o.x,o.y,aim+i*tau/3,74,2+.55*l);
    }
    b.span(s,s+life,(f,ink)=>radii.forEach((r,h)=>{for(let i=0;i<3;i++)blaze(ink,polar(o,at(h,i,f,s),r*clip(f/14)),clip(f/8)*clip((640-f)/8))}));
  }
  return {visit:b.visit.bind(b),boss:()=>o};
}

// Three triads of familiars stand to the left, right and below on small circles.
const hubs=[{x:48,y:64},{x:144,y:64},{x:96,y:112}];
/** Triads of three, three and four, the last pair by pair in opposite senses */
function posts(count:number,f:number){
  const out:{p:Point,a:number,s:number,h:number}[]=[];
  for(let h=0;h<count;h++)for(let j=0;j<(h===2?4:3);j++){
    const s=h===2?(j%2?-1:1):h?-1:1,a=rad*(h===2?90*j:30+120*j)+s*sweep(f,44.3);
    out.push({p:polar(hubs[h],a,-16),a,s,h});
  }
  return out;
}

// 「武烈クライシス」 to 「ＧＨＱクライシス」. Every familiar shoots grains across its circle,
// from Normal on to either side as well. On Hard and Lunatic they turn by 25.5 degrees
// against the familiars once they are out, and fly on as kunai or as birds. Every 90
// frames Keine sends a slow ball at the player.
function crisis(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),o={x:96,y:64},count=d?3:2,ways=[[0],[-30,30],[-60,0,60],[-60,0,60]][d];
  const first=[14.5,13.9,14.1,14.3][d],gap=d>2?5.5:6.5,v=[1,1,1.23,1.18][d],bend=[0,0,29.5,32][d],out=[0,0,1.2,1.7][d],id=[12,11,11,10][d];
  for(let f=first;f<end;f+=gap)for(const {p,a,s} of posts(count,f))for(const w of ways){
    const q=a+w*rad;
    if(!bend){b.fire(f,p.x,p.y,q,id,v);continue}
    b.fire(f,p.x,p.y,q,id,v,1,3,bend);
    b.fire(f+bend,p.x+v*bend*cs(q),p.y+v*bend*sn(q),q-s*25.5*rad,d>2?220:352,out,1,0);
  }
  for(let f=90;f<end;f+=90)b.fire(f,o.x,o.y,toward(o,lane(f)),d?51:52,.8);
  b.span(0,end,(f,ink)=>{for(const {p,h} of posts(count,f)){const q=hubs[h],r=clip(f/14);blaze(ink,{x:q.x+(p.x-q.x)*r,y:q.y+(p.y-q.y)*r},clip(f/8),d>2?0:d?1:2,.5)}});
  return {visit:b.visit.bind(b),boss:()=>o};
}

// Rings that open round Keine: first volley, pause, ways, then speed and turn from the
// player's direction for each ring of the volley.
type Peal=[number,number,number,[number,number][]];
const peals:Peal[]=[
  [90,150,32,[[1.3,0],[1.6,0]]],[90.4,30,48,[[1.4,3.75],[1.8,0]]],
  [91.8,20,56,[[1.8,-3.21],[2.4,-1.6]]],[90.7,20,56,[[2.2,-3.21],[2.8,-1.6]]],
  [37.6,15,32,[[1.445,2.81],[1.685,2.81]]],[38.7,20,36,[[1.595,3.2],[1.985,2]]],
  [37.8,15,42,[[1.862,-1.5],[2.528,4.2],[3.187,1.35]]],
];
function peal(b:Barrage,o:Point,k:number,id:number,end:number){
  const [first,gap,n,rings]=peals[k];
  for(let f=first;f<end;f+=gap){
    const aim=toward(o,lane(f));
    for(const [v,turn] of rings)b.ring(f,o.x,o.y,n,aim+turn*rad,id,v);
  }
}
/** Two triads and a pair, the pair splitting into four once it turns */
function lamps(s:number){
  const out:{p:Point,a:number}[]=[];
  for(let h=0;h<3;h++)for(let j=0;j<(h===2?4:3);j++){
    if(h===2&&j%2&&s%90===0)continue;
    const a=rad*((h===2?(j<2?0:180):30+120*j)+(h===2?(j%2?-1:1):h?-1:1)*s);
    out.push({p:polar(hubs[h],a,-16),a});
  }
  return out;
}

// 「幻想天皇」 and 「幻想郷伝説」. The turning familiars throw short lasers through the
// middle of their circle, over rings of swallows from Keine.
function legend(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),o={x:96,y:64},tint=d<2?1:0,v=[1.4,1.4,2.2,2.55][d],gap=[20,10,8,8][d];
  const angle=(f:number)=>Math.max(0,f-44.3)*9/7;
  for(let f=d<2?12:11;f<end;f+=gap)for(const {p,a} of lamps(angle(f)))b.span(f,f+240/v,(t,ink)=>{
    const u=cs(a),w=sn(a),tip=v*t,tail=Math.max(0,tip-35),l=tip-tail,x=p.x+u*tail,y=p.y+w*tail;
    if(x< -20||x>212||y< -20||y>244)return;
    ink(140+tint,x,y,u*l,w*l,.36*clip(t/4),.34);
    ink(340+tint,x+u*l/2,y+w*l/2,u,w,clip(t/4),l/35);
  });

  peal(b,o,d,350+tint,end);
  b.span(0,end,(f,ink)=>{for(const {p} of lamps(angle(f)))blaze(ink,p,clip(f/8),tint,.6)});
  // Every shot leaves its glare where the familiar stood
  for(let f=-gap;f<end;f+=gap)for(const {p} of lamps(angle(f)))b.span(f,f+gap+20,(t,ink)=>blaze(ink,p,clip(t/4)*clip((gap+20-t)/8),tint,.62));
  return {visit:b.visit.bind(b),boss:()=>o};
}

// 「高天原」. The same familiars hold still beams from edge to edge. The first set burns
// long, then a new one is laid every 16 frames, turned by 9 degrees: a thin line for 35
// frames, a beam for the next 31.
function heaven(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),o={x:96,y:64};
  for(let k=0;1+16*k<end;k++){
    if(k===1||k===2)continue;
    const life=k?66:98;
    for(const {p,a} of lamps(Math.max(0,k-2)*9))b.span(k?1+16*k:-9,1+16*k+life,(age,ink)=>{
      const t=k?age:age-10,on=clip((t-35)/7)*clip((life-t)/7),u=cs(a),w=sn(a);
      ink(141,p.x,p.y,u*290,w*290,.3*clip(age/5)*(1-on),.2);
      if(on>0)ink(141,p.x,p.y,u*290,w*290,on,.3+.6*on);
      blaze(ink,p,clip(age/4)*clip((life-t)/6),1,.62);
    });
  }
  peal(b,o,d+3,19,end);
  return {visit:b.visit.bind(b),boss:()=>o};
}

// 「エフェメラリティ137」. Keine throws a fan of familiars to the right and to the left in
// turn, 7.6 degrees apart. Where one meets the side of the field it bursts into four rings
// of white bubbles, which rush out, slow down and turn into small balls, red on the right
// and blue on the left.
type Fall={gap:number,first:number,flash:number,fan:number,ways:number,rings:[number,number][],stand:number[][]};
const falls:Fall[]=[
  {gap:90.3,first:2,flash:47,fan:7,ways:9,rings:[[1.2,0],[1.2,5],[.7,18],[.7,22]],
    stand:[[96,66],[63,43],[97,30],[135,30],[105,54],[133,28],[96,38],[127,54],[87,53],[123,38],[85,48]]},
  {gap:92,first:-2.3,flash:47,fan:9,ways:10,rings:[[1.7,0],[1.45,6.3],[1.2,13.5],[.95,19.5]],
    stand:[[96,66],[63,40],[101,34],[130,56],[97,40],[131,39],[99,30],[137,40],[96,37],[132,46],[105,26]]},
  {gap:80.2,first:-12,flash:38,fan:11,ways:11,rings:[[2.2,0],[1.7,5.7],[1.6,10.5],[1.15,15]],
    stand:[[97,66],[59,50],[98,35],[125,45],[99,26],[131,32],[99,35],[139,39],[100,53],[127,43],[106,32]]},
];
function brief(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),{gap,first,flash,fan,ways,rings,stand}=falls[d-1],r=dice(137+no);
  const boss=route(stand.map(([x,y],k)=>[k?k*gap-30:-99,x,y]),32);
  stand.forEach(([x,y],k)=>{
    const s=first+k*gap,left=k%2,wall=left?7:184,tint=left?1:0;
    for(let i=0;i<fan;i++){
      const a=(28+(i-(fan-1)/2)*7.6)*rad,far=Math.abs(wall-x)/cs(a),dy=y+far*sn(a),hit=s+far/2.32;
      // The flare leaves slowly and gathers speed
      const out=s-17,p=(f:number)=>{const u=clip((f-out)/(hit-out))**1.4;return {x:x+(wall-x)*u,y:y+(dy-y)*u}};
      b.span(out,Math.min(hit,out+90),(t,ink)=>{for(let j=8;j>=0;j--){const q=p(out+t-j*1.5);ink(86,q.x,q.y,0,0,clip(t/6)*(j?.7-.07*j:1),.5-.05*j)}});
      if(dy>224)continue;
      const turn=r.span(0,360);
      for(const [v,skew] of rings)for(let j=0;j<ways;j++){
        const q=(turn+skew+j*360/ways)*rad,ripe=r.span(21,26);
        const steps:Step[]=[{v:v+4.4,a:-.55,d:8},{v}];
        b.fire(hit,wall,dy,q,376,steps,1,5,ripe);
        const l=v*ripe+17.6;
        b.fire(hit+ripe,wall+l*cs(q),dy+l*sn(q),q,tint,v,1,0);
      }
    }
  });
  // Cyan light closes in on her after every fan
  const back=(ctx:CanvasRenderingContext2D,f:number)=>{
    const k=Math.floor((f-flash)/gap),t=(f-flash-k*gap)/17,o=boss(f);
    if(k<0||t>1.25)return;
    const l=96*Math.max(0,1-t)**.8+4,w=10+10*clip(t);
    ctx.save();ctx.translate(o.x,o.y);ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.95*clip(t*2)*clip((1.25-t)*4);
    const g=ctx.createRadialGradient(0,0,Math.max(0,l-w*.6),0,0,l+w);
    g.addColorStop(0,'#12b4d600');g.addColorStop(.3,'#2ad4f0');g.addColorStop(.55,'#18b8e8d0');g.addColorStop(1,'#12b4d600');
    ctx.fillStyle=g;ctx.beginPath();
    for(let j=0;j<=72;j++){const q=j*tau/72,m=l+w*(.6+.4*sn(j*2.4+f)*(j%2?1:-.6));ctx.lineTo(m*cs(q),m*sn(q))}
    ctx.fill();ctx.restore();
  };
  return {visit:b.visit.bind(b),boss,back};
}

// 「三種の神器　剣」. Every 90 frames a slow ring of 32 balls opens round Keine. Behind it
// familiars wind out into a circle of radius 20, the next set turning the other way, and
// throw darts straight through its middle.
function sword(no:number,d:number,end:number):Scene{
  const b=new Barrage(end);
  const seats=[[95.7,64],[124.4,42.2],[88.7,37.2],[119.5,55.9],[82,52],[110,34],[84,54],[100,50],[82,42],[82,42]].map(([x,y])=>({x,y}));
  const boss=route(seats.map((p,k)=>[k?7+90*k-26:-99,p.x,p.y]),30);
  seats.forEach((o,w)=>{
    b.ring(7+90*w,o.x,o.y,32,toward(o,lane(7+90*w)),1,1);
    const s=97*w,g=w%2?-1:1,at=(deg:number)=>(w%2?180-deg:deg)*rad;
    // Sixteen files of darts, 22.4 degrees apart. A file repeats every 6.2 frames, 6.4 degrees on.
    for(let m=-8;m<8;m++)for(let n=0;n<14;n++){
      const t=32.7+2.07*m+6.2*n;
      if(t<Math.max(32,m< -2?38.4-3.9*(m+3):0)||t>103)continue;
      const a=at(247-22.4*m+6.4*n);
      b.fire(s+t,o.x-20*cs(a),o.y-20*sn(a),a,w%2?353:352,1.6,1,3);
    }
    b.span(s+8,s+138,(f,ink)=>{
      for(let i=21;i>=0;i--){
        const age=f-2.07*i;
        if(age<0||age>84)continue;
        const q=polar(o,at(-33+7.1*age),21*clip(age/16)**.7);
        blaze(ink,q,clip(age/3)*clip((84-age)/10),g>0?1:0,.4);
      }
    });
  });
  return {visit:b.visit.bind(b),boss};
}

// 「三種の神器　郷」. Two rings of 32 balls open the card. Every 96 frames eight familiars
// wind out into a half circle of radius 22 round Keine, 26 degrees apart, and turn 1.8
// degrees a frame, in the other sense each time. Sixteen times each, every fourth frame,
// they throw two slow and two fast grains past either side of its middle.
function village(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),first={x:96,y:64};
  const seats=[first,{x:127,y:45},{x:93,y:30},{x:123,y:51},{x:86,y:49},{x:121,y:35},{x:89,y:54},{x:124,y:43},{x:90,y:29}];
  const boss=route(seats.map((p,k)=>[k?96.1*k+4:-99,p.x,p.y]),34);
  for(const v of [1.5,2])b.ring(3.5,first.x,first.y,32,toward(first,lane(3.5)),51,v);
  seats.forEach((o,w)=>{
    const s=96.05*w-(w?.3:0),g=w%2?-1:1,tint=w%2?0:1;
    const at=(k:number,f:number,r=22)=>{const a=(314-26*k+1.8*(f-27.5))*rad;return {a:g>0?a:tau/2-a,p:{x:o.x+g*r*cs(a),y:o.y+r*sn(a)}}};
    for(let k=0;k<8;k++){
      const born=27.5+1.96*k;
      for(let n=0;n<16;n++){
        const f=born+3.97*n,{a,p}=at(k,f);
        for(const w of [-20.7,20.7])for(const v of [1.5,2.5])b.fire(s+f,p.x,p.y,a+(180+w)*rad,10+tint,v);
      }
      b.span(s+born-21,s+born+66,(t,ink)=>blaze(ink,at(k,born-21+t,22*clip(t/18)**.8).p,clip(t/4)*clip((87-t)/6),tint,.62));
    }
  });
  return {visit:b.visit.bind(b),boss};
}

// 「三種の神器　玉」 and 「三種の神器　鏡」. Eight familiars leave Keine one after another,
// each course turned back by 11.15 degrees, swing half round her and fly off straight. From
// age 50 on they drop a grain every other frame, its heading winding on. Two flights of
// opposite sense make a round of 172 frames. Great balls follow every 89.7 frames. Under
// the mirror the grains are fast and come back once from the side and top walls as darts.
const swing=(()=>{
  const out:Point[]=[];
  for(let i=0,x=0,y=0;i<1000;i++){
    const f=12+i/10,a=(163-5.3*Math.max(0,50-f))*rad,v=Math.min(2.72,.9+.045*(f-12))/10;
    x+=v*cs(a);y+=v*sn(a);out.push({x,y});
  }
  // On the line that leads through (-39, 47) at age 64
  const p=out[520];
  return (age:number)=>{const q=out[Math.max(0,Math.min(999,Math.round((age-12)*10)))];return {x:q.x-p.x-39,y:q.y-p.y+47}};
})();
function jewel(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),mirror=no===46;
  const seats=mirror?[[96,62],[131,57],[95,52],[124,33],[88,38],[125,34]]:[[96,64],[122,38],[97,24],[65,37],[97,23],[61,25]];
  const boss=route(seats.map(([x,y],k)=>[k?172*k-60:-99,x,y]),26);
  seats.forEach(([cx,cy],k)=>{for(let h=0;h<2;h++){
    const s=172*k+65.5*h,g=(mirror?h:(h+k)%2)?-1:1,tint=g>0?1:0;
    const at=(j:number,age:number):Point=>{
      const p=swing(age),r=-11.15*j*rad;
      return {x:cx+g*(p.x*cs(r)-p.y*sn(r)),y:cy+p.x*sn(r)+p.y*cs(r)};
    };
    for(let j=0;j<8;j++){
      const late=2.07*j;
      for(let age=50;age<120;age+=2){
        const t=s+age+late,p=at(j,age);
        if(p.x<0||p.x>192||p.y<0||p.y>224)break;
        if(!mirror){
          const a=(g>0?17-10.77*j+7.6*(age-64):47+11.15*j+7.6*(age-64))*rad;
          b.fire(t,p.x,p.y,a,10+tint,1.2);
          continue;
        }
        const w=(-30-10*j+5*(age+late-80))*rad,a=g>0?w:tau/2-w,u=3*cs(a),v=3*sn(a);
        const side=Math.min(u?((u>0?191:1)-p.x)/u:1e9,v<0?(1-p.y)/v:1e9),x=p.x+u*side,y=p.y+v*side;
        if(y>224){b.fire(t,p.x,p.y,a,10+tint,3);continue}
        b.fire(t,p.x,p.y,a,10+tint,3,1,3,side);
        b.fire(t+side,x,y,y<1.5?-a:tau/2-a,353-tint,1.28,1,0);
      }
      b.span(s+12+late,s+118+late,(t,ink)=>{
        for(let i=5;i>=0;i--){const q=at(j,12+Math.max(0,t-i*1.3));ink(86,q.x,q.y,0,0,clip(t/6)*(i?.7-.1*i:1),.54-.055*i)}
      });
    }
  }});
  for(let k=0;91+89.7*k<end;k++){
    const f=91+89.7*k,p=boss(f),aim=toward(p,lane(f)),n=mirror?7:3,gap=mirror?15:22.5;
    for(let i=0;i<n;i++)b.fire(f,p.x,p.y,aim+(i-(n-1)/2)*gap*rad,mirror?73:70,1.19);
  }
  return {visit:b.visit.bind(b),boss};
}

// 「オールドヒストリー」 and 「ネクストヒストリー」. Familiars lay out crosses of grains, four
// arms each, a shot every second or fourth frame. After the first few shots the arms turn,
// 9 or 6 degrees a shot, mirrored left and right. The old history has four crosses, two
// layouts by turns, the new one shows both at once. Then birds or long grains pour down
// from Keine at random.
const stations:[number,number,number][]=[[32.4,64.25,9],[160.4,64.25,-9],[76.4,110.25,-9],[116.4,110.25,9],
  [16.4,94.25,-6],[176.4,94.25,6],[81.4,75.25,6],[111.4,75.25,-6]];
function chronicle(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),o={x:96.4,y:64.25},r=dice(no),old=no===192;
  const [period,lead,gap,shots,straight,v]=old?[219.4,-7.5,2,31,6,2]:[222,-18.4,4,17,4,.785];
  const [from,till,pause]=old?[57,180,.21]:[55,174,.32];
  for(let s=0,n=0;s<end+20;s+=period,n++){
    for(const [x,y,step] of old?stations.slice(n%2*4,n%2*4+4):stations){
      for(let k=0;k<shots;k++)for(let j=0;j<4;j++)b.fire(s+lead+gap*k,x,y,(90*j+step*Math.max(0,k-straight))*rad,11,v);
      b.span(s-22,s+52,(t,ink)=>{ink(81,x,y,0,0,.8*clip(t/6)*clip((74-t)/8),.3);ink(86,x,y,0,0,.9*clip(t/6)*clip((74-t)/8),.2)});
    }
    for(let t=from;t<till;t+=pause){
      // They come out from behind the glare
      const a=(90+r.span(-122,122))*rad,q=old?r.span(1,2.6):r.span(1.05,2.35),near=old?9:22;
      b.fire(s+t+near/q,o.x+near*cs(a),o.y+near*sn(a),a,old?220:368,q);
    }
    if(old)b.span(s+58,s+186,(t,ink)=>blaze(ink,o,clip(t/8)*clip((128-t)/8),0,.42));
  }
  const back=(ctx:CanvasRenderingContext2D,f:number)=>{
    const t=(f+20)%period-68,a=clip(t/14)*clip((142-t)/14);
    if(f<40||a<=0)return;
    const g=ctx.createRadialGradient(o.x,o.y+2,0,o.x,o.y+2,29);
    for(const [at,c] of [[0,'#fff6ea'],[.4,'#ffe4d0'],[.6,'#f4583c'],[.86,'#dc3a26d8'],[1,'#c0301c00']] as const)g.addColorStop(at,c);
    ctx.globalAlpha=a*.92;ctx.fillStyle=g;ctx.fillRect(o.x-30,o.y-28,60,60);
  };
  return {visit:b.visit.bind(b),boss:()=>o,back:old?undefined:back};
}

// 「一条戻り橋」. Four familiars leave Keine turning one way and four the other, three units
// a frame outwards, until they circle beyond the field. They shoot back every frame. Of
// every eight grains the first aims at the place where they started, the next ones drift
// further off it. The grains live for a second and a half at most, at first less, and go
// out in a coloured ring around the middle. After seven seconds she wanders and sends
// great balls at the player.
const span=[[-7,40],[24,43],[33,50.7],[49,58],[67,62],[75,65],[90,76],[105,82],[160,89]];
function lifetime(t:number){
  const k=span.findIndex(([s])=>s>t);
  if(k<1)return span[k<0?span.length-1:0][1];
  const [a,x]=span[k-1],[c,y]=span[k];
  return x+(y-x)*(t-a)/(c-a);
}
function bridge(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),o={x:96.4,y:64.2};
  for(const g of [1,-1])for(let n=0;8*n<end-54;n++){
    const s=(n<8?-5.9:-6.2)+8*n,far=g>0?189.4:172.4,first=g>0?54+24*(n-3):n<8?10-20.6*(n-3):-98-20.55*(n-8);
    for(let i=0;i<8;i++){
      const t=s+i,r=Math.min(far,16+3*t);
      for(let j=0;j<4;j++){
        const p=polar(o,(first+180+90*j+(g>0?3:-2.57)*i)*rad,r),a=(first+90*j+(g>0?4.15:-3.68)*i)*rad,life=lifetime(t);
        b.fire(t,p.x,p.y,a,g>0?11:17,2,1,3,life);
        const x=p.x+2*life*cs(a),y=p.y+2*life*sn(a);
        b.span(t+life,t+life+9,(f,ink)=>ink(g>0?342:343,x,y,1,0,.75*(1-f/9),1+.03*f));
      }
    }
  }
  for(const g of [1,-1])for(let j=0;j<4;j++)b.span(-5,52,(t,ink)=>{
    for(let i=4;i>=0;i--){
      const f=t-5-.8*i;
      if(f>-5)ink(86,...at(o,(g>0?234+3*(f-17.8):190-2.57*(f-17.8))+90*j,16+3*f),0,0,(i?.4-.08*i:.8)*clip(t/5),.4);
    }
  });
  const stops=[[-99,96.4,64.2],[222,123,37],[308,147,35],[388,130,37],[476,96,37]];
  const walk=roam(193,stops,88,end,[60,134,34,40],30),boss=route(walk,30);
  for(let f=219;f<end;f+=87){const p=boss(f);b.fire(f,p.x,p.y,toward(p,lane(f)),74,.98)}
  return {visit:b.visit.bind(b),boss};
}
const at=(o:Point,a:number,r:number):[number,number]=>[o.x+r*cs(a*rad),o.y+r*sn(a*rad)];

// 「日出づる国の天子」. Sixty blue rays are lit one after another clockwise, then sixty red
// ones back the other way, each for 37 frames after a long thin warning. The familiars of
// the three circles throw lit rings through the middle and red ones at the player.
function dawn(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),o={x:96.2,y:64.3};
  for(let s=94;s<end+74;s+=163)for(let k=0;k<2;k++)for(let j=0;j<60;j++){
    const a=(k?180-6*j:4+6*j)*rad,on=s+30*k+.47*j;
    b.span(on-74,on+42,(t,ink)=>{
      const lit=clip((t-73)/2)*clip((116-t)/6),u=cs(a),v=sn(a);
      if(lit<1)ink(k?140:141,o.x,o.y,u*240,v*240,.32*clip(t/6)*(1-lit)*clip((112-t)/4),.14);
      if(lit)ink(k?140:141,o.x,o.y,u*240,v*240,lit,.75*lit);
    });
    b.span(on-74,on+42,(t,ink)=>{if(j%6===0)ink(86,o.x,o.y,0,0,.5*clip(t/8)*clip((116-t)/8),t>73?1.1:.42)});
  }
  const turn=(g:number)=>(g-150)*.643;
  const at=(g:number)=>hubs.flatMap((q,h)=>Array.from({length:h===2?4:3},(_,j)=>{
    const s=h===2?(j%2?-1:1):h?-1:1,a=(h===2?(j<2?90:270)-s*24:h?90-120*j:90+120*j)*rad+s*turn(g)*rad;
    return {p:polar(q,a,-16),a,h,j};
  }));
  for(let g=149,k=0;g<end;g+=8.8,k++)for(const {p,a} of at(g))b.fire(g,p.x,p.y,a,371,1.1);
  for(let g=149;g<end;g+=27)for(const {p,h,j} of at(g))if(h===2?j>1:j>0)b.fire(g,p.x,p.y,toward(p,lane(g)),370,.9);
  return {visit:b.visit.bind(b),boss:()=>o};
}

export const history:Table=[[[33,34,35,36],pyramid],[[37,38,39],brief],[[40,41,42,43],crisis],[[44],sword],[[45,46],jewel],[[48,49,50,51],legend],[[52,53,54],heaven],[[47],village],[[192,194],chronicle],[[193],bridge],[[208],dawn]];

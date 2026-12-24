import {Barrage,dice,lane,rad,route,toward,type Step} from '../../th10/shots.ts';
import {tau} from '../../th10/field.ts';
import type {Scene,Table} from './index.ts';

/** Boss stops: the measured ones, then hops from one side of the axis to the other */
function hops(seed:number,start:number[][],n:number,box=[78,111,57,74]){
  const r=dice(seed),out=start.map(p=>p.slice()),mid=(box[0]+box[1])/2;
  while(out.length<n){
    const x=out[out.length-1][0]>mid?r.span(box[0],mid-2):r.span(mid+2,box[1]);
    out.push([x,r.span(box[2],box[3])]);
  }
  return out;
}

/** The rose light that swells before each ring, times and hubs in step */
const charge=(times:number[],hubs:number[][])=>(ctx:CanvasRenderingContext2D,f:number)=>times.forEach((t,k)=>{
  const u=(f-t+9)/12;
  if(u<=0||u>=1)return;
  const [x,y]=hubs[k],r=15*Math.min(1,u*2),g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#fff');g.addColorStop(.5,'#fff0f8');g.addColorStop(.72,'#f888d4c0');g.addColorStop(1,'#e050b000');
  ctx.save();ctx.globalAlpha*=Math.min(1,(1-u)*4);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();
});

// 虚符「ストリーミングドール」, 「ストリーミングマリオネット」. A closed ring of hearts runs out at speed 2,
// brakes over one second and comes to rest 92 units from Nareko. At that moment every heart scatters
// four pellets forward, slow and up to 42 degrees off its course, and hearts and pellets gather way
// together. Each ring follows a little sooner than the last one until the pace holds.
const dolls=[
  {n:16,every:90,floor:90,hubs:[[95.7,63.6],[81.2,59.7],[92,69.6]],turns:[4.35,17.6,15.5]},
  {n:48,every:90,floor:60,hubs:[[95.8,63.7],[108.7,56.8],[97.5,66.3]],turns:[5.97,2.2,2.4]},
  {n:48,every:60,floor:40,hubs:[[95.8,64],[109.5,68.7],[95.5,73.7],[109.2,68.4],[95.6,74.3],[106.4,64.1]],turns:[5.36,.2,6,3.4,2.2,2.1]},
  {n:54,every:45,floor:35,hubs:[[95.8,63.8],[81.3,60.3],[94.1,66],[80.7,59.9],[95.6,62],[83.8,71.5],[95.1,62.5],[83,65]],turns:[2.7,6.2,3.7,3.8,4.3,3.8,4.5,2]},
];
function doll(no:number,d:number,end:number):Scene{
  const w=dolls[d],b=new Barrage(end),roll=dice(no*977),times=[22.9];
  for(let gap=w.every;times[times.length-1]<end;gap=Math.max(w.floor,gap-5))times.push(times[times.length-1]+gap+.2);
  const hubs=hops(no*31,w.hubs,times.length);
  times.forEach((t,k)=>{
    const [x,y]=hubs[k],turn=(w.turns[k]??roll()*360/w.n)*rad,rest=t+61.6;
    for(let j=0;j<w.n;j++)
      b.fire(t,x,y,turn+j*2*Math.PI/w.n,484,[{v:2.02,d:30.9},{v:2.02,a:-2.02/30,d:30},{v:0,a:.0204}]);
    for(let j=0;j<w.n;j++){
      const a=turn+j*2*Math.PI/w.n,r=92.7;
      for(let i=0;i<4;i++)b.fire(rest,x+r*Math.cos(a),y+r*Math.sin(a),a+roll.span(-42,42)*rad,494,[{v:roll.span(.04,.54),a:.0194}]);
    }
  });
  return {visit:(f,ink)=>b.visit(f,ink),boss:route(times.map((t,k)=>[k?t-14:-99,...hubs[k]]),22),back:charge(times,hubs)};
}

// 群符「ラブルデータ」, 「ラブルビッグデータ」. A steady rain without gaps: grains start from rest anywhere on a line
// three fields wide along the top edge, all bound for one point half a field below the bottom, and
// gather way for 64 frames up to speed 3. So the rain thickens on its way down. Nareko takes a
// gentle step aside every 130 frames.
const rubble=[
  {rate:1,id:520,stops:[[95.6,63.6],[109,61],[91,61]]},
  {rate:4,id:520,stops:[[95.6,63.6],[79.5,59],[97,57.5]]},
  {rate:8/3,id:510,stops:[[95.6,63.6],[80,60],[68,64],[58,62]]},
  {rate:4,id:510,stops:[[95.6,63.6],[80,60],[64,62],[81,58]]},
];
const tints=[6,0,6,5,2,1,4,3,9,2,5,4];
function rubbles(no:number,d:number,end:number):Scene{
  const w=rubble[d],b=new Barrage(end,16),roll=dice(no*613),sink={x:96,y:336};
  for(let j=0,t=19.2;t<end;t=19.2+ ++j/w.rate){
    const x=96+roll.span(-288,288);
    b.fire(t,x,0,Math.atan2(sink.y,sink.x-x),w.id+tints[Math.floor(roll()*tints.length)],[{v:0,a:3/64,d:64},{v:3}],1,0);
  }
  const hubs=hops(no*17,w.stops,9,[62,112,56,66]);
  return {visit:(f,ink)=>b.visit(f,ink),boss:route(hubs.map((p,k)=>[k?13+130*k:-99,...p]),30)};
}

// 「シカを射るだけの美しい記憶」. Volleys of 1, 3, 5 or 6 arrows, ten frames apart and each aimed afresh, fly
// at speed 3. All the way, and for a good stretch beyond the edge, an arrow sheds a grain every one
// and a half frames, thrown back within 45 degrees of where it came from at speed 1 to 1.5.
// Nareko moves on two seconds after the last arrow and shoots again 40 frames later.
const hunts=[
  {n:1,stops:[[95.6,71.5],[127.5,88],[83,86]]},
  {n:3,stops:[[95.6,71.5],[128,56],[84,62]]},
  {n:5,stops:[[95.6,71.5],[128,56],[91,81]]},
  {n:6,stops:[[95.6,71.5],[128,70],[84,72]]},
];
function hunt(no:number,d:number,end:number):Scene{
  const w=hunts[d],b=new Barrage(end,120),roll=dice(no*389),every=90.4+10*w.n,stops=hops(no*7,w.stops,Math.ceil(end/every)+1,[80,128,56,88]);
  stops.forEach(([x,y],k)=>{
    for(let i=0;i<w.n;i++){
      const t=12.4+k*every+10*i,a=toward({x,y},lane(t));
      b.fire(t,x,y,a,506,[{v:3}],1,3,88);
      for(let u=7.2;u<88;u+=1.5){
        const r=3*u;
        b.fire(t+u,x+r*Math.cos(a),y+r*Math.sin(a),a+Math.PI+roll.span(-45,45)*rad,495,roll.span(1,1.5));
      }
    }
  });
  return {visit:(f,ink)=>b.visit(f,ink),boss:route(stops.map((p,k)=>[k?k*every-1:-99,...p]),27)};
}

// 虚構「ディスコミュニケーション」. A closed ring that opens at speed 1. Its bullets take turns clockwise:
// ball, knife, capsule, heart, blossom, cube, star, arrow. Balls and capsules fly straight on.
// Knives stop after 62 frames, turn to the player and gather way. Hearts brake, hang still for two
// seconds and move on. Blossoms part in two that each curve off through 120 degrees. Cubes come
// back from the first wall, stop and burst. Stars rebound twice. Arrows take aim at the player
// from any wall but the floor. The rings follow after 140, 130, ... and at last every 90 frames.
const discos=[
  {n:24,hubs:[[95.8,71.6],[85.6,69.2],[77.2,62.4],[86.2,67.5]],balls:[57.5,87.2,55]},
  {n:56,hubs:[[95.8,71.5],[105.4,68.2],[115.2,70.8],[104.8,70.8],[114.8,71.7],[104.4,72.1]],balls:[47.6,14.1,46.7,34.7,12.4]},
  {n:80,hubs:[[95.7,71.9],[105.8,70.4],[113.3,77],[103,75.8],[110.5,69],[100,69.4]],balls:[19.5,3.3,33.3,20.7,35.1]},
  {n:120,hubs:[[95.8,71.8],[104.5,66.5],[112.7,72.5],[105.6,80],[98.1,72.6],[106,72]],balls:[8.2,19,23,19.8,19.8]},
];
/** Frames at speed 1 until the field's edge, and the heading after a rebound there */
function wall(x:number,y:number,a:number){
  const u=Math.cos(a),v=Math.sin(a),h=u>0?(192-x)/u:-x/u,w=v>0?(224-y)/v:-y/v,d=Math.min(h,w);
  return {d,x:x+u*d,y:y+v*d,a:h<w?Math.PI-a:-a,floor:w<=h&&v>0};
}
function disco(no:number,d:number,end:number):Scene{
  const w=discos[d],b=new Barrage(end),roll=dice(no*251),times=[8];
  for(let gap=140;times[times.length-1]<end;gap=Math.max(90,gap-10))times.push(times[times.length-1]+gap+.1);
  const hubs=hops(no*43,w.hubs,times.length,[74,118,55,74]);
  times.forEach((t,k)=>{
    const [x,y]=hubs[k],start=(w.balls[k]??roll()*360)*rad;
    // The large bullets lie under the small ones
    for(const kind of [6,0,3,5,4,2,1,7])for(let j=kind;j<w.n;j+=8){
      const a=start+j*tau/w.n,at=(r:number)=>({x:x+r*Math.cos(a),y:y+r*Math.sin(a)}),go=(id:number,steps:Step[]|number,life=1e9)=>b.fire(t,x,y,a,id,steps,1,5,life);
      switch(kind){
        case 0:go(486,1);break;
        case 1:go(504,[{v:1,d:62.4},{face:toward(at(62.4),lane(t+62.4)),v:0,a:1/36,d:90},{v:2.5}]);break;
        case 2:go(514,1);break;
        case 3:go(484,[{v:1,d:62},{v:1,a:-1/30,d:30},{v:0,d:58},{v:0,a:2/35,d:35},{v:2}]);break;
        case 4:{
          go(497,1,62);
          const p=at(62);
          for(const s of [-1,1])b.fire(t+62,p.x,p.y,a-3*s*rad,497,[...Array.from({length:20},()=>({v:1,turn:6*s*rad,d:3})),{v:1,turn:3*s*rad}],1,0);
          break;
        }
        case 5:{
          const q=wall(x,y,a);
          go(485,[{v:1,d:q.d},{face:q.a,v:1,a:-1/30,d:30},{v:0}],q.d+92);
          const cx=q.x+15*Math.cos(q.a),cy=q.y+15*Math.sin(q.a);
          b.span(t+q.d+90,t+q.d+104,(age,ink)=>ink(530,cx,cy,1,0,Math.min(1,age/3,(14-age)/7),.45+age*.05));
          break;
        }
        case 6:{
          const q=wall(x,y,a),z=wall(q.x,q.y,q.a);
          go(487,[{v:1,d:q.d},{face:q.a,v:1,d:z.d},{face:z.a,v:1}]);break;
        }
        default:{
          const q=wall(x,y,a);
          go(507,q.floor?1:[{v:1,d:q.d},{face:toward(q,lane(t+q.d)),v:0,a:1/30,d:90},{v:3}]);
        }
      }
    }
  });
  return {visit:(f,ink)=>b.visit(f,ink),boss:route(times.map((t,k)=>[k?t-13:-99,...hubs[k]]),32),back:charge(times,hubs)};
}

export const deer:Table=[[[41,42,43,44],doll],[[45,46,47,48],rubbles],[[49,50,51,52],hunt],[[53,54,55,56],disco]];

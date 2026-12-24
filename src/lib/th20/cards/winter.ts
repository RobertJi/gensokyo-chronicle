import {Barrage,dice,ease,lane,rad,toward,type Point,type Step} from '../../th10/shots.ts';
import {clip,cs,sn} from '../../th08/rule/field.ts';
import type {Scene,Table} from './index.ts';

// 石神「巌となるさざれ石」. A single spiral lays out crystals at rest, each 137.5° on from the last
// and a constant step further out, so that they form the lattice of a sunflower. None is put
// within 15 of the player. Every crystal waits 70 frames, then turns to any direction at random,
// creeps off and after another second picks up speed. The game holds no more than 2000
// bullets: on Lunatic the outer turns of the later spirals fall out until older ones have left.
//       crystals per frame, in all, step outwards, final speed, frames from spiral to spiral
const spirals:[number,number,number,number,number][]=[[6,330,.5,.5,185],[20,1100,.15,.5,185],[26,1400,.125,.7,191],[36,2125,.08,.7,195]];
// Bearing of the first crystal and Ariya's place for the spirals seen in the footage
const seats:number[][][]=[[[189.4,96,64],[127.7,107.8,55]],[[332.1,96,64],[282.2,109,57.5]],[[169.7,96,64],[273.4,110.2,62]],[[100,96,64],[242.1,81.5,68]]];
const TURN=137.5032,HOLD=70,CREEP=30,PUFF=9,ROOM=12;
function boulder(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10,ROOM),r=dice(no*17+5),[rate,count,step,fast,every]=spirals[d],stops=seats[d].map(s=>s.slice());
  const slow=.1,gain=(fast-slow)/CREEP,first=13.4;
  const way=(age:number)=>age<0?0:age<CREEP?slow*age:age<2*CREEP?slow*age+gain*(age-CREEP)**2/2:slow*2*CREEP+gain*CREEP*CREEP/2+fast*(age-2*CREEP);
  while(first+every*stops.length<end+60){
    const [,x,y]=stops[stops.length-1],side=x>103?-1:x<89?1:r()<.5?-1:1;
    stops.push([r.span(0,360),x+side*r.span(12,16),clip((y+r.span(-7,8)-52)/26)*26+52]);
  }
  let live:{s:number,x:number,y:number,u:number,w:number}[]=[];
  stops.forEach(([turn,cx,cy],v)=>{
    const start=first+every*v;
    for(let i=0;i<count;i++){
      const s=start+i/rate;
      if(i%(rate/2)===0)live=live.filter(q=>{
        const l=way(s-q.s-HOLD),x=q.x+l*q.u,y=q.y+l*q.w;
        return x>-ROOM&&x<192+ROOM&&y>-ROOM&&y<224+ROOM;
      });
      const a=(turn-TURN*i)*rad,l=step*i,x=cx+l*cs(a),y=cy+l*sn(a),p=lane(s),face=r.span(0,360)*rad;
      if(s>end||live.length>=2000||x<-ROOM||x>192+ROOM||y<-ROOM||y>224+ROOM||Math.hypot(x-p.x,y-p.y)<15)continue;
      live.push({s,x,y,u:cs(face),w:sn(face)});
      b.fire(s,x,y,a,612,0,1,PUFF,PUFF).grow=age=>(1.5-1.05*age/PUFF)/(1.5-.5*clip((age+.5)/PUFF));
      b.fire(s,x,y,a,602,[{v:0,d:HOLD},{v:slow,face,d:CREEP},{v:slow,a:gain,d:CREEP},{v:fast}],1,0).show=s+PUFF;
    }
  });
  // The next place is reached just as the new spiral begins
  const boss=(f:number)=>{
    const v=Math.min(stops.length-1,Math.max(0,Math.floor((f-first+28)/every))),h=f-first-every*v+28;
    const [,x,y]=stops[v],[,p,q]=stops[Math.max(0,v-1)],k=v?1-(1-clip(h/31))**2:1;
    return {x:p+(x-p)*k,y:q+(y-q)*k};
  };
  return {visit:(f,ink)=>b.visit(f,ink),boss};
}

/** What a crystal does on each stretch between two walls: speeds, and spreads either way in degrees */
type Bounce={speeds:number[],spreads:number[]};
/** Fly a crystal inside the frame until its last bounce, returns the time at which it leaves */
function rebound(b:Barrage,r:ReturnType<typeof dice>,s:number,p:Point,a:number,id:number,{speeds,spreads}:Bounce,aim?:(f:number)=>Point){
  const legs:Step[]=[];
  let t=s,{x,y}=p,face=a;
  for(let n=0;;n++){
    const u=cs(face),w=sn(face),v=speeds[n],side=Math.max(0,(u>0?192-x:x)/Math.abs(u)),rise=Math.max(0,(w>0?224-y:y)/Math.abs(w)),l=Math.min(side,rise);
    if(n===speeds.length-1){legs.push({v,face});t+=l/v;break}
    if(l>.01){legs.push({v,face,d:l/v});t+=l/v;x+=l*u;y+=l*w}
    // Aimed crystals head for the player again, the others are thrown back as from a mirror
    face=aim?toward({x,y},aim(t)):side<rise?Math.atan2(w,-u):Math.atan2(-w,u);
    const lean=r.span(-1,1)*spreads[n]*rad,q=x+cs(face+lean),h=y+sn(face+lean);
    // An aimed crystal may turn the wrong way and waste a bounce, a mirrored one never does
    if(aim||q>0&&q<192&&h>0&&h<224)face+=lean;
  }
  b.fire(s,p.x,p.y,a,id,legs,1,4);
  return t;
}
/** The first moment after t at which no more than few of the crystals are left */
const thin=(ends:number[],t:number,few:number)=>{
  const later=ends.filter(e=>e>t).sort((p,q)=>p-q);
  return later.length<=few?t:later[later.length-1-few];
};

// 死符「永遠の冬」 and 「恒久の冬」. One long file of crystals, one a frame, is shot at where the player
// stood when it began. At every edge of the field each crystal takes aim anew, with ever more
// scatter and less speed, and at the seventh edge, on Easy the sixth, it slips out. When only few are left the next file follows.
const chase=[3,3.5,3,2.5,2.23,2,1.8],astray=[11,17,42,56,75,90];
//           crystals, how many may be left, bounces
const files=[[60,30,5],[120,22,6],[150,45,6],[190,62,6]];
// The circuit on which the player leads the swarm round the field: frame, x, y
const rounds=[
  [20,90,215,40,97,215,60,117,215,80,170,187,100,183,130,120,185,79,140,166,37,160,113,15,180,52,35,200,13,75,220,55,136,240,101,207,260,110,217,280,110,160,300,103,158,340,95,138,380,80,165,420,92,190],
  [20,89,215,40,97,215,60,140,214,80,180,181,100,181,144,120,181,88,140,136,36,160,106,14,180,44,38,200,13,65,220,12,139,240,75,185,260,96,215,280,127,200,300,145,130,320,161,65,340,130,38,360,71,28,380,35,44,400,18,115,420,24,189,440,62,188,460,99,176,480,93,185],
  [20,90,215,40,97,214,60,134,208,80,175,187,100,180,139,120,181,90,140,160,33,160,108,10,180,46,28,200,8,64,220,8,126,240,58,189,260,90,216,280,102,210,300,152,154,320,154,100,340,122,43,360,66,30,380,33,53,400,12,108,420,35,157,440,35,182,460,60,180,480,103,196,580,92,194],
  [20,98,215,40,107,214,60,142,210,80,180,187,100,181,144,120,181,85,140,160,30,160,78,18,180,35,20,200,8,58,220,8,125,240,14,186,260,60,213,280,99,216,300,118,185,320,151,115,340,147,87,360,131,28,380,65,30,400,35,22,420,14,69,440,12,108,460,22,153,480,85,173,500,97,208,520,88,201,540,80,186,600,96,188]];
function file(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),r=dice(no*7+3),[count,few,turns]=files[d],track=rounds[d],starts=[19],ends:number[]=[],hub={x:96,y:104};
  const path=(f:number):Point=>{
    let i=0;
    while(i<track.length-3&&f>=track[i+3])i+=3;
    const u=i<track.length-3?clip((f-track[i])/(track[i+3]-track[i])):0,at=(k:number)=>track[i+k]+(u?(track[i+3+k]-track[i+k])*u:0);
    return {x:at(1),y:at(2)};
  };
  const aim=(f:number)=>{
    let p=path(f);
    for(const s of starts.slice(1))if(f>s-20){const q=path(f-s+19),k=ease((f-s+20)/40);p={x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k}}
    return p;
  };
  for(let k=0;starts[k]<end;k++){
    const s=starts[k],a=toward(hub,aim(s));
    // Stragglers still chase along the old circuit when the next file starts the player on a new one
    for(let i=0;i<count;i++)ends.push(rebound(b,r,s+i,hub,a+r.span(-9,9)*rad,601,{speeds:chase.slice(0,turns+1),spreads:astray},aim));
    starts.push(thin(ends,s+count+36,few));
  }
  return {visit:(f,ink)=>b.visit(f,ink),boss:()=>hub,aim};
}

// 生符「混沌の冬」. Four files at once, one to each corner and each of its own colour. At the edges
// the crystals are thrown back like light, a little askew and slower each time. The next files
// follow when enough of them have left.
//           crystals to a file, how many may be left, speeds
const corners:[number,number,number[]][]=[
  [15,30,[3,2,1.8,1.6,1.5,1.4,1.3]],[25,60,[3,2,1.8,1.6,1.5,1.4,1.3]],
  [33,65,[3,2.33,2,1.9,1.8,1.7,1.6]],[40,65,[3,2.7,2.5,2.3,2.1,2,1.9]]];
function chaos(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),r=dice(no*7+3),[count,few,speeds]=corners[d],ends:number[]=[],hub={x:96,y:72};
  for(let s=5;s<end;s=thin(ends,s+count+36,few))
    for(let i=0;i<count;i++)[600,605,603,601].forEach((id,k)=>
      ends.push(rebound(b,r,s+i,hub,(45+90*k+r.span(-11,11))*rad,id,{speeds,spreads:[10,10,18,28,33,36]})));
  return {visit:(f,ink)=>b.visit(f,ink),boss:()=>hub};
}
export const winter:Table=[[[73,74,75,76],boulder],[[77,78,79,80],file],[[81,82,83,84],chaos]];

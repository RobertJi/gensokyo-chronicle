import {clip,cs,sn,tau,type Ink} from './field.ts';

// Positions are in the 192 × 224 field and time is in 30 Hz frames, so one
// unit per frame equals one pixel per frame at the game's 60 Hz.
export type Point={x:number,y:number};
export type Step={
  v:number,          // speed along the heading when the step begins
  a?:number,         // acceleration along the heading
  d?:number,         // duration, the last step runs until the edge
  turn?:number,      // turn relative to the current heading
  face?:number,      // absolute heading
  g?:[number,number],// acceleration in field axes, on top of a
  keep?:boolean,     // carry the current velocity over instead of v
};
type Leg={t:number,x:number,y:number,vx:number,vy:number,ax:number,ay:number,dir:number};
type Shot={s:number,e:number,id:number,size:number,legs:Leg[],pop:number,show:number,still?:number,grow?:(age:number)=>number};
type Span={s:number,e:number,draw:(f:number,ink:Ink)=>void};
export type Card={visit(f:number,ink:Ink):void,boss(f:number):Point,hidden?:(f:number)=>boolean,aim?:(f:number)=>Point};

export function dice(seed:number){
  let a=seed>>>0;
  const next=()=>{
    a=a+0x6d2b79f5>>>0;
    let t=Math.imul(a^a>>>15,1|a);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return ((t^t>>>14)>>>0)/4294967296;
  };
  return Object.assign(next,{span:(lo:number,hi:number)=>lo+(hi-lo)*next()});
}
export const rad=tau/360;
export const ease=(u:number)=>{const s=clip(u);return s*s*(3-2*s)};

/** Boss route through [frame, x, y] stops, each glide ending on its frame. */
export function route(stops:number[][],glide=30){
  return (f:number):Point=>{
    let i=0;
    while(i<stops.length-1&&f>=stops[i+1][0])i++;
    const [,x,y]=stops[i],n=stops[i+1];
    if(!n)return {x,y};
    const span=Math.min(glide,n[0]-stops[i][0]),s=ease((f-n[0]+span)/span);
    return {x:x+(n[1]-x)*s,y:y+(n[2]-y)*s};
  };
}
/** Continue measured stops with short hops inside the boss's usual box. */
export function roam(seed:number,stops:number[][],every:number,end:number,box=[62,130,34,66],hop=30){
  const r=dice(seed),out=stops.map(s=>s.slice());
  for(let [f,x,y]=out[out.length-1];(f+=every)<end;){
    const side=x>(box[0]+box[1])/2+14?-1:x<(box[0]+box[1])/2-14?1:r()<.5?-1:1;
    x=Math.max(box[0],Math.min(box[1],x+side*r.span(.35,1)*hop));
    y=Math.max(box[2],Math.min(box[3],y+r.span(-.5,.5)*hop));
    out.push([f,x,y]);
  }
  return out;
}

export class Barrage{
  shots:Shot[]=[];
  spans:Span[]=[];
  private slots:Shot[][]=[];
  private readonly limit:number;
  private readonly wide:number;
  /** wide is how far bullets may leave the field before they are dropped */
  constructor(limit:number,wide=14){this.limit=limit;this.wide=wide}
  private inside(x:number,y:number){const w=this.wide;return x> -w&&x<192+w&&y> -w&&y<224+w}

  /** Launch one bullet. Headings are in radians, clockwise on screen. */
  fire(t:number,x:number,y:number,angle:number,id:number,steps:Step[]|number,size=1,pop=3,life=1e9){
    if(typeof steps==='number')steps=[{v:steps}];
    const legs:Leg[]=[];
    let dir=angle,at=t,vx=0,vy=0;
    for(const p of steps){
      if(p.face!==undefined)dir=p.face;
      dir+=p.turn??0;
      const u=cs(dir),v=sn(dir),a=p.a??0;
      if(!p.keep){vx=u*p.v;vy=v*p.v}
      const ax=(p.keep?0:u*a)+(p.g?.[0]??0),ay=(p.keep?0:v*a)+(p.g?.[1]??0);
      legs.push({t:at,x,y,vx,vy,ax,ay,dir});
      const d=p.d;
      if(d===undefined)break;
      x+=vx*d+ax*d*d/2;y+=vy*d+ay*d*d/2;vx+=ax*d;vy+=ay*d;at+=d;
      if(p.keep)dir=Math.atan2(vy,vx);
    }
    let e=Math.min(this.limit,t+life),been=false;
    // The game keeps a bullet that still has a change of course to come.
    const settled=legs[legs.length-1].t;
    for(let f=t;f<e;f+=3){
      const p=place(legs,f);
      if(this.inside(p.x,p.y))been=true;
      else if(f>=settled&&(been||f>settled+240)){e=f+1;break}
    }
    const shot:Shot={s:t,e,id,size,legs,pop,show:t};
    if(t>=this.limit)return shot;
    this.shots.push(shot);
    for(let k=Math.max(0,Math.floor(t/16));k<=Math.floor(e/16);k++)(this.slots[k]??=[]).push(shot);
    return shot;
  }
  /** n bullets evenly round the circle */
  ring(t:number,x:number,y:number,n:number,start:number,id:number,steps:Step[]|number,size=1,r=0){
    for(let j=0;j<n;j++){
      const a=start+j*tau/n;
      this.fire(t,x+r*cs(a),y+r*sn(a),a,id,steps,size);
    }
  }
  /** Drawing without a bullet of its own: lasers, orbs and trails. */
  span(s:number,e:number,draw:(age:number,ink:Ink)=>void){
    if(s<this.limit)this.spans.push({s,e:Math.min(e,this.limit),draw});
  }
  visit(f:number,ink:Ink){
    for(const s of this.spans)if(f>=s.s&&f<s.e)s.draw(f-s.s,ink);
    for(const s of this.slots[Math.floor(f/16)]??[]){
      if(f<s.show||f>=s.e)continue;
      const p=place(s.legs,f,s.still),born=s.pop?clip((f-s.s+.5)/s.pop):1;
      ink(s.id,p.x,p.y,p.u,p.v,born,s.size*(1.5-.5*born)*(s.grow?.(f-s.s)??1));
    }
  }
}
function place(legs:Leg[],f:number,still?:number){
  let i=legs.length-1;
  while(i&&legs[i].t>f)i--;
  const l=legs[i],s=f-l.t,vx=l.vx+l.ax*s,vy=l.vy+l.ay*s,q=Math.hypot(vx,vy);
  // A grain at rest keeps its heading, a figure in motion its strokes.
  if(still!==undefined&&i<legs.length-2)return {x:l.x+l.vx*s+l.ax*s*s/2,y:l.y+l.vy*s+l.ay*s*s/2,u:cs(still),v:sn(still)};
  return {x:l.x+l.vx*s+l.ax*s*s/2,y:l.y+l.vy*s+l.ay*s*s/2,
    u:q>.04?vx/q:cs(l.dir),v:q>.04?vy/q:sn(l.dir)};
}
/** Reach speed v from rest at rate a */
export const swell=(a:number,v:number):Step[]=>[{v:0,a,d:v/a},{v}];
/** The crane's usual lane, used wherever the original aims at the player */
export const lane=(f:number):Point=>({x:96+26*sn(f*.0173),y:188+7*sn(f*.0127+1)});
export const toward=(p:Point,q:Point)=>Math.atan2(q.y-p.y,q.x-p.x);

// Continuous playfield coordinates. One diagram unit spans two pixels of a 384 × 448 field.
export const tau=2*Math.PI, cs=Math.cos, sn=Math.sin;
export const clip=(x:number)=>Math.max(0,Math.min(1,x));
export const ease=(x:number)=>{const a=clip(x);return a*a*(3-2*a)};
export type Point={x:number,y:number};
export type Ink=(type:number,x:number,y:number,u:number,v:number,opacity:number,size:number)=>void;
type Event=(age:number,paint:Ink)=>void;
export function timeline(no:number,seconds:number,knots:number[][]){
  const rank=(no-1)%4;
  let seed=785307+no*9139;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  function centre(t:number):Point{
    if(!knots.length)return {x:96,y:64};
    const j=Math.min(knots.length-2,Math.max(0,Math.floor(5*t)));
    const u=clip(t*5-j);
    return {x:knots[j][0]*(1-u)+knots[j+1][0]*u,y:knots[j][1]*(1-u)+knots[j+1][1]*u};
  }
  const bins:{birth:number,life:number,fn:Event}[][]=[];
  function add(birth:number,life:number,fn:Event){
    const event={birth,life,fn};
    for(let j=Math.max(0,Math.floor(birth));j<=Math.min(Math.floor(seconds+3),Math.floor(birth+life));j++)(bins[j]??=[]).push(event);
  }
  function visit(t:number,paint:Ink){
    for(const e of bins[Math.floor(t)]??[]){
      const age=t-e.birth;
      if(age>=0&&age<e.life)e.fn(age,paint);
    }
  }
  function run(birth:number,interval:number,fn:(t:number,i:number)=>void){
    for(let i=0;birth+i*interval<seconds+2;i++)fn(birth+i*interval,i);
  }
  function ring(count:number,phase:number,fn:(angle:number,i:number)=>void){
    for(let j=0;j<count;j++)fn(phase+tau*j/count,j);
  }
  function ray(t:number,type:number,p:Point,a:number,speed:number,life=7,scale=1){
    const u=speed*cs(a),v=speed*sn(a);
    add(t,life,(s,ink)=>ink(type,p.x+u*s,p.y+v*s,u,v,clip(16*s)*clip((life-s)*6),scale));
  }
  function beam(t:number,id:number,p:Point,u:number,v:number,life:number,width:number,rise=.12){
    add(t,life,(s,ink)=>ink(id,p.x,p.y,u,v,clip(s/rise)*clip((life-s)/rise),width));
  }
  return {no,rank,seconds,add,visit,run,ring,ray,beam,centre,random};
}
export type Field=ReturnType<typeof timeline>;

import {type Ink,clip,dot,random,tau} from './field.ts';

// 飛鉢: four flowers each let go of one closed ring of charms. A ring is a
// saucer: it opens, spins and sinks as one body. All figures were measured
// from the footage in 30 Hz frames on the 192 × 224 field.
//
//   radius   4 at launch, 1.85 per frame easing to .8 after thirty frames
//   drift    .57 per frame, straight down or towards the crane's lane
//   spin     about one unit per frame along the rim, so it slows with size.
//            Upper and lower flowers turn against each other and swap hands
//            with every wave.
export const VIOLET=57,CYAN=51,GOLD=53,PINK=56,RED=55;
// Count per ring by colour. The colour, the count and the interval change together.
const quantity=[
  {[VIOLET]:24,[CYAN]:18,[GOLD]:20,[PINK]:22,[RED]:24},
  {[VIOLET]:24,[CYAN]:20,[GOLD]:22,[PINK]:24,[RED]:26},
  {[VIOLET]:24,[CYAN]:24,[GOLD]:26,[PINK]:28,[RED]:30},
  {[VIOLET]:24,[CYAN]:24,[GOLD]:26,[PINK]:28,[RED]:30},
] as Record<number,number>[];
const V=VIOLET,C=CYAN,G=GOLD,P=PINK,R=RED;
const launches:[number,number][][]=[
  [[6,V],[156,V],[309,V],[459,C],[585,C],[711,G],[825,G]],
  [[8,V],[161,V],[314,C],[440,C],[566,G],[680,P],[779,P]],
  [[0,V],[148,V],[304,V],[460,C],[586,C],[718,G],[832,G]],
  [[3.4,V],[153.4,V],[303.4,V],[453.4,C],[579.4,G],[693.4,G],[807.4,P],[906.4,R],[981.4,R],
    [1056.4,R],[1131.4,R],[1206.4,R],[1281.4,R]],
];
export const flowers:[number,number][]=[[64,27],[128,27],[40,93.7],[152,93.7]];
export const opening=(no:number)=>launches[no-97].map(v=>v[0]);

export function radius(s:number){return s<30?4+1.85*s-.0175*s*s:43.75+.8*(s-30)}
const step=.5;
const spin:number[]=[0];
function turn(s:number){
  const q=s/step,i=Math.floor(q);
  while(spin.length<i+2){
    const t=(spin.length-.5)*step;
    spin.push(spin[spin.length-1]+step*1.04*Math.min(1,t/18)/radius(t));
  }
  return spin[i]+(spin[i+1]-spin[i])*(q-i);
}
// Waves 2 and 3 of every four aim. The player is there when they do.
const aimed=(w:number)=>w%4===1||w%4===2;
export function saucerSight(no:number,f:number){
  return launches[no-97].some(([t],w)=>aimed(w)&&f>=t-3&&f<=t+1)?{x:96,y:178}:null;
}
export type Ring={x:number,y:number,r:number,n:number,start:number,rate:number,color:number,
  u:number,v:number,grow:number,alpha:number,key:number};
export function rings(no:number,f:number,fn:(ring:Ring)=>void){
  const d=no-97;
  launches[d].forEach(([t,color],w)=>{
    const s=f-t;
    if(s<=0||s>520)return;
    const r=radius(s),grow=s<30?1.85-.035*s:.8,n=quantity[d][color];
    for(let j=0;j<4;j++){
      const [x,y]=flowers[j],dx=96-x,dy=178-y,len=Math.hypot(dx,dy);
      const u=aimed(w)?.57*dx/len:0,v=aimed(w)?.57*dy/len:.6;
      // Left and right mirror each other
      const mirror=j%2?-1:1,hand=mirror*(j<2?1:-1)*(w%2?-1:1);
      const angle=.41+random(w*17+(j<2?3:8)+d)*tau/n+hand*mirror*turn(s);
      fn({x:x+u*s,y:y+v*s,r,n,color,u,v,grow,alpha:clip(s/6),
        start:mirror>0?angle:Math.PI-angle,rate:hand*1.04*Math.min(1,s/18)/r,key:50001+w*400+j*50});
    }
  });
}
export function saucers(no:number,f:number,ink:Ink){
  rings(no,f,({x,y,r,n,color,u,v,grow,alpha,start,rate,key})=>{
    for(let i=0;i<n;i++){
      const a=start+i*tau/n,c=Math.cos(a),s=Math.sin(a);
      dot(ink,color,key+i,x+r*c,y+r*s,u+grow*c-r*rate*s,v+grow*s+r*rate*c,alpha);
    }
  });
}

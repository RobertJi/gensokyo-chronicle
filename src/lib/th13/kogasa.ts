import {type Ink,dot,rad,clip,ease} from '../th12/field.ts';

// A complete turn contains three interleaved speeds. The small angles
// within a spoke are important where the branches begin to separate.
const layers=[
  Array.from({length:7},(_,i)=>[i*9.115,.5*i,[6,3,3,2,1,0,7][i]]),
  [[11,.42,3],[30,1.02,2],[47.7,2.25,0],[67.6,2.68,7]],
  [[12.7,-.25,3],[31,.76,2],[43.5,.18,6],[49.6,1.74,0],[62.1,.24,7],[81,2.3,6]]
];
const stops=[
  [[96.25,72.25,41.3],[143,48,49.2],[83,45,19],[42,68,46]],
  [[96.25,72.25,43.1],[153.75,79.75,43.8],[94,72,17],[44,55,46]]
];
function wheel(n:number){
  const l=n===32,count=l?3:2;
  const speeds=l?[2.15,1.575,1]:[2,1.8,1.6];
  const offsets=l?[.04,-1,-3.4]:[.32,0,0];
  return stops[+l].map(([x,y,phi])=>{
    const shots=[];
    for(let j=0;j<20;j++){
      for(let i=0;i<count;i++)for(let z=0;z<3;z++){
        for(const [index,[a,h,c]] of layers[z].entries()){
          const angle=rad*(phi+63.8*j+i*360/count+a);
          const u=Math.cos(angle)*speeds[z],v=Math.sin(angle)*speeds[z];
          const grain=z===0?index%2===0:z===1?index===3:[2,4,5].includes(index);
          shots.push({u,v,x,y,t:3.5*j+h+offsets[z]+4,id:(grain?100:0)+c});
        }
      }
    }
    return shots;
  });
}
const wheels=[wheel(31),wheel(32)];
export function kogasaAt(n:number,f:number,data:Uint16Array){
  const a=stops[n-31],i=Math.floor(f/160)%a.length;
  const [x,y]=a[i],[u,v]=a[(i+1)%a.length];
  const h=ease((f%160-75)/34);
  return {x:x+(u-x)*h,y:y+(v-y)*h};
}
export function kogasa(n:number,f:number,ink:Ink,data:Uint16Array){
  const a=wheels[n-31];
  for(let g=Math.max(0,Math.floor(f/160)-2);g*160<=f;g++){
    const rows=a[g%a.length],h=f-160*g;
    for(let i=0;i<rows.length;i++){
      const p=rows[i],age=h-p.t;
      if(age<=0)continue;
      dot(ink,p.id,1+i+2000*g,p.x+p.u*age,p.y+p.v*age,p.u,p.v,clip(age/6));
    }
  }
}

import {type Ink,clip,dot,ease,rad} from './field.ts';

// 紫雲: spokes of light sweep round Byakuren, eight degrees apart. Each spoke
// is a rank of orbs with a rank of slower darts behind it. The orbs start on
// the left. The darts start below. On Easy and Normal each has one arm and
// they turn against each other. From Hard on both have two arms that part,
// meet on the far side and pass through one another.
export const omenPeriod=150;
const begin=[-4,-3,4,5],from=[183,188,170,169];
const orbs=[[1,.8],[1,.86,.73,.61],[1,.85,.71,.58],[1,.83,.705,.57]];
const darts=[[1,.72],[1,.8,.62],[1,.8,.62],[1,.82,.66,.5]];
const pace=[.92,.96,1,1];
// Where she stands for each sweep
const stands=[
  [[96,64],[74,48],[117,48],[96,64]],[[96,64],[117,48],[92,46],[126,50]],
  [[96,64],[66,58],[104,60],[84,48]],[[96,64],[68,64],[106,50],[92,58]],
];
export function omenAt(n:number,f:number){
  const d=n-78,s=Math.max(0,f-begin[d]),w=Math.floor(s/omenPeriod),k=ease((s-w*omenPeriod-126)/22);
  const [x,y]=stands[d][w%4],[u,v]=stands[d][(w+1)%4];
  return {x:x+(u-x)*k,y:y+(v-y)*k};
}
const beat=1.16,spokes=107;
/** Bullets leave a rim of radius 26 slowly and gather speed for a second */
const reach=(t:number,v:number)=>26+v*(t<30?.69*t+.31*t*t/60:t-4.65);
const pull=(t:number,v:number)=>v*(t<30?.69+.31*t/30:1);
export function omen(n:number,f:number,ink:Ink){
  const d=n-78,both=n>=80;
  for(let w=0;w*omenPeriod+begin[d]<f;w++){
    const s=f-w*omenPeriod-begin[d];
    if(s>380)continue;
    const [x,y]=stands[d][w%4];
    for(let k=0;k<spokes;k++){
      const t=s-k*beat;
      if(t<=0)break;
      for(let arm=0;arm<(both?2:1);arm++){
        const key=50001+w*4000+k*32+arm*16;
        const hand=arm?1:-1;
        const a=rad*(from[d]+hand*8*(k+arm*.5)),u=Math.cos(a),v=Math.sin(a);
        orbs[d].forEach((q,i)=>{
          const r=reach(t,3.2*pace[d]*q),z=pull(t,3.2*pace[d]*q);
          if(r<290)dot(ink,6,key+i,x+r*u,y+r*v,u*z,v*z,clip(t/6));
        });
        const b=rad*(104-hand*8*(k+arm*.5)),p=Math.cos(b),o=Math.sin(b);
        darts[d].forEach((q,i)=>{
          const r=reach(t,1.72*pace[d]*q)-4,z=pull(t,1.72*pace[d]*q);
          if(r<290)dot(ink,10,key+8+i,x+r*p,y+r*o,p*z,o*z,clip(t/6));
        });
      }
    }
  }
}

import {type Ink,clip,random,ray} from './field.ts';

// 光魔: blades of light sweep in from both sides on circles of radius 126 and
// cross the field at four units per frame. Each side sends one blade per beat.
// Four beats step across the field, then the row starts again half a step off.
const beat=[7.08,7.08,6.05,4.975];
const left=[23,22.5,24.2,27.4],right=[36.4,36,44.7,46.4];
type Blade={t:number,h:number};
/** Heights read from the footage where a blade was visible, the rule elsewhere */
export function blades(no:number,data:Uint16Array,side:number,upto:number){
  const d=no-86,out:Blade[]=[];
  const seen:[number,number][]=[];
  for(let i=0;i<data.length;i+=2)if((data[i+1]>=500)===(side<0))seen.push([data[i],data[i+1]%500]);
  for(let k=side<0?1:0;;k++){
    const t=(side<0?right:left)[d]+k*beat[d];
    if(t>upto)break;
    const row=k%4,group=Math.floor(k/4);
    const h=side<0?241-row*62+(random(k*7+d*31+5)-.5)*29:
      33+row*61+(group%2)*25+(random(k*5+d*23+2)-.5)*27;
    const hit=seen.find(v=>Math.abs(v[0]-t)<=beat[d]*.46);
    out.push({t:hit?.[0]??t,h:hit?.[1]??h});
  }
  return out;
}
export const bladeHalf=.232,bladeRadius=126;
// Every flower throws a single star at the crane, all four at once. The
// pause between volleys starts long and closes in.
const first=[148,148,143,144],wait=[96,72,50,50],closing=[4.3,3.2,2.25,2.25];
export function volleys(no:number,upto:number){
  const d=no-86,out:number[]=[];
  for(let t=first[d],i=0;t<upto;i++){out.push(t);t+=Math.max(wait[d]*.48,wait[d]-closing[d]*i)}
  return out;
}
const stars:[number,number][]=[[64,56],[128,56],[39,123],[153,123]];
// Each volley of stars is thrown at the player's place of that moment.
const prey=(t:number)=>({x:96+22*Math.sin(t*.0173),y:184});
export function maelstromSight(no:number,f:number){
  const t=volleys(no,f+3).find(t=>f>=t-3&&f<=t+1);
  return t===undefined?null:prey(t);
}
export function maelstrom(no:number,f:number,ink:Ink,data:Uint16Array){
  for(const side of [1,-1]){
    const row=blades(no,data,side,f+36);
    for(let k=row.length-1;k>=0;k--){
      const {t,h}=row[k],age=f-t;
      if(age>124)break;
      if(age<=-36||age>=110)continue;
      const r=bladeRadius,a=age*4/r,u=-side*r*Math.sin(a),v=side*r*Math.cos(a);
      const x=(side===1?r:192-r)+u,y=(side===1?h-r:224-h+r)+v;
      ink(163,x,y,u,v,clip((age+36)/8)*clip((110-age)/9),50001+k*2+(side<0?1:0));
    }
  }
  volleys(no,f).forEach((t,i)=>{
    const age=f-t;
    if(age>125)return;
    const {x:px,y:py}=prey(t);
    for(let j=0;j<4;j++){
      const [x,y]=stars[j];
      ray(ink,130,64001+i*4+j,x,y,Math.atan2(py-y,px-x),2.6,age);
    }
  });
}

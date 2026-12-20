import {desire,desireAt} from './eater.ts';
import {claws,clawBoss} from './claws.ts';
import {type Ink,clip,dot,tau,rad,ease} from '../th12/field.ts';
export function yoshikaAt(n:number,f:number,data:Uint16Array){
  if(n>=37&&n<=40||n===122)return clawBoss(n,f);
  if(n>=41)return desireAt(n,f);
  return {x:96.25,y:72.25};
}
export function yoshika(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n<=36)return heal(n,f,ink,data);
  if(n<=40||n===122)return claws(n,f,ink);
  return desire(n,f,ink,data);
}
const phases=[[-5.04,-2.3,6.99,-1.76,1.95,2.49,6.96,5.01,-2.4,-4.84,1.47],
  [3.03,2.46,4.63,-5.27,4.98,-3.41,2.44,-3.5,5.74]];
function shell(n:number,t:number,ink:Ink){
  const a=phases[n-35],dt=n===35?80:60;
  for(let j=0;j*dt<t;j++){
    const h=t-j*dt;
    if(h>192)continue;
    // Launch, slow crawl around the caster, then accelerate to cruising speed.
    const bend=h-11,ramp=bend< -2?0:bend>2?bend:(bend+2)**2/8;
    const d=Math.max(0,h-75),s=Math.min(62.5,d);
    const r=2*h-1.8*ramp+.032*s*(d-.5*s);
    for(let i=0;i<24;i++){
      const angle=a[j%a.length]*rad+tau*i/24,u=Math.cos(angle),v=Math.sin(angle);
      dot(ink,12,1+j*24+i,96.25+u*r,72.25+v*r,u,v,clip(h/6));
    }
  }
}
type Cross={t:number,x:number,y:number,u:number,v:number,id:number};
const cache=new WeakMap<Uint16Array,Cross[][]>();
function streams(n:number,data:Uint16Array){
  const rows:Cross[][]=Array.from({length:n===33?2:n===34?4:6},()=>[]);
  for(let i=0;i<data.length;i+=5){
    const blue=data[i]>=8,phi=data[i+4]/512*rad,v=blue?1:1.3;
    rows[data[i]%8].push({t:data[i+1]/64*(n===34?1.2:1),x:data[i+2]/128,y:data[i+3]/128,
      u:v*Math.cos(phi),v:v*Math.sin(phi),id:blue?0:5});
  }
  for(const row of rows){
    const red=row.filter(p=>p.id===5);
    let t=red.at(-1)!.t;
    for(let i=0;t<837;i++){
      const p=red[i%red.length];
      row.push({...p,t:t+=10});
    }
  }
  return rows;
}
function heal(n:number,f:number,ink:Ink,data:Uint16Array){
  let rows=cache.get(data);
  if(!rows){rows=streams(n,data);cache.set(data,rows)}
  if(n>=35)shell(n,(f+.2)*(n===35?.995:1),ink);
  for(let g=0;g<rows.length;g++){
    const row=rows[g];
    let index=0;
    for(let i=0;i<row.length;i++){
      const p=row[i],age=f-p.t;
      if(age<0)break;
      index=i;
      if(age>225)continue;
      const h=age*[1,.992,.995,1][n-33];
      let {u,v}=p;
      for(let k=0;k<4;k++){
        dot(ink,p.id,10000+1000*g+i*4+k,p.x+h*u,p.y+h*v,u,v,clip(age/5));
        const s=u;u=-v;v=s;
      }
    }
    const a=row[index],b=row[index+1]||a,w=ease((f-a.t)/Math.max(1,b.t-a.t));
    dot(ink,208,1000+g,a.x+w*(b.x-a.x),a.y+w*(b.y-a.y),0,1,clip((f-row[0].t+28)/18));
  }
}

import {type Ink,clip,dot,tau,rad,spline,ease} from '../th12/field.ts';

function parse(n:number,data:Uint16Array){
  const records=[];
  for(let i=0;i<data.length;){
    const x=data[i++],y=data[i++],sign=data[i++]-1;
    const a=data[i++]*rad/128,b=data[i++]*rad/128;
    const count=data[i++],angle=data[i++]*rad/128;
    const origins=[[data[i++]/128,data[i++]/128],[data[i++]/128,data[i++]/128]];
    const turns=[];
    for(let j=0;j<count;j++)turns.push([data[i++]*rad,n===123?data[i++]*rad:0]);
    records.push({x,y,sign,a,b,count,angle,turns,origins});
  }
  return records;
}
const cache=new WeakMap<Uint16Array,ReturnType<typeof parse>>();
function series(n:number,data:Uint16Array){
  if(!cache.has(data))cache.set(data,parse(n,data));
  return cache.get(data)!;
}
function timer(n:number,f:number){return f*(n===57?1.19/1.2:n===58?.995:1)}
export function overhead(n:number,f:number,data:Uint16Array){
  const records=series(n,data),dt=n===123?70:100,t=timer(n,f),j=2*Math.floor(t/dt);
  const a=records[j%records.length],b=records[(j+2)%records.length];
  return {x:a.x+(b.x-a.x)*ease((t%dt-18)/(dt-22)),y:a.y};
}
const bend=[-31,-23,-16,-11,-6.4,-3,0,3.45,6.7,9.4,12,14.7,17.2,19.5,22,24.3,26.6,28.9,31.1,33.2,35.2,37.2,39.2];
const front=[0,7,14,23,36,49,65,84,102,123,145,166,189,211];
const radius=[0,3.2,6.6,10,13.2,16.4,20.4,24.1,28.7,33.5,38.7,44.5,50.2,55,59,62.4,64.6,66.4,67.2,67.4];
function release(t:number,v:number){
  const h=Math.max(0,t+.5),s=Math.min(30,h);
  return v/30*s*(h-s*.5);
}
function travel(t:number){return spline(front,Math.max(0,Math.min(13,t/6)))}

export function tao(n:number,f:number,ink:Ink,data:Uint16Array){
  const records=series(n,data),t=timer(n,f),dt=n===123?70:100;
  const m=n===56?4:n<59?8:10;
  for(let g=Math.max(0,Math.floor(t/dt)-4);g*dt<t+3;g++){
    for(let src=0;src<2;src++){
      const age=t-g*dt-src*25;
      const rec=records[(2*g+src)%records.length];
      const {x,y,a,b,sign,angle,turns}=rec;
      const base=1024+g*2048+src*1024;
      for(let side=0;side<2;side++){
        const h=age-10.5*side-(n===56?2.3:n===57?-1.3:1.35);
        if(h<=0||h>=99)continue;
        const tail=travel(h-10.6),head=travel(h),alpha=clip(h/4)*clip((99-h)/5);
        const [sx,sy]=rec.origins[side],arc=[];
        for(let i=0;i<=10;i++){
          const r=tail+(head-tail)*i/10;
          arc.push({r,phi:(side?b:a)+(side?-1:1)*sign*rad*spline(bend,r/10)});
        }
        for(let j=0;j<m;j++){
          let px=x,py=y;
          for(let i=0;i<=10;i++){
            const {r,phi}=arc[i],theta=phi+j*tau/m;
            const ox=sx+r*Math.cos(theta),oy=sy+r*Math.sin(theta);
            if(i)ink(141,px,py,ox-px,oy-py,alpha,base+side*512+16*j+i);
            px=ox;py=oy;
          }
        }
      }
      const h=age+(n===56?-1.3:n===57?2.55:n===59?-.3:0);
      if(h<=0||h>271||!rec.count)continue;
      const r=spline(radius,Math.min(19,h/4));
      const od=n===123;
      const v=od?spline([0,5,20,46,72,90,95.5,95.5],clip((h-74)/60)*6):release(h-75,n===59?2.4:2);
      const w=od?release(h-135,3):0;
      const count=rec.count+(src?Math.floor(g/2)-Math.floor((g%(records.length/2))/2):0);
      for(let i=0;i<count;i++){
        const theta=angle+tau*i/count,dx=Math.cos(theta),dy=Math.sin(theta);
        if(y+67.4*dy< -12&&h>75)continue;
        let [aim,again]=turns[i%turns.length];
        if(count!==rec.count){
          aim+=theta-(angle+tau*i/rec.count);
          again+=theta-(angle+tau*i/rec.count);
        }
        const ox=x+r*dx+v*Math.cos(aim)+w*Math.cos(again);
        const oy=y+r*dy+v*Math.sin(aim)+w*Math.sin(again);
        dot(ink,139,40000+g*100+src*40+i,ox,oy,0,0,clip(h/6));
      }
    }
  }
}

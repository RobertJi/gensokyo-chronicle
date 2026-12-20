import {type Ink,clip,dot,spline,rad,tau,ease} from '../th12/field.ts';

const clock=[1,1.19/1.2,.995,1],period=[30,30,22.5,15],step=[5,2.5,1.5,1];
const cache=new WeakMap<Uint16Array,ReturnType<typeof unpack>>();
function unpack(data:Uint16Array){
  const x=[],y=[],waves=[];
  for(let i=0;i<data[0];i++){
    x.push(data[1+2*i]/128);y.push(data[2+2*i]/128);
  }
  for(let i=1+2*data[0];i<data.length;i+=4){
    waves.push({x:data[i]/128,y:data[i+1]/128,t:data[i+2]/64,a:data[i+3]*rad/128});
  }
  return {x,y,waves};
}
function duet(data:Uint16Array){
  if(!cache.has(data))cache.set(data,unpack(data));
  return cache.get(data)!;
}
function green(n:number,data:Uint16Array,j:number){
  const {waves}=duet(data),last=waves.length-1;
  if(j<=last)return waves[j];
  const i=(j-last)%(2*last);
  return {...waves[Math.abs(last-i)],t:waves[last].t+(j-last)*period[n-48]};
}
export function master(n:number,f:number,data:Uint16Array){
  const t=f*clock[n-48];
  let j=0;
  while(green(n,data,j+1).t<=t)j++;
  const p=green(n,data,j),q=green(n,data,j+1),h=ease((t-p.t)/(q.t-p.t));
  return {x:p.x+(q.x-p.x)*h,y:p.y+(q.y-p.y)*h};
}
function partner(d:number,t:number,data:Uint16Array){
  const {x,y}=duet(data),k=x.length-1;
  const q=Math.max(0,(t-(d===3?4.6:0))/(2*step[d]));
  const u=k-Math.abs(k-q%(2*k));
  return {x:spline(x,u),y:spline(y,u)};
}
export function servant(n:number,f:number,data:Uint16Array){
  return partner(n-48,f*clock[n-48],data);
}
export function possession(n:number,f:number,ink:Ink,data:Uint16Array){
  const d=n-48,t=f*clock[d],v=[.5,.5,1,1.5][d];
  for(let j=Math.max(0,Math.floor((t-249/v)/step[d]));j*step[d]<=t;j++){
    const birth=j*step[d]+(d===3?4.6:0),h=t-birth;
    if(h<=0)continue;
    const p=partner(d,birth,data);
    for(let i=0;i<(j%18===0?1:2);i++){
      const a=(j*(i?-10:10)-90)*rad,x=Math.cos(a),y=Math.sin(a);
      dot(ink,94,5000+2*j+i,p.x+v*x*h,p.y+v*y*h,x,y,clip(h/6));
    }
  }
  for(let j=0;;j++){
    const p=green(n,data,j),h=t-p.t;
    if(h<=0)break;
    const r=h*[2.4,2.83/1.19,3.34/.995,3.77][d];
    if(r>249)continue;
    for(let i=0;i<11;i++){
      const a=p.a+tau*i/11,x=Math.cos(a),y=Math.sin(a);
      dot(ink,63,1+j*12+i,p.x+x*r,p.y+y*r,x,y,clip(h/4));
    }
  }
}

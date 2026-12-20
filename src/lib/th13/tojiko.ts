import {type Ink,clip,dot,rad,tau} from '../th12/field.ts';

// Every 105 ticks the source reverses or takes another step.
// OverDrive additionally changes the bearing within the row.
const groups=[
  [[-5.6,4.8,-4.5,8.4],[]],
  [[-2.5,6.5,4.8,1.35],[]],
  [[9,9.7,-3.9,-5.9],[-2.4,5,-9.5,-7.9]],
  [[-.2,2.2,-2.6,-1.7],[-2,9.6,-4,-4.8]]
];
const starts=[0,3,7,10,13];
const rate=(n:number)=>n===60?1.196/1.2:n===61?.995:1;
function focus(data:Uint16Array,g:number,t:number){
  const i=g%4;
  const from=4*starts[i],to=4*starts[i+1];
  const h=clip((t-15)/41),k=h*(2-h);
  const x=data[from]+(data[to]-data[from])*k,y=data[from+1]+(data[to+1]-data[from+1])*k;
  return {x:x/128,y:y/128};
}
export function tojikoAt(n:number,f:number,data:Uint16Array){
  const t=rate(n)*f;
  return focus(data,Math.floor(t/105),t%105);
}

// Integrate a decelerating leg. Blend the incoming and outgoing velocity
// over a short interval at each corner, even when stepping backwards.
function leg(t:number,duration:number){
  const w=2.35;
  const h=t<=-w?0:t>=w?t:(t+w)**2/(4*w);
  const v=clip(h/duration);
  return v*(2-v);
}
const redAngles=[45,-15,30,-30,15,-45,0,-60,0,-60,0,-60,0,-60];
const redSteps=redAngles.map(a=>[Math.cos(rad*a),Math.sin(rad*a)]);
function path(h:number,red:boolean){
  let x=(red?28.5:47.5)*leg(h,17.5),y=0;
  for(let i=0;i<14&&h>15;i++,h-=15){
    const q=leg(h-17.5,15);
    if(red){x+=23.25*q*redSteps[i][0];y+=23.25*q*redSteps[i][1]}
    else if(i%2)x+=38.75*q;
    else y+=38.75*q;
  }
  return {x,y};
}
export function tojiko(n:number,f:number,ink:Ink,data:Uint16Array){
  const d=n===124?3:n-60,t=f*rate(n);
  for(let g=Math.max(0,Math.floor(t/105)-2);g*105<t;g++){
    const phase=g%4;
    const offset=4*starts[phase];
    const delay=data[offset+2]/64-starts[phase]*30-.59;
    for(let b=0;b<(d>1?2:1);b++){
      const red=b===1,count=red||!d?16:20;
      for(let j=0;j<(red?10:20);j++){
        const release=delay+3.5*j+(red?54.87:0),h=t-g*105-release;
        if(h<=0)break;
        if(h>(red?205:145))continue;
        const origin=focus(data,g,release);
        const dir=groups[d][b][phase]+(!red&&d===3?j*(g%2?1:-1):0);
        const p=path(h,red),next=path(h+.35,red),prev=path(h-.35,red);
        const theta=Math.atan2(next.y-prev.y,next.x-prev.x);
        const stride=Math.min(1,Math.hypot(next.y-prev.y,next.x-prev.x)/2);
        for(let i=0;i<count;i++){
          const a=dir*rad+tau*i/count,c=Math.cos(a),s=Math.sin(a);
          dot(ink,red?205:203,1+g*1024+b*512+j*24+i,origin.x+c*p.x-s*p.y,
            origin.y-14.6+s*p.x+c*p.y,stride*Math.cos(a+theta),stride*Math.sin(a+theta),clip(h/4));
        }
      }
    }
  }
  const dt=(data.length/4)*30;
  for(let j=0;j*30<t;j++){
    const i=j*4%data.length;
    const h=t-data[i+2]/64-Math.floor(j*4/data.length)*dt;
    const r=h*[1,1.4,2,2][d];
    if(h<=0||r>250)continue;
    for(let k=0;k<16;k++){
      const a=data[i+3]*rad/128+tau*k/16,u=Math.cos(a),v=Math.sin(a);
      dot(ink,3,20000+16*j+k,data[i]/128+r*u,data[i+1]/128+r*v,u,v,clip(h/5));
    }
  }
}

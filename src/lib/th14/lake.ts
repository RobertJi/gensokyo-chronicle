import {type Ink,clip,dot,rad,ease} from '../th12/field.ts';

function next(data:Uint16Array){return 6+data[4]*data[5]*5}
export function lakeAt(no:number,f:number,d:Uint16Array){
  if(no>=7)return sourceAt(no,f,d);
  const k=next(d),interval=(d[k]-d[0])*.01;
  const turn=Math.floor(f/interval);
  const t=ease((f-interval*turn-86)/40),u=turn%2?1-t:t;
  return {x:d[2]+(d[k+2]-d[2])*u,y:d[3]+(d[k+3]-d[3])*u};
}

export function lake(no:number,f:number,ink:Ink,d:Uint16Array){
  if(no>=7)return wave(no,f,ink,d);
  const other=next(d),interval=(d[other]-d[0])*.01;
  for(let w=Math.max(0,Math.floor(f/interval)-2);w*interval<=f;w++){
    const p=w%2?other:0,count=d[p+5],lanes=d[p+4];
    const t=f-d[0]/100-w*interval;
    for(let j=0;j<count;j++){
      if(t-j<=-18)break;
      const direction=w%2?-1:1;
      const a=(d[p+1]/100+10*j*direction)*rad,c=Math.cos(a),s=Math.sin(a);
      for(let i=0;i<lanes;i++){
        const k=p+7+5*(j*lanes+i);
        const delay=d[k-1]/100,age=t-j-delay;
        const core=Math.min(22,age),h=Math.max(0,core-14);
        const r=15.36+.4*core+.0133*h*h;
        const alpha=clip((age+18)/6)*(i?(delay>.3?1:clip((age-21)/7)):1);
        if(!alpha)continue;
        const x=d[k]/256,y=d[k+1]/256-24,u=d[k+2]/4096-6,v=d[k+3]/4096-6;
        const sx=x*c-y*s,sy=y*c+x*s;
        let X=r*c,Y=r*s,U=(.4+.0266*h)*c,V=(.4+.0266*h)*s;
        if(age>=46){
          X=sx+u*(age-35);Y=sy+v*(age-35);U=u;V=v;
        }else if(age>22){
          // Interpolate position and tangent together through the split.
          const z=(age-22)/24,H=z*z*(3-2*z),D=z*(1-z)*(1-z),E=z*z*(z-1);
          const dx=sx+11*u-X,dy=sy+11*v-Y;
          X+=dx*H+24*(D*U+E*u);Y+=dy*H+24*(D*V+E*v);
          U=dx*z*(1-z)/4+(1-4*z+3*z*z)*U+(3*z*z-2*z)*u;
          V=dy*z*(1-z)/4+(1-4*z+3*z*z)*V+(3*z*z-2*z)*v;
        }
        dot(ink,202,1+1000*w+j*14+i,d[p+2]+X,d[p+3]+Y,U,V,alpha);
      }
    }
  }
}

const slides=[
  [[0,0],[34,7],[-21,-9],[16,5],[-30,4],[8,0]],
  [[0,0],[-18,-13],[17,9],[-23,6],[20,-8],[-8,5]],
  [[0,0],[14,1],[38,-10],[-4,5],[-30,-9],[2,-7]],
  [[0,0],[49,-13],[7,3],[-38,7],[11,-9],[32,4],[-21,-3]]
];
function sourceAt(no:number,f:number,d:Uint16Array){
  const period=d[1]*.01,i=Math.max(0,Math.floor(f/period));
  const path=slides[no-7],k=ease((f-period*i-30*(no-7)-57)/62);
  const [x,y]=path[i%path.length],[X,Y]=path[(i+1)%path.length];
  return {x:96+x+(X-x)*k,y:96+y+(Y-y)*k};
}
function wave(no:number,f:number,ink:Ink,d:Uint16Array){
  const period=d[1]*.01,speed=no<=8?1.6:no===9?2.2:3.1;
  for(let w=Math.max(0,Math.floor(f/period)-2);w*period<=f+1;w++){
    const t=f-w*period-d[0]*.01+60;
    const base=sourceAt(no,w*period,d),next=sourceAt(no,(w+1)*period,d);
    for(let i=0;i<no-6;i++){
      const side=i%2?-1:1,id=[203,204,202,205][i];
      for(let j=0;j<=120;j++){
        const age=t-30*i-j*.5;
        if(age<=7)break;
        const h=Math.max(0,age-45);
        const r=age*.1+(speed-.1)*(Math.min(30,h)**2/60+Math.max(0,h-30));
        if(r>431)continue;
        const v=.1+(speed-.1)*clip(h/30);
        const k=2+242*i+2*j;
        const a=(180-15*j*side)*rad,c=side*Math.cos(a),s=side*Math.sin(a);
        const move=w?ease((j-30)/90)*.74:0;
        const x=d[k]/128-80+base.x-96+move*(next.x-base.x);
        const y=d[k+1]/128-80+base.y-96+move*(next.y-base.y);
        dot(ink,id,1000*w+125*i+j+1,x+r*c,y+r*s,v*c,v*s,clip((age-7)/9));
      }
    }
  }
}

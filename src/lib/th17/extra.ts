import {clip,ease,cs,sn,tau,type Field,type Point} from './field.ts';
// The marked points include the turn at each wall, not just the five
// aimed passes. The entry leaves a short second line beside the first.
const bends=[
  [0,96,64],[1.98,96,64],[2.52,183,80],[3.73,1,28],[4.66,1,28],
  [5.97,55,216],[6.71,1,97],[7.49,108,8],[8.62,1,150],[9.74,138,13],
  [11.16,1,204],[12.43,13,7],[13.78,46,215],[15.66,96,112],[17.1,96,112],
];
function interpolate(path:number[][],t:number):Point{
  let i=1;while(i<path.length-1&&path[i][0]<t)i++;
  const [s,x,y]=path[i-1],[e,u,v]=path[i],a=ease((t-s)/(e-s));
  return {x:x+(u-x)*a,y:y+(v-y)*a};
}
export const triangle=(t:number)=>interpolate(bends,t);
export const lure=(t:number)=>interpolate([
  [0,96,160],[2.44,23,36],[3.6,12,63],[4.63,13,71],[5.3,7,94],
  [6.42,10,115],[7.38,16,129],[8.5,11,160],[9.68,27,168],
  [10.8,18,194],[12.38,39,185],[13.59,65,204],[16.7,96,185],
],t);

// Each giant orb is released from the rider's current position.
const launches=[[3.8,79,-.104],[7.08,47,-.4],[10.1,51,.046],
  [13.24,110,.044],[16.13,160,.156],[18.94,115,-.015]];
export function rider(t:number){
  let x=96;
  for(const [start,next]of launches){
    x+=(next-x)*ease((t-start+1.94)/1.55);
    if(t<start)break;
  }
  return {x,y:64};
}

export function extra(m:Field){
  const {no,run,ring,centre,add,beam,random,ray}=m;
  if(no===91)run(2.05,2.3,(t,i)=>{
    const p=centre(t);
    ring(6,i*.55,a=>{
      add(t,4.7,(s,ink)=>{
        const u=ease(s/2.57);
        ink(31,p.x+53*sn(1.72*s+a)+32*sn(a)*u,p.y+35*s+41*cs(s+a),cs(s+a),1,clip(s*6)*clip(4.7-s),1.3);
      });
    });
  });
  if(no===92)run(1.95,5.55,(t,i)=>{
    const p=centre(t);
    for(let j=0;j<365;j++){
      const a=tau*random(),k=23+random()*47;
      add(t+.58*random(),7,(s,ink)=>{
        const r=k*(Math.min(s,2.21)+.97*Math.max(0,s-3.86));
        ink(0,p.x+cs(a)*r,p.y+sn(a)*r,cs(a),sn(a),clip(9*s),1);
      });
    }
    for(let j=0;j<13;j++)ring(30,1.65+.082*j+.11*sn(i),a=>ray(t+3.81+.076*j,41,p,a,106,2.5));
  });
  if(no===93)run(2.13,5.12,t=>{
    const p=centre(t);
    for(let bank=0;bank<4;bank++){
      for(const side of bank>=2?[1,-1]:[bank?-1:1]){
        for(let j=0;j<24;j++){
          const a=Math.PI/2+side*(1.63-j*.144);
          const start=t+bank*1.27+j*.029;
          const ox=p.x+side*(bank===3?84:bank===2?42:7)*sn(j*.13),oy=p.y-14*cs(j*.16);
          add(start,2.27,(s,ink)=>{
            const tail=Math.max(0,s-.88)*183,head=183*s;
            ink(144,ox+tail*cs(a),oy+tail*sn(a),(head-tail)*cs(a),(head-tail)*sn(a),clip(s*10),.78);
          });
        }
      }
    }
  });
  if(no===95)run(1.47,2.52,(t,i)=>{
    ring(18,.21*i,a=>{
      const radius=77;
      const bias=.29*sn(t*.86);
      add(t,6.6,(s,ink)=>{
        const q=clip((s-1.24)/2.48),drift=ease(q);
        const r=radius*Math.min(1,s/1.24);
        const angle=a+bias*drift;
        const drop=Math.max(0,s-1.24);
        const dx=r*cs(angle)*(1-.68*drift)+bias*drop*23;
        const dy=r*sn(angle)+drop*26*drift;
        ink(s>1.25?34:33,96+dx,112+dy,cs(angle)*(1-drift),sn(angle)+drift,clip(s*6),1.15);
      });
    });
  });
  if(no===96){
    for(let i=1;i<13;i++){
      const a=bends[i][0],b=bends[i+1][0],p=triangle(a),q=triangle(b);
      const u=q.x-p.x,v=q.y-p.y,step=Math.ceil(Math.hypot(u,v)/5.82);
      if(!step)continue;
      for(let j=0;j<step;j++)for(const side of [-1,1]){
        const w=j/step;
        // Inverse of the smooth acceleration used at a bend.
        const at=a+(b-a)*(.5-sn(Math.asin(1-2*w)/3));
        add(at,18-at,(s,ink)=>{
          const release=Math.max(0,s+at-14.44);
          const theta=Math.atan2(v,u)+side*(1.55+.51*sn(j*.34)),r=1.68+release*16;
          ink(41,p.x+w*u+r*cs(theta),p.y+w*v+r*sn(theta),cs(theta),sn(theta),clip(s*14),.88);
        });
      }
    }
  }
  if(no===97)run(2.76,5.24,(t,i)=>{
    const p=centre(t);
    ring(32,i*.11,a=>{
      add(t,3.72,(s,ink)=>{
        const r=33*ease(s/.46)+Math.max(0,s-1.54)*74;
        ink(90,p.x+cs(a)*r,p.y+sn(a)*r,cs(a),sn(a),clip(s*8),1);
      });
      ray(t+.4,90,p,a,41,5.1);
    });
    for(let j=0;j<38;j++){
      const a=1.61+2.6*(random()-.5);
      add(t+.74+.036*j,2.5,(s,ink)=>{
        const d=s*(36+31*s);
        ink(91,p.x+cs(a)*d,p.y+sn(a)*d,cs(a),sn(a),clip(s*6),1);
      });
    }
    ring(20,.03+i*.117,a=>{
      if(sn(a)<.75)beam(t+.24,145,p,cs(a)*260,sn(a)*260,2.24,.71,.34);
    });
  });
  if(no===98)run(1.91,6.24,(t,i)=>{
    const p=centre(t);
    for(let j=0;j<410;j++){
      const a=j*2.4,v=random();
      add(t+.57*random(),6.7,(s,ink)=>{
        const q=Math.max(0,s-1.7),wave=ease(q/.64);
        const r=(38-24*ease((s-.64)/1.02))*ease(s/.48)+(v-.71)*27*wave+(1-Math.exp(-q*2.13))*(28+58*v)+q*(7+16*v);
        ink(9,p.x+cs(a)*r,p.y+sn(a)*r,cs(a),sn(a),clip(s*7),.99);
      });
    }
    for(let j=0;j<7;j++)ring(22,1.44+i*.116+j*.038,a=>ray(t+3.89+j*.091,57,p,a+random()*.177,96+27*random(),3.1,1.09));
  });
  if(no===99){
    run(1.36,.064,t=>{
      const x=192*random();
      add(t,3.25,(s,ink)=>ink(1,x,s*(37+17*s)-6,0,1,1,.88));
    });
    for(const [t,x,dx]of launches){
      add(t,3.2,(s,ink)=>{
        const r=s*(31+14*s);
        ink(35,x+dx*r,64+r,dx,1,clip(s*11),1);
      });
    }
  }
}

export function crowd(m:Field,rows:number[][]){
  const {add,ring,ray}=m;
  const ends=[13.58,24.34,35.12,45.9,56.53,67.3,77.48,85.65,97.48];
  const p={x:96,y:112};
  ends.forEach((end,i)=>{
    const n=[10,15,20,25,30,30,30,30,45][i],speed=i===7?13.5:12.38;
    ring(n,i*.17,(a,j)=>{
      add(end-10.65,10.65,(s,ink)=>{
        const r=(10.65-s)*speed,theta=a+s*.6;
        ink(31,p.x+r*cs(theta),p.y+r*sn(theta),cs(theta+1.84),sn(theta+1.84),clip(s*4)*clip(r/16),1.08);
      });
      if(i<8)ray(end-.15,30,p,a+sn(j*7)*.14,41+9*sn(13*j),5);
    });
  });
  for(const [start,n,...data] of rows){
    const stop=data.length/2-1;
    const at=(j:number,k:number)=>data[2*j+k]/(k?1024:64);
    const tail=at(stop,0)>90?.93:.08;
    add(start/10,stop/10+tail,(s,ink)=>{
      const f=s*10,j=Math.min(stop-1,Math.floor(f)),q=f-j;
      const r=at(j,0)+(at(j+1,0)-at(j,0))*Math.min(1,q)+Math.max(0,q-1)*1.5;
      const a=at(j,1)+(at(j+1,1)-at(j,1))*Math.min(1,q);
      const alpha=clip(s*11)*clip((stop/10+tail-s)*9);
      ring(n,a,b=>ink(9,96+cs(b)*r,112+sn(b)*r,cs(b),sn(b),alpha,1));
    });
  }
}

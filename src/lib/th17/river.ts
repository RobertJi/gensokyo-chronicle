import {clip,cs,sn,ease,type Field} from './field.ts';

// A stone falls first. The spray rising from each impact has its own clock.
export function woods(m:Field){
  const {rank:d,add,centre,seconds,ray}=m;
  // Impact times, measured separately on both sides. The stone turns
  // straight up along the boundary while shedding the bright spray.
  const waves=[
    [[4.34],[7.85],[10.08]],
    [[3.61,4.41],[6.95,7.74],[9.25,10.05],[12.49,13.27]],
    [[4.10,5.03],[7.89,8.88],[10.72,11.61]],
    [[3.67,4.48,5.29],[7.1,7.89,8.69],[9.29,10.10,10.92],[12.54,13.36,13.98],[14.94,15.75,16.56]],
  ][d];
  const targets=[[187],[146,187],[146,187],[146,187,161]][d];
  for(let i=0;i<12;i++){
    const hits=waves[i]??waves[i%2].map(stamp=>stamp+Math.floor(i/2)*[5.74,5.62,6.62,5.63][d]);
    hits.forEach((hit,k)=>{
      if(hit>seconds+3)return;
      const end=i%2?192-targets[k]:targets[k],fall=d===2?2.08:1.78;
      const birth=hit-fall,p=centre(birth);
      if(!d){
        // The lower edge hides the first few grains of each rebound.
        for(let j=0;j<4;j++){
          const a=-Math.PI/2+(i%2?1:-1)*(.18+.37*j);
          ray(hit+.12*j,0,{x:end,y:223-7*j},a,14,3.15,.9);
        }
      }
      const rise=[.48,.55,.91,1.16][d];
      add(birth,fall+rise,(s,ink)=>{
        const q=clip(s/fall),u=q*(.77+.23*q),up=Math.max(0,s-fall);
        ink(5,p.x+(end-p.x)*u,p.y+(224-p.y)*u-up*(d===2?102:119),0,1,clip(14*s)*clip(9*(rise-up)),1);
      });
    });
  }
}
export function trial(m:Field){
  const {no,rank:d,add,run,ring,ray,centre}=m;
  if(no===90){
    run(1.98,1.46,(t,i)=>{
      const p=centre(t);
      for(const side of [-1,1])for(const vertical of [-1,1]){
        const x=96+side*(67+10*sn(i*1.74)),y=vertical===1?166:4;
        const u=x-p.x,v=y-p.y;
        add(t,.83,(s,ink)=>{
          const q=clip(s/.41),tail=clip((s-.4)/.43);
          ink(140,p.x+tail*u,p.y+tail*v,(q-tail)*u,(q-tail)*v,clip(14*s),.69);
        });
        ring(41,t*.19,a=>ray(t+.41,21,{x,y},a,45,6,.79));
      }
    });
    return;
  }
  if(no>=25&&no<=28){
    run(1.94,1.91,(t,i)=>{
      const p=centre(t);
      for(const side of [-1,1]){
        if(d<2&&side!==(i%2?1:-1))continue;
        const y=222;
        const x=96+side*(75-Math.min(59,3.5*i));
        const u=x-p.x,v=y-p.y;
        add(t,.92,(s,ink)=>{
          const q=clip(s/.46),len=q-clip((s-.46)/.46);
          ink(140,p.x+u*(q-len),p.y+v*(q-len),len*u,len*v,clip(s*15)*clip((.92-s)*15),1);
        });
        const count=[18,26,30,32][d];
        ring(count,t*.8,a=>{
          ray(t+.46,13,{x,y},a,37,7);
          if(d===3)ray(t+.46,13,{x,y},a+.083,49,6);
        });
      }
    });
  }
  if(no>=21&&no<=24){
    run(1.87,[1.2,1.04,.89,.76][d],(t,i)=>{
      const p=centre(t);
      ring(7+2*d,i*.31,a=>{
        add(t,1.8,(s,ink)=>{
          const angle=a+.56*s,r=21*s;
          ink(20,p.x+cs(angle)*r,p.y+sn(angle)*r,cs(angle),sn(angle),clip(s*12)*clip((1.8-s)*2),.94);
        });
      });
    });
  }
  if(no>=29&&no<=32){
    run(2.05,[2.35,1.9,1.55,1.24][d],(t,i)=>{
      const p=centre(t),count=4+d;
      for(let j=0;j<count;j++){
        const x=(j+.5)*192/count+9*sn(i*3+j);
        add(t,5,(s,ink)=>{
          const q=ease(s/2.15);
          ink(31,p.x+(x-p.x)*q,p.y+37*s,0,1,clip(s*3)*clip(5-s),1);
        });
        if((i+j)%4!==0)continue;
        const h=122+33*cs(j+2*i);
        const a=Math.atan2(185-h,96-x);
        for(let k=d<2?0:-1;k<=(d<2?0:1);k++){
          for(let l=0;l<7;l++)ray(t+(h-p.y)/37+l*.072,32,{x,y:h},a+k*.22,89,3);
        }
      }
    });
  }
}

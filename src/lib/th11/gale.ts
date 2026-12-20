import {type Ink,clip,dot,rad,tau} from '../th12/field.ts';

export function galeAt(no:number,f:number){
  if(no>=75&&no<=78)return {x:96+7*Math.sin(f/58),y:63+6*Math.cos(f/53)};
  return {x:96,y:64};
}

// Integrate the decelerating turn. The last tangent determines the
// outward motion, keeping position and heading continuous at release.
function leaves(no:number,f:number,ink:Ink,data:Uint16Array){
  const ways=no===71?10:16,final=no===74?2.47:1.49,cycle=no===74?660:720;
  const speed=6.16,ramp=(final-speed)/62;
  for(let t=f,base=1;t>=0;t-=cycle,base+=10000){
    for(let p=0;p<data.length;p+=2){
      const w=(p%4?1:-1)*5.97*rad;
      for(let j=0;j<29;j++){
        const age=t-data[p]/4-j*2;
        if(age<0||age>219)continue;
        const h=Math.min(age,62),c=Math.cos(w*h),s=Math.sin(w*h);
        const x=(speed*s+ramp*(h*s+(c-1)/w))/w+final*(age-h)*c;
        const y=(speed*(1-c)+ramp*(s/w-h*c))/w+final*(age-h)*s;
        for(let k=0;k<ways;k++){
          const a=data[p+1]*.5*rad+tau*k/ways,u=Math.cos(a),v=Math.sin(a);
          dot(ink,[12,12,11,19][no-71],base+240*p+j*16+k,96+x*u-y*v,64+x*v+y*u,
            u*c-v*s,u*s+v*c,clip(age/4)*clip((219-age)/7));
        }
      }
    }
  }
}

// Each tip and its two trailing arms cross the edge at different times.
// Round the corner only in the short region immediately around contact.
function gusts(f:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<data.length;i+=5){
    const t=f-data[i]/64;
    if(t< -12||t>131)continue;
    const start=data[i+1]/64-384,a=data[i+2]/256*rad,speed=data[i+3]/2;
    const u=Math.cos(a),v=Math.sin(a);
    for(let j=-8;j<=8;j++){
      const r=speed*(t-1.5*Math.abs(j)),w=j*(3.14-.171*Math.abs(j));
      const x=start+r*u-w*v,y=r*v+w*u;
      const right=a<116*rad&&x>96,d=right?192-x:x;
      const m=Math.max(1,(speed*u)**2*.74);
      const q=Math.abs(d)<m?(d*d/m+m)*.5:Math.abs(d);
      dot(ink,data[i+4],1+4*i+j+8,right?192-q:q,y,u*Math.max(-1,Math.min(1,d/m)),v,
        clip((t+12)/4)*clip((131-t)/7));
    }
  }
}

function whirl(no:number,f:number,ink:Ink,data:Uint16Array){
  const drift=[1,1,1.4,2][no-79],step=[150,90,55,30][no-79];
  for(let pair=0;pair*step<=f;pair++){
    const t=f-[14,14,14,15][no-79]-step*pair;
    if(t<0||t*drift>315)continue;
    for(let side=0;side<=1;side++){
      const idx=(4*pair+2*side)%data.length;
      const phase=data[idx+1]*rad,mirror=side?-1:1;
      for(let k=0;k<82;k++){
        const j=k-9,w=(5.366-.02743*j)*rad,r=(.64275+.01167*j)/w;
        const a=mirror*(63.58+137.532*j)*rad+phase+side*Math.PI,b=a-mirror*w*(t+2.216);
        const x=data[idx]/4+r*(Math.cos(a)-Math.cos(b));
        const y=.35+t*drift+r*(Math.sin(a)-Math.sin(b));
        dot(ink,40,1+pair*164+side*82+k,x,y,-mirror*r*w*Math.sin(b),drift+mirror*r*w*Math.cos(b),clip(t/6));
      }
    }
  }
}

export function gale(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=74)return leaves(no,f,ink,data);
  if(no<=78)return gusts(f,ink,data);
  whirl(no,f,ink,data);
}

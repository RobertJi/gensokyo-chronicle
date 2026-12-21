import {type Ink,clip,dot,rad,random} from '../th12/field.ts';

// The fairy starts moving halfway through each burst. Freeze the origin
// independently for each spoke, including the three staggered speeds.
const hard=[[96,72],[109.5,78.5],[95.5,80],[107.5,71],[122,72.5],[108,68],[95,75],[80,76],[66,70],[78,61],[93,64],[107,67]];
const lunatic=[[96,72],[81,72],[66.5,69],[80.5,64],[66,68],[51.5,70],[66,74],[81,73],[95,67],[110,68],[124,72],[110,78]];
export function fairyAt(no:number,f:number){
  const path=no===1?hard:lunatic;
  const t=(f+(no===1?12:13))/50,i=Math.floor(t),a=i%path.length;
  const [x,y]=path[a],[u,v]=path[(a+1)%path.length];
  const k=1-(1-clip((t-i-.5)*2))**2;
  return {x:x+(u-x)*k,y:y+(v-y)*k};
}
export function blizzard(no:number,f:number,ink:Ink){
  const l=no===2,rows=l?10:8,gap=l?2.5:3;
  for(let w=Math.max(0,Math.floor(f/50)-4);w*50<f;w++){
    const dir=w%2?1:-1;
    for(let j=0;j<rows;j++){
      const launch=50*w+3.7+gap*j;
      const p=fairyAt(no,launch);
      for(let b=0;b<3;b++){
        const speed=l?2-.4*b:1.4-.2*b;
        const passed=f-launch-(l?7.85:9.45)-b*(l?2.48:2.17);
        const span=9.5,age=passed+span;
        if(age<=0)continue;
        const extra=1-clip(age/span);
        const r=36+speed*passed-(36-speed*span)*extra*extra;
        if(r>246)continue;
        const v=speed+2*(36/ span-speed)*extra;
        for(let i=0;i<8;i++){
          const a=rad*(i*45+dir*(10*j-2*b)),x=Math.cos(a),y=Math.sin(a);
          dot(ink,200,w*256+j*24+b*8+i+1,p.x+x*r,p.y+y*r,v*x,v*y,clip(age/4));
        }
      }
    }
  }
  // Blue fans decelerate before drifting diagonally through the older rings.
  for(let j=0;j<16;j++){
    const birth=l?76.5+Math.floor(j/2)*122+(j%2)*80:151.5+j*80,age=f-birth;
    if(age<0||age>170)continue;
    const p=fairyAt(no,birth),side=j%2?-1:1;
    for(let i=0;i<(l?3:2);i++)for(let k=0;k<8;k++){
      const a=(l?[[.138,.42,.81],[.07,.4,.73],[.18,.38,.72],[.27,.57,.95]][j%4]:
                  [[.225,.43],[.13,.43],[.12,.4]][j%3])[i];
      const s=.98+k,turn=20;
      const u=side*s*Math.cos(a),v=s*Math.sin(a);
      const b=1.89+i*.19+.14*random(k+j);
      const U=side*1.49*Math.cos(b),V=1.49*Math.sin(b);
      const bend=clip((age-turn)/22),t=Math.max(0,age-turn-22)+11*bend*bend;
      dot(ink,201,10000+j*30+i*9+k,p.x+u*(age-t)+U*t,p.y+v*(age-t)+V*t,
        u+(U-u)*bend,v+(V-v)*bend,clip(age/5)*clip((170-age)/6));
    }
  }
}

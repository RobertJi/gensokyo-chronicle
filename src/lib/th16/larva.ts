import {type Ink,rad,ease,clip,dot,ray,random,spline} from '../th12/field.ts';

// Measured right-hand trajectory. The heading at each turn is continuous.
// The last section goes on in a straight line.
const horizontal=[0,6,12.3,18,22.3,24.6,26,26.6,35.1,43.2,49.5,53.4,55.8,56.8,64.1,72.5,80.8];
const vertical=[0,-1,-5.6,-10.5,-15,-19,-21.6,-22.55,-22.1,-23.2,-25,-27.2,-28.8,-29.3,-23.6,-17.2,-10.8];
function wing(h:number,a:number,r:number,side:number,up:number){
  const q=(h-35)/5;
  const x=h>110?72.5+1.665*(h-110):spline(horizontal,q);
  const y=h>110?-17.2+1.28*(h-110):spline(vertical,q);
  const c=r*Math.cos(a),s=r*Math.sin(a);
  return {x:side*(x*c-y*s),y:up*(x*s+y*c)};
}

export function butterfly(no:number,d:Uint16Array){
  const count=d[0],fans=no<=4,reps=no===1?7:10;
  const end=1+2*count,extras=end+(fans?2*reps*(count-1):0);
  // Hard's capture has an uneven cadence around the spell cut-in.
  // Smoothly interpolate the phase of the whole formation, never a single bullet.
  const clock=(t:number)=>{
    const f=30*t;
    if(no===3)return .929*f+7*(1-ease((f-22)/26));
    if(no===7)return .88*f+spline([10,9,6,1,-2.6,-3,-3,-2,-1,-.7,0,0],f/20);
    return f;
  };
  const offset=fans?(no===3?4.6:3):no===7?9.5:0;
  function rest(j:number){
    const i=j%(2*count-2),p=1+2*Math.min(i,2*count-2-i);
    return {x:d[p]/16,y:d[p+1]/16};
  }
  function emitter(t:number){
    const f=Math.max(0,clock(t)-offset),j=Math.floor(f/50);
    const a=rest(j),b=rest(j+1);
    const w=1-clip((45-f%50)/25)**2;
    return {x:a.x+w*(b.x-a.x),y:a.y+w*(b.y-a.y)};
  }
  function visit(t:number,ink:Ink){
    const f=clock(t),beat=f-offset;
    for(let i=Math.max(0,Math.floor((beat-282)/50));i<=beat/50;i++){
      const origin=rest(i);
      for(let j=0;j<reps;j++){
        const age=beat-50*i-(fans?5:no===5?3.5:2.5)*j;
        if(age<=0)break;
        if(fans&&age>172)continue;
        const id=1+1000*i+50*j;
        if(fans){
          const p=end+2*(reps*i+j),dest=rest(i+1),w=1-clip((9-j)/5)**2;
          const x=i<count-1?d[p]/16:origin.x+w*(dest.x-origin.x);
          const y=i<count-1?d[p+1]/16:origin.y+w*(dest.y-origin.y);
          for(let k=0;k<6;k++){
            const a=rad*(90+(38-j*3.5)*(2*k-5)),c=Math.cos(a),s=Math.sin(a);
            for(let m=0;m<3;m++){
              const speed=no===1?1.5+.75*m:2.5+.25*m;
              const r=age*speed+6*(3-speed)*ease(age/6);
              dot(ink,1,id+k*3+m,x+r*c,y+r*s,speed*c,speed*s,clip(age/5));
            }
          }
        }else{
          const source=j===9?rest(i+1):origin;
          const x=.81*origin.x+.19*source.x,y=.81*origin.y+.19*source.y;
          const up=no===8&&i===0&&j>=2?-1:1;
          const a=rad*(no===5?24:14)*j;
          for(const side of [-1,1])for(let k=0;k<Math.max(1,no-5);k++){
            const r=1-k*(no===7?2/7:1/7);
            const h=age+35;
            const p=wing(h,a,r,side,up),q=wing(h+.25,a,r,side,up);
            dot(ink,3,id+k+(side>0?3:0),x+p.x,y+p.y,4*(q.x-p.x),4*(q.y-p.y),clip(age/5));
          }
        }
      }
    }
    const stride=fans?3:4,n=(d.length-extras)/stride;
    for(let i=0;i<100;i++){
      const p=extras+stride*(i%n),epoch=Math.floor(i/n);
      const period=fans?(no===4?15:30):(no===5?60:no===8?15:30);
      const birth=d[p]+epoch*(n/(no===3?2:1))*period;
      const age=f-birth;
      if(age<0)break;
      if(age>315)continue;
      const key=40000+3*i;
      const source=emitter(birth/(no===3?27.87:no===7?26.4:30));
      const x=epoch?source.x+76*random(i+8)-38:d[p+1]/16;
      const y=epoch?source.y+40*random(i+93)-20:d[p+2]/16;
      if(fans){
        ray(ink,2,key,x,y,90*rad,no<3?1:.8,age);
        if(no>2)ray(ink,2,key+1,x,y,90*rad,2,age);
      }else{
        const a=epoch?Math.atan2(195-y,96+32*Math.sin(birth*.033)-x):d[p+3]/4096-2;
        const r=age<55?age*age/55:2*age-55;
        const c=Math.cos(a),s=Math.sin(a),v=2*clip(age/55);
        dot(ink,4,key,x+r*c,y+r*s,c*v,s*v,clip(age/5));
      }
    }
  }
  return {no,emitter,visit,sight:()=>null};
}

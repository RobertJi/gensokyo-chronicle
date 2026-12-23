import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,rad,roam,route,swell,type Card} from '../shots.ts';

// A curse orb leaves Hina, makes one lap round her and drops off the field.
const orbX=[-7.2,.8,10,14.7,18.3,11.6,2.2,-18.5,-29.8,-33.9,-29.4,-29.3,-22.3,-13.2,10.8,18.2,89.1,118];
const orbY=[5.9,12.6,11,7.2,-8.2,-16.5,-21.2,-20.7,-7.7,2.9,3.4,11.7,31.1,44.3,73,79.1,151.7,178];
const orbT=[0,5,10,16,22,28,34,40,44,48,55,60,66,72,78,84,100,108];
function along(values:number[],t:number){
  let i=0;
  while(i<orbT.length-2&&t>=orbT[i+1])i++;
  // Catmull–Rom keeps the lap round between the measured stops.
  const p0=values[Math.max(0,i-1)],p1=values[i],p2=values[i+1],p3=values[Math.min(values.length-1,i+2)];
  const s=clip((t-orbT[i])/(orbT[i+1]-orbT[i]));
  return .5*(2*p1+(p2-p0)*s+(2*p0-5*p1+4*p2-p3)*s*s+(3*p1-p0-3*p2+p3)*s*s*s);
}
function orbPlace(s:number,side:number){return {x:96+side*along(orbX,s),y:62+along(orbY,s)}}

// 厄符. Grains left along the lap turn by 3.6° a frame, so the coil opens on
// one side and folds back on the other. Laps alternate
// direction and set out in pairs, 45 frames apart in every 111.
export function biorhythm(no:number,end:number):Card{
  const b=new Barrage(end),gap=[3,2,2,2][no-11],ways=no>=13?3:1;
  const steps=no===14?swell(.035,1.6):swell(no===13?.028:.023,1);
  for(let k=0,t;(t=34.7+111*(k>>1)+(k&1)*44.6)<end;k++){
    const side=k%2?1:-1;
    b.span(t,t+108,(s,ink)=>{
      const p=orbPlace(s,side);
      for(let j=5;j>0;j--){const q=orbPlace(Math.max(0,s-3*j),side);ink(81,q.x,q.y,0,0,.5*(1-j/6)*clip(s/9),1.5)}
      ink(80,p.x,p.y,0,0,.9*clip(s/6)*clip((108-s)/5),.62);
    });
    for(let s=2;s<106;s+=gap){
      const p=orbPlace(s,side);
      for(let j=0;j<ways;j++){
        const a=(146-3.63*s+120*j)*rad;
        b.fire(t+s,p.x,p.y,side>0?a:tau/2-a,18,steps);
      }
    }
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:62})};
}

// 悪霊 and 悲運. Orbs wheel outwards leaving still bullets behind. All those of
// one orb later drift the same way, which closes the spokes into a ring.
export function wheel(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*7),fire=no>=21,arms=no===19?6:8;
  const gap=[6,4,3.5,2.8][no-19],cycle=fire?209:270,next=fire?21:60,stray=[0,0,4,9][no-19],id=fire?90:14;
  const seen=[[[0,96,64],[318,107,45]],[[0,96,64],[318,89,42]],[[0,96,64],[262,103,50]],[[0,96,64],[262,118,45]]][no-19];
  const boss=route(roam(no,seen,cycle,end,[72,120,38,58]),40);
  const steps=swell(fire?.027:.022,fire?1.28:1);
  for(let k=0;66+k*cycle<end;k++)for(let w=0;w<(fire?3:2);w++){
    const t=66+k*cycle+w*next,p=boss(t),side=w%2?-1:1,start=r()*tau;
    const at=(s:number,j:number)=>{
      const th=start+j*tau/arms+side*(2.35*s-.002*s*s)*rad,q=1.5+1.05*s;
      return {x:p.x+q*cs(th),y:p.y+q*sn(th)};
    };
    b.span(t,t+150,(s,ink)=>{
      for(let j=0;j<arms;j++){
        for(let i=4;i>0;i--){const q=at(Math.max(0,s-4*i),j);ink(81,q.x,q.y,0,0,.62*(1-i/6)*clip(s/9)*clip((150-s)/20),1.3)}
        const q=at(s,j);ink(85,q.x,q.y,0,0,.7*clip((150-s)/20),.6);
      }
    });
    for(let s=0;s<136;s+=gap)for(let j=0;j<arms;j++){
      const q=at(s,j);
      const a=start+j*tau/arms+side*(3+.27*s)*rad+r.span(-stray,stray)*rad;
      b.fire(t+s,q.x,q.y,a,id,steps);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 創符. A fan with 22.5° between blades steps back by 7.5° every other game
// frame, so each direction receives a column. The aim gradually unravels.
export function flow(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*19);
  const ways=[3,5,5,9][no-23],v=[1,1.5,1.5,2][no-23];
  const first=[-71,-26,-41,-45][no-23];
  const wander=(f:number)=>({x:96+3.4*sn(f*.061),y:64+3*sn(f*.047+1)});
  b.span(38,end,(age,ink)=>{
    const p=wander(38+age);
    for(let j=0;j<3;j++){
      const a=j*tau/3-age*.13;
      for(let i=0;i<5;i++)ink(81,p.x+34*cs(a+i*.17),p.y+34*sn(a+i*.17),0,0,.42*clip(age/10),1.35);
    }
    ink(80,p.x,p.y,0,0,.9*clip(age/10),.86+.1*sn(age*.7));
  });
  for(let i=-20;58+i<end;i++){
    const t=58+i,p=wander(t),loose=Math.min(7,Math.max(0,t-140)*.032);
    for(let j=0;j<ways;j++){
      const a=first-7.5*i+22.5*j+r.span(-loose,loose);
      b.fire(t,p.x,p.y,a*rad,107,v);
    }
  }
  if(no>=25){
    // The paper dolls set adrift: small blue beads round a slowly turning aim.
    for(let i=0;96+8*i<end;i++){
      const t=96+8*i,p=wander(t),aim=1.05*(t-96);
      for(let j=0;j<(no===25?4:6);j++)b.fire(t+r()*3,p.x+r.span(-7,7),p.y+r.span(-3,3),(aim+r.span(-52,52))*rad,71,r.span(.72,.94));
    }
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:64})};
}

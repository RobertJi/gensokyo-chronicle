import {clip,cs,sn,tau,type Ink} from '../field.ts';
import {Barrage,dice,rad,type Card} from '../../th10/shots.ts';
import type {Table} from './index.ts';

// Keiki's lights each run round a circle that touches her, anticlockwise.
// The four circles lie to the right, below, to the left and above.
const seat={x:96,y:67};
// Nothing here is aimed, so the route may roam.
const free=()=>null as unknown as {x:number,y:number};
function lap(side:number,p:number){
  const f=side*tau/4,q=f+Math.PI-tau*p;
  return {x:seat.x+35*cs(f)+33*cs(q),y:seat.y+35*sn(f)+33*sn(q),q};
}

// 「鬼形造形術」. Four lights lay short bars of petals along their laps. A bar
// rests, then moves off away from the lap and stretches as it goes.
// Every three seconds a star made of two squares opens over them.
export function devils(no:number,end:number):Card{
  const b=new Barrage(end),d=no-77;
  const [turn,bars,petals,wait,acc,top]=[[90,8,6,10,.03,.95],[90,9,9,10,.035,1.15],[48,10,6,10,.045,1.4],[44,9,9,10,.05,1.6]][d];
  const start=[62,70,68,67][d];
  for(let side=0;side<4;side++){
    const r=dice(no*83+side);
    for(let k=0;start+k*turn/bars<end;k++){
      const t=start+k*turn/bars,span=[.42,.55,.6,.55][d]/bars,round=Math.floor(k/bars);
      // On the first lap bars follow the light, later they zigzag across it.
      const tilt=round?(k%2?-1:1)*(round%2?46:30)+r.span(-14,14):r.span(-7,7);
      const mid=lap(side,(k%bars)/bars+span/2),h=mid.q+tilt*rad,long=tau*33*span;
      for(let j=0;j<petals;j++){
        const z=(j+.5)/petals-.5,at=round?{x:mid.x+long*z*sn(h),y:mid.y-long*z*cs(h),q:h}:lap(side,(k%bars)/bars+span*(z+.5));
        b.fire(t+turn*span*(z+.5),at.x,at.y,h-15*z*rad,137,[{v:0,d:wait},{v:0,a:acc,d:top/acc},{v:top}],.84,3);
      }
    }
    b.span(start-6,end,(age,ink)=>{const p=lap(side,(((age-6)/turn)%1+1)%1);ink(80,p.x,p.y,0,0,.5*clip(age/8),.62)});
  }
  for(let t=274,k=0;t<end;t+=[100,97,90,88][d],k++){
    const n=[7,10,12,15][d],v=[.95,.9,1,1.02][d];
    for(const tip of [0,45])for(let s=0;s<4;s++)for(let j=0;j<n;j++){
      const a=(tip+90*s+(k%3)*11)*rad,q=2*j/n-1,u=cs(a)-q*sn(a),w=sn(a)+q*cs(a);
      b.fire(t,seat.x+4*u,seat.y+4*w,Math.atan2(w,u),131,v*Math.hypot(u,w),.72,4);
    }
  }
  return {visit:b.visit.bind(b),boss:()=>seat,aim:free};
}

// 「ジオメトリッククリーチャー」. Ten or eleven squares, one inside the other and each
// turned a tenth of a right angle further, open together and stand still.
// Then every grain flies straight through the middle at one and the same
// speed, so the square folds into a disc and bursts out on the far side.
export function geometry(no:number,end:number):Card{
  const d=no-81,E=85;
  // [start, collapse, dense], collapses read off each recording
  const nominal=(list:number[][])=>list.map(([t,odd,hold])=>[t,t+(hold??E),odd]);
  const waves=[
    nominal([[68,0],[179,0],[318,0],[368,0],[508,0],[558,0]]),
    nominal([[70,0],[152,0],[262,0],[316,0],[421,0],[476,0],[582,0],[636,0],[741.5,0],[796,0]]),
    [[80,177,0],[211,316,1],[340,452,0],[425,522,1],[557,655,0],[628,726,1],[747,844,0],[845,943,1],[980,1080,0]],
    nominal([[69.3,0],[140.5,1],[240.5,0],[290,1],[391,0],[440,1],[542,0],[591,1]]),
  ][d];
  const side=[6,11,12,12][d],speed=[1.7,1.85,2.1,2.65][d];
  waves.reverse();// an older square lies on top of the next
  const visit=(f:number,ink:Ink)=>{
    for(const [t0,fall,odd] of waves){
      if(f<t0||f>fall+175/speed)continue;
      const rings=odd?10:11,n=odd?18:side,id=d<2?131:odd?137:135,step=odd?9.4:10.4;
      // Out at one unit a frame for 43 frames, then braking for 21
      const u=Math.min(64,f-t0),half=u<43?1.04*u:44.7+1.04*(u-43)-1.04*(u-43)**2/42;
      const twist=step*clip((u-6)/57)**2,gone=Math.max(0,f-fall)*speed,show=clip((f-t0)/4);
      for(let k=0;k<rings;k++){
        const h=half*(k+1)/rings,a0=-twist*(rings-1-k)*rad;
        for(let s=0;s<4;s++){
          const c=cs(a0+s*tau/4),w=sn(a0+s*tau/4);
          for(let j=0;j<n;j++){
            const q=2*j/n-1,x=h*(c-q*w),y=h*(w+q*c),far=Math.hypot(x,y),k1=(far-gone)/(far||1);
            ink(id,96+x*k1,72+y*k1,x,y,show,.74);
          }
        }
      }
    }
  };
  return {visit,boss:()=>({x:96,y:72}),aim:free};
}

// 「イドラディアボルス」. The first light sheds petals all along its lap. As Keiki
// weakens a blue one joins below, a yellow one to the left and a violet one
// above. The petals scatter, linger and
// reach full speed after two seconds.
export function idola(no:number,end:number):Card{
  const b=new Barrage(end,8),d=no-85;
  const joins=[[60,387,696,945],[60,405,741,1029],[61,534,927,1386],[61,890,1668,2150]][d];
  const [turn,rate,v]=[[98,1.15,.8],[90,2,.88],[85,2.6,.94],[67,3.6,1.08]][d];
  joins.forEach((t0,side)=>{
    const id=[160,161,165,164][side],lamp=[80,81,84,82][side],r=dice(no*89+side);
    for(let i=0;t0+8+i/rate<end;i++){
      const t=t0+8+i/rate,p=lap(side,((t-t0-8)/turn)%1);
      const a=p.q+(r()<.85?r.span(-92,92):r.span(-180,180))*rad;
      const w=1.15*v*r.span(.92,1.08),q=r.span(0,3.4);
      b.fire(t,p.x+r.span(-3,3),p.y+r.span(-3,3),a,id,[{v:.42*w+q,a:-q/12,d:12},{v:.42*w,d:16},{v:.42*w,a:.58*w/34,d:34},{v:w}],1,3);
    }
    b.span(t0,end,(age,ink)=>{const p=lap(side,((Math.max(0,age-8)/turn)%1));ink(lamp,p.x,p.y,0,0,.6*clip(age/8),.62)});
  });
  return {visit:b.visit.bind(b),boss:()=>seat,aim:free};
}

export const idols:Table=[[77,80,devils],[81,84,geometry],[85,88,idola]];

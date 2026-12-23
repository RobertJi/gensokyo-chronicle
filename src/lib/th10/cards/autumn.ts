import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Card,type Step} from '../shots.ts';

// 葉符「狂いの落葉」. Leaves are thrown anywhere above the horizon and gravity
// works on them for two seconds. The yellow ones then sway back inwards.
export function leaves(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*77),rate=no===1?2.3:2.7;
  const boss=route(roam(no,[[0,96,53],[150,96,53],[185,74,26],[250,84,34]],80,end,[70,122,26,52]));
  for(let i=0;66+i/rate<end;i++){
    const t=66+i/rate,p=boss(t),a=-tau/2*r(),v=.35+1.55*Math.sqrt(r());
    const lean=Math.abs(a+tau/4);
    const id=lean<30*rad?10:lean<60*rad?16:15;
    const steps:Step[]=[{v,g:[0,.0365],d:58}];
    if(id===15)steps.push({v:0,keep:true,g:[-.0195*Math.sign(cs(a)),0],d:60});
    steps.push({v:0,keep:true});
    b.fire(t,p.x+r.span(-3,3),p.y+r.span(-3,3),a,id,steps);
  }
  return {visit:b.visit.bind(b),boss};
}

// 秋符. Every bullet of the ring is a pair with mirrored turns. Three times it
// brakes to a halt within a second and sets off again at a new angle.
export function sky(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*31),hard=no>=5;
  const n=no===3?28:38,every=hard?90:60;
  const [first,v1,v2,v3,t1,t2]=[[66.7,2.1,2.1,2.08,91.2,91.2],[66.7,2.065,2.065,2.04,91.2,91.2],
    [65.7,2.07,2.07,2.035,90,89],[67.6,2.06,2.06,2.025,89.6,88.3]][no-3];
  const ends=hard?[[69,1.1],[69,1.3],[69,1.5],[57.5,1.1],[57.5,1.3],[57.5,1.5]]:[[71.8,1.165],[60,1.165]];
  const seen=[[[0,96,64],[126,105,46.6],[186,112,28.3],[246,94,36],[306,111,45]],
    [[0,96,64],[126,112,53.4],[186,94,45.3],[246,74.3,44],[306,80,26]],
    [[0,96,64],[155,92,64],[245,70,34]],[[0,96,64],[157,128,46],[247,123,40]]][no-3];
  const boss=route(roam(no,seen,every,end,[66,126,28,58]),hard?50:30);
  const phase=[.8,6.3,7.4,-.1];
  const brake=(v:number,turn=0):Step=>({v,a:-v/30,d:30,turn});
  for(let k=0;first+k*every<end;k++){
    const t=first+k*every,p=boss(t),ph=(phase[k]??r.span(0,360/n))*rad;
    const corners:number[][]=[[],[],[]];
    for(const s of [1,-1]){
      ends.forEach(([turn,v],i)=>{
        const path=[brake(v1),brake(v2,-s*t1*rad),brake(v3,s*t2*rad),{v,turn:-s*turn*rad}];
        for(let j=0;j<n;j++){
          const shot=b.fire(t,p.x,p.y,ph+j*tau/n,s>0?18:11,path);
          // Companions share one track until they part. Draw it once.
          shot.show=t+(i?90:s>0?30:0);
          if(!i)corners.forEach((c,q)=>c.push(shot.legs[q+1].x,shot.legs[q+1].y));
        }
      });
    }
    // The purple flash at each turn has no hitbox.
    corners.forEach((c,q)=>b.span(t+30*q+28,t+30*q+34,(age,ink)=>{
      const a=.42*clip((age+1)/2)*clip((6-age)/2);
      for(let i=0;i<c.length;i+=2)ink(83,c[i],c[i+1],0,0,a,.62);
    }));
    if(!hard)continue;
    const volleys=no===5?[[30,10],[60,10],[90,20]]:[0,1,2].flatMap(w=>[0,5.6,11.6].map(d=>[30+30*w+d,w===2?20:10]));
    for(const [dt,m] of volleys){
      const at=t+dt,q=boss(at),aim=toward(q,lane(at));
      b.ring(at,q.x,q.y,m,aim+(m===20?tau/40:0),55,3);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 豊符 and 豊作. Lights gather round Minoriko and shine in every direction
// while a circling glow scatters grain at rising speed.
export function harvest(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*13),beams=no>=9;
  const orbs=[4,5,5,6][no-7],rays=[2,5,8,8][no-7],cycle=beams?95:120,seeds=[5,6,9,9][no-7];
  const seen=no===7?[[0,96,64],[180,92,34],[300,104,40]]:no===8?[[0,96,64],[180,80,45],[300,92,34]]
    :[[0,96,62],[152,100,48],[247,93,44],[342,104,40]];
  const boss=route(roam(no,seen,cycle,end,[74,118,34,56]),40);
  for(let k=0;62+k*cycle<end;k++){
    const t=62+k*cycle,p=boss(t),twist=r()*tau;
    for(let i=0;i<orbs;i++){
      const th=twist+i*tau/orbs,x=p.x+27*cs(th),y=p.y+27*sn(th)*.95;
      b.span(t,t+(beams?80:52),(age,ink)=>ink(84,x,y,0,0,clip(age/9)*clip(((beams?80:52)-age)/8),beams?1.1:.7));
      for(let j=0;j<rays;j++){
        const a=th+((j+.5)/rays-.5)*tau/orbs*(beams?2:1)+r.span(-.1,.1),u=cs(a),v=sn(a);
        if(beams)b.span(t,t+80,(age,ink)=>{
          const w=age<34?.1:Math.min(clip((age-34)/4),clip((80-age)/8))*.92+.08;
          ink(142,x,y,330*u,330*v,clip(age/8)*clip((80-age)/4),w);
        });
        else b.span(t,t+190,(age,ink)=>{
          const head=1.3*age,tail=Math.max(0,head-60);
          if(tail<260)ink(142,x+tail*u,y+tail*v,(head-tail)*u,(head-tail)*v,1,.8);
        });
      }
    }
    // The glow makes two and a half rounds in 24 frames.
    const from=t+(beams?16:14),spin=r()<.5?1:-1,at0=r()*tau;
    const glow=(s:number)=>({x:p.x+15*cs(at0+spin*s*.24),y:p.y+15*sn(at0+spin*s*.24)});
    b.span(from,from+(beams?50:26),(age,ink)=>{const q=glow(age);ink(80,q.x,q.y,0,0,.75*clip(age/3)*clip(((beams?50:26)-age)/3),.72)});
    for(let s=0;s<(beams?44:24);s++){
      const q=glow(s);
      for(let i=0;i<seeds*(beams?.55:1);i++)b.fire(from+s+r(),q.x,q.y,r()*tau,18,1+.7*s/(beams?44:24)+r.span(-.04,.04));
    }
    if(no===10){
      // Lunatic answers the lights with a fan of sixty-four red rays.
      const at=t+76,q=boss(t+60),a0=r()*tau;
      for(let j=0;j<64;j++){
        const a=a0+j*tau/64,u=cs(a),v=sn(a);
        b.span(at,at+110,(age,ink)=>{
          const head=62*clip((age+1)/5)+2.5*age,tail=Math.max(0,head-100);
          if(tail<250)ink(144,q.x+tail*u,q.y+tail*v,(head-tail)*u,(head-tail)*v,1,.62);
        });
      }
    }
  }
  return {visit:b.visit.bind(b),boss};
}

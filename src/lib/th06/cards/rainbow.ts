import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,route,toward,type Point} from '../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

/** Light that gathers over the boss before and while she fires */
const lamp=(b:Barrage,s:number,e:number,at:(f:number)=>Point,id:number,size:number,a=.75)=>
  b.span(s,e,(age,ink)=>{const p=at(s+age);ink(id,p.x,p.y,0,0,a*clip(age/4)*clip((e-s-age)/5),size)});

// 華符「芳華絢爛」. Two sets of yellow rays turn against each other and draw petals,
// while an even red ring leaves for the player at longer intervals.
// 華符「セラギネラ９」. The yellow grains brake at the rim of a circle, fall back
// at a slant, stop once more and only then leave across the ring.
function flowers(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),x=96,y=72,at=()=>({x,y});
  const ways=[4,6,5,6][d],red=[33,44,48,52][d],v=[1,1.2,1.8,2.1][d];
  const [first,every]=[[20.7,81.6],[20.2,40],[0,59.8],[0,60]][d],gap=d?3:3.06;
  lamp(b,-6,end,at,85,d>1?1.15:.85,.8);
  for(let t=first;t<end;t+=every){
    b.ring(t,x,y,red,toward({x,y},lane(t)),10,v);
    lamp(b,t-5,t+4,at,88,d>1?.9:.8,.7);
  }
  for(let i=0,t=0;t<end;t=++i*gap)for(const side of [1,-1]){
    if(no===8){
      const from=side>0?(d?15.4:15.2)+6.5*i:(d?55.8:18.5)-7.5*i;
      b.ring(t,x,y,ways,from*rad,15,d?2:1.8);
      continue;
    }
    for(let j=0;j<ways;j++){
      const a=(side*9-.5)*i*rad+j*tau/ways;
      b.fire(t,x,y,a,15,[{v:5.015,a:-.152,d:33},{v:1.551,a:-.0512,d:30.3,face:a+tau/2+side*30*rad},{v:1.6,face:a+side*60*rad}]);
    }
  }
  return {visit:b.visit.bind(b),boss:at};
}

// 虹符「彩虹の風鈴」. Seven colours leave together, 6.5 degrees apart. The whole
// chime turns 7.5 degrees a volley, 48 volleys one way and 48 back, and sinks.
// Hard and Lunatic add green and cyan rays turning the other way and a slow cyan star.
function chime(_:number,d:number,end:number):Scene{
  const b=new Barrage(end),[first,gap]=[[7.3,3.665],[7.65,3.497],[6.8,3.526],[8,3.364]][d];
  const ways=[[2,1,1,2,1,3,2],[2,3,4,2,4,3,2],[2,3,4,2,6,3,2],[2,3,4,2,8,3,2]][d];
  const colors=[10,18,15,13,12,11,14],v=(d?10.85:9.55)/gap,slow=6.915/gap;
  const at=(f:number)=>({x:96,y:(d?33:31.6)+.28*Math.max(0,(f-first)/gap)});
  lamp(b,-4,end,at,80,.55,.7);
  for(let k=0;first+k*gap<end;k++){
    const t=first+k*gap,{x,y}=at(t),turn=(48-Math.abs(k%96-48))*7.5;
    colors.forEach((id,j)=>b.ring(t,x,y,ways[j],(50.1+6.5*j+turn)*rad,id,d>1&&j===4?slow:v));
    if(d>1){
      b.ring(t,x,y,4,(84.55-turn)*rad,13,v);
      b.ring(t,x,y,4,(91.05-turn)*rad,12,v);
    }
  }
  return {visit:b.visit.bind(b),boss:at};
}

// 幻符「華想夢葛」. Pale blooms open on five spokes round a fixed centre. In five
// steps they run in from the outer rim along a V and out again. The V is begun anew
// after 28 steps. After 40 it rests for three steps, then takes root where the boss has gone. A bloom splits into
// two blue balls, three on Lunatic, that leave in random directions.
function vine(_:number,d:number,end:number):Scene{
  const b=new Barrage(end),h=d-2,r=dice(1100+d),[start,step,lo,hi]=[[-1.6,3.09,1.75,3.05],[29.5,2.92,2.15,3.5]][h];
  const roots=[[[97,33,32],[80,79,8],[110,29,51],[57,54,40],[70,28,40],[112,68,14],[84,34,48]],
    [[97,38,52],[101,77,20],[138,35,60],[133,74,52],[88,32,30],[62,70,58],[100,34,12]]][h];
  const bend=[-35.5,-24,-2,2,24],reach=[57,38,19,19,38],dwell=43*step;
  const boss=route(roots.map(([x,y],i)=>[i?start+i*dwell-(h?32:36):0,x,y]),42);
  for(let s=0,t=start;t<end;t=start+ ++s*step){
    const [cx,cy,phase]=roots[Math.floor(s/43)%roots.length],i=s%43,k=(i<28?i:i-28)%5;
    if(i>=40)continue;
    for(let j=0;j<5;j++)for(let n=0;n<h+2;n++){
      const spoke=(phase+35.5+bend[k]+72*j)*rad,x=cx+reach[k]*cs(spoke),y=cy+reach[k]*sn(spoke);
      const a=r()*tau,v=r.span(lo,hi),u=.62*v*cs(a),w=.62*v*sn(a);
      b.fire(t+6.5,x+6.5*u,y+6.5*w,a,1,v,1,0);
      if(x> -14&&x<206&&y> -14)b.span(t,t+6.5,(age,ink)=>{
        const size=.92-.045*age,p=clip((age+.7)/3);
        for(const [id,a,q] of [[94,.6,1],[91,.7,1],[96,.9,.85]])ink(id,x+u*age,y+w*age,0,0,a*p,size*q);
      });
    }
  }
  return {visit:b.visit.bind(b),boss};
}

/** Measured stops, then the same moves over again, mirrored every other lap */
function tour(stops:number[][],period:number,end:number,glide:number){
  const out=stops.slice(),n=stops.length-1,last=stops[n][0];
  for(let i=1;last+i*period<end+period;i++){
    const [,x,y]=stops[1+(i-1)%n];
    out.push([last+i*period,Math.floor((i-1)/n)%2?x:192-x,y]);
  }
  return route(out,glide);
}
// A grain bursts out, brakes within eight frames and then drifts under a steady pull
function fling(b:Barrage,t:number,p:Point,a:number,id:number,v:number,pull:number,way:number){
  b.fire(t,p.x+3*cs(a),p.y+3*sn(a),a,id,[{v:v+5.1,a:-.6,d:8.5},{v,g:[pull*cs(way*rad),pull*sn(way*rad)]}],1,1);
}
// Violet is drawn to the right, red to the left, yellow down left and orange down right
const warm=[[14,0],[10,180],[15,135],[18,45]],cool=[11,13,15,12];

// 彩符「彩雨」. One grain of each of four colours every two frames, all in random
// directions: warm ones pulled apart sideways first, then cool ones that fall as rain.
// The first shower is cool only, and the boss moves between the showers.
function rain(_:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(1200+d),[start,period]=[[7.6,118.7],[15.7,120]][d];
  const boss=tour([[[0,96,30],[90,79,71],[209,129,38.5],[328,70,48],[446,92,22.5]],
    [[0,96,32],[101,143,68],[221,117,24],[341,141.5,72],[462,103,25]]][d],period,end,44);
  for(let c=0,t0=start;t0-30<end;t0=start+ ++c*period){
    const p=boss(t0+5);
    if(c)lamp(b,t0-34,t0,boss,88,.72);
    lamp(b,t0-3,t0+42,boss,81,.66);
    for(let k=c?-15:0;k<20;k++)for(let j=0;j<4;j++){
      const t=t0+2*k,a=r()*tau,v=r.span(...([[.4,1.35],[.45,1.5]][d] as [number,number]));
      if(k<0)fling(b,t,p,a,warm[j][0],v,.048,warm[j][1]);
      else fling(b,t,p,a,cool[j],v,.054,90);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 彩符「彩光乱舞」. The warm shower throws half its grains in a fan to the right.
// The cool colours follow as four arms that make one full turn, 10 degrees every
// half frame, and fall as rain like before.
function dance(_:number,d:number,end:number):Scene{
  const b=new Barrage(end),h=d-2,r=dice(1300+d),[start,period,lead,length]=[[5,90,18.5,15],[-.5,96.4,27.5,24]][h];
  const boss=tour([[[0,96,31],[64,37,39],[158,88,70],[250,36,40],[342,85.5,71],[431,114,24]],
    [[0,96,32],[57,126,73],[156,108.5,23],[251,167,33],[342,166,73]]][h],period,end,38);
  const pull=[.049,.053][h],v=[2.07,2.2][h],spread=[4,5][h],fan=[3,5][h],turns=[[110,138],[323,35]][h];
  for(let c=0,t0=start;t0-lead<end;t0=start+ ++c*period){
    const p=boss(t0+4),from=(turns[c]??r()*360)*rad;
    if(c)lamp(b,t0-lead-4,t0-1,boss,88,.8);
    lamp(b,t0-3,t0+20,boss,81,.8);
    if(c)for(let t=t0-lead;t<t0-lead+length;t+=2)for(let j=0;j<spread+fan;j++){
      const [id,way]=warm[Math.floor(r()*4)],side=j>=spread;
      fling(b,t+r.span(0,1),p,side?r.span(-40,40)*rad:r()*tau,id,side?r.span(1.1,2.1):r.span(.8,1.9),pull,way);
    }
    for(let k=0;k<36;k++)for(let j=0;j<4;j++)fling(b,t0+k/2,p,from+(10*k+90*j)*rad,cool[j],v,pull,90);
  }
  return {visit:b.visit.bind(b),boss};
}

// 彩符「極彩颱風」. Every two frames four cool grains and several red ones fly off at
// random. Each colour is pulled its own way. The pulls of the cool colours stand
// 90 degrees apart and turn clockwise two degrees a frame, the two red ones oppose
// each other and turn the other way.
function typhoon(_:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(1400+d),p={x:96,y:64},boss=()=>p;
  const [start,red,pull]=[[-42,2,.033],[-12,4,.032],[-3.5,5,.035]][d-1];
  lamp(b,start-6,end,boss,80,.72,.85);
  for(let t=start;t<end;t+=2){
    const turn=2.02*(t-start);
    for(let j=0;j<4+red;j++)
      fling(b,t+r.span(-.5,.5),p,r()*tau,j<4?cool[j]:10,r.span(.45,1.75),pull,j<4?90*(j+1)+turn:180*(j%2)-turn);
  }
  return {visit:b.visit.bind(b),boss};
}

export const rainbow:Table=[[[8,9],flowers],[[10],chime],[[11],vine],[[12],rain],[[13],dance],[[14],typhoon]];

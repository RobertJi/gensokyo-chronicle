import {Barrage,dice,lane,rad,toward} from '../../th10/shots.ts';
import {clip,cs,sn,tau} from '../../th08/rule/field.ts';
import type {Point} from '../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

/** Hops that start fast and settle within 30 frames, given as [start, x, y] */
const hops=(stops:number[][])=>(f:number):Point=>{
  let i=0;
  while(i<stops.length-1&&f>=stops[i+1][0])i++;
  const [s,x,y]=stops[i],[,p,q]=stops[Math.max(0,i-1)],u=1-(1-clip((f-s)/30))**2;
  return {x:p+(x-p)*u,y:q+(y-q)*u};
};
/** A cloud that draws in to the spot where bullets appear at time t */
const puff=(b:Barrage,t:number,x:number,y:number,id:number,size=1,lead=6,tail=2)=>
  b.span(t-lead,t+tail,(age,ink)=>ink(id,x,y,1,0,.8*clip((age+1)/3)*clip((lead+tail-age)/2),size*(1.3-.5*clip(age/lead))));

// 塵符「コズミックダスト」 and 「宇宙塵」. Ribs of grains spring up one after another above Ubame and open
// a fan of half a turn. They slow down, fall back after 15 frames, and where they set out they turn
// into hollow grains that pass through the middle and leave on the other side at a steady speed.
// The slower a grain the more it lags behind its rib, .7 degrees a layer going up, 2.12 coming down.
// The next fan opens the other way round, and Ubame hops aside in between.
//          ribs, layers, top speed, frames between fans
const fans=[[16,4,3,98.13],[16,10,4,98.13],[24,10,4,82.08],[32,10,4,76.04]];
const seats=[
  [[95.6,63.5],[80.8,62.3],[95.4,60.8],[83.5,69.5],[97.5,73.2],[115.5,65]],
  [[95.6,63.5],[80.9,65],[92.7,55.8],[103.3,47.5],[115.1,56.6],[105.2,67.8]],
  [[95.6,63.7],[81,67.1],[91.6,77.3],[78.1,79.7],[90.1,70.4],[103.2,75],[92.6,65.6]],
  [[95.7,63.8],[81.5,59],[93.3,50.2],[80.3,47.9],[93.2,55],[107,57.3],[93,53.2],[78.6,49.2],[90.4,58],[104,61.3],[117.1,51.3]]];
function cosmic(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),r=dice(no*17+3),[ribs,layers,top,every]=fans[d],hue=d<2?5:7,V=32.3;
  const stops=seats[d].map((s,k)=>[k?every*k-41.6:-99,...s]);
  for(let k=stops.length;every*k-41.6<end;k++){
    const [,x,y]=stops[k-1],side=x>108?-1:x<84?1:r()<.5?-1:1;
    stops.push([every*k-41.6,x+side*r.span(11,15),Math.max(48,Math.min(76,y+r.span(-9,9)))]);
  }
  for(let w=0;w<stops.length;w++){
    const x=stops[w][1],y=stops[w][2]-18.9,odd=w%2;
    for(let i=0;i<ribs;i++){
      const s=24.5+every*w+i/2,way=(a:number)=>(odd?180-a:a)*rad,a=i*180/ribs;
      const up=way(180+a);
      puff(b,s,x+15*cs(up),y+15*sn(up),320+hue,1,8,0);
      puff(b,s+V,x+9*cs(up),y+9*sn(up),320+hue,1,3,6);
      for(let j=0;j<layers;j++){
        const v=1+(top-1)*j/(layers-1),lag=layers-1-j,o=way(180+a+.7*lag),p=15+2.3*v;
        b.fire(s,x+p*cs(o),y+p*sn(o),o,300+hue,[{v,a:-v/15}],1,2,V);
        b.fire(s+V,x+13*cs(o),y+13*sn(o),way(a+2.12*lag),310+hue,v,1,8).show=s+V+4;
      }
    }
  }
  return {visit:(f,ink)=>b.visit(f,ink),boss:hops(stops)};
}

// 塵符「唐櫃返し」 and 「唐櫃大返し」. The chest is turned over: for a while pellets appear one by one
// anywhere along the top of the field, tossed downwards at up to 30 degrees to either side, and
// gravity takes them. The harder the card the longer it pours, and Lunatic throws some of them
// faster. When it is empty Ubame hops aside. The little fairies that tumble out are no bullets.
//            pouring time, pellets per frame, extra speed at most
const chests=[[40,.5,0],[60,1,0],[120,4/3,0],[240,4/3,.72]];
function chest(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),r=dice(no*29+5),[pour,rate,extra]=chests[d],every=140+pour/2,first=20.5;
  const stops=[[-99,95.7,63.6]];
  if(d<3)stops.push([[60,104,57.3],[81,88,70.8],[141,86.8,58.2]][d]);
  for(let w=0;first+every*w<end;w++){
    const s=first+every*w;
    if(w>=stops.length-1){
      const [,x,y]=stops[stops.length-1],side=x>102?-1:x<88?1:r()<.5?-1:1;
      stops.push([s+pour,x+side*r.span(8,14),Math.max(50,Math.min(74,y+r.span(-9,9)))]);
    }
    for(let i=0;i<pour*rate;i++){
      const t=s+i/rate,x=r.span(2,190),y=r.span(0,34),a=r.span(-30,30)*rad,vx=sn(a),vy=cs(a)+extra*r();
      puff(b,t,x,y,326,.5,4,1);
      b.fire(t,x,y,Math.atan2(vy,vx),306,[{v:Math.hypot(vx,vy),g:[0,.02]}],.95,2);
    }
  }
  return {visit:(f,ink)=>b.visit(f,ink),boss:hops(stops)};
}

// 塵符「塵のすみか」. Every four seconds a fan of balls sets out slowly, the middle one at the player,
// and each of them sheds a grain in any direction every six frames as long as it is in the field.
// The grains hatch six frames later, when the ball has already moved on.
//           balls, degrees between them
const nests=[[1,0],[3,43.7],[5,29.3],[7,19.5]];
const nooks=[[[106,69.8],[114.5,74.5]],[[105.2,74.2],[117.4,65.9]],[[103.8,77.7],[94.7,75.5]],[[104,77.2],[115.7,79]]];
function nest(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),r=dice(no*23+9),[n,step]=nests[d],stops=[[-99,95.7,71.7],...nooks[d].map((s,k)=>[93+120*k,...s])];
  for(let w=0;35.2+120*w<end;w++){
    if(w>=stops.length){
      const [f,x,y]=stops[w-1],side=x>108?-1:x<84?1:r()<.5?-1:1;
      stops.push([f+120,x+side*r.span(8,13),Math.max(60,Math.min(82,y+r.span(-8,8)))]);
    }
    const s=35.2+120*w,x=stops[w][1],y=stops[w][2]-20.5,aim=toward({x,y},lane(s));
    puff(b,s,x,y,326,.9,5,2);
    // The grains go first, so that the balls cover them
    const ways=Array.from({length:n},(_,i)=>aim+(i-(n-1)/2)*step*rad);
    for(const a of ways)for(let t=9.75;;t+=6){
      const p=x+.6*t*cs(a),q=y+.6*t*sn(a);
      if(p<0||p>192||q>224||q<0)break;
      b.fire(s+t+6,p,q,r()*tau,346,1,1,2);
    }
    for(let k=n-1;k>=0;k--)b.fire(s,x,y,aim+(k%2?k+1:-k)/2*step*rad,336,.6,1,4);
  }
  return {visit:(f,ink)=>b.visit(f,ink),boss:hops(stops)};
}
export const dust:Table=[[[1,2,3,4],cosmic],[[5,6,7,8],chest],[[9,10,11,12],nest]];

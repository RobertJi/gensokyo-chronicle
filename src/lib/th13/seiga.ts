import {tao} from './tao.ts';
import {casterAt,channel} from './medium.ts';
import {master,possession} from './duet.ts';
import {type Ink,clip,dot,tau,rad,ease,spline} from '../th12/field.ts';

// Radial origin, phase, linear and quadratic terms in launch time.
// Obtained from the 19th / 25th / 35th circular moments of cyan pixels.
const fans=[
  [[96,57.4,-1.41,-.012,.0053],[81.4,43.4,3.04,-.031,.0101],[101,49,-1,-.01,-.006]],
  [[96.1,57.3,1.2,.02,.0139],[77.5,49.4,6.33,-.016,.0102],[59.4,57.9,1.95,-.022,.0171],[79,59,1.2,.01,-.009]],
  [[96.2,57.3,-.73,-.014,.0096],[80.65,44.55,5.12,-.004,-.0123],[60.6,45.3,3.35,.002,-.0138],
   [79.75,46.9,-1.92,-.014,.0161],[99.25,45.15,.915,-.005,-.0028],[116,60,0,.01,-.007]],
];
const clock=[1.19/1.2,.995,1],period=[280,169.8,140];
function focus(d:number,t:number){
  const a=fans[d],i=Math.floor(t/period[d])%a.length;
  const [x,y]=a[i],[xx,yy]=a[(i+1)%a.length];
  const m=ease((t%period[d]-period[d]+22)/22);
  return {x:x+(xx-x)*m,y:y+(yy-y)*m};
}

const routes=[
  [[0,96,202],[147,96,208],[173,173,137],[199,171,115],[242,94,107],[267,87,121],[316,97,190],[340,143,191],[411,58,125],[442,147,193]],
  [[0,96,93],[83,102,211],[102,83,202],[125,115,190],[144,117,217],[165,49,176],[181,27,159],[202,29,121],[222,44,134],[245,82,187],[269,79,199],[308,64,208],[355,131,202],[384,139,128],[430,66,124],[509,60,212]],
  [[0,96,105],[70,96,175],[90,53,149],[108,77,119],[146,99,122],[168,155,119],[189,160,170],[210,78,136],[237,83,88],[259,111,99],[291,158,91],[310,150,114],[331,75,163],[360,51,104],[397,84,97],[447,137,180],[494,104,91],[543,66,137],[586,101,191],[642,118,102]]
];
export function lure(n:number,t:number){
  const d=n-45,f=t*30*clock[d],route=routes[d];
  for(let i=1;i<route.length;i++){
    const [h,q,w]=route[i];
    if(h>=f){
      const [a,x,y]=route[i-1],u=clip((f-a)/(h-a));
      return {x:x+u*(q-x),y:y+u*(w-y)};
    }
  }
  const [h,x,y]=route[route.length-1],q=(f-h)/39;
  return {x:x+(96-x)*ease(q)+55*Math.sin(q),y:y+(156-y)*ease(q)-46*Math.sin(q*1.84)};
}

function pursuers(n:number){
  const d=n-45,paths=[];
  for(let i=0;i<10;i++){
    if(!d&&(i===0||i===3))continue;
    const side=[-31,-15,14,30][i]||0;
    const start=i<4?0:174+(i-4)*period[d];
    if(start>850)break;
    const speed=[1.83,.8,1.37,2][i]||1.68;
    const p=focus(d,start);
    let x=p.x+side,y=p.y;
    let angle=Math.atan2(112,-side);
    const X=[x],Y=[y];
    for(let j=0;j<=850-start;j++){
      const target=lure(n,(j+start)/(30*clock[d]));
      const u=target.x-x,v=target.y-y;
      const delta=Math.atan2(v,u)-angle,turn=Math.min(.126,1/Math.max(1,Math.hypot(u,v)/8));
      angle+=Math.max(-turn,Math.min(turn,Math.atan2(Math.sin(delta),Math.cos(delta))));
      const k=speed*ease((j-(i<4?15:4))/8);
      X.push(x+=k*Math.cos(angle));Y.push(y+=k*Math.sin(angle));
    }
    paths.push({start,X,Y});
  }
  return paths;
}
const pursuit=new Map<number,ReturnType<typeof pursuers>>();
export function seigaAt(n:number,f:number,data?:Uint16Array){
  if(n>=56)return {x:96,y:112};
  if(n>=52&&n<=55)return casterAt(n,f);
  if(n>=48&&n<=51)return master(n,f,data!);
  return focus(n-45,f*clock[n-45]);
}
export function seiga(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n>=56)return tao(n,f,ink,data);
  if(n>=52&&n<=55)return channel(n,f,ink);
  if(n>=48&&n<=51)return possession(n,f,ink,data);
  const d=n-45,t=f*clock[d],m=[19,25,35][d];
  const stage=fans[d];
  for(let g=0;g*period[d]+114<t;g++){
    const h=t-114-period[d]*g;
    if(h>140)continue;
    const [x,y,phi,b,c]=stage[g%stage.length];
    for(let i=0;i<[100,79,56][d];i++){
      const j=i*.5,dt=h-j;
      if(dt<=0)break;
      const r=dt+Math.max(0,dt-30)**2/18;
      if(r>245)continue;
      for(let s=0;s<m;s++){
        const a=(phi+j*(b+c*j))*rad+tau*s/m,u=Math.cos(a),v=Math.sin(a);
        dot(ink,202,1+5000*g+40*i+s,x+r*u,y+r*v,u,v,clip(dt/4));
      }
    }
  }
  if(!pursuit.has(n))pursuit.set(n,pursuers(n));
  pursuit.get(n)!.forEach(({start,X,Y},i)=>{
    const h=t-start;
    if(h<=0)return;
    dot(ink,139,60000+i,spline(X,h),spline(Y,h),0,0,clip(h/5));
  });
}

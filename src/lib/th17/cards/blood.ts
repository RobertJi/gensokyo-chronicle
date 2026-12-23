import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Card} from '../../th10/shots.ts';
import type {Table} from './index.ts';

// 血戦「血の分水嶺」. Three lights wind out from Kutaka and leave crystals behind
// at eight a frame. Each crystal rests for a moment and then sets off for
// anywhere, so a pool fills round her and drains to all sides.
export function watershed(no:number,end:number):Card{
  const b=new Barrage(end,6),r=dice(no*97),{x,y}={x:96,y:62};
  for(let t0=47;t0<end;t0+=92){
    const at=(s:number,j:number)=>{const q=j*tau/3+s*.135,p=9+1.03*s;return {x:x+p*cs(q),y:y+p*sn(q)}};
    for(let i=0;i<400;i++){
      const s=i/8,p=at(s,i%3),wait=r.span(4,24);
      b.fire(t0+s,p.x+r.span(-9,9),p.y+r.span(-9,9),r()<.55?Math.atan2(p.y-y,p.x-x)+r.span(-80,80)*rad:r()*tau,67,[{v:.05,d:wait},{v:.05,a:.03,d:26},{v:r.span(.72,1.1)}],.92,4);
    }
    for(let j=0;j<3;j++)b.span(t0-4,t0+52,(age,ink)=>{
      for(let k=0;k<3;k++){const p=at(Math.max(0,age-4-k*3),j);ink(80,p.x,p.y,0,0,(.42-.1*k)*clip(age/6)*clip((56-age)/6),.72-.12*k)}
    });
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y})};
}

// 血戦「獄界視線」. Four rays leave her crest, two for the upper corners and two for
// the lower ones. Where a ray strikes, and round the crest itself, a ring of
// scales opens, falters and gathers speed again.
export function glare(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*101);
  const boss=route(roam(no,[[0,96,60],[112,109,64],[168,96,60],[224,104,62]],56,end,[82,112,56,68],16));
  const open=(t:number,x:number,y:number)=>b.ring(t,x,y,36,r()*tau,20,[{v:1.5,a:-.048,d:22},{v:.45,a:.022,d:43},{v:1.4}],.95,2);
  for(let t=58;t<end;t+=56){
    const p=boss(t),c={x:p.x+9,y:p.y-17};
    for(const [x,y] of [[16,0],[182,0],[5,222],[188,222]]){
      const u=x-c.x,v=y-c.y,far=Math.hypot(u,v),speed=5.7,long=108;
      b.span(t,t+(far+long)/speed,(age,ink)=>{
        const head=clip(speed*age/far),tail=clip((speed*age-long)/far);
        ink(140,c.x+u*tail,c.y+v*tail,u*(head-tail),v*(head-tail),1,.46);
      });
      open(t+far/speed+8,x,y);
    }
    open(t+13,c.x,c.y);
    b.span(t-6,t+30,(age,ink)=>ink(80,c.x,c.y,0,0,.9*clip(age/8)*clip((36-age)/8),.6));
  }
  return {visit:b.visit.bind(b),boss};
}

// 血戦「全霊鬼渡り」. Every 82 frames six souls rise beside her and hunt the player.
// They cannot turn sharply, and the grain they shed drifts off after them.
export function souls(no:number,end:number):Card{
  const b=new Barrage(end,8),r=dice(no*103),home={x:96,y:66};
  for(let t0=76;t0<end;t0+=82)for(let i=0;i<6;i++){
    const life=210,path:number[][]=[],side=i<3?-1:1;
    let x=home.x+side*(10+8*(i%3)),y=home.y+r.span(-6,8),a=(90-side*r.span(30,80))*rad;
    for(let s=0;s<=life;s++){
      path.push([x,y,a]);
      const aim=toward({x,y},lane(t0+s)),off=Math.atan2(sn(aim-a),cs(aim-a)),v=.8+.9*clip((s-8)/40);
      a+=Math.max(-2.1*rad,Math.min(2.1*rad,off));x+=v*cs(a);y+=v*sn(a);
      if(s>10&&s%9===(i*2)%9)b.fire(t0+s,x+r.span(-3,3),y+r.span(-3,3),r()*tau,14,[{v:.12,d:22},{v:.12,a:.016,d:40},{v:r.span(.65,.85)}],.85,3);
    }
    b.span(t0,t0+life,(age,ink)=>{
      const k=Math.min(life-1,Math.floor(age)),q=age-k,[x0,y0,h]=path[k],[x1,y1]=path[k+1],a1=clip(age/6)*clip((life-age)/10);
      const px=x0+(x1-x0)*q,py=y0+(y1-y0)*q;
      ink(81,px,py,0,0,.55*a1,.6);ink(31,px,py,cs(h),sn(h),a1,1.05);
    });
    b.span(t0-9,t0+7,(age,ink)=>ink(83,home.x+side*(10+8*(i%3)),home.y,0,0,.7*clip(age/6)*clip((16-age)/6),.7));
  }
  return {visit:b.visit.bind(b),boss:()=>home};
}

export const blood:Table=[[89,89,watershed],[90,90,glare],[91,91,souls]];

import {type Ink,clip,dot,rad,tau,ease} from '../th12/field.ts';

type Origin={x:number,y:number};
export type Flight={rise:number,d0:number,bend:number,leg:number,d1:number,speed:number,tilt:number,end:number};
export function decode(d:Uint16Array){
  return {rise:d[2]/500,d0:d[3]/500,bend:d[4]/500-5,leg:d[5]/500,d1:d[6]/500,
    speed:d[7]/5000,tilt:d[10]/500,end:d[11]/1000-45};
}
// Soften the velocity discontinuities at the corners, retaining the two
// distinct pauses and the outgoing angle.
function onset(t:number,w=4){return t< -w?0:t>=w?t:(t+w)*(t+w)/(4*w)}
export function sealRing(ink:Ink,key:number,p:Origin,h:number,count:number,angle:number,sign:number,green:boolean,b:Flight){
  if(h<=0||h>(green?139:221))return;
  let x:number,y:number,vx:number,vy:number;
  if(green){
    const v=b.speed+b.bend*h/10000,r=h*v;
    if(r>251)return;
    const decay=Math.exp(-h*.1);
    const a=sign*rad*(b.end*h+b.tilt*(1-decay));
    const w=r*rad*(b.end+b.tilt*.1*decay)*sign;
    const u=Math.cos(a),z=Math.sin(a);
    x=u*r;y=z*r;vx=u*v-z*w;vy=z*v+u*w;
  }else{
    const r=clip(h/b.rise),s=clip(onset(h-b.bend)/b.leg),q=onset(h-b.bend-b.leg,5);
    const leg=b.d1*s*(2-s),last=b.speed*q;
    const u=Math.cos(b.tilt*rad),v=sign*Math.sin(b.tilt*rad),m=Math.cos(b.end*rad),l=sign*Math.sin(b.end*rad);
    x=b.d0*r*(2-r)+leg*u+last*m;y=leg*v+last*l;
    if(x>246)return;
    const a=b.d0*(1-r)*2/b.rise,c=b.d1*(1-s)*2/b.leg*clip((h-b.bend+4)/8),f=b.speed*clip((h-b.bend-b.leg+5)/10);
    vx=a+c*u+f*m;vy=c*v+f*l;
  }
  for(let j=0;j<count;j++){
    const a=angle*rad+j*tau/count,u=Math.cos(a),v=Math.sin(a);
    dot(ink,green?24:23,key+j,p.x+x*u-y*v,p.y+x*v+y*u,u*vx-v*vy,u*vy+v*vx,clip(h/6));
  }
}

export function stems(ink:Ink,key:number,p:Origin,h:number,count:number,angle:number,start:number,park:number,release=146){
  if(h<=0||h>=213)return;
  const travel=park-start;
  // The tail follows the front, then both ends hang across the field.
  const head=start+Math.min(park*2-start,3.2*h)+onset(h-release)**2*.042;
  const slow=release<110?.24*ease(h/23)+.76*ease((h-27)/33):ease(h/59);
  const tail=start+travel*slow+onset(h-release)**2*.042;
  if(tail>235)return;
  for(let i=0;i<count;i++){
    const a=angle*rad+tau*i/count,u=Math.cos(a),v=Math.sin(a);
    ink(141,p.x+tail*u,p.y+tail*v,(head-tail)*u,(head-tail)*v,clip(h/5),key+i);
  }
}
export function curves(ink:Ink,key:number,p:Origin,h:number,count:number,angle:number,sign:number,speed:number,curve?:number[]){
  if(h<=0||h>=142)return;
  const head=Math.min(231,1+speed*h);
  const base=curve?(count===18?14:26)*ease(h/17):3;
  const tail=Math.min(head,base+speed*onset(h-(curve?50:35))*(curve?1.06:.87)+onset(h-85)**2*.009);
  if(tail>=head)return;
  const pieces=14;
  for(let i=0;i<count;i++){
    let x=0,y=0;
    for(let j=0;j<=pieces;j++){
      const r=tail+(head-tail)*j/pieces;
      const slope=curve?curve[0]+curve[1]*r:count<25?.133+.000076*r:.101+.000103*r;
      const a=(angle+sign*r*slope)*rad+tau*i/count;
      const xx=p.x+r*Math.cos(a),yy=p.y+r*Math.sin(a);
      if(j)ink(142,x,y,xx-x,yy-y,clip((head-tail)/15),key+i*1000+j);
      x=xx;y=yy;
    }
  }
}

export function fans(no:number,d:Uint16Array){
  const k=no-47,green=k>=4,first=d[0]/1000,delta=d[1]/1000;
  const count=[19,23,35,35,12,19,25,29][k];
  const b=decode(d);
  const dx=[-13.5,13,14,-12,12,-12,14,-12][k],dy=[-6.5,-6,-4,-8,6,8,4,-8][k];
  function centre(f:number){
    const start=k%4===0?140:150;
    const m=Math.floor(Math.max(0,f-start)/160),h=clip((f-start-160*m)/27);
    const s=1-(1-h)**2.2,w=m%2?1-s:s;
    return {x:96.25+dx*w,y:64.25+dy*w};
  }
  function visit(t:number,ink:Ink){
    const f=30*t-first;
    for(let i=Math.max(0,Math.floor((f-222)/delta));i*delta<f;i++){
      const set=Math.floor(i/8),flip=set%2===0?1:-1;
      const a=(flip===1?d[8]/500-30:d[12]/500)+flip*(i%8)*(d[9]/500-5)+Math.floor(set/2)*37;
      sealRing(ink,1+i*100,centre(i*delta),f-i*delta,count,a,flip,green,b);
    }
    for(let j=0;j<6;j++){
      const start=80+j*180,h=f-start,p=centre(start),phase=j*27;
      if(green){
        curves(ink,2000000+j*100000,p,h,k===4?18:37,[13.88,3.48,1.97,7.12][k-4]+phase,j%2?-1:1,[2.93,2.95,2.98,3.0][k-4]);
      }else{
        stems(ink,1000000+j*100,p,h,k===0?18:36,[10.97,7.675,5.54,5.55][k]+phase,16,[76,89,89,89][k]);
      }
    }
  }
  return {no,emitter:(t:number)=>centre(t*30-first),visit,sight:()=>null};
}

import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Card,type Point} from '../../th10/shots.ts';
import type {Table} from './index.ts';

// Yachie's red gems follow the player. They turn towards the lane by a limited
// angle a frame, so a gem that misses swings round in a wide arc.
type Chase={v:number,turn:number,home:number,life:number,size:number,wall?:boolean,slow?:number};
function chase(b:Barrage,t:number,from:Point,angle:number,o:Chase){
  const path=[from.x,from.y],step=2;
  let {x,y}=from,a=angle,met=o.wall?-1:0,v=o.v;
  for(let s=0;s<o.life;s+=step){
    if(met<0&&(x<5||x>187||y<6||y>212)){met=s;v=o.slow!}
    if(met>=0&&s-met<o.home){
      const want=toward({x,y},lane(t+s)),off=((want-a)%tau+tau*1.5)%tau-tau/2;
      a+=Math.max(-1,Math.min(1,off/(o.turn*step*rad)))*o.turn*step*rad*(o.wall&&s-met<14?3:1);
    }
    x+=v*cs(a)*step;y+=v*sn(a)*step;path.push(x,y);
    if(x< -9||x>201||y< -9||y>233)break;
  }
  const n=path.length/2-1;
  b.span(t,t+n*step,(age,ink)=>{
    const i=Math.min(n-1,Math.floor(age/step)),q=age/step-i,u=path[2*i+2]-path[2*i],w=path[2*i+3]-path[2*i+1];
    ink(50,path[2*i]+u*q,path[2*i+1]+w*q,u,w,clip(age/4)*clip((n*step-age)/6),o.size);
  });
}

// 亀符「亀甲地獄」. A laser goes down from the boss at an edge of 45 units in 30
// frames. At every joint it passes, two branches leave at 120° and do the same,
// so tortoiseshell covers the field until the ends drain away behind the tips.
function carapace(no:number,end:number):Card{
  const b=new Barrage(end),d=no-33,edge=45,beat=30.5,tail=1.6*beat,v=edge/beat,side=d===3?-1:1;
  const first=[40,45,46,45][d],period=176.5;
  const stops=[[0,96,64]];
  for(let k=1,x=96,y=64,w=side;first+k*period<end;k++){
    if(Math.abs(x+12*w-96)>27)w=-w;
    x+=12*w;y=k%2?70:64+(k%4?9:0);stops.push([first+k*period-8,x,y]);
  }
  const boss=route(stops,22);
  for(let t0=first;t0<end;t0+=period){
    const p=boss(t0);
    // Heads run on until the sixth beat. Older beams hide younger ones that
    // share their track, so each track is drawn once.
    type Tip={x:number,y:number,a:number};
    const streak=(k:number,x:number,y:number,a:number)=>{
      const u=cs(a),w=sn(a),far=(6-k)*edge;
      b.span(t0+k*beat,t0+6*beat+tail+3,(age,ink)=>{
        const head=Math.min(far,v*age),back=Math.min(far,Math.max(0,v*(age-tail)));
        if(head-back>.5)ink(143,x+u*back,y+w*back,u*(head-back),w*(head-back),1,.72);
        if(age>tail)ink(132,x+u*back,y+w*back,-u,-w,clip((far/v+tail+3-age)/3),1.25);
        else if(head<far)ink(102,x+u*head,y+w*head,u,w,1,.8);
      });
    };
    let tips:Tip[]=[{x:p.x,y:p.y,a:tau/4}];
    streak(0,p.x,p.y,tau/4);
    for(let k=1;k<=5;k++){
      tips=tips.map(q=>({x:q.x+edge*cs(q.a),y:q.y+edge*sn(q.a),a:q.a})).filter(q=>q.x> -40&&q.x<232&&q.y> -40&&q.y<264);
      const mark=(q:Tip)=>[q.x/4,q.y/4,(q.a/tau%1+1)%1*12].map(Math.round).join(),taken=new Set(tips.map(mark));
      for(const q of tips.slice())for(const s of [-1,1]){
        const c={x:q.x,y:q.y,a:q.a+s*tau/3};
        if(taken.has(mark(c)))continue;
        taken.add(mark(c));tips.push(c);streak(k,c.x,c.y,c.a);
      }
    }
  }
  if(d){
    const every=[0,190,120,60][d],speed=[0,.95,1.15,1.45][d];
    for(let t=56,k=0;t<end;t+=every,k++){
      const p=boss(t);
      chase(b,t,p,(90+(k%2?-1:1)*52)*rad,{v:speed,turn:1.5+.2*d,home:d===3?200:330,life:900,size:.95});
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 鬼符「搦手の畜生」, 「犬畜生」 and 「鬼畜生」. A string of gems leaves the boss in a
// direction that turns 1.35° a frame, on Lunatic two strings back to back. At the
// edge of the field each gem turns round and comes for the player from behind at a pace of its own.
function rearguard(no:number,end:number):Card{
  const b=new Barrage(end),d=no-37,gap=[19.5,3.9,2.9,3.9][d],arms=d===3?2:1,r=dice(no*71);
  const boss=route(roam(no,[[0,96,64],[200,110,66],[345,96,63]],150,end,[80,112,58,72],24));
  for(let t=47;t<end;t+=gap)for(let j=0;j<arms;j++)
    chase(b,t,boss(t),(180+1.35*(t-47)+180*j)*rad,{v:2.5,turn:2.4,home:230,life:900,size:.78,wall:true,slow:r.span(1.1,1.75)});
  return {visit:b.visit.bind(b),boss};
}

// 龍符「龍紋弾」. Every bullet adds a steady drift of one unit a frame to a round
// at the same speed that turns 3° a frame. All twelve of a ring therefore open
// into a circle and meet again in one point 120 frames later, on and on. Two
// colours turn opposite ways, and the third pair sweeps once about the boss.
function patterns(no:number,end:number):Card{
  const b=new Barrage(end),d=no-41,lunatic=d===3;
  const gap=[16,8,5.5,5.5][d],turn=d?84.5:170;
  const phases=lunatic?[[64,122,24],[186,118,26],[310,94,24]]:[[64,190,12],[256,176,d?14:12],[438,152,12]],cycle=lunatic?346:542;
  const stops=lunatic?[[0,96,64],[300,96,64],[318,81,63],[430,96,64]]:[[0,96,64],[200,96,64],[225,81,62],[380,81,62],[405,69,71],[570,69,71],[600,96,64]];
  const boss=route([...stops,...stops.slice(1).map(([f,x,y])=>[f+cycle,192-x,y])],24);
  const w=1.03,spin=3*rad;
  const ring=(t:number,n:number,id:number,aim:number,side:number,from:number)=>{
    const p=boss(t),u=cs(aim*rad),q=sn(aim*rad),k=side*w/spin;
    b.span(t,t+235,(age,ink)=>{
      const cx=p.x+u*age,cy=p.y+q*age;
      if(cx< -52||cx>244||cy< -52||cy>276)return;
      const a=clip((age+.5)/3);
      for(let j=0;j<n;j++){
        const h=from+j*tau/n,g=h+side*spin*age,x=cx+k*(sn(g)-sn(h)),y=cy-k*(cs(g)-cs(h));
        if(x> -6&&x<198&&y> -6&&y<230)ink(id,x,y,u+w*cs(g),q+w*sn(g),a,1);
      }
    });
  };
  for(let c=0;c*cycle+64<end;c++)phases.forEach(([start,long,n],i)=>{
    const t0=start+c*cycle,ids=[[23,20],[21,25],[24,22]][i];
    for(let k=0;k*gap<long;k++)for(const s of [0,1]){
      const t=t0+(k+s/2)*gap;
      const aim=i===0?(d?[316,180][s]:[176,260][s])+turn*k:i===1?[176,260][s]+170*k:(lunatic?280:236)+3*(t-t0);
      ring(t,n,ids[s],aim,i===1?(s?-1:1):s?-1:1,(k*37+s*13)*rad);
    }
  });
  return {visit:b.visit.bind(b),boss};
}
export const dragon:Table=[[33,36,carapace],[37,40,rearguard],[41,44,patterns]];

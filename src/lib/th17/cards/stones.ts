import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Card,type Step} from '../../th10/shots.ts';
import type {Table} from './index.ts';

// 石符「ストーンウッズ」 and 「ストーンコニファー」. Eika drops stones towards the river
// bank, to the right and to the left in turn. Where one lands its ghost climbs
// again, leaving a trunk of beads that loosens and drifts up in all directions.
function woods(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*61),d=no-1;
  const marks=[[187],[146,187],[146,187],[146,187,161]][d],gap=d===2?28:24.5;
  const [height,beads,id]=[[40,8,0],[50,9,0],[92,34,2],[106,46,2]][d];
  const [first,after,again]=[[76,105,67],[52,101,68],[56,114,84],[51,102,67]][d];
  const boss=route(roam(no,[[0,96,64],[160,94,60]],169,end,[84,108,54,66],12));
  for(let k=0,t0=first;t0<end;t0+=k%2?again:after,k++)marks.forEach((m,i)=>{
    const t=t0+i*gap,p=boss(t),x=k%2?192-m:m,a=toward({x:p.x,y:p.y+6},{x,y:226}),far=Math.hypot(x-p.x,226-p.y);
    // From rest up to 4.3 units a frame
    const v=4.3,rise=40,land=rise+(far-v*rise/2)/v;
    b.fire(t,p.x,p.y+3,a,56,[{v:.2,a:(v-.2)/rise,d:rise},{v}],1,8,land);
    const up=height/3.7,at=t+land;
    b.span(at,at+up+7,(age,ink)=>{
      const s=Math.min(age,up),y=224-3.9*s+.1*s*s/2;
      ink(id?82:80,x,y,0,0,.55*clip((up+7-age)/6),.42);
      if(age<up+3)ink(85,x,y,0,0,.75*clip((up+3-age)/5),1);
    });
    for(let j=0;j<beads;j++){
      const y=222-height*(j+.5)/beads,born=at+(224-y)/3.7,wait=at+up+r.span(10,26)-born;
      const out=(-90+r.span(-88,88)+(k%2?14:-14))*rad;
      b.fire(born,x+r.span(-1,1)*(id?4.6:1.4),y+r.span(-2,2),r()*tau,id,[{v:.05,d:wait},{v:0,face:out,a:.015,d:55},{v:r.span(.72,1.02)}],id?1.12:1,3);
    }
  });
  return {visit:b.visit.bind(b),boss};
}

// 石符「チルドレンズリンボ」 and 「アダルトチルドレンズリンボ」. Four rings a volley. A stone
// that crosses its ring's mark leaves a copy behind and flies on. The copies
// sink a tenth of a unit a frame, and after a while they fall.
function limbo(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*67),d=no-5,{x,y}={x:96,y:64};
  const [n,v,gap,period,start]=[[10,2.02,25.4,214,47.5],[20,2.02,25.4,214,47.5],[20,2.4,26.3,150,47.4],[26,3.3,12.4,109,47.6]][d];
  const [mark,step,hold,fall]=[[155,17,68,2.6],[155,17,68,2.6],[157,14,99,.65],[156,8.5,99,.65]][d];
  for(let t0=start;t0<end;t0+=period)for(let k=0;k<4;k++){
    const t=t0+k*gap,from=r()*tau;
    for(let j=0;j<n;j++){
      const a=from+j*tau/n,s=sn(a);
      b.fire(t,x,y,a,56,v,1,6);
      const stop=mark-step*k+34*s,go=(stop-y)/(v*s),px=x+v*go*cs(a);
      if(s<=.3||px<4||px>188)continue;
      b.fire(t+go,px,stop,90*rad,56,[{v:.08,d:hold},{v:.08,a:fall>1?.1:.04,d:(fall-.08)/(fall>1?.1:.04)},{v:fall}],.88,4);
    }
    b.span(t-8,t+5,(age,ink)=>ink(83,x,y,0,0,.8*clip(age/6)*clip((13-age)/5),1.1));
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y})};
}

// 石符「ストーンベイビー」 and 「ヘビーストーンベイビー」. Rings of seven to a volley. The
// stones brake to one unit a frame and swell once they are out of reach.
const swelling=(from:number,rate:number,most=9)=>(age:number)=>Math.min(most,1+Math.max(0,age-from)*rate);
function babies(no:number,end:number):Card{
  const b=new Barrage(end,26),r=dice(no*71),d=no-9;
  const [n,gap,start,period]=[[5,25,47,204],[10,25,49,204],[14,24.5,46,200],[16,18,46,160]][d];
  const boss=()=>({x:96,y:64});
  for(let t0=start;t0<end;t0+=period)for(let k=0,from=r()*360;k<7;k++){
    const t=t0+k*gap;
    if(k&&r()<.6)from+=180/n+r.span(-3,3);
    for(let j=0;j<n;j++)b.fire(t,96,64,(from+j*360/n)*rad,77,[{v:3,a:-.0645,d:31},{v:1}],1,8).grow=swelling(32,.031);
    b.span(t-10,t+4,(age,ink)=>ink(82,96,64,0,0,clip(age/7)*clip((14-age)/5),1.5));
  }
  return {visit:b.visit.bind(b),boss};
}

// 溺符「三途の淪溺」. Slow swelling stones are thrown at the player while a light
// rain falls. On Normal three in a row share one aim.
function river(no:number,end:number):Card{
  const b=new Barrage(end,26),r=dice(no*73),d=no-13;
  const [ways,open,every,rows]=[[1,0,49,1],[1,0,30,3],[3,24.5,35,1],[3,30,30,1]][d];
  const boss=route(roam(no,[[0,96,64],[150,92,62],[270,104,58]],120,end,[74,118,50,68],22));
  let aim=0;
  for(let i=0;48+i*every<end;i++){
    const t=48+i*every,p=boss(t);
    if(i%rows===0)aim=toward(p,lane(t))+(i?r.span(-17,17)*rad:0);
    for(let j=0;j<ways;j++)
      b.fire(t,p.x,p.y+6,aim+(j-(ways-1)/2)*open*rad,77,[{v:3,a:-.0645,d:31},{v:1,d:26},{v:1,a:-.018,d:30},{v:.46}],1,8).grow=swelling(34,.034,2.05);
    b.span(t-10,t+4,(age,ink)=>ink(82,p.x,p.y+4,0,0,clip(age/7)*clip((14-age)/5),1.2));
  }
  for(let t=52;t<end;t+=[5.5,4.5,3,2.4][d])b.fire(t+r(),r.span(2,190),-4,(90+r.span(-8,8))*rad,11,2,.8,0);
  return {visit:b.visit.bind(b),boss};
}

// 鬼符「デーモンシージ」 and 「ハングリーデーモンシージ」. A turning fan of grain goes up.
// The walls and the ceiling send it back a third faster and at loose angles.
function siege(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*79),d=no-17;
  const [arms,open,shots]=[[6,36,8],[8,28,10],[9,25,12],[10,22.5,13]][d],v=1.5,w=2;
  const boss=route(roam(no,[[0,96,66],[160,82,65],[280,100,60]],110,end,[78,114,56,70],16));
  for(let k=0,t0=64;t0<end;t0+=110,k++){
    const side=k%2?-1:1;
    for(let i=0;i<shots;i++){
      const t=t0+i*34/shots,p=boss(t),turn=1.35*(t-t0);
      for(let j=0;j<arms;j++){
        const h=-178+j*open+turn+r.span(-2,2),a=(side>0?h:180-h)*rad,u=cs(a),q=sn(a);
        const wall=u>0?(191-p.x)/u:u<0?(1-p.x)/u:1e9,roof=q<0?(1-p.y)/q:1e9,floor=q>0?(230-p.y)/q:1e9;
        const far=Math.min(wall,roof);
        if(floor<far){b.fire(t,p.x,p.y,a,17,v);continue}
        const steps:Step[]=[{v,d:far/v},{v:w,face:(wall<roof?Math.PI-a:-a)+r.span(-38,38)*rad}];
        b.fire(t,p.x,p.y,a,17,steps);
      }
    }
    b.span(t0-20,t0+36,(age,ink)=>{const p=boss(t0-20+age);ink(80,p.x,p.y,0,0,.8*clip(age/12)*clip((56-age)/8),1)});
  }
  return {visit:b.visit.bind(b),boss};
}

export const stones:Table=[[1,4,woods],[5,8,limbo],[9,12,babies],[13,16,river],[17,20,siege]];

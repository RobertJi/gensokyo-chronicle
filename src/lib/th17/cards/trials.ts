import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,roam,route,type Card,type Step} from '../../th10/shots.ts';
import type {Table} from './index.ts';

// 水符「水配りの試練」. Crystals burst from Kutaka, turn blue in a loose cloud round
// her and hang there for a moment. Then they grow yellow, one after another,
// and swing off on a curve.
function pouring(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*83),d=no-21,rate=[.8,1.6,2.4,3.1][d];
  const boss=route(roam(no,[[0,96,64],[170,90,62],[290,102,60]],120,end,[82,110,54,68],20));
  for(let i=0;42+i/rate<end;i++){
    const t=42+i/rate,p=boss(t),a=r()*tau,far=r.span(20,60),turn=r()<.5?-1:1,go=30+r.span(0,16);
    const v=2*far/24,spin=turn*r.span(1,2.4)*rad;
    b.fire(t,p.x,p.y,a,62,[{v,a:-v/24,d:24},{v:.12,turn:turn*60*rad,d:go-24}],1,2,go);
    const x=p.x+far*cs(a)+.12*(go-24)*cs(a+turn*60*rad),y=p.y+far*sn(a)+.12*(go-24)*sn(a+turn*60*rad);
    const swing:Step[]=Array.from({length:10},(_,k)=>({v:.3+.13*k,d:4,turn:k?spin*4:0}));
    b.fire(t+go,x,y,a+turn*60*rad,65,[...swing,{v:1.6}],1,2);
  }
  return {visit:b.visit.bind(b),boss};
}

// 光符「見渡しの試練」. A long ray sweeps down to one lower corner and to the other,
// each time a little nearer to the middle. Where it strikes a half ring of
// grain gathers speed, and green beads climb between that spot and the wall.
function survey(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*89),d=no-25;
  const boss=route(roam(no,[[0,96,62],[150,100,58],[260,92,60]],120,end,[84,108,52,68],24));
  const both=d>=2,half=[14,18,20,22][d];
  let shift=0;
  const hits:number[][]=[];
  for(let k=0;54+60*k<end;k++){
    const t=54+60*k,p=boss(t);
    for(const side of both?[1,-1]:[k%2?-1:1]){
      const x=96+side*(86-Math.min(52,shift)),y=225,ox=p.x+6,oy=p.y-10,a=Math.atan2(y-oy,x-ox),far=Math.hypot(x-ox,y-oy);
      b.span(t,t+(far+140)/4.9,(age,ink)=>{
        const head=Math.min(far+30,4.9*age),tail=Math.max(0,4.9*age-92);
        if(head>tail)ink(144,ox+tail*cs(a),oy+tail*sn(a),(head-tail)*cs(a),(head-tail)*sn(a),1,.5);
      });
      b.span(t-12,t+30,(age,ink)=>ink(85,ox,oy,0,0,clip(age/8)*clip((42-age)/8),.42));
      const at=t+far/4.9+6;
      hits.push([at,x,side]);
      for(let j=0;j<=half;j++){
        const q=(-180+180*j/half)*rad;
        b.fire(at,x+7*cs(q),y+7*sn(q),q,11,[{v:.3,a:.0185,d:120},{v:2.5}],.9,3);
      }
    }
    if(!both&&k%2===0)continue;
    shift+=5;
  }
  // Beads rise in step with the last strike on either side.
  const [thin,thick]=[[3.2,1.4],[3.2,1.7],[2.8,1.5],[2.6,1.4]][d];
  for(let t=74;t<end;t+=Math.max(thick,thin-.006*(t-74))){
    const side=r()<.5?-1:1,last=hits.filter(h=>h[0]<t+20&&h[2]===side).at(-1);
    const deep=last?Math.abs(96+side*96-last[1]):8;
    b.fire(t,96+side*(96-r.span(1,deep+6)),227,(-90+r.span(-4,4))*rad,93,2,.78,0);
  }
  return {visit:b.visit.bind(b),boss};
}

// 鬼符「鬼渡の試練」. Souls gather round Kutaka and wander down the field. Each
// drops a chain of purple beads that hangs in the air for two and a half
// seconds and then disperses. A soul above the player answers with
// red balls.
function crossing(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*97),d=no-29;
  const [souls,ways,step]=[[4,1,10],[5,1,9.5],[5,5,9],[7,0,9]][d];
  const boss=route(roam(no,[[0,96,64],[160,96,66],[300,104,58]],160,end,[82,114,54,70],40));
  for(let k=0;62+80*k<end;k++){
    const t0=62+80*k,c=boss(t0),from=r()*tau;
    for(let i=0;i<souls;i++){
      const a=from+(i+r.span(-.12,.12))*tau/souls,x0=c.x+47*cs(a),y0=c.y+40*sn(a);
      // The upper souls leave sideways, the lower ones wade down the field.
      const high=sn(a)<-.15,out=cs(a)<0?-1:1,sway=r.span(-1,1)*(high?4:18),phase=r()*tau;
      const at=(s:number)=>{
        const go=Math.max(0,s-34),run=go<40?.0125*go*go:20+go-40;
        return {x:x0+out*(high?.9*run:.18*Math.min(s,90))+sway*(sn(s*.021+phase)-sn(phase)),y:y0+.12*Math.min(s,34)+(high?.12:1)*run};
      };
      const last=high?54+((out>0?200-x0:x0+8)/.9):54+(236-y0);
      b.span(t0,t0+last,(age,ink)=>{
        const p=at(age),q=at(age+1);
        if(age<18)ink(83,p.x,p.y,0,0,.9*clip(age/4)*clip((18-age)/9),.9);
        if(age>4)ink(36,p.x,p.y,q.x-p.x,q.y-p.y,clip((age-4)/8),1);
      });
      for(let s=12,mark=at(0);s<last-8;s++){
        const p=at(s);
        if(Math.hypot(p.x-mark.x,p.y-mark.y)<step)continue;
        mark=p;
        if(p.y>222||p.x<0||p.x>192)continue;
        b.fire(t0+s,p.x,p.y,r()*tau,4,[{v:.12,d:78},{v:.12,a:.028,d:46},{v:1.4}],1,4);
      }
      // Balls while the soul hangs over the lane
      for(let s=20;s<last;s+=4.2){
        const p=at(s),q=lane(t0+s);
        if(p.y>q.y-40||Math.abs(p.x-q.x)>(ways>1?9:15)||p.y<4)continue;
        for(let j=0;j<ways;j++)b.fire(t0+s,p.x,p.y,(90+(j-(ways-1)/2)*11.5)*rad,50,2.3,.72,3);
      }
    }
  }
  return {visit:b.visit.bind(b),boss};
}

export const trials:Table=[[21,24,pouring],[25,28,survey],[29,32,crossing]];

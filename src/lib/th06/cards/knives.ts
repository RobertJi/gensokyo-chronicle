import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,toward,type Point,type Step} from '../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

// 奇術「ミスディレクション」 and 「幻惑ミスディレクション」. Sakuya runs to one side and
// throws rings of kunai as she goes, one ring pointing at the player. Then she
// stands on the other side and throws three fans of knives. The next round is
// mirrored. On Hard and Lunatic the kunai come back once from the side and top walls.
function trick(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),hard=d>1;
  // Starts of the rounds as filmed, their period and the side of the first run
  const [starts,period,first]=([[[-5.5,129.2,266.6],137.4,-1],[[18.8,160.7,302.7],142,1],[[.5,142.8,285.3,427.4],142.2,1],[[2.9,139.8,276.6],136.9,-1]] as [number[],number,number][])[d];
  const rounds=starts.slice();
  while(rounds[rounds.length-1]+period<end)rounds.push(rounds[rounds.length-1]+period);
  if(rounds[0]>0)rounds.unshift(rounds[0]-period);
  const lead=rounds.length&&rounds[0]!==starts[0]?1:0;
  const side=(k:number)=>(k-lead)%2?-first:first;
  const ways=[[16,16],[24,24],[15,12],[19,16]][d],speeds=[[3.12],[1.93,2.57,3.2],[1,1.3],[1.57,2.07]][d];
  const [gap,volleys,run]=[[3,10,21],[3,10,21],[3.5,8,20],[2.42,12,19.5]][d];
  const [fans,step,every]=[[11,12,8.6],[11,12,8.6],[20,18,9],[20,18,8.6]][d];
  const blades=[[1.9,2.5,3.1,3.75],[2.15,3,3.85,4.65],[2.15,3.2,4.25,5.25],[2.95,4.45,5.85]][d];
  const low=70,high=hard?48:45;
  const at=(k:number,age:number)=>({x:96+48*side(k)*(1-(1-clip(age/run))**2),y:low});
  const boss=(f:number):Point=>{
    let k=rounds.length-1;
    while(k>0&&rounds[k]>f)k--;
    const age=f-rounds[k];
    return age<27.5?at(k,age):age<128?{x:96-48*side(k),y:high}:{x:96,y:low};
  };
  const kunai=(t:number,x:number,y:number,a:number,v:number)=>{
    if(!hard)return b.fire(t,x,y,a,30,v);
    const u=cs(a),w=sn(a),wall=Math.min(((u>0?191:1)-x)/u,w<0?(1-y)/w:1e9)/v;
    if(y+w*v*wall>224)return b.fire(t,x,y,a,30,v);
    const top=y+w*v*wall<1.01;
    b.fire(t,x,y,a,30,[{v,d:wall},{v,face:top?-a:tau/2-a}]);
  };
  rounds.forEach((s,k)=>{
    if(s+66<0)return;
    for(let j=1;j<=volleys;j++){
      const t=s+j*gap,p={...at(k,j*gap),y:72.4},n=ways[side(k)>0?1:0],aim=toward(p,lane(t));
      if(t>=0)for(const v of speeds)for(let i=0;i<n;i++)kunai(t,p.x,p.y,aim+i*tau/n,v);
    }
    const q={x:96-48*side(k),y:high};
    for(let j=0;j<3;j++){
      const t=s+45.4+j*every,aim=toward(q,lane(t));
      if(t>=0)for(const v of blades)for(let i=0;i<fans;i++)b.fire(t,q.x,q.y,aim+(i-(fans-1)/2)*step*rad,101,v);
    }
    // Lights left behind by the run and before the fans
    b.span(s+2,s+31,(age,ink)=>{
      for(let i=3;i>=0;i--){const p=at(k,age+2-i*2.4);ink(80,p.x,p.y+1,0,0,(i?.3:.9)*clip(age/4)*clip((29-age)/6),i?1.35:1.5)}
    });
    b.span(s+36,s+69,(age,ink)=>{
      ink(81,q.x,q.y+2,0,0,.9*clip(age/4)*clip((33-age)/7),1.2+.8*clip(age/4));
      if(age>12)for(const i of [-1,1])ink(81,q.x+i*5*sn(age*.3),q.y+4,0,0,.35*clip((33-age)/7),1.7);
    });
  });
  return {visit:b.visit.bind(b),boss};
}

// From here on time stands still in every round: for `hold` frames from `start` on.
type Beat={start:number,hold:number,period:number};
const beats:Record<number,Beat[]>={
  35:[{start:38.8,hold:73.2,period:193},{start:38.5,hold:74.5,period:200}],
  36:[{start:38.8,hold:57,period:205.5},{start:38.8,hold:60,period:209}],
  37:[{start:38.5,hold:38.5,period:126.7},{start:38.5,hold:38.5,period:127}],
  38:[{start:38.8,hold:73.4,period:216},{start:38.8,hold:73.4,period:216}],
  39:[{start:38.8,hold:58,period:200},{start:38.8,hold:57.5,period:200}],
  40:[{start:38.5,hold:37.5,period:128.6},{start:38.5,hold:36.5,period:128.8}],
};
type Halt=[number,number];
/** Fly on at speed v from t, standing still through every halt */
function flight(t:number,v:number,halts:Halt[]):Step[]{
  const out:Step[]=[];
  for(const [s,e] of halts){
    if(e<=t)continue;
    if(s>t)out.push({v,d:s-t});
    out.push({v:0,d:e-Math.max(s,t)});
    t=e;
  }
  out.push({v});
  return out;
}
/** She sets out two frames before each halt and glides for 45 frames. */
function glide(stops:number[][],from:number[]){
  return (f:number):Point=>{
    let [x,y]=from;
    for(const [t,u,v] of stops){
      if(f<=t)break;
      const s=1-(1-clip((f-t)/45))**2;
      x+=(u-x)*s;y+=(v-y)*s;
    }
    return {x,y};
  };
}
function clockwork(no:number,d:number,end:number,from:number[],shown:number[][],box:number[]){
  const {start,hold,period}=beats[no][d>1?d-2:d],r=dice(no*131+d*17),halts:Halt[]=[],stops:number[][]=[];
  for(let s=start,k=0;s<end;s+=period,k++){
    halts.push([s,s+hold]);
    const last=stops[k-1]??[0,...from],turn=last[1]>104?-1:last[1]<88?1:r()<.5?-1:1;
    const [x,y]=shown[k]??[Math.max(box[0],Math.min(box[1],last[1]+turn*r.span(24,46))),r.span(box[2],box[3])];
    stops.push([s-2,x,y]);
  }
  const b=new Barrage(end,20),boss=glide(stops,from);
  const stop=(f:number)=>{for(const [s,e] of halts)if(f>s&&f<e)return Math.min(1,(f-s)/2,(e-f)/2);return 0};
  // The wave of light that runs out when time stops and when it starts again
  for(const [s,e] of halts)for(const [t,a] of [[s,.34],[e,.15]]){
    const p=boss(t);
    b.span(t,t+17,(age,ink)=>ink(86,p.x,p.y+4,0,0,a*clip((17-age)/11),1.6+age*.5));
  }
  return {b,r,halts,boss,stop};
}
/** Nine knives in the halted air, between Sakuya and the player. Even arcs bend away
 *  from the player and point at him, odd arcs bend towards him and point almost
 *  straight ahead. Each arc stands a little closer to Sakuya than the one before. */
function arc(boss:Point,p:Point,n:number):[number,number,number][]{
  const aim=toward(boss,p),near=.5-.06*n,odd=n%2,R=odd?-128:134;
  const x=boss.x+(p.x-boss.x)*near+R*cs(aim),y=boss.y+(p.y-boss.y)*near+R*sn(aim);
  return Array.from({length:9},(_,j)=>{
    const a=odd?aim-(j-4.5)*10*rad:aim+tau/2+(j-3.5)*10*rad,u=x+Math.abs(R)*cs(a),v=y+Math.abs(R)*sn(a);
    return [u,v,toward({x:u,y:v},p)+(odd?(3.45-j)*9.8*rad:0)];
  });
}

// 幻在「クロックコープス」, 幻象「ルナクロック」, 幻幽「ジャック・ザ・ルドビレ」 and 幻世「ザ・ワールド」.
// A first volley of rice, great balls or fireballs is caught by the halt. Arcs of
// knives then appear every 4.4 frames, ten of them in 35 and 38 and six in 36 and 39.
// The Hard cards set three knives at each place, 30 degrees apart, the middle one
// always pointing at the player. In 36 and 39 most of them turn green before the
// halt ends and fly off at random.
function world(no:number,d:number,end:number):Scene{
  const hard=d>1,e=d%2;
  const shown=({35:[[[139,24],[99,42]],[[145,27],[91,33]]],36:[[[86,23],[102,46]],[[64,33],[79,56]]],
    38:[[[146,27],[114,40]],[[103,25],[108,40]]],39:[[[115,28],[138,40]],[[114,28],[91,40]]]} as Record<number,number[][][]>)[no][e];
  const {b,r,halts,boss,stop}=clockwork(no,d,end,[96,48],shown,[62,132,26,46]);
  const v=({35:[2.22,2],36:[2.03,2],38:[2.11,2.09],39:[2.07,2.07]} as Record<number,number[]>)[no][e];
  const arcs=no===35||no===38?10:6,turning=no===36||no===39,keep=no===36?.1:.25;
  halts.forEach(([s,out])=>{
    const p=boss(s-28),y=p.y+9,shot=(t:number,a:number,id:number,w:number)=>b.fire(t,p.x,y,a,id,flight(t,w,halts),1,2);
    if(no===35)for(let j=0;j<[28,100][e];j++)shot(s-[33.4,27.2][e],r()*tau,21,r.span([1.3,1.2][e],[4.2,4.5][e]));
    if(no===36&&e)for(const w of [1.9,2.35,2.85,3.35])for(let j=0;j<32;j++)shot(s-27.2,j*tau/32,21,w);
    if(no===38)for(let j=0;j<[22,40][e];j++)shot(s-25.8,r.span(0,tau/2),70,r.span(1.4,5.4));
    if(no===39){
      const aim=toward({x:p.x,y},lane(s-25.8));
      // Held in the air, most fireballs show as a red knife that says where they will go
      const fire=(a:number,w:number)=>{
        if(r()<keep)return shot(s-25.8,a,60,w);
        const t=s-25.8,turn=s+28+2.3*Math.floor(r()*7),x=p.x+25.8*w*cs(a),z=y+25.8*w*sn(a),q=r()*tau;
        b.fire(t,p.x,y,a,60,flight(t,w,halts),1,2,turn-t);
        b.fire(turn,x,z,q,100,[{v:0}],1,0,out-turn);b.fire(out,x,z,q,60,flight(out,w,halts),1,0);
      };
      for(const w of [[1.79,2.2,2.55,2.92],[1.75,2.1,2.42,2.75]][e])for(let j=0;j<12;j++)fire(aim+j*tau/12,w);
      if(e)for(const w of [1.75,2.1,2.42,2.75])for(let j=0;j<14;j++)fire(aim+(j+.5)*tau/14,w);
    }
    const target=lane(s);
    for(let n=0;n<arcs;n++){
      const t=s-.6+4.4*n;
      for(const [x,z,a] of arc(boss(t),target,n))for(const w of hard?[-30,0,30]:[0]){
        const turn=turning&&r()>keep?s+28+2.3*Math.floor(r()*7):0;
        b.fire(t,x,z,(hard?toward({x,y:z},target):a)+w*rad,101,flight(t,v,halts),1,2,turn?turn-t:1e9);
        if(turn)b.fire(turn,x,z,hard?r()*tau:r.span(45,180)*rad,103,flight(turn,v,halts),1,0);
      }
    }
  });
  return {visit:b.visit.bind(b),boss,stop};
}

// メイド秘技「操りドール」 and 「殺人ドール」. Knives with blue grips fly out first, on the lower
// ranks as a narrow aimed fan, on the higher ones as rings that turn from throw to
// throw. Knives with red grips follow. Halted, nearly all of them turn green and
// point elsewhere, and then the air is full of them.
function dolls(no:number,d:number,end:number):Scene{
  const e=d%2,ring=no===40;
  const shown=ring?[[[134,59],[101,47]],[[124,39],[89,56]]][e]:[[[111,33],[140,35]],[[80,32],[66,62]]][e];
  const {b,r,halts,boss,stop}=clockwork(no,d,end,[97,65.5],shown,[62,132,34,62]);
  halts.forEach(([s],round)=>{
    const p=boss(s-20);
    const knife=(t:number,a:number,id:number,v:number,turns=true)=>{
      if(t<-40)return;
      const turn=turns&&r()>.05?s+11+(ring?2.6:3.6)*Math.floor(r()*6):0;
      b.fire(t,p.x,p.y,a,id,flight(t,v,halts),1,2,turn?turn-t:1e9);
      if(!turn)return;
      const far=v*(s-t),wild=ring?r()<.6:e>0&&round>0&&r()<.5;
      b.fire(turn,p.x+far*cs(a),p.y+far*sn(a),wild?r()*tau:r.span(45,180)*rad,103,flight(turn,v,halts),1,0);
    };
    if(ring){
      const aim=toward(p,lane(s-45));
      for(let i=0;i<16;i++){
        const t=s-45.25+.89*i+(e?.95+.03*i:0),v=e?2.63-.0593*i:2.32-.0527*i;
        for(const a of e?i<4?[-3*i]:[-3*i,12-3*i]:[9*i])for(let j=0;j<(e?15:10);j++)knife(t,aim+a*rad+j*tau/(e?15:10),101,v);
      }
      const point=toward(p,lane(s-19));
      for(let k=0;k<8;k++)for(let i=0;i<6;i++)for(let j=0,n=3+e;j<n;j++)
        knife(s-19+.97*k+.35*i,point+(-45*k+(j-(n-1)/2)*(e?4.5:4.7))*rad,100,(3.1-.27*i)*(e?1.05:1),!e||round>0);
    }else{
      const n=3+e;
      for(let k=0;k<8;k++){
        const early=s-(e?38.3:39.8)+k*(e?1.07:.93),late=s-(e?18:19)+k*(e?.88:.8);
        const one=toward(p,lane(early)),two=toward(p,lane(late));
        for(let j=0;j<n;j++){
          knife(early,one+(j-(n-1)/2)*(e?9.6:10)*rad,101,e?2.42-.093*k:1.62-.053*k);
          knife(late,two+(j-(n-1)/2)*(e?4.1:4.5)*rad,100,e?3.25-.195*k:2-.107*k);
        }
      }
    }
  });
  return {visit:b.visit.bind(b),boss,stop};
}

export const knives:Table=[[[33,34],trick],[[35,36,38,39],world],[[37,40],dolls]];

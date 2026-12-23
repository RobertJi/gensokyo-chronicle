import {Barrage,dice,ease,lane,rad,roam,route,toward,type Point,type Step} from '../../th10/shots.ts';
import {clip,cs,sn,tau} from '../field.ts';
import type {Scene,Table} from './index.ts';

const at=(p:Point,a:number,r:number)=>({x:p.x+r*cs(a),y:p.y+r*sn(a)});
/** Turn w degrees a frame for d frames, gaining a, then fly straight on */
const bend=(v:number,w:number,d:number,a=0):Step[]=>{
  const out:Step[]=[],n=Math.ceil(d/3),s=d/n;
  for(let i=0;i<n;i++)out.push({v:v+a*s*i,a,d:s,turn:w*s*rad*(i?1:.5)});
  return [...out,{v:v+a*d,turn:w*s*rad*.5}];
};
/** The place of a bullet at each age, the same sums Barrage does */
function track(p:Point,angle:number,steps:Step[]){
  const legs:number[][]=[];let {x,y}=p,t=0,dir=angle;
  for(const s of steps){
    dir=(s.face??dir)+(s.turn??0);
    const u=cs(dir),v=sn(dir),a=s.a??0,d=s.d??1e9,go=s.v*d+a*d*d/2;
    legs.push([t,x,y,u,v,s.v,a]);t+=d;x+=u*go;y+=v*go;
  }
  return (age:number)=>{
    let i=legs.length-1;while(i&&legs[i][0]>age)i--;
    const [s,x0,y0,u,v,q,a]=legs[i],g=age-s,go=q*g+a*g*g/2;
    return {x:x0+u*go,y:y0+v*go};
  };
}
type Drop={t:number,x:number,y:number};
/** Something passing every beat frames leaves an after-image, which draws together into a small ball */
function shed(b:Barrage,out:Drop[],path:(age:number)=>Point,t0:number,beat:number,long:number){
  for(let s=0;s<long;s+=beat){
    const {x,y}=path(s),t=t0+s;
    if(x<-6||x>198||y<-6||y>230)continue;
    out.push({t,x,y});
    b.span(t,t+17,(age,ink)=>ink(90,x,y,0,0,(.25+.038*age)*clip((17.5-age)/2),1.45-.055*age));
  }
}
/** The balls lie still until the moment go, then all set off together */
function rouse(b:Barrage,balls:Drop[],go:number,dir:(p:Drop)=>number,v=1.2){
  for(const p of balls){
    const s=p.t+16;
    b.fire(s,p.x,p.y,dir(p),0,[{v:0,d:Math.max(.1,go-s)},{v:0,a:v/60,d:60},{v}],1,2);
  }
}
/** Headings turn by half a circle for every 128 units from the boss */
const ripple=(q:Point,base:number)=>(p:Drop)=>base+Math.hypot(p.x-q.x,p.y-q.y)*tau/256;

// 「永遠に優しい」紅い夜の前触れ. Ten small balls a frame leave the
// maid in every direction at a constant speed, more of them upward.
function gentle(d:number,end:number):Scene{
  const k=d-1,b=new Barrage(end),r=dice(4100+d),p={x:96,y:56};
  const [rate,up,lo,hi,t0]=[[7.6,.7,3,5.9,-6],[8.3,.61,3,5.8,7.4],[9.7,.55,3.3,6.4,-1]][k];
  for(let t=t0;t<end;t+=1/rate){const a=r()*Math.PI;b.fire(t,p.x,p.y,r()<up?-a:a,1,r.span(lo,hi),1,2)}
  return {visit(f,ink){b.visit(f,ink);const u=clip((f-t0+12)/8);ink(81,p.x,p.y,0,0,.9*u,1.35);ink(86,p.x,p.y,0,0,.8*u,.75)},boss:()=>p};
}

// 「スターオブダビデ」 and 「幼きデーモンロード」. Every 92 frames sixteen beams part
// from the boss, a second and a third beam turn off by 45 degrees at their ends and
// draw the star. On Normal each joint opens into five balls. On the higher ranks
// four volleys of blue rings and great yellow balls leave her under the lines.
function star(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*100+d),low=no===42,L=d===3,t0=low?0:L?33:-19;
  const stops=low?[[0,96.5,56],[92,55,27],[184,96,56]]:L?[[33,96.5,56],[125,138,26],[217,102,59]]:[[-19,43,36],[73,96,23],[165,96,56]];
  const boss=route(roam(no*10+d,stops,92,end+92,[52,140,26,60],44),44),id=low?140:142,width=low?2.1:1.75;
  for(let j=0,s=t0;s<end;s+=92,j++){
    const p=boss(s),base=r()*22.5*rad,arms=[...Array(16)].map((_,i)=>{
      const a=base+i*tau/16,e=i%2?-45*rad:45*rad,one=at(p,a,72),two=at(one,a+e,55);
      return {a,e,one,two};
    });
    b.span(s+1,s+84,(age,ink)=>{
      const w=(full:number)=>(.13+(width-.13)*ease((age-full+10)/10))*clip((83-age)/13),line=(q:Point,a:number,l:number,full:number)=>{const z=w(full);if(z>.03)ink(id,q.x,q.y,l*cs(a),l*sn(a),clip(age/3),z)};
      for(const {a,e,one,two} of arms){line(p,a,low?72:230,17);line(one,a+e,55,25);line(two,a+2*e,230,32)}
      const glow=clip(age/4)*clip((83-age)/13),node=low?98:94;
      for(const {one,two} of arms){ink(node,one.x,one.y,0,0,glow,low?1:.73);ink(node,two.x,two.y,0,0,glow,low?1:.73)}
      ink(node,p.x,p.y,0,0,glow,low?2.15:2);
    });
    if(low){
      const spots=arms.flatMap(({one,two})=>[one,two]);
      for(let i=0;i<16;i++)spots.push(at(p,base+i*tau/16,i%2?12.5:15.8));
      const turn=r()*72*rad,mid=r()*tau,wide=(j%4===1?27:73)*rad;
      for(const q of spots)for(let i=0;i<(j%2?4:5);i++)
        j%2?b.fire(s+28.5,q.x,q.y,mid+r.span(-wide,wide),51,(v=>[{v,a:.019,d:60},{v:v+1.14}])(r.span(.5,1.1)),1,4)
          :b.fire(s+28.5,q.x,q.y,turn+i*tau/5,51,[{v:.42,a:.0215,d:58},{v:1.66}],1,4);
    }else for(let i=0;i<4;i++){
      const t=s+1+i*(L?7.7:8),go=(v:number):Step[]=>[{v,a:L?.036:.0305,d:60},{v:v+60*(L?.036:.0305)}];
      const blue=base-5.8*i*rad,gold=toward(p,lane(s))+(L?15:18)*rad+(L?10.7:11)*i*rad;
      b.ring(t,p.x,p.y,L?12:10,gold,75,go(L?1.16:.5));
      for(const v of L?[1.28,1.93]:[.5])b.ring(t,p.x,p.y,14,blue,51,go(v));
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 「スカーレットネザー」. Every 109 frames six volleys, 10.6 frames apart. Two rings of 25
// grains wind half a circle in opposite senses and then fly straight, and two quick
// fans of seven are aimed at the player.
function nether(no:number,end:number):Scene{
  const b=new Barrage(end),boss=route(roam(no,[[0,96.5,58],[112,128,51],[221,126,30]],109,end+109,[62,132,28,60],38),34);
  for(let s=6.7;s<end;s+=109)for(let k=0;k<6;k++){
    const t=s+10.6*k,p=boss(s),aim=toward(p,lane(t)),base=90*rad+(k%2?0:7.2*rad);
    b.ring(t,p.x,p.y,25,base,10,bend(1.78,-2.75,65.5));
    b.ring(t-2.9,p.x,p.y,25,base-3.7*rad,10,bend(1.78,2.75,65.5));
    for(let i=-3;i<4;i++)for(const [lag,off] of [[0,4.5],[2,8.5]])
      b.fire(t+lag,p.x,p.y,aim+(off+16.7*i)*rad,10,[{v:2.02,a:.036,d:60},{v:4.2}]);
  }
  return {visit:b.visit.bind(b),boss};
}

// 「千本の針の山」. Every 67 frames five volleys, 8.5 frames apart. Sixteen knives wind
// half a circle one way and sixteen the other, through slow rings of rice: two of
// twelve that turn on Hard, one of 66 on Lunatic.
function needles(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),L=d===3,beat=8.53,t0=L?-36.3:-20.8;
  const boss=route(roam(no*10+d,L?[[t0,96.5,57],[t0+67,123,51],[t0+134,122,26]]:[[t0,96.5,60],[t0+67,65,51.5],[t0+134,93,41.5]],67,end+67,[62,132,28,60],38),24);
  for(let s=t0;s<end;s+=67)for(let k=0;k<5;k++){
    const t=s+beat*k,p=boss(s),base=(L?7:.5)*rad;
    b.ring(t,p.x,p.y,16,base,100,bend(2,-3.55,50.7),.72);
    b.ring(t,p.x,p.y,16,base-3*rad,100,bend(2,3.55,50.7),.72);
    if(L)b.ring(t,p.x,p.y,66,90*rad,10,1.3);
    else{b.ring(t+4.7,p.x,p.y,12,(4-7.4*k)*rad,10,1.3);b.ring(t+2.4,p.x,p.y,12,(-5.5-7.4*k)*rad,10,1.3)}
  }
  return {visit:b.visit.bind(b),boss};
}

// 「ヴラド・ツェペシュの呪い」. Thirteen knives wind out from the boss, to the left and to
// the right by turns, and drop a ball every seven frames. All balls start as the next
// knives fly, and their heading depends on the distance from her.
function impaler(no:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no);
  const waves=[[-14.3,69.4,96,60],[70.7,153.7,96,60],[154.5,252,66.5,38],[252,343,101,31],[343,413.2,87.5,59]];
  const stops=[[0,96,60],[95,66.5,38],[185,101,31],[272,87.5,59],[384,122.7,52.8]];
  for(let t=428;t<end;t+=89)waves.push([t,t+88,0,0]);
  const boss=route(roam(no,stops,89,end+89,[62,132,30,62],38),26);
  waves.forEach(([t,go],j)=>{
    const p=boss(t),w=j%2?-16/7:16/7,steps=bend(3,w,52),balls:Drop[]=[],base=r()*tau;
    for(let i=0;i<13;i++){
      const a=90*rad+i*tau/13;
      b.fire(t,p.x,p.y,a,101,steps,1,4);
      shed(b,balls,track(p,a,steps),t,7,i?110:110);
    }
    rouse(b,balls,go,ripple(boss(go),j?base:270*rad),1.15);
  });
  return {visit:b.visit.bind(b),boss};
}

// 「吸血鬼幻想」. A fan of great balls rushes at the player and leaves a ball every other
// frame. They rest until she readies the next fan, then drift off by the ripple rule.
function vampire(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*10+d),L=d===3;
  const seen=L?[[-14,96,53],[34.8,95.7,53.4],[84.1,58.3,46.4],[135.8,71.9,25.8],[187.5,108,34],[235.5,77.7,57.3],[287,41.6,47.7],[339.7,51,20],[392.7,54,61],[444.6,70,27]]
    :[[-53,96,53],[-5.1,96,53],[44.3,119,26],[88.9,104.7,60.3],[139.1,77,36.4],[184.2,61.5,55],[230.7,101.8,59],[280.2,72,51],[330.9,80,23],[382.6,114.7,38],[432.7,150.6,29.7]];
  const every=L?51.2:48.6,stops=roam(no*10+d,seen,every,end+60,[50,140,24,60],40),boss=(f:number)=>{
    // She sets off on the beat and is there 20 frames later
    let i=0;while(i<stops.length-2&&f>=stops[i+1][0])i++;
    const [t,x,y]=stops[i],[,x1,y1]=stops[Math.min(i+1,stops.length-1)],u=ease((f-t)/20);return {x:x+(x1-x)*u,y:y+(y1-y)*u};
  };
  const [n,step]=L?[8,17.9]:[6,25.6],steps=[{v:3.1,d:10},{v:6.88}];
  stops.forEach(([s],i)=>{
    const t=s+(L?11.8:12.8),go=stops[i+1]?.[0]??1e4,p=boss(t),aim=toward(p,lane(t)),balls:Drop[]=[];
    if(t>end)return;
    for(let j=0;j<n;j++){
      const a=aim+(j-(n-1)/2)*step*rad;
      b.fire(t,p.x,p.y,a,74,steps,1,4);shed(b,balls,track(p,a,steps),t,2,46);
    }
    rouse(b,balls,go,ripple(boss(go),r()*tau));
  });
  return {visit:b.visit.bind(b),boss};
}

// 「スカーレットシュート」 and 「スカーレットマイスタ」. A shot is a great ball with a
// spray of middle and small balls behind it. On Normal two rings of eight, a tight
// aimed bundle and, half a cycle later, rings of eight and six. On the higher ranks five
// aimed shots and a full sweep, first one after the other and then both at once.
function shoot(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*10+d);
  const spray=(t:number,p:Point,a:number,big:number,mid:number,small:number,wide:number,far:number)=>{
    for(let i=0;i<small;i++)b.fire(t,p.x,p.y,a+r.span(-far,far)*rad,0,r.span(1,3));
    for(let i=0;i<mid;i++){const v=r.span(3.1,4.9);b.fire(t,p.x,p.y,a+r.span(-wide,wide)*rad,50,[{v:.45*v,d:10},{v}],1,4)}
    for(let i=0;i<big;i++)b.fire(t,p.x,p.y,a+3*(i-(big-1)/2)*rad,70,[{v:2.8,d:8},{v:6.2}],1,5);
  };
  if(no===45){
    const boss=route(roam(no,[[0,97,56],[64,119.5,28],[302,136,62],[361,110,36]],120.7,end,[70,136,28,62],38),30);
    for(let t=-6,j=0;t<end;t+=j%2?106.5:135,j++)
      for(const [lag,n] of j%2?[[0,8],[14.5,6]]:[[0,8],[29.5,8],[76,0]]){
        const s=t+lag,p=boss(s),aim=toward(p,lane(s));
        if(n)for(let i=0;i<n;i++)spray(s,p,aim+i*tau/n,1,7,16,7.5,22.5);
        else spray(s,p,aim,5,26,55,10,16);
      }
    return {visit:b.visit.bind(b),boss};
  }
  const L=d===3,[mid,small]=L?[7,15]:[5,11];
  const casts=L?[25.7,103.5,203.5,285,382,457.5]:[33.5,113,210.5,290,386.5,462.5];
  for(let j=casts.length;casts[j-1]<end;j++)casts.push(casts[j-2]+177.5);
  const seen=L?[[0,97,59],[70,120,33],[152,95,54],[195,93,50],[255,50,24],[291,57,34],[330,86,60],[382,87,60],[435,63,26],[457,63,27],[505,123,27]]
    :[[0,97,59],[68,120,33],[152,138,61],[210,137,62],[258,119,33],[290,119,34],[330,42,60],[386,42,62],[440,97,56],[462,97,56],[510,125,30]];
  const boss=route(roam(no*10+d,seen,88.7,end+90,[50,140,28,62],50),40);
  casts.forEach((t,j)=>{
    const aim=toward(boss(t),lane(t)),go=j%2?-22.5*rad:22.5*rad;
    for(let i=0;i<5;i++)spray(t+3.15*i,boss(t+3.15*i),aim,1,mid,small,7.5,15);
    for(let i=1;i<17;i++){const s=t+(j%2?0:12.6)+1.57*i;spray(s,boss(s),aim+i*go,1,mid,small,7.5,15)}
  });
  return {visit:b.visit.bind(b),boss};
}

// 「レッドマジック」. Rings of 10, 12, 8, 15 and 8 slow great balls. Each bounces once
// from the sides or the top and drops a ball every 8.55 frames.
// 「紅色の幻想郷」. A cycle of four waves: rings at several speeds, a ring that winds
// left, one of 17 that winds right and a slower one that winds left.
// The balls start on the next beat, by the ripple rule or, after the straight rings and
// the right-hand ring of the second card, each its own way.
function magic(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,18),r=dice(no*10+d),L=d===3,beat=no===46?8.55:4.86;
  let stops:number[][];
  const launch=(t:number,go:number,p:Point,n:number,base:number,steps:Step[],long:number,balls:Drop[])=>{
    for(let i=0;i<n;i++){
      const a=base+i*tau/n;let way=steps;
      if(no===46){
        // First wall met, 16 units outside the field: left, right or top
        const v=steps[0].v,u=cs(a),w=sn(a),side=u<0?(-16-p.x)/u:(208-p.x)/u,top=w<0?(-16-p.y)/w:1e9,hit=Math.min(side,top)/v;
        way=[{v,d:hit},{v,face:top<side?-a:Math.PI-a}];
      }
      b.fire(t,p.x,p.y,a,74,way,1,4);shed(b,balls,track(p,a,way),t,beat,long);
    }
  };
  if(no===46){
    // launch, start of the balls, number, spot at launch, first heading
    const cycle=[[-77,17,10,96.5,60,10.4],[17,102,12,111.6,25.7,6.3],[102,189.4,8,141.5,47.9,1.2],[212.5,297.3,15,107.3,34.9,16.8],[318,402,8,93,59.6,11]];
    const spots:number[][]=[];
    for(let c=0;529.5*c-77<end;c++)cycle.forEach(([t,go,n,x,y,a],i)=>{
      const s=t+529.5*c;
      if(c)[x,y,a]=c===1&&i<2?[[91.8,59.7,11.4],[95.8,23.7,13.4]][i]:[96+r.span(-34,34),r.span(26,60),r()*360];
      spots.push([s,x,y,go+529.5*c,n,a]);
    });
    stops=spots.map(q=>q.slice(0,3));
    const boss=route(stops,22);
    for(const [t,x,y,go,n,a] of spots){
      const balls:Drop[]=[];launch(t,go,{x,y},n,a*rad,[{v:1.985}],230,balls);
      rouse(b,balls,go,ripple(boss(go),r()*tau));
    }
    return {visit:b.visit.bind(b),boss};
  }
  const cycle=L?[[-19.5,67],[67,144.7],[183.6,255.2],[255.2,350.2]]:[[-16.5,60],[60.5,137],[176,247.4],[247.6,343.3]];
  const round=L?400:392.5;
  const spots=L?[[96,60],[72.6,30.3],[110.2,33],[110,33.4],[134,32.5],[118.8,59.7]]:[[96,59.5],[95,23.4],[127.4,42.3],[127.4,42.3],[126,32.6],[130.1,59.4]];
  const heads=L?[63.3,20.6,12.3,0,0,22]:[92.4,17.6,-2.3,13.6,1,8];
  // The first ring of the card comes four frames late
  stops=[];const go:number[]=[];
  for(let c=0;round*c-30<end;c++)cycle.forEach(([t,s],i)=>{
    const k=4*c+i,[x,y]=spots[k]??(i===3?stops[k-1].slice(1):[96+r.span(-36,36),r.span(25,60)]);
    stops.push([t+round*c-(c&&!i?L?4.5:8:0),x,y]);go.push(s+round*c);
  });
  // After the winding ring she waits, after the last she steps aside as the balls start
  const way:number[][]=[];
  stops.forEach((s,k)=>{way.push(s);const n=stops[k+1];if(n&&k%4===1)way.push([go[k],n[1],n[2]]);if(n&&k%4===3)way.push([go[k],L?n[1]-23:n[1]+30,L?58:26])});
  const boss=route(way,24);
  stops.forEach(([t,x,y],k)=>{
    const kind=k%4,balls:Drop[]=[],head=(heads[k]??r()*360)*rad,p={x,y};
    if(!kind)(L?[4.02,3.44,2.88,2.34]:[4.05,3.26,2.52]).forEach((v,i)=>launch(t,go[k],p,L?14:10,head+i*(L?8.2:18)*rad,[{v}],110,balls));
    else if(kind===1)launch(t,go[k],p,L?12:10,head,bend(2.05,-2.87,39,.048),100,balls);
    else if(kind===2)launch(t,go[k],p,17,head,bend(2.06,2.93,28.4,.0565),70,balls);
    else launch(t,go[k],p,L?16:12,head,bend(1.05,-2.91,38.5,.048),94,balls);
    rouse(b,balls,go[k],kind%2?ripple(boss(go[k]),r()*tau):()=>r()*tau);
  });
  return {visit:b.visit.bind(b),boss};
}

export const scarlet:Table=[
  [[41],(_,d,end)=>gentle(d,end)],
  [[42,47],star],
  [[43],(no,_,end)=>nether(no,end)],
  [[48],needles],
  [[44],(no,_,end)=>impaler(no,end)],
  [[49],vampire],
  [[45,50],shoot],
  [[46,51],magic],
];

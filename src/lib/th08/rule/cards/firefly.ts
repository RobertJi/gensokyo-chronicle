import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,ease,lane,rad,route,toward,type Step} from '../../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

// 蛍符「地上の流星」 and 「地上の彗星」. Familiars leave Wriggle on curved arms, left, right
// and straight in turn, and lay a small ball every third frame. Each ball rests for two
// seconds, turns blue and drifts aside. The push swings from one side of the arm to the
// other along its length. Twice a round a ring of balls and fans aimed at the player follow.
function meteor(no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(700+no),comet=no===2,round=100;
  // Where each round starts and the bearing of its first arm
  const starts=comet?[[96,64.1,.9],[66.2,61.7,-.8],[94.6,53.2,4.6],[117.8,33.9,1],[147.5,37.8,-.2],[117.6,39.4,.3],[89.3,49.5,0],[60.9,40,-1.1],[90.3,46.1,-8],[116,40,0]]
    :[[95.9,63.9,.6],[65.9,63.3,.1],[95.7,59.4,-.8],[124.9,52.8,-.1],[95.1,48.7,-.5],[123.9,39.6,18.1],[101.5,59.9,1],[128.2,45.9,-1],[98.1,44.5,3.1],[126,46,0]];
  const boss=route(starts.map(([x,y],k)=>[k?round*k-24:0,x,y]),32);
  const step=comet?7.07:5.88,curl=comet?1.52:.97;
  starts.forEach(([x,y,first],k)=>{
    const s=k*round,way=[1,-1,0][k%3],arms=(comet?11:8)+(way?0:2);
    if(s>=end)return;
    const at=(arm:number,j:number)=>{
      const turn=way*curl*rad*j,d=step*j*(turn?Math.sin(turn)/turn:1),a=first*rad+arm*tau/arms+turn;
      return {x:x+d*cs(a),y:y+d*sn(a),a:a+turn};
    };
    for(let arm=0;arm<arms;arm++){
      const swing=r()*tau;
      let last=1;
      for(let j=1;j<44;j++){
        const p=at(arm,j),t=s+3*j;
        if(p.x< -10||p.x>202||p.y< -10||p.y>234)break;
        last=j;
        const push=.03*sn(.72*j+swing),side=p.a+tau/4;
        b.fire(t,p.x,p.y,p.a,2,0,1,3,60);
        b.fire(t+60,p.x,p.y,push<0?side+tau/2:side,1,[{v:0,a:Math.abs(push)}],1,0,36);
        const far=push*36*36/2,qx=p.x+far*cs(side),qy=p.y+far*sn(side);
        b.span(t+96,t+105,(age,ink)=>ink(316,qx,qy,0,0,.8*(1-age/9),1+age*.05));
      }
      b.span(s,s+3*last+4,(age,ink)=>{const p=at(arm,age/3);ink(306,p.x,p.y,cs(p.a),sn(p.a),clip(age/5),1)});
    }
  });
  // The volleys come from the next starting point, five frames ahead of its round
  for(let k=0;95+50*k<end;k++){
    const t=95+50*k,[x,y]=starts[Math.min(starts.length-1,1+(k>>1))],aim=toward({x,y},lane(t));
    if(comet){
      [3,2.5,2].forEach((v,i)=>b.ring(t,x,y,32,aim-i*tau/128,51,v));
      for(const v of [2.17,1.325])for(let i=-4;i<=4;i++)b.fire(t,x,y,aim+i*tau/32,51,v);
    }else{
      b.ring(t,x,y,32,aim,51,2.5);
      for(const v of [2,1.25])for(let i=-3;i<=3;i++)b.fire(t,x,y,aim+i*tau/32,51,v);
    }
    if(!(k&1))b.span(t-6,t+7,(age,ink)=>ink(81,x,y,0,0,clip(age/3)*clip((13-age)/6),.4+.05*age));
  }
  return {visit:b.visit.bind(b),boss};
}

// 灯符「ファイヤフライフェノメノン」. Rice leaves in steps of 4.5 frames while the bearing turns ever
// faster. The curved arms brake for 1.5 seconds, turn left, brake again, turn left once more and
// fly on. Four familiars circle at one more radius each round, every other set the other way,
// and shoot columns of five at the player. A set stays for two rounds.
function lantern(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),round=270;
  const starts=[[[96,64.4],[156.4,63.5],[113.4,51.5],[60,23.5]],[[96,64.4],[144.4,28.3],[111.4,58.6],[53,52]],
    [[96,64.4],[143.6,28.4],[99,30.4],[43,46]],[[96,64.4],[156.6,59.8],[111.6,63.4],[52,46]]][d];
  const boss=route(starts.map(([x,y],k)=>[k?round*k-34:0,x,y]),24);
  const around=(p:number)=>[{v:2*p/45,a:-2*p/2025,d:45},{turn:-tau/4,v:64/45,a:-64/2025,d:45},{turn:-tau/4,v:1.4}];
  starts.forEach(([x,y],k)=>{
    const odd=k%2;
    for(let j=0;j<40;j++){
      const t=29.6+k*round+4.5*j,sweep=5.625*(1.03**j-1)/.03,turn=(1+odd)*sweep,back=-(2-odd)*sweep;
      if(t>=end)break;
      const shoot=(deg:number,id:number,steps:Step[]|number)=>b.fire(t,x,y,deg*rad,id,steps);
      const arms=d<2?2:4;
      for(let i=0;i<arms;i++){
        shoot(90+turn+i*360/arms,13,around(79));
        if(d===3)shoot(105+turn+i*90,13,around(45));
      }
      if(d<2){
        for(const a of [247.5,292.5]){shoot(a+turn,12,1.21);if(d)shoot(a+back,12,1.21)}
      }else{
        for(const a of [225,270,315])shoot(a+turn,12,odd?1.22:2.21);
        for(const a of [202.5,247.5,292.5,337.5]){shoot(a+back,12,d===3?1.25:1.21);if(d===3)shoot(a+back,12,2)}
      }
    }
  });
  const every=[50,40,25,10][d],spots=(k:number,f:number,c=boss(f))=>{
    const age=f-k*round,r=(32+12*k)*ease((age-26)/30),a=(k%2?-3:3)*age*rad;
    return [0,1,2,3].map(i=>({x:c.x+r*cs(a+i*tau/4),y:c.y+r*sn(a+i*tau/4),a:a+i*tau/4+(k%2?-tau/4:tau/4)}));
  };
  for(let k=0;k*round<end;k++){
    b.span(k*round+26,k*round+572,(age,ink)=>{
      for(const p of spots(k,k*round+26+age))ink(302,p.x,p.y,cs(p.a),sn(p.a),clip(age/10)*clip((546-age)/10),.95);
    });
    // The light stays behind for the shot while its familiar flies on
    for(let t=60+k*round;t<Math.min(end,(k+2)*round);t+=every)for(const p of spots(k,t)){
      b.span(t-5,t+9,(age,ink)=>ink(81,p.x,p.y,0,0,clip((age+2)/4)*clip((14-age)/5),.85-.035*Math.max(0,age-5)));
      const aim=toward(p,lane(t));
      for(let j=0;j<5;j++)b.fire(t+7,p.x,p.y,aim,1,1.3+.3*j);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

/** The spiral that Wriggle's swarms run out in: degrees between one shot and the next widen, then narrow */
const coil=(first:number,more:number)=>{const at=[0];for(let j=0;j<47;j++)at.push(at[j]+first+more*(j<25?j:50-j));return at};

// 蠢符「リトルバグ」 to 「ナイトバグトルネード」. Spiral arms of small white balls run out, stop, slide a quarter
// turn aside and rest. Then every ball hatches a grain of rice: one goes left, the next straight on, the third
// right. Each round mirrors the last and has one more arm. Night bugs hatch a second, faster grain, and the
// tornado winds shorter arms between the others. Wriggle meanwhile drops six familiars that burst.
function storm(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,60),r=dice(800+no),round=316,turns=coil(2.75,.0928);
  const starts=[[[96,64],[128.8,43.3],[90,39.8],[128.6,44.6]],[[96.2,64.1],[134,54.4],[95.6,47.1],[125.8,23.9]],
    [[96,64],[131.6,48.8],[93.8,39.5],[132.6,41.2]],[[96,64],[134.6,57.3],[95.8,52.6],[134.7,51]]][d];
  const boss=route(starts.map(([x,y],k)=>[k?round*k-99:0,x,y]),32);
  for(let k=0;k*round<end;k++){
    const s=k*round,[x,y]=starts[k],way=k%2?-1:1,arms=(d?5:2)+k;
    b.span(s-9,s+99,(age,ink)=>ink(86,x,y,0,0,clip(age/6)*clip((108-age)/8),k?1.15:.75));
    for(let ring=0;ring<=(d===3?1:0);ring++){
      const pace=ring?1.25+.1*k:(d?2:1.4)+.2*k,slower=ring?.003:.006,later=d?0:.5;
      for(let j=0;j<48;j++){
        const t=s+2*j-later,v=pace-slower*j,from=ring?3.6*pace-.005*j:3.5*pace-.023*j,out=from+v*43.4,aside=way*15.6*v;
        for(let i=0;i<arms;i++){
          // The first arm points straight up
          const a=(270+15*ring+way*turns[j]+i*360/arms)*rad,side=a+way*tau/4,px=x+out*cs(a)+aside*cs(a+tau/4),py=y+out*sn(a)+aside*sn(a+tau/4);
          b.fire(t,x+from*cs(a),y+from*sn(a),a,326,[{v,d:28},{v,a:-v/31,d:31}],1,2,58.6);
          b.fire(t+58.6,x+out*cs(a),y+out*sn(a),side,325,[{v:.99*v,a:-.99*v/31.6,d:31.6},{v:0}],1,0,80.9);
          for(const speed of ring?[2]:d>1?[1.1+.1*(j%3),2]:[1.1+.1*(j%3)])b.fire(t+139.5,px,py,side+(j%3-1)*tau/4,j%3>1?13:15,speed,1,2);
        }
      }
    }
    // Familiars, one every six frames, 36 degrees apart
    for(let i=0;i<6;i++){
      const t=s+186+6*i,p=boss(t),a=(way>0?171-36*i:9+36*i)*rad,q={x:p.x+76*cs(a),y:p.y+76*sn(a)};
      if(t>=end)break;
      b.span(t,t+116,(age,ink)=>{
        const f=.95*(age<80?age:80+8*(1-Math.exp((80-age)/16)));
        ink(306,p.x+f*cs(a),p.y+f*sn(a),cs(a),sn(a),clip(age/6)*clip((116-age)/14),1);
        if(age>70)ink(81,p.x+f*cs(a),p.y+f*sn(a),0,0,clip((age-70)/8)*clip(((d?102:116)-age)/14),.85);
      });
      for(let n=0;n<(d?8:7);n++)b.fire(t+84+n*(d?.8:3),q.x+r.span(-3,3),q.y+r.span(-3,3),r()*tau,2,r.span(.5,1.85));
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 隠蟲「永夜蟄居」. The same swarm twice as fast: seven shots every eight frames, a shorter brake, and
// grains that leave 60 degrees apart. Hard hatches faster grains as well, Lunatic adds an inner swarm.
// A swarm holds only so many balls, so on both the arms get shorter as their number grows.
function burrow(_no:number,d:number,end:number):Scene{
  const b=new Barrage(end,60),n=d-1,round=151,turns=coil(2.2,.0745);
  const starts=[[[96,64],[132.4,50.2],[94.7,40.1],[130.1,24.2],[92.8,35.4],[124.7,57.8],[93.9,33.8]],
    [[96,64],[129.4,44.5],[94.6,27.1],[132.4,36.3],[96.5,51.5],[135.3,48.3],[102,28.2]],
    [[96,64],[130.8,46.1],[93.4,34.6],[131.7,42],[93.2,36.5],[129.7,49.9],[92.4,38.9]]][n];
  const boss=route(starts.map(([x,y],k)=>[k?round*k-12:0,x,y]),32);
  for(let k=0;k*round<end;k++){
    const s=k*round,[x,y]=starts[k%7],way=k%2?-1:1,arms=6+k,shots=Math.min(48,[576,384,k%2?448:576][n]/arms/(n>1?2:1));
    b.span(s-10,s+58,(age,ink)=>ink(86,x,y,0,0,clip(age/6)*clip((68-age)/8),1+.05*k));
    for(let ring=0;ring<=(n>1?1:0);ring++){
      const pace=ring?1.34+.1*k:2.2+.2*k,slower=ring?.0029:.0065,rest=ring?[24.45,16]:[24.7,16.4],slip=ring?16.9:15.7;
      for(let j=0;j<shots;j++){
        const t=s+j*7/6-.3,v=pace-slower*j,from=(ring?6.9:6.56)*pace-.0164*j,out=from+v*(rest[0]+rest[1]/2),aside=way*slip*v;
        const lane=j%3,first=1.8+.1*lane;
        for(let i=0;i<arms;i++){
          const a=(270+15*ring+way*turns[j]+i*360/arms)*rad,side=a+way*tau/4,px=x+out*cs(a)+aside*cs(a+tau/4),py=y+out*sn(a)+aside*sn(a+tau/4);
          b.fire(t,x+from*cs(a),y+from*sn(a),a,326,[{v,d:rest[0]},{v,a:-v/rest[1],d:rest[1]}],1,2,40.7);
          b.fire(t+40.7,x+out*cs(a),y+out*sn(a),side,325,[{v:slip*v/16.1,a:-slip*v/16.1/32.2,d:32.2},{v:0}],1,0,40.4);
          for(const speed of ring?[[2.4,2.3,2.5][lane]]:n?[first,[2.4,2.4,2.55][lane]]:[first])b.fire(t+81.1,px,py,side+(lane-1)*tau/6,lane>1?13:15,speed,1,2);
        }
      }
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 声符「梟の夜鳴声」 and 「木菟咆哮」. Mystia lays a ring of birds one by one, the first pass turning
// left from the player's right hand, the second turning right from his left. The birds brake and
// wait. Seven thirds of a second after its launch each one parts in two, which gather speed while
// they wheel a quarter turn to either side. The Horned Owl adds a small ring inside and faster pairs.
function owl(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,20),hard=d>1,ways=d?40:20;
  const homes=[[[96,56.7],[137.1,38],[96,56.5],[141.1,56.5],[98.2,56.2]],[[96.6,64.5],[140.7,55.2],[96.6,64.6],[137.9,47],[103.2,24]],
    [[96,64.5],[139.4,52.1],[95.6,41.8],[137,24.1],[92.9,26.6]],[[96.6,64.5],[136,42.4],[96.6,64.5],[139.2,49.7],[102.4,26.1]]][d];
  const boss=route(homes.map(([x,y],k)=>[k?200*k-84:0,x,y]),32);
  const [left,right]=hard?[220,221]:[224,222];
  const wheel=(side:number,v:number):Step[]=>[...Array.from({length:10},(_,i)=>({v:v*i/10,a:v/30,d:3,turn:side*(i?9:4.5)*rad})),{v,turn:side*4.5*rad}];
  for(let k=0;k*50<end;k++){
    const t=(k>>2)*200+[3.1,23.1,83.1,113.1][k%4];
    if(t>=end)break;
    const p=boss(t),way=k%2?1:-1,first=toward(p,lane(t))-way*tau/4;
    b.span(t-6,t+ways/2+4,(age,ink)=>{const q=boss(t-6+age);ink(87,q.x,q.y+3,0,0,clip(age/4)*clip((ways/2+10-age)/6),.42)});
    for(let j=0;j<ways;j++){
      const a=first+way*j*tau/ways,s=t+j/2;
      for(const reach of hard?[47.3,27.7]:[47.3]){
        const x=p.x+reach*cs(a),y=p.y+reach*sn(a);
        b.fire(s,p.x,p.y,a,j?left:right,[{v:2*reach/33,a:-2*reach/1089,d:33},{v:0}],1,3,70);
        for(const v of reach<40?[2]:hard?[1.3,2]:[1.3]){
          b.fire(s+70,x,y,a,right,wheel(1,v),1,0);
          b.fire(s+70,x,y,a,left,wheel(-1,v),1,0);
        }
      }
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 蛾符「天蛾の蠱道」. Every second a familiar crosses the field at a random height, six from the left,
// then six from the right, laying small balls. After 2.3 seconds a ball becomes two birds, one
// flying up and one down. Mystia adds columns at the player, each ball faster than the one before.
// 毒符「毒蛾の鱗粉」, 猛毒「毒蛾の暗闇演舞」. Now the familiars climb across the field from either corner by twos
// and drop balls in strings of six, which after a second burst three ways, each 11.25 degrees on from the last.
// Mystia throws a ring of rice every second besides her columns.
function moth(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,20),r=dice(1800+no),dust=d>1;
  const boss=route([[[0,96,64],[110,88.3,57],[232,80.5,53],[430,73,50],[575,80,47],[700,90,43],[905,98,37]],
    [[0,96,64],[110,88.6,59],[232,81,55],[430,73,50],[575,79,50],[700,93,51],[905,97,47]],
    [[0,96,64.3],[107,122.7,62],[249,149.7,61.5],[377,122.7,60.5],[519,101.1,44.3],[661,74.1,42.1],[789,100.3,35.2],[932,119.7,54]],
    [[0,96.2,64.3],[107,69.8,59],[249,89.6,40.7],[377,112.7,26.6],[519,139.5,30.1],[661,112.7,33.7],[789,135.9,47.4],[932,116.7,28.5]]][d] as [number,number,number][],30);
  // Drops in frames after the start: a steady trail on Normal, four at a time on Easy
  const drops=d?Array.from({length:16},(_,j)=>7.5*j):[0,7.5,42,49.5,57,64.5,99,106.5,114];
  if(dust){
    const [strings,apart,step]=d>2?[7,17,2]:[4,35,2.5];
    for(let i=0;30*i-30<end;i++){
      const t=30*i-29.6,right=i%4>1,x=right?187:5,u=right?-4/3:4/3,y=r.span(127,147),v=-1-.0045*(y-137),way=right?-1:1,first=r()*tau/3;
      b.span(t,t+121,(age,ink)=>ink(308,x+u*age,y+v*age,u,v,clip(age/4)*clip((121-age)/6),.9));
      const drop=(j:number)=>Math.floor(j/6)*apart+j%6*step;
      for(let j=0;j<6*strings;j++)b.fire(t+drop(j),x+u*drop(j),y+v*drop(j),0,1,0,1,3,31.4);
      for(let j=0;j<6*strings;j++)for(let w=0;w<3;w++)
        b.fire(t+drop(j)+31.4,x+u*drop(j),y+v*drop(j),first+way*j*tau/32+w*tau/3,d>2?220:224,[{v:0,a:1.95/22.5,d:22.5},{v:1.95}],1,0);
    }
    for(let t=33;t<end;t+=30){const p=boss(t);b.ring(t,p.x,p.y,32,r()*tau,17,1.8)}
  }else for(let i=0;30*i-30<end;i++){
    const t=30*i-30,right=Math.floor(i/6)%2,x=right?186:6,u=right?-4/3:4/3;
    const y=r.span(18,126),v=r.span(-.25,.25);
    b.span(t,t+121,(age,ink)=>ink(308,x+u*age,y+v*age,u,v,clip(age/4)*clip((121-age)/6),.9));
    for(const j of drops){
      const s=t+j,px=x+u*j,py=y+v*j;
      b.fire(s,px,py,0,1,0,1,3,71);
      for(const way of [-1,1])b.fire(s+71,px,py,way*tau/4,224,[{v:0,a:.2,d:7.5},{v:1.5}],1,0);
    }
  }
  const round=dust?410:470;
  for(let k=0;k*round<end;k++)for(const at of dust?[13,153,263]:[13,153,263,293,323]){
    const s=k*round+at,p=boss(s),aim=toward(p,lane(s));
    const burn=d?32:18;
    b.span(s-13,s-13+burn,(age,ink)=>{
      const q=boss(s-13+age),left=clip((burn-age)/13),a=clip(age/4)*clip((burn-age)/5);
      ink(80,q.x,q.y,0,0,a,.55+.85*left);ink(86,q.x,q.y,0,0,a,.3+.6*left);
    });
    for(let j=0;j<(d?15:5);j++)b.fire(s-1.5+.93*j,p.x,p.y,aim,dust?57:50,1+.2*j);
  }
  return {visit:b.visit.bind(b),boss};
}

/** Night blindness closes in on the player from frame a to frame b and leaves him radius r */
const dusk=(a:number,b:number,r:number)=>(f:number)=>f<a?0:r+(250-r)*(1-ease((f-a)/(b-a)));
/** A ball that opens after a second into two birds, `apart` either side of its bearing */
function seed(b:Barrage,t:number,x:number,y:number,a:number,apart:number,id:number,ball:number,hold:number,v=1){
  if(x< -8||x>200||y< -8||y>232)return;
  b.fire(t,x,y,a,ball,0,1,3,hold);
  for(const s of [-1,1])b.fire(t+hold,x,y,a+s*apart,id,[{v:0,a:v/30,d:30},{v}],1,0);
}

// 鷹符「イルスタードダイブ」. White birds leave in pairs that swing out to the sides, turn in and
// cross below Mystia. Ninety frames later five more spread in a fan. All of them drop balls, and a
// second after its drop each ball opens into two birds.
function hawk(_no:number,d:number,end:number):Scene{
  const b=new Barrage(end);
  const homes=[[[96,64],[119.5,62.3],[96.6,56.5],[120.2,55],[98.4,47],[122,46]],[[96,64],[113.5,48.3],[131,44],[110.6,41],[91,38],[73.7,41]],
    [[96,64],[115.5,52.5],[91,50],[67,46],[94,46],[113,46]],[[96,64],[72.5,62],[43.5,56],[64,46],[89,44],[112,45]]][d];
  const boss=route(homes.map(([x,y],k)=>[k?180*k-101:0,x,y]),28);
  // One swinging flight, straight down being bearing 0
  const flight:{x:number,y:number,h:number}[]=[{x:0,y:0,h:80}];
  for(let n=0;n<250;n++){
    const p=flight[n],h=(80-98.5*clip((n/2-13.5)/13))*rad;
    flight.push({x:p.x+sn(h),y:p.y+cs(h),h:h/rad});
  }
  const bird=(t:number,at:(age:number)=>{x:number,y:number,a:number})=>b.span(t,t+124,(age,ink)=>{
    const p=at(age);ink(336,p.x,p.y,cs(p.a),sn(p.a),clip(age/4)*clip((124-age)/8),1);
  });
  const crossing=[16,13.2,10,7.75][d],fanning=[16.5,13.2,9,9][d],tilts=d<2?[0,-30]:[0,30,-30];
  for(let k=0;k*90-27<end;k++){
    const t=k*90-(k?13:27),p=boss(t),aim=toward(p,lane(t));
    if(k%2){
      for(let i=-2;i<=2;i++){
        const a=aim+i*tau/16;
        bird(t,age=>({x:p.x+2*age*cs(a),y:p.y+2*age*sn(a),a}));
        for(let j=0;j*fanning<122;j++)seed(b,t+j*fanning,p.x+2*j*fanning*cs(a),p.y+2*j*fanning*sn(a),a+(d?0:tau/4),d?tau/8:tau/4,d?220:221,2,33);
      }
    }else for(const tilt of tilts)for(const s of [-1,1]){
      const turn=aim-tau/4-tilt*s*rad,c=cs(turn),q=sn(turn);
      const at=(age:number)=>{
        const e=Math.min(flight.length-1,age*2),i=Math.floor(e),m=flight[i],n=flight[Math.min(i+1,flight.length-1)],x=s*(m.x+(n.x-m.x)*(e-i)),y=m.y+(n.y-m.y)*(e-i);
        return {x:p.x+x*c-y*q,y:p.y+x*q+y*c,a:turn+tau/4-s*m.h*rad};
      };
      bird(t,at);
      for(let j=0;j*crossing<122;j++){const o=at(j*crossing);seed(b,t+j*crossing,o.x,o.y,o.a+tau/4,tau/4,221,2,33)}
    }
  }
  return {visit:b.visit.bind(b),boss,sight:dusk(42,82,[160,137,124,110][d])};
}

// 夜盲「夜雀の歌」. Two wheels of eight white birds, the second between the spokes of the first, lay
// balls that open into pairs. From then on such wheels follow each other twice in a hundred frames,
// leaving great balls behind a flash. The dark keeps closing in.
function song(_no:number,d:number,end:number):Scene{
  const b=new Barrage(end);
  const homes=[[[96,64],[119,60],[100,48],[119,55],[106,57],[125,53.5],[104,50],[118,52],[102,50]],[[96,64.4],[115.4,47.7],[91.5,48],[112,45],[118,47],[99,46],[106,46],[118,50],[100,48]],
    [[96,64],[117,65],[99,47],[118,48],[100,48],[116,46],[99,48],[114,50],[100,48]],[[96,64],[110,67],[97,64],[112,55],[98,50],[110,48],[100,50],[112,52],[98,50]]][d];
  const boss=route(homes.map(([x,y],k)=>[k?100*k+62:0,x,y]),46);
  const bird=(t:number,x:number,y:number,a:number,size:number)=>b.span(t,t+124,(age,ink)=>
    ink(336,x+2*age*cs(a),y+2*age*sn(a),cs(a),sn(a),clip(age/4)*clip((124-age)/8),size));
  const apart=d?tau/8:tau/4,twist=d?0:tau/4,step=[16.25,13.2,9,9][d];
  for(let k=0;k<2;k++){
    const t=-2+30*k,aim=toward(boss(t),lane(t));
    for(let i=0;i<8;i++){
      const a=aim+(i+k/2)*tau/8;
      bird(t,96,64,a,1);
      for(let j=0;j*step<120;j++)seed(b,t+j*step,96+2*j*step*cs(a),64+2*j*step*sn(a),a+twist,apart,d?220:221,2,33);
    }
  }
  const [gap,lead]=[[11.45,7.8],[12.6,2],[11,7],[8,12]][d];
  for(let k=0;k<20;k++){
    const t=131+50*k-(k%2?18:0),p=boss(t),aim=toward(p,lane(t));
    if(t>=end)break;
    for(let i=0;i<8;i++){
      const a=aim+(i+(k%2)/2)*tau/8;
      bird(t,p.x,p.y,a,1.1);
      for(let j=0;j*gap<120;j++){
        const r=lead+2*j*gap,x=p.x+r*cs(a),y=p.y+r*sn(a),s=t+r/2+9;
        if(x< -8||x>200||y< -8||y>232)break;
        b.span(s-8,s+7,(age,ink)=>ink(81,x,y,0,0,clip(age/4)*clip((15-age)/5),1.12-.045*age));
        seed(b,s+3,x,y,a+twist,apart,220,52,32);
      }
    }
  }
  const [r0,r1]=[[96,67],[64.5,39.5],[48.5,33.5],[32,27.5]][d],shut=dusk(86,142,r0);
  return {visit:b.visit.bind(b),boss,sight:f=>f<142?shut(f):r0+(r1-r0)*clip((f-142)/690)};
}

// 夜雀「真夜中のコーラスマスター」. Three times over Mystia turns once round, back and forth, laying
// spokes of green balls that brake to a ring, wait, and then set off one after another. A flock of
// white birds follows them down to the player. The great balls they leave rest for almost six
// seconds before drifting off the way their bird went.
function chorus(_no:number,d:number,end:number):Scene{
  const n=d-1,b=new Barrage(end),q=dice(977+d);
  const homes=[[[93,62],[81,50],[70,48],[59,42],[71,49],[70,50],[98,52],[81,44],[84,52],[104,44],[96,48],[90,46],[100,53],[88,46],[80,48]],
    [[95,62],[83,44],[76,40],[56,42],[68,38],[66,40],[90,40],[74,38],[70,41],[35,48],[53,47],[57,42],[82,41],[71,38],[68,40]],
    [[96,62],[87,42],[78,38],[54,47],[77,50],[78,42],[95,48],[77,40],[70,40],[44,44],[67,49],[64,40],[100,44],[82,40],[75,44]]][n];
  const cycle=[238,216,206][n],ways=[50,60,72][n],rows=n?5:4,v=[2.24,2.2,2.67][n],late=[1.8,1.4,.7][n],gap=[4.28,3.8,3.55][n],out=[2.5,2.65,2.9][n],hold=[6.5,5.5,3][n];
  const boss=route(homes.map(([x,y],k)=>[k?Math.floor(k/3)*cycle+30*(k%3)-24:-60,x,y]),14);
  for(let k=0;k<homes.length;k++){
    const t=Math.floor(k/3)*cycle+30*(k%3)-23.5,p=boss(t+15),aim=toward(p,lane(t)),s=k%2?-1:1,half=ways/2;
    for(let i=0;i<ways;i++)for(let j=0;j<rows;j++){
      const wait=Math.max(.5,hold+(late-30/ways)*(i-half)+(gap-1.8)*j);
      b.fire(t+30*i/ways+1.8*j,p.x,p.y,aim-s*(i-half)*tau/ways,3,[{v:out,a:-out/46,d:46},{v:0,d:wait},{v}],1.12,2);
    }
    if(k%3<2)continue;
    for(let i=0;i<12;i++){
      const at=t+85+6*Math.floor(i/2),o=boss(at),a=toward(o,lane(at))+q.span(-18,18)*rad;
      const near=q.span(0,27);
      b.span(at,at+60,(age,ink)=>ink(336,o.x+4.5*age*cs(a),o.y+4.5*age*sn(a),cs(a),sn(a),clip(age/4),1.1));
      for(let j=0;j<9;j++){
        const r=near+27*j,x=o.x+r*cs(a),y=o.y+r*sn(a),f=at+r/4.5;
        if(x< -8||x>200||y< -8||y>232)break;
        b.span(f,f+24,(age,ink)=>ink(81,x,y,0,0,.7*clip(age/4)*clip((24-age)/10),1.6-.03*age));
        b.fire(f+12,x,y,a,52,0,1,8,164);
        b.fire(f+176,x,y,a,51,[{v:0,a:2/30,d:30},{v:2}],1,0);
      }
    }
  }
  const [r0,r1]=[[49,34],[32,29.5],[31,26.5]][n];
  return {visit:b.visit.bind(b),boss,sight:f=>r0+88*clip(1-f/52)+(r1-r0)*clip((f-60)/780)};
}

// No. 1–32
export const firefly:Table=[[[1,2],meteor],[[3,4,5,6],lantern],[[7,8,9,10],storm],[[11,12,13],burrow],[[14,15,16,17],owl],[[18,19,20,21],moth],[[22,23,24,25],hawk],[[26,27,28,29],song],[[30,31,32],chorus]];

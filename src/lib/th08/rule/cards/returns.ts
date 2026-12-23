import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,route,toward,type Point,type Step} from '../../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

/** Place and velocity after s frames for a speed v + a·s on a heading that turns by w per frame */
function curl(s:number,h:number,v:number,a:number,w:number){
  const q=v+a*s,c=cs(w*s),n=sn(w*s);
  // The integral of (v + a·s)·exp(iws) from 0 to s
  const x=(v*n)/w+a*(s*n/w+(c-1)/(w*w)),y=v*(1-c)/w+a*(n/(w*w)-s*c/w),C=cs(h),S=sn(h);
  return {x:C*x-S*y,y:S*x+C*y,u:q*cs(h+w*s),v:q*sn(h+w*s)};
}

// 「永夜返し -初月-」 to 「-待宵-」. Kaguya lets 28 straight rings go, one every 6 frames,
// rests for a moment and starts over. Small red balls glide out to the left and right of
// her in turn, stop there and make for the player.
function crescent(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),p={x:96,y:112},first=d?54.4:53.4;
  const every=[40,20,16,13][d],v=[1.02,1.4,1.6,1.8][d],[left,right]=[[197,217],[198,208],[199,207],[199,205.5]][d];
  for(const [s,side] of [[left,-1],[right,1]])for(let t=s-36;t<end;t+=every)
    b.fire(t,p.x,p.y,side>0?0:Math.PI,50,[{v:3.583,a:-.0995,d:36},{v,face:toward({x:96+64.5*side,y:p.y},lane(t+36))}],1,6);
  for(let S=first;S<end;S+=198){
    const h=d<3?2.8*rad:toward(p,lane(S));
    for(let k=0;k<28;k++)b.ring(S+6*k,p.x,p.y,56,h,21,.957);
  }
  return {visit:b.visit.bind(b),boss:()=>p};
}

// 「永夜返し -子の刻-」. Sheaves of rings that bend to the left and to the right in turn,
// with a pause of 25 frames after each. From the second sheaf on a great red ball goes
// with it, straight at the player and just as fast.
function rat(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),balls=new Barrage(end),p={x:96,y:112},n=d?64:48,w=.586*rad;
  const [v,every,rings,start]=[[.975,6,16,50.9],[.975,6,16,50.9],[1.45,4.5,20,50.9],[1.95,4,20,51.8]][d],period=every*rings+25;
  for(let c=0;start+c*period<end;c++){
    const S=start+c*period,h=toward(p,lane(S));
    if(c)balls.fire(S+4,p.x,p.y,toward(p,lane(S+4)),70,v,1,4);
    for(let k=0;k<rings;k++)b.span(S+k*every,S+k*every+220,(age,ink)=>{
      const m=curl(age,0,v,0,k%2?-w:w);
      if(Math.hypot(m.x,m.y)>158)return;
      for(let j=0;j<n;j++){
        const a=h+j*tau/n,c=cs(a),s=sn(a);
        ink(21,p.x+c*m.x-s*m.y,p.y+s*m.x+c*m.y,c*m.u-s*m.v,s*m.u+c*m.v,clip((age+.5)/3),1);
      }
    });
  }
  return {visit(f,ink){balls.visit(f,ink);b.visit(f,ink)},boss:()=>p};
}

// 「永夜返し -丑の刻-」. Every few frames two rings leave Kaguya together, one of them
// turning left and the other right as they gather speed. The two starting angles drift
// apart by 2.25 degrees per ring, which draws the petals.
function ox(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),p={x:96,y:112},[n,every,start,left,right]=[[8,7.5,56.1,27.4,15.8],[12,5.5,56.1,12.2,15.4],[14,5.5,54.8,3.9,14.9],[15,5,55.8,17.6,5.2]][d];
  for(let k=0;start+k*every<end;k++)b.span(start+k*every,start+k*every+110,(age,ink)=>{
    for(const side of [1,-1]){
      const m=curl(age,0,.906,.0402,side*1.8*rad),r=Math.hypot(m.x,m.y);
      if(r>158)return;
      for(let j=0;j<n;j++){
        const h=(side>0?left-2.25*k:right+2.25*k)*rad+j*tau/n,c=cs(h),s=sn(h);
        ink(27,p.x+c*m.x-s*m.y,p.y+s*m.x+c*m.y,c*m.u-s*m.v,s*m.u+c*m.v,clip((age+.5)/3),1);
      }
    }
  });
  return {visit:b.visit.bind(b),boss:()=>p};
}

// 「永夜返し -寅の刻-」. Every 42 frames a sheaf of thirteen rings slows down on its way
// out, turns back a little off its line, runs through the centre and leaves the field.
// Between them red balls glide to either side of Kaguya, stop there and make for the player.
function tiger(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),p={x:96,y:112},n=[48,56,60,64][d];
  const every=[30,22,18,15][d],v=[1.98,1.98,2.18,2.57][d],first=[195,193,195.5,194.2][d];
  for(let k=0;;k++){
    const t=first+k*every/2-36,side=k%2?1:-1;
    if(t>=end)break;
    const q={x:96+58.5*side,y:p.y};
    b.fire(t,p.x,p.y,side>0?0:Math.PI,70,[{v:3.25,a:-.0903,d:36},{v,face:toward(q,lane(t+36))}],1,14);
  }
  for(let k=0;;k++){
    const t=[56.6,54.4,57.4,56.6][d]+42*k;
    if(t>=end)break;
    const aim=toward(p,lane(t)),veer=k%2?-5.5:5.5;
    for(let i=0;i<13;i++)b.ring(t+i,p.x,p.y,n,aim,21,[{v:5.32,a:-.308,d:15},{v:3.75,turn:Math.PI-veer*rad}],1);
  }
  return {visit:b.visit.bind(b),boss:()=>p};
}

// 「永夜返し -朝靄- … -世明け-」. Seven spells of 100 frames. Kaguya scatters one kind of
// bullet at a time, at random angles and speeds. From the second kind on they swing round
// for 60 frames, left and right in turn. At last six kinds fly straight at once.
function daybreak(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),p={x:96,y:72},r=dice(1880+d);
  const top=(...v:number[])=>v[d],bend=1.1*rad;
  // Sprite, turn, bullets per frame, slowest and fastest
  const kinds:[number,number,number,number,number][]=[
    [589,0,top(2.5,2.9,3.3,3.8),.5,top(1.95,1.95,2.4,2.7)],
    [52,bend,top(1.9,2.1,2.3,2.6),.43,top(1.95,1.95,2.4,2.7)],
    [163,-bend,top(1.9,2.15,2.4,2.8),1.15,top(2.3,2.5,2.7,3)],
    [175,bend,top(2.2,2.4,2.6,2.9),1.05,top(2.5,2.85,3,3.2)],
    [590,-bend,top(2.8,3.2,3.6,4),1.6,top(2.45,2.8,3.15,3.3)],
    [234,bend,top(3.2,3.5,3.8,4.2),1.55,top(2.45,2.9,3.05,3.2)],
  ];
  const shoot=(t:number,id:number,w:number,lo:number,hi:number)=>{
    const h=r()*tau,v=r.span(lo,hi),steps:Step[]=[];
    if(w)for(let j=0;j<20;j++)steps.push({v,d:3,turn:j?w*3:w*1.5});
    steps.push({v,turn:w*1.5});
    b.fire(t,p.x,p.y,h,id,steps,id===175||id===172?.8:1);
  };
  kinds.forEach(([id,w,rate,lo,hi],k)=>{for(let j=0;j<100*rate;j++)shoot(42+100*k+j/rate,id,w,lo,hi)});
  const rate=top(4.2,4.8,5.4,6),mixed=[50,584,172,235,592,164];
  for(let j=0;642+j/rate<end;j++)shoot(642+j/rate,mixed[j%6],0,.75,top(3,3.6,4.2,4.5));
  // The flashes of so many launches melt into one light that hides her
  const lights:[number,number,string,number][]=[[42,149,'106,72,232',27],[149,238,'106,72,232',27],[238,346,'96,214,48',28],[346,446,'236,196,70',9],[446,545,'238,62,76',28],[545,642,'240,110,150',10],[642,1e4,'222,226,90',17]];
  const front=(ctx:CanvasRenderingContext2D,f:number)=>{
    for(const [s,e,tint,R] of lights){
      const a=.92*clip((f-s)/7)*clip((e-f)/7);
      if(!a)continue;
      const r=R*(1+.05*sn(f*2.3)),g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
      g.addColorStop(0,'#fff');g.addColorStop(.5,'#fffffff0');g.addColorStop(.62,`rgba(${tint},.95)`);g.addColorStop(.8,`rgba(${tint},.6)`);g.addColorStop(1,`rgba(${tint},0)`);
      ctx.globalAlpha=a;ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,r,0,tau);ctx.fill();
    }
    ctx.globalAlpha=1;
  };
  return {visit:b.visit.bind(b),boss:()=>p,front};
}

// 「ブラインドナイトバード」. The light round the player shrinks. Every 200 frames four
// sweeps of birds cross the lower half to and fro, each fan nine birds deep and slower
// than the last, and slow green rings follow at the player's height.
function blind(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),boss=route([[0,96.5,63],[92,68.5,63],[295,87,63],[492,115,58]]);
  for(let S=6.1;S<end;S+=200.4)for(let k=0;k<4;k++)for(let i=0;i<24;i++){
    const t=S+12.1*k+i/2,p=boss(t),h=(k%2?7.5*i:180-7.5*i)*rad;
    for(let j=0;j<9;j++)b.fire(t,p.x,p.y,h,k%2?222:221,(8-.25*i)*(1-.0944*j));
  }
  for(const S of [50.7,262,462.4,655.8])for(let k=0;k<15;k++){
    const t=S+10.15*k,p=boss(t),h=toward(p,lane(t));
    for(const v of [.9,1.3])b.ring(t,p.x,p.y,32,h,3,v);
  }
  const night=[[0,160],[5,137],[10,119],[20,97],[30,78],[40,62],[50,46],[100,45],[200,43],[280,42],[460,39],[610,37.5],[754,33],[830,32]];
  const sight=(f:number)=>{
    let i=0;
    while(i<night.length-2&&f>=night[i+1][0])i++;
    const [a,r]=night[i],[c,q]=night[i+1];
    return r+(q-r)*clip((f-a)/(c-a));
  };
  return {visit:b.visit.bind(b),boss,sight};
}

// 「デフレーションワールド」. Sakuya stops time for 48.5 of every 150 frames. Before each
// stop two rings of blue knives halt and part to both sides, a slow yellow fan and a
// stream of blue ones make for the player. While time stands still a row of white knives
// grows out of every blue one, before and behind it, and all of them fly on together.
function deflation(no:number,d:number,end:number):Scene{
  const cycle=150.1,rest=48.5,b=new Barrage(end),rows=new Barrage(end);
  const from=[[97,72],[17,32],[84,32],[171,33],[89,32],[172,32],[96,40]],to=[[73,53],[38,58],[110,45],[144,57],[110,55],[150,52],[96,56]];
  const stops:number[][]=[[-200,97,72]];
  // World time leaves out the stops, all the ordinary knives run on it
  const start=(k:number)=>-60.1+cycle*k,world=(f:number)=>{
    const k=Math.floor((f+60.1)/cycle),q=f+60.1-cycle*k;
    return -60.1+(cycle-rest)*k+Math.min(q,cycle-rest);
  };
  for(let k=0;start(k)<end;k++){const R=start(k);stops.push([R+100,...to[k%7]],[R+cycle,...from[(k+1)%7]])}
  const boss=route(stops);
  for(let k=0;start(k)<end;k++){
    const R=start(k),w=R-rest*k,p=boss(R+20);
    for(const [t,turn] of [[22.4,55],[32.4,62]])for(const s of [1,-1])
      b.ring(w+t,p.x,p.y,14,0,101,[{v:3,a:-.096,d:31},{v:0,d:turn+(s>0?0:5)-t-31},{v:2.47,turn:s*Math.PI/2}]);
    const ways=[0,5,7,9][Math.min(k,3)],gap=(k===1?12.2:11)*rad,aim=toward(p,lane(R+22.4));
    for(let j=0;j<ways;j++){
      const h=aim+(j-(ways-1)/2)*gap;
      b.fire(w+22.4,p.x,p.y,h,115,[{v:2.6,a:-.185,d:10},{v:.75}]);
      b.fire(w+22.4,p.x,p.y,h,115,[{v:2,a:-.145,d:10},{v:.55}]);
    }
    for(let t=39;t<101.5;t+=4){const q=boss(R+t);b.fire(w+t,q.x,q.y,toward(q,lane(R+t)),101,3)}
  }
  for(let k=0;start(k)+101.5<end;k++){
    const S=start(k)+101.5;
    b.visit(world(S),(id,x,y,u,v)=>{
      if(id!==101||x< -8||x>200||y< -8||y>232)return;
      for(const s of [1,-1])for(let n=1;n<40;n++){
        const X=x+s*7.9*n*u,Y=y+s*7.9*n*v;
        if(X< -8||X>200||Y< -8||Y>232)break;
        rows.fire(S+2+n,X,Y,Math.atan2(v,u),106,[{v:0,d:Math.max(0,rest-2-n)},{v:5.5}],1,2);
      }
    });
  }
  const still=(f:number)=>{const q=((f+60.1)%cycle+cycle)%cycle-101.5;return q>0?clip(q/4)*clip((rest-q)/4):0};
  const back=(ctx:CanvasRenderingContext2D,f:number)=>{
    const a=still(f),p=boss(f);
    if(a){ctx.globalAlpha=.45*a;ctx.fillStyle='#05061c';ctx.fillRect(0,0,192,224)}
    const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,24);
    g.addColorStop(0,'#fff');g.addColorStop(.3,'#e6ecffe0');g.addColorStop(.42,'#7c86ffa0');g.addColorStop(1,'#5a5cff00');
    ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(p.x-24,p.y-24,48,48);
  };
  return {visit(f,ink){rows.visit(f,ink);b.visit(world(f),ink)},boss,back};
}

// 「待宵反射衛星斬」. Every 135 frames Youmu cuts straight down. The cut and its echoes to
// both sides leave columns of birds, one looking up and one down at every place, which
// gather speed apart. While she draws for the next cut time runs at a quarter.
function reflecting(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),cycle=135.2,first=7.3,dark=59.5,cuts=[96,5.5,25.5,38.5,59,77,96];
  const phase=(f:number)=>((f-first)%cycle+cycle)%cycle;
  const world=(f:number)=>{const k=Math.floor((f-first)/cycle),q=f-first-k*cycle;return k*(dark+(cycle-dark)/4)+Math.min(q,dark)+Math.max(0,q-dark)/4};
  const stops:number[][]=[[-30,96,66]];
  for(let k=0;first+k*cycle<end;k++){
    const D=first+k*cycle,x=cuts[k%7],next=cuts[(k+1)%7];
    stops.push([D-1,x,66],[D+7,x,196],[D+dark+6,next,66]);
    const far:number[]=[0];
    for(let r=23;r<200;r+=27.5)far.push(r,-r);
    for(const o of far){
      const X=x+o,r=Math.abs(o),show=D+8+.07*r,go=world(D+24+.085*r);
      if(X< -8||X>200)continue;
      b.span(show,D+420,(age,ink)=>{
        const f=show+age,w=Math.max(0,world(f)-go),s=.00675*w*w,id=phase(f)<dark?224:226;
        if(s>250)return;
        for(let j=0;j<16;j++){
          const y=1+14.9*j;
          if(age<5)ink(88,X,y,0,-1,1-age/5,.42);
          for(const q of [-1,1])ink(id,X,y+q*s,0,q,clip((age-1)/4),1);
        }
      });
    }
  }
  const boss=route(stops,14),r=dice(2180);
  // Puffs of the light she gathers, each a place on the ring and a size
  const puffs=Array.from({length:90},()=>[r()*tau,r(),r.span(7,15),r()]);
  const back=(ctx:CanvasRenderingContext2D,f:number)=>{
    const q=phase(f),k=Math.floor((f-first)/cycle),x=cuts[(k%7+7)%7],a=clip((q-4)/3)*clip((46-q)/12);
    if(a&&k>=0){
      const g=ctx.createLinearGradient(-5,0,5,0);
      g.addColorStop(0,'#58c8ff00');g.addColorStop(.35,'#7cdcff90');g.addColorStop(.5,'#f2fdff');g.addColorStop(.65,'#7cdcff90');g.addColorStop(1,'#58c8ff00');
      for(const o of [-9,-4,4,9]){ctx.save();ctx.translate(x+o,0);ctx.globalAlpha=.8*a;ctx.fillStyle=g;ctx.fillRect(-5,0,10,224);ctx.restore()}
    }
    // The ring closes in on her through the white part and bursts at the cut
    const u=q>dark?(q-dark)/(cycle-dark):1,gone=q>dark?0:q/14;
    if(gone<1&&(q>dark||f<first+14)||q<14){
      const p=q>dark?boss(f):{x,y:66},near=70*(1-u)**.8;
      ctx.save();ctx.globalCompositeOperation='lighter';
      for(const [h,at,size,tone] of puffs){
        const d=near+(78-near)*at+10*gone,R=size*(1+.4*gone),X=p.x+d*cs(h+f*.004),Y=p.y+d*sn(h+f*.004),g=ctx.createRadialGradient(X,Y,0,X,Y,R);
        g.addColorStop(0,tone<.5?'#ffb8dc':'#ffe6f6');g.addColorStop(1,'#ff7ac000');
        ctx.globalAlpha=(q>dark?.14+.5*u:.6*(1-gone))*clip(q>dark?(q-dark)/8:1);ctx.fillStyle=g;ctx.beginPath();ctx.arc(X,Y,R,0,tau);ctx.fill();
      }
      ctx.restore();
    }
    ctx.globalAlpha=1;
  };
  return {visit:b.visit.bind(b),boss,back};
}

// 「グランギニョル座の怪人」. Eight dolls circle one way and eight the other, each shedding
// rice along a line that turns faster than the doll itself. After 85.5 frames every other
// grain turns almost right round and speeds up. Then the dolls fan birds at the player.
function guignol(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),home=[96.4,64],R=48.1,cycle=480,stops:number[][]=[[-60,...home]];
  for(let c=0;c*cycle<end;c++)for(const [t,x,y] of [[250,...home],[300,82,48],[340,78,42],[372,82,42],[410,99,55],[440,...home]])stops.push([c*cycle+t,x,y]);
  const boss=route(stops,60);
  const doll=(j:number,s:number,T:number,f:number)=>{const p=boss(f),a=(45*j+s*(22.3+.5625*T))*rad;return {x:p.x+R*cs(a),y:p.y+R*sn(a)}};
  for(let c=0;c*cycle-12<end;c++){
    const base=c*cycle;
    for(let j=0;j<8;j++)for(const s of [1,-1]){
      for(let T=-12;T<=308;T+=2){
        const p=doll(j,s,T,base+T);
        b.fire(base+T,p.x,p.y,(45*j+s*(53+3.5*T))*rad,27,T%4?1:[{v:1,d:85.5},{v:2.9,turn:-s*148.6*rad}]);
      }
      for(let T=352;T<=444;T+=4){
        const p=doll(j,s,T,base+T),h=toward(p,lane(base+T));
        for(let q=-2;q<=2;q++)b.fire(base+T,p.x,p.y,h+q*13*rad,s>0?224:220,7.5);
      }
    }
  }
  const visit:Scene['visit']=(f,ink)=>{
    const c=Math.floor((f+12)/cycle),T=f-c*cycle;
    for(let j=0;j<8;j++)for(const s of [1,-1]){const p=doll(j,s,T,f);ink(614,p.x,p.y,1,0,.85*clip((f+20)/8),1)}
    b.visit(f,ink);
  };
  return {visit,boss};
}

// 「スカーレットディスティニー」. Two mirrored turrets spiral through Remilia, shrinking to
// her place and out again, and drop four knives a frame, each faster and 15 degrees
// further on. A third one sweeps great balls down one side, right and left in turn.
// Every round is faster than the last, up to the seventh.
function destiny(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),clouds=new Barrage(end),sparks=new Barrage(end),veil=15.5;
  // She takes a new seat in the pause after every round
  const seats=[[96,64],[72.8,45],[99,30.6],[65.8,33.4],[98.5,53],[71.5,36.5],[97,42],[77,50],[98.5,39],[72,44]],begin=(k:number)=>-5+95.55*k;
  const boss=route(seats.map(([x,y],k)=>[begin(k),x,y]),30);
  seats.forEach((_,k)=>{
    const S=begin(k),q=Math.min(k,6),v0=1.35+.245*q,dv=.87+.262*q,left=k%2;
    for(let n=0;n<64;n++){
      const t=S+n,c=boss(t),r=33.9-n,a=(176.9+10.73*n)*rad,x=r*cs(a),y=c.y+r*sn(a);
      if(t>=end)break;
      for(let j=0;j<4;j++)for(const s of [1,-1]){
        const g=(135.5+10.6*n+15*j)*rad,h=s>0?g:Math.PI-g,v=v0+dv*j,X=c.x+s*x;
        const shot=b.fire(t,X,y,h,110,[{v:.387*v,d:veil},{v}],1,0);
        shot.show=t+veil;
        // Each knife comes out of a red cloud that is white and large at first
        clouds.span(t,t+veil,(age,ink)=>{
          const e=.387*v*age,u=age/veil;
          ink(600,X+e*cs(h),y+e*sn(h),1,0,clip((age+.6)/3)*.75,1.7-1.13*u);
        });
        sparks.span(t,t+veil,(age,ink)=>{
          const e=.387*v*age,u=age/veil,young=u<.85;
          ink(606,X+e*cs(h),y+e*sn(h),1,0,young?.2*clip((age+.6)/2)*clip(1-u*3.2):.35,young?1.5:.42);
        });
      }
    }
    for(let n=0;n<21;n++){
      const m=20-n,t=S+48.5-m/2,c=boss(t),r=Math.min(30,12.7+2.7*m),a=Math.max(-88,61.4-12.4*m)*rad;
      for(let j=0;j<4;j++){
        const h=(90.2-9.7*m-6.8*j)*rad,x=r*cs(a);
        b.fire(t,c.x+(left?-x:x),c.y+r*sn(a),left?Math.PI-h:h,70,v0+(dv-.1)*j);
      }
    }
  });
  return {visit(f,ink){b.visit(f,ink);clouds.visit(f,ink);sparks.visit(f,ink)},boss};
}

// 「西行寺無余涅槃」. Rings of blue and violet balls, then of red ones, then great red balls.
// Out at a third of the field every ball opens into several on the same line: some race
// ahead, some keep their pace and one falls back through the centre. Red ones bend off
// their line first. Lasers swing in from both sides, two more in every round.
function nirvana(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),round=207.2,seats=[[96,57],[91.5,53.8],[88,51],[83.5,48],[81,46]];
  const boss=route([[-60,96,57],...seats.slice(1).map((s,k)=>[166+round*k,...s])],18);
  const open=(t:number,h:number,id:number,p:Point,start:Step,late:Step[],hide=0)=>{for(const s of late)b.fire(t,p.x,p.y,h,id,s.a&&s.a<0?[start,{...s,d:38},{v:s.v+38*s.a}]:[start,s]).show=t+hide};
  for(let c=0;c*round<end;c++){
    const T=c*round,n=20+2*c;
    for(let j=0;j<6;j++){
      const t=T+1+5.15*j,p=boss(t);
      for(let i=0;i<n;i++)open(t,Math.PI/2+(i+(j%2?0:.5))*tau/n,j%2?584:581,p,{v:.6,a:.0144,d:63},[{v:1.48},{v:1.64},{v:1.5,a:.37},{v:1.5,a:.2},{v:1.5,a:-.175}]);
    }
    for(let j=0;j<8;j++){
      const t=T+84+7.3*j,p=boss(t),bend=(j%2?-16:16)*rad,mark=c>2&&j%3===2?(j===2?581:584):0;
      for(let i=0;i<24;i++){
        // In the fourth round two of the rings start out blue and violet
        const h=(.5+(j&2?7:0)+15*i)*rad,first={v:.62,a:.022,d:56};
        if(mark)b.fire(t,p.x,p.y,h,mark,[first],1,3,28);
        open(t,h,580,p,first,[{v:1.5,turn:bend},{v:1.85,turn:bend},{v:1.85,a:.35,turn:bend},{v:1.85,a:.22,turn:bend},{v:1.7,a:-.175,turn:bend}],mark?28:0);
      }
    }
    {
      const t=T+168,p=boss(t);
      for(let i=0;i<24;i++)for(const s of [{v:1.3},{v:1.5,a:.33},{v:1.5,a:.65}])b.fire(t,p.x,p.y,(7.5+15*i)*rad,70,[{v:.9,a:.01,d:60},s],1,4);
    }
    const m=6+2*c;
    b.span(T+2,T+152,(age,ink)=>{
      const f=T+2+age,p=boss(f),swing=tau/m*(1-clip(age/26))**2,wide=1.4*clip((age-41)/6)*clip((150-age)/18);
      for(let i=0;i<m;i++){
        const a=(i+(c%2?.5:0))*tau/m+(i%2?-swing:swing),x=p.x+30*cs(a),y=p.y+30*sn(a),pink=i%2===(c>1?1:0);
        ink(pink?147:142,x,y,250*cs(a),250*sn(a),clip(age/3)*(wide<.33?.8:1),Math.max(.14,wide));
        ink(pink?87:81,x,y,1,0,clip((age+1)/3)*clip((150-age)/8),.62);
      }
    });
  }
  return {visit:b.visit.bind(b),boss};
}

// No. 172–191、207、217–221
export const returns:Table=[[[172,173,174,175],crescent],[[176,177,178,179],rat],[[180,181,182,183],ox],[[184,185,186,187],tiger],[[188,189,190,191],daybreak],
  [[207],blind],[[217],deflation],[[218],reflecting],[[219],guignol],[[220],destiny],[[221],nirvana]];

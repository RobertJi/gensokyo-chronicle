import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Card,type Step} from '../shots.ts';

// 光学. Strings of beads leave Nitori upwards, turn half a circle on either
// side and fall as straight lines. Between volleys rings halt and split.
export function camouflage(no:number,end:number):Card{
  const b=new Barrage(end),hard=no>=29;
  const final=no===27?[56.25,78.75,101.25,123.75]:no===28?[45,67.5,90,112.5,135]
    :no===29?Array.from({length:11},(_,i)=>45+9*i):Array.from({length:11},(_,i)=>40+10*i);
  const seen=[[[0,96,63],[88,106,43],[163,106,34],[238,96,44]],[[0,96,62],[88,120,46],[163,96,38],[238,84,40]],
    [[0,96,64],[96,98,38],[172,102,50],[247,92,44]],[[0,96,63],[88,117,48],[163,106,42],[238,122,44]]][no-27];
  const boss=route(roam(no,seen,75,end,[70,122,34,56]),14);
  const bend=(side:number):Step[]=>Array.from({length:20},()=>({v:1.84,d:2,turn:side*9*rad}));
  for(let k=0;8+75*k<end;k++){
    const t=8+75*k;
    for(let s=10.5;s<66;s+=3.5){
      const p=boss(t+s);
      for(const side of [1,-1])for(const f of final){
        const a=side>0?(f-180)*rad:tau/2-(f-180)*rad;
        b.fire(t+s,p.x,p.y,a,131,[...bend(-side),{v:1.82}],.64);
      }
    }
    if(hard){
      // Cyan spheres halt, then dart off to both sides of their old course.
      const h=no===29,n=h?4:5;
      for(let i=0;i<n;i++){
        const at=(h?52:69)+75*k+6*i,q=boss(at),swing=h?65-12*i:46-5*i;
        const phase=(h?14:-1.6)+9*i;
        for(const s of [1,-1])for(let j=0;j<20;j++){
          const shot=b.fire(at,q.x,q.y,(phase+18*j)*rad,92,[{v:2.9,a:-2.9/30,d:30},{v:h?3.3:2.32,turn:s*swing*rad}]);
          if(s<0)shot.show=at+30;
        }
      }
    }else for(let i=0;i<3;i++){
      const at=80+75*k+6.6*i,q=boss(at);
      for(const s of [1,-1])for(let j=0;j<16;j++){
        const shot=b.fire(at,q.x,q.y,((no===28?2.5:16)+11.25*(i%2)+22.5*j)*rad,130,[{v:2.85,a:-2.85/30,d:30},{v:.9,turn:s*112.5*rad}],.8);
        if(s<0)shot.show=at+30;
      }
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 洪水 and 漂溺. Streams enter from both walls, row by row from the top, while
// Nitori throws large spheres at the gap that remains.
export function flood(no:number,end:number):Card{
  const b=new Barrage(end);
  const seen=no===31?[[0,96,62],[244,96,58]]:no===32?[[0,96,62],[128,143,59],[330,100,44]]
    :no===33?[[0,96,58],[140,66,34]]:[[0,96,62],[150,83,36],[350,112,44]];
  const boss=route(roam(no,seen,200,end,[62,130,34,60]),40);
  if(no<=32){
    const step=no===31?24:16,delay=no===31?10:8.5,rows=no===31?9:14,pass=no===31?160:1e6;
    for(let y=0;y<rows;y++){
      for(let t=no===31?-1:17;t<end;t+=10){
        const turn=Math.max(0,Math.floor((t-delay*y)/pass)),begin=turn*pass+delay*y;
        if(t<begin||t<0)continue;
        const h=(no===31?13:14)+step*y-8*(turn%2),left=y%2===1;
        b.fire(t,left?-9:201,h,left?0:tau/2,91,1.3);
      }
    }
  }else{
    // Headings swing 45° up and down. Lunatic sends both phases at once.
    const swing=(up:number):Step[]=>[...Array.from({length:10},(_,i)=>({v:1.3,d:3,turn:up*(i?4.5:2.2)*rad})),
      ...Array.from({length:3},(_,k)=>Array.from({length:20},()=>({v:1.3,d:3,turn:up*(k%2?4.5:-4.5)*rad}))).flat(),{v:1.3}];
    for(let y=0;y<14;y++){
      const left=y%2===0,h=16+16*y,from=10+10*y;
      for(let t=from%10;t<end;t+=10){
        if(t<from)continue;
        for(const up of no===34?[1,-1]:[left?1:-1])
          b.fire(t,left?-10:202,h,left?0:tau/2,91,swing(left?up:-up));
      }
    }
  }
  const [first,cycle,shots,ways]=no===31?[102,142,9,1]:no===32?[141,202,6,9]:no===33?[150,190,5,9]:[163,200,6,9];
  for(let c=0;first+c*cycle<end;c++)for(let i=0;i<shots;i++){
    const t=first+c*cycle+10.4*i,p=boss(t),a=toward(p,lane(t));
    for(let j=0;j<ways;j++)b.fire(t,p.x,p.y,a+(j-(ways-1)/2)*11.25*rad,91,2,1.6);
  }
  return {visit:b.visit.bind(b),boss};
}

// 水符. Water pours in from above at a slanting angle that sways to and fro.
// From Hard up it first gathers on a line and bursts out later.
export function falls(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*41),dam=no>=37;
  const [rate,t0,period]=[[.9,50,272],[1.45,50,272],[1.7,40,220],[2.2,42,265]][no-35];
  const boss=route(roam(no,[[0,96,62],[130,112,50],[190,126,34]],64,end,[66,126,32,58]),40);
  for(let i=0;24+i/rate<end;i++){
    const t=24+i/rate,a=(90+45*cs(tau*(t-t0)/period)+r.span(-9,9))*rad,x=r.span(-60,252);
    const v=dam?r.span(1.3,2.7):r.span(1.42,1.86);
    b.fire(t,x,-6,a,91,dam?[{v:2.9,a:-2.9/44,d:44},{v:0,d:r.span(42,54)},{v:0,a:.2,d:v*5},{v}]:v,1,0,dam?600:260);
  }
  return {visit:b.visit.bind(b),boss};
}

// 河童「お化けキューカンバー」 and 「のびーるアーム」. Two lights circle Nitori
// from opposite sides. Each stop throws a beam along the same turning bearing.
export function arms(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*5);
  const gap=[11,5,3.6][no-39],speed=[1.95,2.2,2.4][no-39],long=[66,86,120][no-39],cycle=104;
  const seen=[[[0,66,46],[110,58,42],[164,92,40]],[[0,106,42],[164,140,38]],[[0,98,62],[90,140,56],[164,88,40]]][no-39];
  const boss=route(roam(no,seen,cycle,end,[62,132,38,60]),no===41?80:50);
  for(let k=0;56+k*cycle<end;k++){
    const t=56+k*cycle;
    for(let s=0;s<cycle-6;s+=gap){
      const p=boss(t+s),th=(-90-speed*s)*rad,a=th-tau/4,u=cs(a),v=sn(a);
      for(const side of [1,-1]){
        const x=p.x+side*30*cs(th),y=p.y+side*30*sn(th);
        b.span(t+s,t+s+34,(age,ink)=>ink(86,x,y,0,0,.95*clip(age/3)*clip((34-age)/8),.5));
        b.span(t+s,t+s+260,(age,ink)=>{
          const head=2.7*age,tail=Math.max(0,head-long);
          if(tail<250)ink(141,x+tail*u,y+tail*v,(head-tail)*u,(head-tail)*v,1,.7*clip(age/4));
        });
      }
    }
    const at=t+96,q=boss(at),n=[22,26,30][no-39];
    for(let i=0;i<2;i++)b.ring(at+2*i,q.x,q.y,n,r()*tau,11,2.2-.45*i);
  }
  return {visit:b.visit.bind(b),boss};
}

// 河童「スピン・ザ・セファリックプレート」. Three plates of 56 leaves stop round the
// spot they were thrown from and then spin off, one way and the other.
export function plates(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no);
  const boss=route(roam(no,[[0,96,64],[128,62,56],[206,30,58],[283,62,46]],77,end,[34,150,40,64],46),46);
  for(let k=0;53+77*k<end;k++){
    const t=53+77*k,side=k%2?-1:1;
    [4,3.5,3].forEach((v,i)=>{
      const at=t+5*i,p=boss(at),rest=75-5*i-31;
      const spin:Step[]=Array.from({length:12},(_,j)=>({v:.02*8*j,a:.02,d:8,turn:side*(j?7.6:24)*rad}));
      b.ring(at,p.x,p.y,56,0,13,[{v,a:-v/31,d:31},{v:0,d:rest},...spin,{v:1.95}]);
    });
  }
  for(let i=0;118+1.6*i<end;i++){
    const t=118+1.6*i,p=boss(t),a=toward(p,lane(t))+r.span(-.2,.2);
    b.fire(t,p.x,p.y,a,72,r.span(.95,1.35));
  }
  return {visit:b.visit.bind(b),boss};
}

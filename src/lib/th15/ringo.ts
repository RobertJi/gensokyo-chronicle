import {type Ink,clip,dot,ease,tau,rad,edge} from '../th12/field.ts';

const berries=[
 [96,64,82,71,69,64,58,61,72,64,85,59,98,64,111,71,98,65,85,68],
 [96,64,83,71,69,76,58,77,72,73,86,69,99,76,114,72,102,64,88,71],
 [96,64,110,67,124,70,115,64,102,58,88,63,74,69,86,75,100,70,113,63],
 [96,64,81,64,69,55,76,62,89,67,104,64,116,57,102,62,87,59,73,62]
];
function move(path:number[],phase:number){
  const j=2*Math.floor(phase),v=ease((phase-j/2-.51)/.31);
  return {x:path[j]+v*(path[j+2]-path[j]),y:path[j+1]+v*(path[j+3]-path[j+1])};
}
export function ringoAt(no:number,f:number,data:Uint16Array){
  if(no<=14)return move(berries[no-11],f/100);
  if(no<=18)return impactAt(no,f);
  return moonAt(no,f);
}
// First radial train. Delay, interval, azimuth, initial speed, duration
// of deceleration, terminal speed, radial speed step and launch lag.
const berryTrain=[
  [.48,1.535,90.04,2.574,42.35,2.008,.0106,.158],
  [-.17,.561,90.17,3.053,39.43,2.104,.0121,.223],
  [-.40,.556,90.43,3.007,40.1,2.108,.0126,.226],
  [.25,.570,.19,3.054,37.94,2.122,.0118,.211]
];
function berry(no:number,f:number,ink:Ink,data:Uint16Array){
  const ways=[4,4,8,10][no-11];
  for(let k=Math.max(0,Math.floor((f-254)/100));k<=f/100;k++){
    const t=f-100*k,p=move(berries[no-11],k),y=p.y-4;
    const [delay,dt,start,initial,duration,terminal,dv,lag]=berryTrain[no-11];
    for(let i=0;i<(no===11?32:66);i++){
      // Trailing beads accelerate out of the knot, then settle on
      // the same terminal speed as the preceding beads.
      const tau0=t-delay-dt*i;
      const age=tau0-lag*i*(1-ease(tau0/56));
      if(age<0)break;
      const v=initial-dv*i;
      const q=Math.min(duration,age),s=v+(terminal-v)*q/duration;
      const r=q*(v+s)/2+terminal*(age-q);
      if(r>238)continue;
      const alpha=clip(age/5);
      const phi=rad*(start+(no===11?45.496:45.473)*i-1.0028*i*i+13*k);
      for(let j=0;j<ways;j++){
        const a=phi+tau*j/ways,c=Math.cos(a),b=Math.sin(a);
        dot(ink,28,1+k*1500+i*10+j,p.x+r*c,y+r*b,s*c,s*b,alpha);
      }
    }
    const age=t-4;
    if(age<=0)continue;
    const q=Math.min(1,age/80),u=q*(2-q);
    const down=age<80?age*age/160:age-40;
    for(let i=0;i<data.length;i+=2){
      const dx=data[i]+.5-96,dy=data[i+1]+.5-176-30;
      dot(ink,25,30000+300*k+i,p.x+dx*u,y+dy*u+down,dx*(1-q)/40,dy*(1-q)/40+q,clip(age/11));
    }
  }
}
export function ringo(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=14)return berry(no,f,ink,data);
  if(no<=18)return impact(no,f,ink,data);
  return moon(no,f,ink,data);
}

const dango=[
  {angle:55.2,speed:1.5,delay:72.4,ways:3,rings:2,period:137,path:[96,64,102,65,109,68,102,64,95,58,88,60,82,64,89,68]},
  {angle:-38.5,speed:2,delay:100.4,ways:3,rings:6,period:165,path:[96,64,89,64,96,60,102,63,97,68,90,64,96,58]},
  {angle:-35.8,speed:1.5,delay:106,ways:5,rings:8,period:170,path:[96,64,101,59,108,61,101,65,94,68,87,62,93,58]},
  {angle:-62.5,speed:2.1,delay:114.6,ways:5,rings:10,period:181,path:[96,64,103,63,109,59,103,64,96,67,89,65,96,69]}
];
function impactAt(no:number,f:number){
  const {path,period}=dango[no-15],k=Math.max(0,Math.floor(f/period));
  const w=ease((f-(k+1)*period+13)/12);
  return {x:path[2*k]*(1-w)+path[2*k+2]*w,y:path[2*k+1]*(1-w)+path[2*k+3]*w};
}

type RingDot={x:number,y:number,u:number,v:number,shift:number,bump:number,carrier:number,side:number};
function prepare(no:number,k:number){
  const {angle,speed,delay,ways,rings,period}=dango[no-15];
  const p=impactAt(no,k*period);
  const shots=Array.from({length:ways},(_,i)=>{
    const a=(angle+45*i+[0,-15,10,-6,4,12,-11][k])*rad;
    const u=speed*Math.cos(a),v=speed*Math.sin(a),travel=edge(p.x,p.y,a)/speed;
    return {a,u,v,travel,endX:p.x+u*travel,endY:p.y+v*travel};
  });
  const points:RingDot[]=[];
  for(let layer=0;layer<rings;layer++){
    // Pairs of close rings: not a solid disc. Test a possible meeting in
    // the relative frame of each carrier just once, before animation.
    const shift=layer*(no<17?7:6)+(no>=17?layer%2:0);
    for(let j=0;j<140;j++){
      const phi=(j+.5*(layer%2))*tau/140;
      const u=.59*Math.cos(phi),v=.59*Math.sin(phi);
      let carrier=-1,bump=0,side=0;
      for(let b=0;b<shots.length;b++){
        const s=shots[b],dx=u*(delay-shift),dy=v*(delay-shift)-4;
        const qx=s.u-u,qy=s.v-v;
        const dt=(dx*qx+dy*qy)/(qx*qx+qy*qy);
        if(dt<0||dt>=s.travel)continue;
        const d=(dy*qx-dx*qy)/Math.hypot(qx,qy);
        if(Math.abs(d)>10.7)continue;
        carrier=b;bump=dt;side=d;break;
      }
      points.push({x:p.x,y:p.y-4,u,v,shift,bump,carrier,side});
    }
  }
  return {p,shots,points};
}
const rings=new Map<number,ReturnType<typeof prepare>>();
function impact(no:number,f:number,ink:Ink,data:Uint16Array){
  const {delay,period}=dango[no-15];
  for(let k=Math.max(0,Math.floor((f-575)/period));k<=Math.floor(f/period);k++){
    const t=f-period*k,key=1+10000*k,code=no*10+k;
    if(!rings.has(code))rings.set(code,prepare(no,k));
    const {p,points,shots}=rings.get(code)!;
    const age=t-delay;
    for(let i=0;i<points.length;i++){
      const d=points[i],a=t-d.shift;
      if(a<=0)continue;
      let x=d.x+a*d.u,y=d.y+a*d.v,alpha=clip(a/9);
      if(d.carrier>=0&&age>d.bump-16){
        const s=shots[d.carrier];
        const q=ease((age-d.bump+16)/17);
        const phi=s.a+d.side*.115;
        x+=q*(p.x+age*s.u+10*Math.cos(phi)-x);
        y+=q*(p.y+age*s.v+10*Math.sin(phi)-y);
        alpha*=clip((s.travel-age+2)/7);
      }
      dot(ink,28,key+i,x,y,d.u,d.v,alpha);
    }
    let offset=0;
    for(let j=0;j<shots.length;j++){
      const s=shots[j],after=age-s.travel;
      dot(ink,68,key+2000+j,p.x+age*s.u,p.y+age*s.v,s.u,s.v,clip(age/6)*clip((3-after)/5));
      const n=data[offset++];
      for(let i=0;i<n;i++){
        const u=(data[offset++]-4096)/2000,v=(data[offset++]-4096)/2000;
        if(after>0)dot(ink,116,key+3000+j*300+i,s.endX+u*after,s.endY+v*after,u,v,clip(after/5));
      }
    }
  }
}

const moonPath=[
 [96,72,89,68,82,72,89,75,96,70,103,73],
 [96,72,89,73,96,70,103,74,110,71,103,68],
 [96,72,103,72,110,69,103,73,96,70,89,75],
 [96,72,88,70,81,73,88,76,95,73,102,69]
];
function moonAt(no:number,f:number){
  const period=no===22?230:210,k=Math.floor(f/period),path=moonPath[no-19];
  const w=ease((f-k*period-150)/25);
  return {x:path[2*k]*(1-w)+path[2*k+2]*w,y:path[2*k+1]*(1-w)+path[2*k+3]*w};
}
function moon(no:number,f:number,ink:Ink,data:Uint16Array){
  const period=no===22?230:210,beads=[16,16,20,18][no-19];
  for(let k=0;k<=Math.floor(f/period);k++){
    const t=f-k*period;
    if(t>720)continue;
    const p=moonAt(no,k*period);
    const size=ease(t/12),v0=t-19;
    const q=clip((v0< -3?0:v0>3?v0:(v0+3)**2/12)/31);
    const r=(no===22?82.65:66.2)*q*(2-q);
    const age=t-50,travel=age< -2?0:age>2?age:(age+2)**2/8;
    let i=0;
    for(let j=0;j<9;j++){
      const a=(40*j-10)*rad;
      for(let l=0;l<7;l+=no===19?2:1){
        const b=tau*l/7-Math.PI/2;
        const x=p.x+r*Math.cos(a)+size*16.15*Math.cos(b);
        const y=p.y+r*Math.sin(a)+size*16.15*Math.sin(b);
        const id=no===22?[5,6,7,1,2,3,4][l]:28;
        for(let m=0;m<beads;m++,i++){
          const phi=m*tau/beads,speed=data[i]*.001;
          const u=speed*Math.cos(phi*2),v=speed*Math.sin(phi*2);
          dot(ink,id,1+2000*k+i,x+9.5*size*Math.cos(phi)+u*travel,
            y+9.5*size*Math.sin(phi)+v*travel,u,v,clip(t/8));
        }
      }
    }
  }
}

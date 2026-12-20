import {type Ink,ease,dot,rad,tau,clip,random} from '../th12/field.ts';

// The fans leave the playfield. A side and the ceiling can both
// reflect the same ray before its return. Keep the clock running outside.
const fans=[
  [[27,-.61],[38,1.79]],[[16,-1.42],[27,1.2],[38,.08]],
  [[20,.28],[35,.25],[50,-1.14],[65,.67]],
  [[16,.52],[31,.66],[46,-.77],[61,1.53],[76,.4]]
];
function mountain(n:number,f:number,ink:Ink){
  const d=n-15,high=n>=17;
  const dt=[45,45,30,20][d],period=[260,260,230,190][d];
  const top=high?160:120,step=high?4:6;
  const speed=high?2.2:1.6;
  f=f*[1,.995,.998,1][d]+[.15,-.39,.24,-.35][d];
  if(n===16)f-=1.35*clip((f-221)/36);
  for(let g=0;g*period<=f;g++){
    for(let j=0;j<fans[d].length;j++){
      const h=f-period*g-j*dt;
      if(h<0||h>510)continue;
      const [count,offset]=fans[d][j];
      const phase=g===0?offset:(random(102*g+j)-.5)*3;
      for(let i=0;i<count;i++){
        const a=rad*(phase+(i-(count-1)/2)*step-90),u=Math.cos(a),v=Math.sin(a);
        const side=160/Math.abs(u),up=v<0?-top/v:Infinity,contact=Math.min(side,up);
        const age=h-contact/1.4;
        const r=contact+(age<0?age*1.4:(age+(high?.82:1.18))*speed);
        const x=96.25+(r>side?2*side-r:r)*u,y=72.25+(r>up?2*up-r:r)*v;
        const vel=age<0?1.4:speed;
        dot(ink,age<0?45:high?13:15,1+1000*g+100*j+i,x,y,(r>side?-1:1)*vel*u,(r>up?-1:1)*vel*v,clip(h/5));
      }
    }
  }
}

export function kyoukoAt(n:number,f:number,data:Uint16Array){
  if(n>=27&&n<=30)return speaker(n,cryTime(n,f));
  if((n>=23&&n<=26)||n===121){
    const {moves,rate}=longEcho(n);
    const i=Math.floor(f*rate/211)%moves.length,h=f*rate%211;
    const [x,y,p,q]=moves[i],[u,v]=moves[(i+1)%moves.length];
    const a=ease((h-98)/46),b=ease((h-151)/46);
    return {x:x+(p-x)*a+(u-p)*b,y:y+16+(q-y-16)*a+(v+16-q)*b};
  }
  return {x:96.25,y:72.25};
}
export function kyouko(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n<=18)return mountain(n,f,ink);
  if(n<=22)return resonance(n,f,ink,data);
  if(n<=26||n===121)return distanceEcho(n,f,ink);
  return cry(n,f,ink,data);
}

// Power Resonance. Each side of the rectangle is a moving mirror.
// Solve the interception times independently on the two axes.
const bearings=[
  [[2.2,2.05],[7.31,3.62]],[[4.36,5.64],[7.07,5.07]],
  [[7.85,3.67,6.92,3.99,4.89],[6.93,6.7,4.79,3.74,4.01]],
  [[4.13,2.15,2.24,6.46,3.41,4.82,5.41],[6.32,4.78,5.72,2.47,5.47,7.75,2.48]]
];
function mirror(origin:number,speed:number,radius:number,rate:number){
  let p=origin,v=speed;
  const hits:number[]=[];
  for(let k=0;k<6;k++){
    const t=(radius-Math.sign(v)*p)/(Math.abs(v)+rate);
    if(t>155.5)break;
    hits.push(t);p+=2*t*v;v=-v;
  }
  return {hits,v};
}
function pulses(d:number,group:number){
  const result=[],count=[10,14,18,18][d],angles=bearings[d][group];
  for(let j=0;j<angles.length;j++){
    const start=j*15-.25*Math.pow(j,.6),speed=1.2+.3*j;
    for(let i=0;i<count;i++){
      const a=((9-count*.5+i)*10+angles[j])*rad;
      const u=speed*Math.cos(a),v=speed*Math.sin(a);
      const x=mirror(-u*start,u,58.75,.175),y=mirror(-40-v*start,v,50.62,.1375);
      result.push({u,v,speed,start,x,y});
    }
  }
  return result;
}
const groups=bearings.map((_,d)=>[pulses(d,0),pulses(d,1)]);
function soft(t:number){
  return t< -3.4?0:t>=3.4?t:(t+3.4)**2/13.6;
}
function fold(q:number,start:number,t:number,hits:number[]){
  let r=t-start;
  for(let i=0;i<hits.length;i++)r+=(i%2?2:-2)*soft(t-hits[i]);
  return q*r;
}
function echoClock(n:number,f:number){
  return (f*[1,.991,.993,1][n-19]-[9.5,9.6,9.5,9][n-19]);
}
export function chamber(n:number,f:number){
  const h=(echoClock(n,f)+10)%200;
  return {w:64-.175*h,h:56-.1375*h,a:clip(h/20)*clip((167-h)/5)};
}
function resonance(n:number,f:number,ink:Ink,data:Uint16Array){
  const d=n-19,t=echoClock(n,f);
  for(let g=0;g*200<t;g++){
    const h=t-g*200,age=h-155.5;
    if(age>158)continue;
    const rows=groups[d][g%2];
    for(let i=0;i<rows.length;i++){
      const p=rows[i],key=g*500+i+1;
      if(h<=p.start)continue;
      const {u,v,x,y,start,speed}=p;
      const e=soft(age),s=Math.min(62,e);
      const distance=(speed-[.9,.95,.35,-.1][d])*e+.03*s*(e-.5*s);
      const at=h-e,scale=distance/speed;
      const offset=2*((g%2)*rows.length+i),weight=clip((age+36)/33)/256;
      const a=(data[offset]-2048)*weight+96.25+fold(u,start,at,x.hits)+x.v*scale;
      const b=(data[offset+1]-2048)*weight+72.25+fold(v,start,at,y.hits)+y.v*scale;
      const dx=fold(u,start,at+.25,x.hits)-fold(u,start,at-.25,x.hits);
      const dy=fold(v,start,at+.25,y.hits)-fold(v,start,at-.25,y.hits);
      const bright=clip((age+1)/8);
      dot(ink,45,key,a,b,dx*2,dy*2,clip((h-start)/6)*(1-bright));
      dot(ink,15,key+200,a,b,x.v,y.v,bright*clip((158-age)/8));
    }
  }
}

// The three fronts have the same launch speed. The virtual path to each
// wall depends on the point where Kyouko stopped, even during her next move.
const trips=[
  [[96.25,56.25,123,53,-3.41,3.35,-.39],[89.75,35.75,120,67,.96,1.87,-.44],[148.25,63.25,119,61,1.24,-1.28,.64]],
  [[96,56.25,128,74,.83,2.97,2.12],[157.75,46,124,54,2.1,1.77,-.18],[151,29,117,42,-1,2,1]],
  [[96.25,56.25,126,71,-1.67,1.39,.01],[97.5,44.75,64,56,1.61,-1.15,.08],[34.75,32.5,67,50,-.91,.74,-1.3]],
  [[96.25,56.25,70,73,.31,1.16,-.29],[95.75,55,125,49,-.04,-.78,-1.69],[143,31,121,47,-.8,1,.1]],
  [[96.5,56.25,68,62,1.14,-1.45,.76],[34.75,33.25,65,57,-1.62,-2.3,1.39],[36,35,68,63,1.62,-1.2,-1.4]]
];
function longEcho(n:number){
  const d=n===121?4:n-23;
  return {d,moves:trips[d],rate:[1,.986,.997,1,1][d]};
}
function distanceEcho(n:number,f:number,ink:Ink){
  const {d,moves,rate}=longEcho(n),step=[11.2,7,3.5,3.5,5][d];
  const count=[24,36,72,72,72][d];
  f=f*rate+(n===24?.32:.22);
  for(let g=0;g*211<f;g++){
    const [x,y,,,a,b,c]=moves[g%moves.length];
    for(let j=0;j<3;j++){
      const h=f-211*g-j*30;
      if(h<=0||h>620)continue;
      const phase=[a,b,c][j];
      const id=d>=3||j===2?135:d===2?67:j===1?65:5;
      for(let i=0;i<count;i++){
        const angle=(phase+step*(i-count/2+(phase<0?1:0))-90)*rad;
        const u=Math.cos(angle),v=Math.sin(angle);
        const side=(u>0?352-x:x+160)/Math.abs(u);
        const wall=v<0?-(y+144)/v:d===4?(368-y)/v:Infinity;
        const contact=Math.min(side,wall),age=h-contact/2.8;
        const r=contact+(age<0?age*2.8:(age+1)*1.8);
        const xx=x+(r>side?2*side-r:r)*u,yy=y+(r>wall?2*wall-r:r)*v;
        dot(ink,age<0?45:id,1000*g+100*j+i+1,xx,yy,r>side?-u:u,r>wall?-v:v,clip(h/5));
      }
    }
  }
}

const shout=[
  {clock:1,source:[[96.25,80.25,100,144],[76.7,80,114,133],[96,79,57,134]],
    angles:[94,140.3,163.9,10.5,54.8,110.7,-64.9,120.2,29.6,71.1,141.7,6.5,12.1,-78.8,47.5,91.6,86.6,-149.5,84,162,32,66,
      -53,36,-59,111,-107,138,141,0,170,-56,72,17,113,98,107,-97,-34,74,25,-85,84,53]},
  {clock:.987,source:[[96.25,80.25,122,139],[76.5,77,55,140],[96,75,124,130]],
    angles:[-45.5,135.5,158.2,170.7,-79.9,109.7,-178.4,84.2,-87.6,119,11.3,6.4,77.3,49.4,-39.1,80.3,-19,-158,174,-110,-46,116,
      -172,-81.5,68,-123.5,-93,168.5,-36,132,101,153,120.5,120.5,134.5,-150,-6,-82.5,65.5,169,-179,100]},
  {clock:.997,source:[[96.25,80.25,97,144],[114.8,74.5,75,127],[98,64,133,118]],
    angles:[-5.47,-5.35,.34,2.8,4.76,-4.3,3.8,-3.3,-3,5,-5.6,-1.9,4]},
  {clock:1,source:[[96.25,80.25,132,29],[77.2,75.8,55,132],[96,74,125,132]],
    angles:[4.07,2.15,6.82,-1.31,-2.04,-5.98,-.67,7.28,6.63,-1.07,-6.9,2.5,7,3.6,-10.7,10.3,-3.4,-9.4,-10.2,2.4,-3.5,4,7.2,-2.2,4.2,7]}
];
function cryTime(n:number,f:number){
  // The normal clip slows briefly during the first release.
  return f*shout[n-27].clock+(n===28?.35-5.2*ease((f-146)/45):.2);
}
function speaker(n:number,t:number){
  const a=shout[n-27].source,i=Math.floor(t/200)%a.length;
  const [x,y]=a[i],[u,v]=a[(i+1)%a.length],r=ease((t%200-155)/28);
  return {x:x+(u-x)*r,y:y+(v-y)*r};
}
function circle(n:number,t:number){
  const a=shout[n-27].source,h=t%200;
  const [x,y,u,v]=a[Math.floor(t/200)%a.length],r=ease((h-(n===30?3:5))/155);
  return {x:x+(u-x)*r,y:y+(v-y)*r,r:131.5-.65*h,a:clip((h-4)/9)*clip((161-h)/5)};
}
export function voice(n:number,f:number){
  return circle(n,cryTime(n,f));
}
type Impact={t:number,u:number,v:number};
type Shard={t:number,x:number,y:number,u:number,v:number,hits:Impact[],end:number};
const bank=new Map<number,Shard[]>();
function soundPaths(n:number,data:Uint16Array){
  const list:Shard[]=[],count=[1,3,32,32][n-27];
  const {angles}=shout[n-27];
  const step=[9,9,30,15][n-27];
  const shell=Array.from({length:1700},(_,i)=>circle(n,i*.5));
  for(let j=0;j*step<828;j++){
    const start=j*step,{x,y}=speaker(n,start);
    const phi=angles[j%angles.length];
    for(let k=0;k<count;k++){
      const p=(count*j+k)*2,fit=n<29&&p+1<data.length;
      const gap=fit?data[p+1]/1000:[4,3.5,3.5,4][n-27];
      const deg=phi+(fit?data[p]/1000-6:0)+(n===28?(k-1)*15:n===30?(k%16)*22.5-(k>=16?7.5:0):k*11.25);
      const speed=n<29?1.8:n===29?2.3:k<16?2.68:1.93;
      let u=speed*Math.cos(deg*rad),v=speed*Math.sin(deg*rad),px=x,py=y;
      const shard:Shard={t:start,x,y,u,v,hits:[],end:860};
      let inside=false;
      for(let i=start*2+1;i<shell.length;i++){
        px+=.5*u;py+=.5*v;
        const b=shell[i],t=i*.5;
        if(px< -36||px>228||py< -36||py>260){shard.end=t;break}
        if(t%200<4||t%200>=159.5){inside=false;continue}
        const dx=px-b.x,dy=py-b.y,r=Math.hypot(dx,dy);
        if(r<b.r-gap-(n>=29?.025*(t%200):0)){inside=true;continue}
        if(!inside)continue;
        const q=2*(u*dx+v*dy)/(r*r);
        if(q>0){
          shard.hits.push({t,u:-q*dx,v:-q*dy});
          u-=q*dx;v-=q*dy;
        }
        inside=false;
      }
      list.push(shard);
    }
  }
  return list;
}
// Smooth around the point of contact without changing the outgoing ray.
// A bullet can enter a later circle after the first one has burst.
function cry(n:number,f:number,ink:Ink,data:Uint16Array){
  let rows=bank.get(n);
  if(!rows){rows=soundPaths(n,data);bank.set(n,rows)}
  const t=cryTime(n,f);
  for(let i=0;i<rows.length;i++){
    const p=rows[i],h=t-p.t;
    if(h<=0)break;
    if(t>=p.end)continue;
    let x=p.x+h*p.u,y=p.y+h*p.v,u=p.u,v=p.v;
    for(const a of p.hits){
      const d=t-a.t;
      if(d<=-3.4)break;
      const s=soft(d),w=clip(.5+d/6.8);
      x+=s*a.u;y+=s*a.v;u+=w*a.u;v+=w*a.v;
    }
    dot(ink,n<29?45:47,i+1,x,y,u,v,clip(h/5));
  }
}

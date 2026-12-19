import { flights } from './keine.mjs';
import { calibrateWatches } from './watches.mjs';
import { springCentres } from '../../src/lib/th08/kaguya.ts';
import { memoryCentres } from '../../src/lib/th08/eirin.ts';

const mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
const norm=(a,b=2*Math.PI)=>(a%b+b)%b;
const short=(x)=>Math.round(128*(x+128));
const vector=(x)=>32768+Math.round(4096*x);
const clock=x=>Math.round((x+90)*16);
function straight(points){
  return points.sort((a,b)=>a.t-b.t).flatMap(({t,id,x,y,u,v})=>[clock(t),id,short(x),short(y),vector(u),vector(v)]);
}

function scatter(data,shots){
  const result=[],galaxy=data.part===40;
  for(const p of shots.sort((a,b)=>b.matched-a.matched)){
    if(p.matched<12||Math.abs(Math.hypot(p.u,p.v)-3)>.09)continue;
    const {u,v}=p;
    // Rewind to the nearest ring of launch points. Only use the return
    // to the rim if it precedes the first visible observation.
    let best=Infinity,delay=1;
    for(let back=0;back<20;back+=.5){
      const t=p.first-back,local=galaxy?(t-90)%152:(t-109)%211;
      const a=Math.max(0,Math.min(1,(local-(galaxy?3:99))/82));
      const x=148-66*a,y=180-115*a;
      const r=Math.hypot(p.x-u*back-x,p.y-v*back-y);
      const error=Math.abs(r-40)+back*.55;
      if(error<best){best=error;delay=back;}
    }
    const t=p.first-delay,x=p.x-delay*u,y=p.y-delay*v;
    if(result.some(b=>Math.abs(t-b.t)<65 && Math.abs(u-b.u)+Math.abs(v-b.v)<.085 &&
      Math.hypot(b.x+b.u*(t-b.t)-x,b.y+b.v*(t-b.t)-y)<2))continue;
    result.push({t,x,y,u,v,id:17});
  }
  return straight(result);
}

function memory(data,shots){
  const rank=data.no%4,src=memoryCentres[rank];
  const speed=[1.4,1.4,1.8,2][rank],out=[];
  for(const p of shots){
    if(Math.abs(Math.hypot(p.u,p.v)-speed)>.06 || p.matched<13)continue;
    const u=p.u,v=p.v;
    let best=7,chosen;
    for(let i=0;i<src.length;i++){
      const [x,y]=src[i],dx=p.x-x,dy=p.y-y;
      const dt=(u*dx+v*dy)/(u*u+v*v),t=p.first-dt;
      const gap=Math.abs(dx*v-dy*u)/speed;
      if(gap<best && t>=i*113-10 && t<=i*113+105 && dt>=-2){
        best=gap;chosen={t,id:17,x:p.x-u*dt,y:p.y-v*dt,u,v};
      }
    }
    if(chosen)out.push(chosen);
  }
  return straight(out);
}

// Aggregate the stationary blue seeds over the interior of each
// generation. Faster overlaid arcs cannot vote twice in one frame.
function life(data){
  const seeds=[];
  // Three 30-frame generations followed by a 40-frame gap.
  for(let start=26;start<data.n;start+=130)for(let g=0;g<3;g++){
    const t=start+g*30;
    if(t>=data.n-9)break;
    const group=[];
    for(let f=t+3;f<Math.min(data.n,t+27);f++){
      for(const p of data.frames[f].pixels){
        if(p.b-p.r<26||p.w<145||p.y<45||p.y>216)continue;
        const q=group.find(a=>Math.abs(a.x-p.x)<2.3&&Math.abs(a.y-p.y)<2.3);
        if(!q)group.push({x:p.x,y:p.y,n:1,f});
        else if(q.f!==f){
          q.x+=(p.x-q.x)/++q.n;q.y+=(p.y-q.y)/q.n;q.f=f;
        }
      }
    }
    for(const q of group)if(q.n>=7){
      const existing=seeds.find(c=>c.end===t && Math.hypot(c.x-q.x,c.y-q.y)<2.2);
      if(existing)existing.end=t+30;
      else seeds.push({start:t,end:t+30,x:q.x,y:q.y});
    }
  }
  return seeds.flatMap(c=>[c.start,c.end-c.start,short(c.x),short(c.y)]);
}

// Every strand of Apollo has 16 rotational copies. Estimate the passage
// through the centre plane and signed impact parameter of each one, then
// fold its angle into a single sector. This also recovers occluded copies.
function apollo(data,shots){
  const n=data.no%4,groups=[];
  for(const p of shots.sort((a,b)=>b.matched-a.matched)){
    const speed=Math.hypot(p.u,p.v);
    if(p.first>235||p.matched<14||speed<1.13||speed>1.56)continue;
    const x=p.x-96,y=p.y-64.2,angle=Math.atan2(p.v,p.u);
    const d=(x*p.v-y*p.u)/speed,t=p.first-(x*p.u+y*p.v)/speed**2;
    const a=norm(angle,Math.PI/8);
    const fast=speed>1.3;
    if(t<95||t>200||Math.abs(d)>108)continue;
    let g=groups.find(q=>q.fast===fast && Math.abs(q.d-d)<2.3 && Math.abs(q.t-t)<2.1 && Math.cos(16*(q.a-a))>.78);
    if(!g){g={d,t,a,fast,list:[]};groups.push(g);}
    g.list.push({t,d,a,red:p.red});
  }
  const out=[];
  for(const g of groups){
    if(g.list.length<4)continue;
    const speed=g.fast?(n===2?1.4:1.5):1.2;
    const t=mid(g.list.map(p=>p.t)),d=mid(g.list.map(p=>p.d));
    const a=mid(g.list.map(p=>g.a+norm(p.a-g.a+Math.PI/16,Math.PI/8)-Math.PI/16));
    const red=g.fast || n<2 && mid(g.list.map(p=>p.red))>-8;
    out.push(Math.round(t*64),short(d),Math.round(norm(a,Math.PI/8)*32000),Math.round(100*speed),red?15:10);
  }
  return out;
}

function burial(data,shots){
  const out=[];
  for(const p of shots){
    if(p.first<155||p.matched<12)continue;
    const speed=Math.hypot(p.u,p.v);
    if(speed<.47 || speed>3.6)continue;
    out.push({t:p.first-2,id:p.red>0?105:100,x:p.x-2*p.u,y:p.y-2*p.v,u:p.u,v:p.v});
  }
  const fixed=[];
  for(const p of data.frames[139].pixels){
    if(p.y<58||fixed.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<7))continue;
    let t=139;
    const near=f=>data.frames[f].pixels.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<2.6);
    if(!near(137)||!near(141))continue;
    while(t>=3 && (near(t-1)||near(t-2)||near(t-3)))t--;
    fixed.push({x:p.x,y:p.y,t});
  }
  return [fixed.length*3,...fixed.flatMap(p=>[short(p.x),short(p.y),p.t]),...straight(out)];
}

function medicine(data,shots){
  const out=[];
  for(const p of shots){
    const {x,y,u,v}=p,speed=Math.hypot(u,v),dx=x-96,dy=y-112.25;
    const back=(dx*u+dy*v)/speed**2,t=p.first-back;
    if(Math.abs(dx*v-dy*u)>speed*2.3 || speed<.62||t<22||t>318||back<0)continue;
    if(out.some(q=>Math.abs(q.t-t)<4 && Math.abs(q.u-u)+Math.abs(q.v-v)<.06))continue;
    out.push({t,x:x-back*u,y:y-back*v,u,v,id:19});
  }
  return straight(out);
}

// Cluster finite ridges in oriented line coordinates, so refitting the
// clipped ends of a laser never turns it into a succession of new beams.
function optical(data,geo){
  const stone=data.part===42,n=data.no%4;
  const starts=n===3?[43,143,233,323,413]:[44,144,259,374];
  const tracks=[];
  for(let f=0;f<geo.length;f++)for(const [x,y,theta,len] of geo[f][0]){
    const pulse=stone?starts.findIndex(t=>t<=f && f<t+81):0;
    if(pulse<0)continue;
    let u=Math.cos(theta),v=Math.sin(theta);
    const dx=x+len*u/2-96,dy=y+len*v/2-64;
    if(dx*u+dy*v<0){u=-u;v=-v;}
    const h=dx*v-dy*u;
    if(stone && (Math.abs(h)>38 || v<-.3))continue;
    const d=u*dx+v*dy;
    let found,score=6;
    for(let i=tracks.length-1;i>=0;i--){
      const z=tracks[i];
      if(z.pulse!==pulse||f-z.last>(stone?55:5)||u*z.u+v*z.v<.994)continue;
      const cost=Math.abs(z.h-h)*.45+Math.abs(z.u*v-z.v*u)*64;
      if(cost<score){score=cost;found=z;}
    }
    if(!found){
      found={u,v,h,pulse,last:f,points:[]};tracks.push(found);
    }
    if(found.points.at(-1)?.f===f)continue;
    found.points.push({u,v,h,f,lo:d-len/2,hi:d+len/2});found.last=f;
    const w=1/found.points.length;
    found.h+=(h-found.h)*w;found.u+=(u-found.u)*w;found.v+=(v-found.v)*w;
  }
  const out=[];
  for(const {points:p,pulse,u,v,h} of tracks.sort((a,b)=>b.points.length-a.points.length)){
    if(p.length<(stone?7:n===0?2:3))continue;
    const start=stone?starts[pulse]:p[0].f;
    const end=stone?start+81:p.at(-1).f;
    const a=norm(Math.atan2(v,u));
    const dist=stone?Math.min(63,Math.max(26,mid(p.map(x=>x.lo))-6)):Math.max(5,mid(p.map(x=>x.lo))-(end-start)*.45);
    if(out.some(q=>Math.abs(q.start-start)<25&&Math.cos(q.a-a)>.9988&&Math.abs(q.h-h)<6))continue;
    if(stone && out.filter(q=>q.start===start).length>=18)continue;
    out.push({start,end,a,h,dist});
  }
  return out.sort((a,b)=>a.start-b.start).flatMap(p=>[p.start,p.end,Math.round(p.a*10000),short(p.h),short(p.dist)]);
}

function colours(data,p){
  let r=0,g=0,b=0;
  for(let i=p.first;i<=p.last;i+=3){
    const x=p.x+p.u*(i-p.first),y=p.y+p.v*(i-p.first);
    for(const q of data.frames[i].buckets[(y>>3)*24+(x>>3)]??[]){
      if(Math.abs(x-q.x)+Math.abs(y-q.y)>2.3)continue;
      b+=q.b;g+=q.g;r+=q.r;
    }
  }
  if(data.part===42)return g>b*(data.no%4===0?.942:.967)?2:0;
  if(b>r)return g>b*.96?1:r>g?7:0;
  return g>r?2:g>b?3:5;
}

function jewels(data,shots,read){
  const beams=optical(data,read(data.no+'.geo'));
  const projectiles=[],stone=data.part===42,n=data.no%4;
  for(const p of shots.sort((a,b)=>b.matched-a.matched)){
    const {x,y,u,v,first,last}=p,speed=Math.hypot(u,v);
    if(p.matched<(stone?16:15)||speed<(stone?.54:.69)||speed>3.95)continue;
    const dt=((x-96)*u+(y-64)*v)/(speed*speed);
    if(stone && (first<94||dt<0||y<22|| (n<2?colours(data,p)!==2:p.red< -5)))continue;
    const t=first-Math.min(13,Math.max(2,dt)),sx=x-u*(first-t),sy=y-v*(first-t);
    if(projectiles.some(q=>Math.abs(q.t-t)<52 && Math.abs(u-q.u)+Math.abs(v-q.v)<.16 &&
      Math.hypot(sx-q.x-q.u*(t-q.t),sy-q.y-q.v*(t-q.t))<3))continue;
    projectiles.push({t,x:sx,y:sy,u,v,id:stone?(n<2?32:35):colours(data,p)});
  }
  return [beams.length,...beams,...straight(projectiles)];
}

function furnace(data,shots){
  const result=[];
  for(const p of shots){
    const {u,v,x,y}=p,r=Math.hypot(u,v);
    if(p.matched<13||Math.abs(r-(data.no<162?2.5:2.4))>.11)continue;
    const dt=((x-96)*u+(y-64.25)*v)/(r*r),cross=((x-96)*v-(y-64.25)*u)/r;
    if(Math.abs(Math.abs(cross)-10)>2.5)continue;
    const back=dt+71/r;
    const t=p.first-back;
    if(t<72 || result.some(q=>Math.abs(q.t-t)<3 && Math.abs(q.u-u)+Math.abs(q.v-v)<.16))continue;
    result.push({t,x:x-u*back,y:y-v*back,u,v,id:15});
  }
  return straight(result);
}

function spring(data,geo){
  const values=[];
  for(let j=0;j<6;j++){
    const [cx,cy]=springCentres[data.no%4][j],at=71+j*70;
    const moments=[[0,0],[0,0]];
    for(let i=at;i<Math.min(data.n,at+40);i++){
      for(const [x,y,a,len] of geo[i][0]){
        const u=Math.cos(a),v=Math.sin(a);
        const sign=((x-cx)*u+(y-cy)*v+len/2)<0?-1:1;
        const off=sign*((x-cx)*v-(y-cy)*u);
        if(Math.abs(Math.abs(off)-12)>4)continue;
        const q=moments[Number(off<0)];
        q[0]+=Math.cos(a*26);q[1]+=Math.sin(a*26);
      }
    }
    for(const [x,y] of moments)values.push(Math.round(norm(Math.atan2(y,x))/26*100000));
  }
  return values;
}

function branch(data,shots){
  const points=[],n=data.no%4;
  for(const p of shots.sort((a,b)=>b.matched-a.matched)){
    const {first,x,y,u,v}=p,s=Math.hypot(u,v);
    if(p.matched<14||first<96||s<.85)continue;
    const entering=x<9||x>183||y<24||y>214;
    if(first<254 && (!entering||Math.abs(s-1.2)>.075))continue;
    const back=entering?Math.max(0,Math.min((u>0?x:x-192)/u,(v>0?y:y-224)/v,32)):3;
    const t=first-back,sx=x-u*back,sy=y-v*back;
    if(points.some(q=>Math.abs(q.t-t)<55 && Math.abs(q.u-u)+Math.abs(q.v-v)<.1 &&
      Math.hypot(sx-q.x-(t-q.t)*q.u,sy-q.y-(t-q.t)*q.v)<2.4))continue;
    const id=(Math.abs(s-(n<2?1:1.5))<.06 && first>285?0:10)+colours(data,p);
    points.push({t,x:sx,y:sy,u,v,id});
  }
  return straight(points);
}

export function calibrateSix(data,read){
  if(data.part>=46)return calibrateWatches(data);
  if(data.part===35)return life(data);
  if(data.part===36)return [];
  if(data.part===44)return spring(data,read(data.no+'.geo'));
  const rays=flights(data);
  switch(data.part){
    case 33:case 40:return scatter(data,rays);
    case 34:return memory(data,rays);
    case 37:return apollo(data,rays);
    case 38:return burial(data,rays);
    case 39:return medicine(data,rays);
    case 41:case 42:return jewels(data,rays,read);
    case 43:return furnace(data,rays);
    case 45:return branch(data,rays);
    default:throw Error('Unsupported spell '+data.no);
  }
}

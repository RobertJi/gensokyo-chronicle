import { flights } from './keine.mjs';

function norm(a){
  return (a+Math.PI*2)%(2*Math.PI);
}
export function encode(shots){
  return shots.sort((a,b)=>a.t-b.t).flatMap(({t,id,x,y,u,v,life=0})=>[
    Math.round((t+90)*16),id,Math.round((x+128)*128),Math.round((y+128)*128),
    32768+Math.round(u*4096),32768+Math.round(v*4096),Math.round(life*16)
  ]);
}
export function add(result,q,window=50){
  if(q.t< -89 || q.x< -127 || q.x>383 || q.y< -127 || q.y>383)return;
  if(result.some(p=>p.id===q.id && Math.abs(p.t-q.t)<window && Math.abs(p.u-q.u)+Math.abs(p.v-q.v)<.108 &&
    Math.hypot(q.x-p.x-(q.t-p.t)*p.u,q.y-p.y-(q.t-p.t)*p.v)<2))return;
  result.push(q);
}

function lattice(data){
  const points=[];
  for(const [i,frame] of data.frames.entries()){
    for(const p of frame.pixels){
      if(p.y<17 || p.y>213 || p.b<172 || p.r-p.b>(p.y<78?16:-22) || p.w<135)continue;
      let q=points.find(q=>(p.x-q.x)**2+(p.y-q.y)**2<5.7);
      if(!q){q={x:p.x,y:p.y,observations:[]};points.push(q);}
      const obs=q.observations;
      if(obs.at(-1)?.i===i)continue;
      obs.push(p);
      q.x+=(p.x-q.x)/obs.length;q.y+=(p.y-q.y)/obs.length;
    }
  }
  const out=[];
  for(const {x,y,observations:list} of points){
    if(list.length<(y<78?47:84) || list[0].i>39)continue;
    const t=list[0].i;
    let xx=0,xy=0,yx=0,yy=0;
    for(const p of list){
      const a=2*Math.PI*(p.i-t)/12,u=Math.cos(a),v=Math.sin(a);
      xx+=u*(p.x-x);xy+=v*(p.x-x);yx+=u*(p.y-y);yy+=v*(p.y-y);
    }
    if(Math.hypot(y-65,x-96)<24)continue;
    const h=Math.atan2(y-(y<69?55:81),x-(x<96?48:144));
    out.push(t,Math.round(x*128),Math.round(y*128),...[xx,xy,yx,yy].map(i=>32768+Math.round(i*8192/list.length)),Math.round(norm(h)*10000));
  }
  return out;
}

export function calibrateExtra(data,curves){
  const n=data.no;
  if([192,194,196,200,204].includes(n))return curves(n);
  if([198,205].includes(n))return [];
  if(n===199)return lattice(data);
  const list=flights(data),result=[];
  for(const p of list.sort((a,b)=>b.matched-a.matched)){
    const {first,last,x,y,red,u,v,matched}=p;
    const speed=Math.hypot(u,v);
    const entering=Math.max(0,Math.min((u>0?x+4:x-196)/u,(v>0?y+4:y-228)/v));
    let dt=3,id=15,life=0;
    if(n===193){
      if(matched<13||Math.abs(speed-2)>.104)continue;
      dt=Math.min(entering,first+12);
      const inward=(x-96)*u+(y-64)*v<0;
      if(inward)life=last-first+dt+5;
      id=red< -10?10:16;
    }else if(n===195){
      if(speed<.52||speed>.68||matched<25||first<95)continue;
      dt=Math.min(entering,37);id=14;
    }else if(n===197){
      if(matched<14||Math.abs(u)>.085)continue;
      if(Math.abs(Math.abs(v)-2)<.065){
        dt=entering;id=50;
      }else if(Math.abs(v-3.5)<.12){
        dt=Math.max(0,(y-61)/v);id=57;
      }else continue;
    }else if(n===201){
      if(Math.abs(u)>.14||matched<16||red<2||speed<.48)continue;
      dt=Math.min(entering,4);
      id=115;
    }else if(n===202){
      if(matched<14||Math.min(Math.abs(speed-1),Math.abs(speed-2))>.08||red<9)continue;
      dt=Math.min(entering,12);id=5;
    }else if(n===203){
      if(matched<13 || Math.min(...[.75,1,1.65,2,2.8].map(k=>Math.abs(k-speed)))>.055)continue;
      dt=Math.min(entering,15);
      id=speed<1.1?6:speed<2.3?0:15;
    }
    add(result,{t:first-dt,x:x-dt*u,y:y-dt*v,u,v,id,life});
  }
  return encode(result);
}

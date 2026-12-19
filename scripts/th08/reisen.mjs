import { flights } from './keine.mjs';
import { moonCount, ringCount, splitDistance, radialStart, radialSpeed, radialOut } from '../../src/lib/th08/reisen.ts';

// The rims alias in dense rings. Fold many observations onto a single
// angular interval rather than linking neighbouring peaks at a crossing.
function phases(data){
  const moon=data.part===31,n=data.no-(moon?113:101);
  const rank=moon?n+4:n,delay=[-.3,0,0,.55,1,1.45,1,.65][rank];
  const out=[];
  for(let wave=0;wave<4;wave++)for(let k=0;k<5;k++){
    const count=k?ringCount[rank]:moon?moonCount[n]:48;
    const pitch=360/count;
    for(let stage=0;stage<3;stage++){
      const bins=128,hist=new Float64Array(bins);
      const shift=moon||!stage?0:splitDistance[n];
      const x=96+(stage===2?shift:-shift),y=64+shift;
      const start=stage?81:radialStart[k]+10;
      for(let j=start;j<(stage?131:28);j++){
        const frame=data.frames[105*wave+j];
        if(!frame)continue;
        const age=j-radialStart[k]-delay;
        const r=stage?(28-radialStart[k]+(moon?15:0))*radialSpeed[k]+(j-delay-78)*radialOut[k]:age*radialSpeed[k];
        for(const p of frame.pixels){
          const dx=p.x-x,dy=p.y-y;
          if(p.y<16||Math.abs(dx*dx+dy*dy-r*r)>3*r)continue;
          const angle=Math.atan2(dy,dx)*count/(Math.PI*2);
          const i=Math.round(angle*bins);
          for(let u=-20;u<=20;u++)hist[(i+u+bins*150)%bins]+=1-Math.abs(u)/21;
        }
      }
      const top=hist.indexOf(Math.max(...hist));
      out.push(Math.round(top*pitch*256/bins));
    }
  }
  return out;
}

// Time of crossing x=0 or 192 on the active clock and emitter height.
// Located by integrating the bright moving cores along both diagonals.
const tuning=[
  [[22,122],[71,112],[145,113],[195,113],[257,106],[-3,98],[59,116],[109,123],[121,123],[172,97],[226,119]],
  [[23,98],[33,103],[70,106],[85,124],[117,115],[146,116],[168,106],[197,108],[218,103],[239,109],
    [8,120],[31,124],[56,104],[79,96],[103,122],[135,109],[152,111],[180,123],[203,107],[223,116],[245,113]],
  [[22,110],[38,105],[70,100],[95,104],[120,116],[139,107],[170,122],[190,118],[213,101],[245,102],
    [6,98],[27,108],[58,125],[73,107],[106,106],[122,97],[159,98],[178,110],[204,99],[234,116],[252,126]],
  [[7,111],[40,110],[58,103],[92,110],[118,108],[134,102],[163,126],[184,118],[212,117],[240,126],
    [8,118],[25,121],[57,126],[81,106],[103,111],[129,122],[160,120],[182,102],[201,115],[224,126],[249,113]]
];
const pauses=(t,first)=>Math.max(0,1+Math.floor((t-first)/50));
function columns(data){
  const rank=data.no-105;
  const vectors=flights(data);
  const result=[];
  for(const [index,[start,height]] of tuning[rank].entries()){
    const right=index>=(rank?10:5);
    for(const step of (rank>=2?[4,15]:[4])){
      const speed=step===4?1.3:1;
      let cx=0,cy=0;
      const corrections=[];
      for(const {first,last,x,y,u,v,red,matched} of vectors){
        if(Math.abs(Math.abs(v)-speed)>.065||Math.abs(u)>.06||matched<13)continue;
        const f=(first+last)*.5,sign=Math.sign(v);
        const held=Math.max(0,Math.floor((f-78)/100));
        const t=f-held*50,px=x+u*(f-first);
        const birth=t-(y+v*(f-first)-height)/(speed*sign);
        const drift=held-pauses(birth,128);
        const dist=(right?192-px:px)+30*drift;
        const residual=birth-start-dist;
        if(dist<0||dist>192||Math.abs(residual-2)>2.3||drift<0||red*(right?-1:1)<-14)continue;
        const phase=2*Math.PI*dist/step;
        cx+=Math.cos(phase);cy+=Math.sin(phase);
        corrections.push(residual);
      }
      const offset=(step+Math.atan2(cy,cx)*step/(2*Math.PI))%step;
      const correction=corrections.length>2?corrections.sort((a,b)=>a-b)[corrections.length>>1]:2;
      result.push(Math.round(16*(start+16)),height,Number(right),step,Math.round(offset*32),Math.round((correction+4)*32));
    }
  }
  return result;
}

// The paired horizontal shots share a launch, then displace in opposite
// vertical directions. Rewind each supported flight through every pause
// before clustering. Short glints on the eyes are never launched.
function remote(data){
  const fast=[1.6,1.9,2.3][data.no-117];
  const rows=[];
  for(const {first,last,x,y,u,v,matched} of flights(data).sort((a,b)=>b.matched-a.matched)){
    const dir=Math.sign(u),quick=Math.abs(u)>1.25,speed=quick?fast:.8;
    if(Math.abs(v)>.06 || Math.abs(Math.abs(u)-speed)>.085||matched<12)continue;
    const f=(first+last)/2;
    const held=Math.max(0,Math.floor((f+7)/100));
    const point=x+u*(f-first);
    const t=f-50*held-(dir>0?point:192-point)/speed;
    const drift=held-pauses(t,43);
    const row=y+v*(f-first)-drift*dir*(quick?30:-30);
    if(t< -32||t>=155||row< -2||row>226||drift<0)continue;
    const match=rows.find(p=>p.dir===dir&&Math.abs(p.t-t)<1.7&&Math.abs(p.row-row)<1.65);
    if(!match)rows.push({t,row,dir,hits:matched,quick});
    else{
      match.t+=(t-match.t)*matched/(matched+match.hits);
      match.row+=(row-match.row)*matched/(matched+match.hits);
      match.hits+=matched;match.quick||=quick;
    }
  }
  return rows.filter(p=>p.hits>=17 && (p.quick||p.hits>31)).sort((a,b)=>a.t-b.t)
    .flatMap(({t,row,dir})=>[Math.round((t+40)*16),Math.round((row+4)*16),Number(dir<0)]);
}

export function calibrateReisen(data){
  if(data.part===28||data.part===31)return phases(data);
  if(data.part===29)return columns(data);
  if(data.part===32)return remote(data);
  return [];
}

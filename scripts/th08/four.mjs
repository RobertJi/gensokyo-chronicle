import { spark } from '../../src/lib/th08/marisa.ts';
import { flights } from './keine.mjs';

function encode(rows){
  return rows.sort((a,b)=>a[0]-b[0]).flatMap(([t,id,x,y,u,v])=>
    [Math.round(8*t),id,Math.round((x+128)*128),Math.round((y+128)*128),
      32768+Math.round(4096*u),32768+Math.round(4096*v)]);
}

function orbs(data){
  const centres=[
    [[96,64],[134,51],[103,25],[141,37],[111,62]],
    [[96,64],[136,59],[171,39],[133,51],[104,25]],
    [[96,64],[136,60],[104,36],[135,62],[95,59]],
    [[96,64],[127,38],[92,55],[128,38],[92,55]]
  ][data.no-59];
  const out=[];
  for(const {first,x,y,u,v,w,matched} of flights(data).sort((a,b)=>b.matched-a.matched)){
    const speed=Math.hypot(u,v);
    if(speed<.75||w<188||first<22||matched<11)continue;
    const j=Math.min(4,Math.floor((first-15)/92));
    const [cx,cy]=centres[j];
    const age=((x-cx)*u+(y-cy)*v)/(speed*speed);
    if(age<0||Math.abs((x-cx)*v-(y-cy)*u)>speed*8)continue;
    const start=first-age;
    if(start<j*92+15||start>j*92+58)continue;
    if(out.some(([t,,a,b,dx,dy])=>Math.abs(t-start)<7 && Math.hypot(a+dx*(first-t)-x,b+dy*(first-t)-y)<6 && Math.hypot(dx-u,dy-v)<.22))continue;
    out.push([start,65,x-u*age,y-v*age,u,v]);
  }
  return encode(out);
}

// Estimate a whole stellar ring at once, including the portion hidden
// in the white beam. Fold the observed polar angles by the arm count,
// then vote in (launch time, phase) with the measured radial speeds.
function sparkRings(data){
  const rank=data.no-90,step=rank?12:30.5,count=[10,11,13,15][rank];
  const result=[];
  for(let side=0;side<2;side++){
    const [x,y]=spark[rank][side];
    for(const speed of [1,3]){
      const pitch=Math.PI*2/count;
      const bins=Math.ceil(pitch*80);
      const votes=new Float32Array(256*bins);
      for(const {pixels} of data.frames)for(const p of pixels){
        const dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy);
        const t=p.i-245*side-d/speed;
        if(t<15||t>=240||d<25||p.w<165||p.y<17)continue;
        const a=(Math.atan2(dy,dx)/pitch+count)%1*bins;
        for(let k=Math.floor(t)-3;k<=t+3;k++)for(let j=Math.floor(a)-4;j<=a+4;j++){
          const e=((t-k)*speed)**2+((a-j)*pitch*d/bins)**2;
          votes[k*bins+(j+bins)%bins]+=Math.max(0,1-e/8);
        }
      }
      for(let f=(speed===1?(rank?60:56):(rank?139:156))-side*4;f<=224;f+=step){
        let best=0,phase=0,time=f;
        for(let k=Math.round(f-step*.43);k<=f+step*.43;k++)for(let i=0;i<bins;i++){
          if(votes[k*bins+i]>best){
            best=votes[k*bins+i];phase=i*pitch/bins;time=k;
          }
        }
        if(best<10 && speed===3)continue;
        if(best<10)phase=f*.018;
        result.push(side,Math.round(time*8),Math.round(phase*4096),speed);
      }
    }
  }
  return result;
}

export function calibrateFour(data,read){
  if(data.part===25)return sparkRings(data);
  if(data.part===17)return orbs(data);
  if(data.part===19)return read(data.no+'.seals').flat();
  if(data.part===21)return read(data.no+'.seals').map(([pause,end,x,y,a,b])=>
    [Math.max(0,Math.round((pause+end-92)/2))+7,end,2*x,2*y,a,b])
    .sort((a,b)=>a[0]-b[0]).flat();
  return [];
}

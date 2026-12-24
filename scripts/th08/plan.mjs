// Offline route search shared by the 192 × 224 diagrams.
import { clamp, obstacles, verify, horizonFor } from './clearance.mjs';
// Soft checkpoints in P81 time. The route still has to clear the actual
// continuous trajectories, even during the contraction at the top edge.
const passage=[
  [3.8,106,157],[7,114,156],[11,96,180],[19,96,186],[21,79,181],[26,139,171],[32,139,176],
  [34,96,136],[38,96,188],[44,11,203],[47,8,205],[50,96,129],[57,92,202],[63,94,177],
  [65,96,102],[69,96,110],[73,80,110],[77,95,109],[80,107,92],[86,128,90],[91,95,109],
  [98,110,129],[102,108,106],[107,90,160],[111,98,105],[114,45,80],[117,45,90],[119,80,70],
  [121,154,33],[123,123,6],[139,123,6]
];
function guide(t){
  const i=passage.findIndex(([s])=>s>t);
  const [a,x,y]=passage[i-1],[b,u,v]=passage[i],q=(t-a)/(b-a);
  return {x:x+(u-x)*q,y:y+(v-y)*q};
}
function plan(c,unit=3,hz=30,margin=2.1) {
  const width=Math.floor(192/unit)-1,height=Math.floor(224/unit)-1, size=width*height;
  const horizon=Math.ceil(horizonFor(c)*hz);
  const paths=new Int8Array(size*(horizon+1)), penalty=new Float32Array(size);
  let now=new Float64Array(size),next=new Float64Array(size);
  const offsets=[-1,1,-width,width,1-width,-1-width,width-1,width+1];
  const gx=new Float32Array(size),gy=new Float32Array(size);
  const base=new Float64Array(size);
  for(let j=0;j<size;j++){
    const x=gx[j]=(j%width+1)*unit, y=gy[j]=(Math.floor(j/width)+1)*unit;
    const left=c.left??0,right=c.right??192;
    base[j]=x<left+3||x>right-3?1e6:c.no===222?(x<6||x>186||y<6||y>218?20:0):(x<left+9||x>right-9||y>214||y<18?12:0)+(y<72?5:0);
  }
  function stamp(x,y,r,dx,dy){
    const len=dx*dx+dy*dy;
    if(len>0 && Math.abs(dx)>12 && Math.abs(dy)>12) {
      // Rasterize a long diagonal in narrow sections.
      const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/12);
      for(let i=0;i<steps;i++)stamp(x+dx*i/steps,y+dy*i/steps,r,dx/steps,dy/steps);
      return;
    }
    const w=r+margin+.7;
    const left=Math.max(0,Math.ceil((Math.min(x,x+dx)-w)/unit)-1);
    const right=Math.min(width-1,Math.floor((Math.max(x,x+dx)+w)/unit)-1);
    const top=Math.max(0,Math.ceil((Math.min(y,y+dy)-w)/unit)-1);
    const bottom=Math.min(height-1,Math.floor((Math.max(y,y+dy)+w)/unit)-1);
    for(let v=top;v<=bottom;v++){
      for(let j=v*width+left;j<=v*width+right;j++){
        const ax=gx[j]-x,ay=gy[j]-y,q=len?clamp((ax*dx+ay*dy)/len,0,1):0;
        const gap=Math.hypot(ax-q*dx,ay-q*dy)-r;
        if(gap>w-r)continue;
        const cost=gap<0?1e7*(1-gap):gap<.8?1e4*(.81-gap):Math.max(0,w-r-gap)**2*4;
        penalty[j]=Math.max(penalty[j],cost);
      }
    }
  }
  for(let f=0;f<=horizon;f++){
    const t=f/hz;
    penalty.fill(0);
    obstacles(c,t,stamp);
    if(hz>=40 && f)obstacles(c,t-.5/hz,stamp);
    const spot=c.no===222?guide(t+3.804):c.sight(t);
    const x=spot?spot.x:96+23*Math.sin(t*.94);
    const y=spot?spot.y:181+8*Math.sin(t*.56);
    const scale=c.no===222?.012:spot ? .055 : .00066;
    for(let j=0;j<size;j++){
      let value=now[j],choice=0;
      for(let k=0;k<8;k++){
        const d=offsets[k],p=j+d;
        if(p<0 || p>=size || Math.abs(gx[j]-gx[p])>unit+.01)continue;
        const a=now[p]+(k<4?1.5:2.35);
        if(a<value){value=a;choice=k+1;}
      }
      next[j]=value+base[j]+penalty[j]+scale*((gx[j]-x)**2+(gy[j]-y)**2);
      paths[f*size+j]=choice;
    }
    [now,next]=[next,now];
  }
  let j=0;
  for(let i=1;i<size;i++)if(now[i]<now[j])j=i;
  const cost=now[j], path=[];
  for(let f=horizon;f>=0;f--){
    path.push([gx[j],gy[j]]);
    const k=paths[f*size+j];
    if(k)j+=offsets[k-1];
  }
  path.reverse();
  return {cost,hz,path};
}
export function solve(c){
  let best;
  for(const [unit,hz,margin] of [[3,30,2.1],[2,40,2],[2.5,40,2.7],[1.5,60,2.35],[1.75,60,1.65],[2,120,2.2]]) {
    const {path,cost}=plan(c,unit,hz,margin);
    const r=verify(c,{path,hz});
    if(!best||r.hits<best.hits||r.hits===best.hits&&r.min>best.min)best={...r,path,hz,cost};
    if(r.min>=.06)break;
  }
  if(c.no===222||c.horizon){
    // Round the grid turns over a few frames, then recheck the exact
    // quarter-pixel positions written to the archive.
    const {path:raw,hz}=best;
    for(const radius of [4,3,2,1]){
      const path=raw.map((p,i)=>p.map((_,axis)=>{
        let sum=0;
        for(let d=-radius;d<=radius;d++){
          sum+=raw[clamp(i+d,0,raw.length-1)][axis]*(radius+1-Math.abs(d));
        }
        return Math.round(4*sum/(radius+1)**2)/4;
      }));
      const result=verify(c,{path,hz});
      if(result.min>=.12)return {...best,...result,path};
    }
  }
  return best;
}

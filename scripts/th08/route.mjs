// Generate a paper-crane path in the same field used by the browser.
// JavaScript offline on Node, no dynamic pathfinding in the player.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { clamp, obstacles, verify } from './clearance.mjs';
import { unpack } from '../../src/lib/th08/motion.ts';
const root=process.argv[2];
mkdirSync(join(root,'paths'),{recursive:true});
function plan(c,unit=3,hz=30,margin=2.1) {
  const width=Math.floor(192/unit)-1,height=Math.floor(224/unit)-1, size=width*height;
  const horizon=Math.ceil(27.5*hz);
  const paths=new Int8Array(size*(horizon+1)), penalty=new Float32Array(size);
  let now=new Float64Array(size),next=new Float64Array(size);
  const offsets=[-1,1,-width,width,1-width,-1-width,width-1,width+1];
  const gx=new Float32Array(size),gy=new Float32Array(size);
  const base=new Float64Array(size);
  for(let j=0;j<size;j++){
    const x=gx[j]=(j%width+1)*unit, y=gy[j]=(Math.floor(j/width)+1)*unit;
    base[j]=(x<9||x>183||y>214||y<18?12:0)+(y<72?5:0);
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
    const spot=c.sight(t);
    const x=spot?spot.x:96+23*Math.sin(t*.94);
    const y=spot?spot.y:181+8*Math.sin(t*.56);
    const scale=spot ? .055 : .00066;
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
for(const id of process.argv.slice(3)){
  const bytes=readFileSync(join(root,'compiled',id+'.bin'));
  const c=unpack(new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.length/2));
  let best;
  for(const [unit,hz,margin] of [[3,30,2.1],[2,40,2],[2.5,40,2.7],[1.5,60,2.35],[1.75,60,1.65]]) {
    const {path,cost}=plan(c,unit,hz,margin);
    const r=verify(c,{path,hz});
    if(!best||r.hits<best.hits||r.hits===best.hits&&r.min>best.min)best={...r,path,hz,cost};
    if(r.min>=.06)break;
  }
  writeFileSync(join(root,'paths',id+'.json'),JSON.stringify(best));
  console.log(id,best.hz,best.min.toFixed(2),best.at.toFixed(2),best.hits);
}

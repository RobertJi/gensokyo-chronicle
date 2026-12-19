// Greedy constant-velocity association on the half-resolution field. Each
// observation has one owner. Two missing frames are allowed at crossings.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { style } from './palette.mjs';
import { sample } from './observations.mjs';

const root=process.argv[2], output=join(root,'fits');
mkdirSync(output,{recursive:true});
function nearest(frame,x,y,prior,radius){
  let best,low=radius*radius;
  const left=Math.max(0,(x-radius)>>3),right=Math.min(23,(x+radius)>>3);
  for(let v=Math.max(0,(y-radius)>>3);v<=Math.min(27,(y+radius)>>3);v++){
    for(let u=left;u<=right;u++){
      for(const p of frame.buckets[v*24+u]){
        if(p.used)continue;
        const d=(p.x-x)**2+(p.y-y)**2+.00038*((p.r-p.b-prior.r+prior.b)**2+(p.g-p.r-prior.g+prior.r)**2);
        if(d<low){low=d;best=p;}
      }
    }
  }
  return best;
}
function link(data) {
  const {frames,n}=data, done=[];
  let active=[];
  for(let i=0;i<n;i++){
    const frame=frames[i], fresh=[];
    for(const a of active){
      const p=a.at(-1), dt=i-p.i, prev=a[Math.max(0,a.length-4)];
      const old=a.length>1, step=old?dt/(p.i-prev.i):0;
      const x=p.x+(p.x-prev.x)*step, y=p.y+(p.y-prev.y)*step;
      const q=nearest(frame,x,y,p,old?1.94+dt*.71:[25,27,75,73,77,21].includes(data.part)?8.8:5.9);
      if(q){q.used=true;a.push(q);fresh.push(a);}
      else if(dt<3 && a.length>=4)fresh.push(a);
      else if(a.length>=2)done.push(a);
    }
    for(const p of frame.pixels)if(!p.used)fresh.push([p]);
    active=fresh;
  }
  return done.concat(active.filter(a=>a.length>=2));
}

// Suppress compression jitter before reducing tracks. Preserve turnarounds
// by measuring error in time, not distance to an unbounded straight line.
function simplify(a){
  const pts=a.map(({i,x,y},k)=>{
    if(k && k<a.length-1){
      const p=a[k-1], q=a[k+1], w=(i-p.i)/(q.i-p.i);
      x=.5*(x+p.x+w*(q.x-p.x));y=.5*(y+p.y+w*(q.y-p.y));
    }
    return [i,Math.round(x*4),Math.round(y*4)];
  });
  const out=[...pts[0]];
  function walk(j,k){
    const [t,x,y]=pts[j],[s,u,v]=pts[k];
    let split=0,dist=3.4**2;
    for(let l=j+1;l<k;l++){
      const [time,xx,yy]=pts[l], f=(time-t)/(s-t);
      const err=(xx-x-(u-x)*f)**2+(yy-y-(v-y)*f)**2;
      if(err>dist){dist=err;split=l;}
    }
    if(split){walk(j,split);walk(split,k);}
    else out.push(s,u,v);
  }
  walk(0,pts.length-1);
  return out;
}
function fit(root,no){
  const data=sample(readFileSync(join(root,no+'.raw'))), {part,n,times,hist}=data;
  const paths=link(data), result=[];
  for(const a of paths){
    const first=a[0],last=a.at(-1),len=a.length;
    let b=0,g=0,r=0,v=0,w=0,bg=0,contrast=0,travel=0,far=0;
    for(let i=0;i<len;i++){
      const p=a[i];
      b+=p.b;g+=p.g;r+=p.r;v+=p.v;w+=p.w;bg+=p.base;contrast+=p.diff;
      far=Math.max(far,(p.x-first.x)**2+(p.y-first.y)**2);
      if(i)travel+=Math.hypot(p.x-a[i-1].x,p.y-a[i-1].y);
    }
    const speed=travel/(last.i-first.i);
    if(![35,38,57,73,77].includes(part) && (far<2.4 && len<8 || far<1.4 && last.i-first.i>20))continue;
    if(part===38 && (len<2 || w/len<170 && (far<1.9 || speed<.39)))continue;
    if(part===57 && len<3 && contrast/len<85)continue;
    if([36,37].includes(part) && (speed<.46 || far<6 || len<4))continue;
    if(len<3 && ![6,7,8,9,20].includes(part) && (contrast/len<40 || v/len<174) && ![25,27,75].includes(part))continue;
    if(len<4 && contrast/len<35 && v/len<156)continue;
    if(speed<.44 && v/len<194 && ![35,57,73,77].includes(part))continue;
    if(no>191 && first.x>72 && first.x<120 && last.y<175 && Math.abs(first.x-last.x)<1.45 && speed>3.7)continue;
    const mark=style(part,no,b/len,g/len,r/len,v/len,w/len,bg/len,contrast/len,speed,(first.i+last.i)/60,first);
    if(mark<0)continue;
    result.push([mark,...simplify(a)]);
  }
  result.sort((a,b)=>a[1]-b[1]);
  writeFileSync(join(output,no+'.json'),JSON.stringify({no,part,times,hist,result}));
  console.log(no,result.length,Math.round(result.reduce((sum,p)=>sum+p.at(-3)-p[1]+1,0)/n));
}
for(const id of process.argv.slice(3))fit(root,Number(id));

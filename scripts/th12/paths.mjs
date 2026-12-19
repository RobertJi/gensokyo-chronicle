import {curl} from '../../src/lib/th12/nue.ts';
import {bladeHalf} from '../../src/lib/th12/lotus.ts';
import {lobe} from '../../src/lib/th12/treasure.ts';
import {field} from '../../src/lib/th12/engine.ts';
import {solve} from '../th08/plan.mjs';
import {reach} from '../../src/lib/th08/motion.ts';
import {verify} from '../th08/clearance.mjs';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {strict as assert} from 'node:assert';

export function layout(no,data){
  const m=field(no,data);
  function obstacles(t,fn){
    m.visit(t,(id,x,y,u,v,a)=>{
      if(a<.35)return;
      if(id===208)return fn(x-22*u,y-22*v,14.6,u*44,v*44);
      if(id>=205&&id<=207)return fn(x,y,8.2,0,0);
      if(id===165||id===166||id===167){
        let px,py;
        for(let i=0;i<=12;i++){
          const [dx,dy]=id===167?[u*Math.cos(i*Math.PI/6),v*Math.sin(i*Math.PI/6)]:curl(u,v,id===166,i/12);
          if(i)fn(px,py,1.64,x+dx-px,y+dy-py);
          px=x+dx;py=y+dy;
        }
        return;
      }
      if(id===163){
        let px,py;
        for(let i=0;i<=10;i++){
          const q=bladeHalf*(i/5-1),sn=Math.sin(q),cs=Math.cos(q)-1;
          const sx=x+u*cs-v*sn,sy=y+u*sn+v*cs;
          if(i)fn(px,py,1.48,sx-px,sy-py);
          px=sx;py=sy;
        }
        return;
      }
      if(id===204)return fn(x,y,16.7,0,0);
      if(id===202||id===203)return fn(x,y,32,0,0);
      if(id===201)return fn(x,y,6.9,0,0);
      if(id===200)return fn(x,y,8.3,0,0);
      if(id===170||id===175){
        const len=Math.hypot(u,v);
        if(len<.001)return;
        const a=u/len,b=v/len;
        for(const sign of [-1,1]){
          let px=x,py=y;
          for(let j=1;j<=32;j++){
            const d=j*len/32,off=sign*lobe(248-len+d);
            const sx=x+a*d-b*off,sy=y+b*d+a*off;
            fn(px,py,2.52,sx-px,sy-py);px=sx;py=sy;
          }
        }
        return;
      }
      if(id>=140 && id<200)return fn(x,y,id<150?1.38:2.52,u,v);
      fn(x,y,reach[Math.floor(id/10)]+.75,0,0);
    });
  }
  return {...m,obstacles};
}

export function check(c,hz,path){
  const result=verify(c,{hz,path});
  assert.equal(result.hits,0,'Route '+c.no+' at '+result.at+'s ('+result.hits+' hits)');
  return result;
}

export function build(root,ids){
  const out='public/danmaku/th12',indexPath='src/lib/th12/index.json';
  mkdirSync(out,{recursive:true});
  const index={};
  for(const id of ids){
    const no=Number(id);
    const {times,video,part,fit=[]}=JSON.parse(readFileSync(join(root,no+'.json')));
    const start=times[0],ms=times.map(s=>Math.round((s-start)*1000));
    assert(ms.length>60 && ms.at(-1)<65536 && ms.every((x,i)=>!i||x>ms[i-1]));
    const m=layout(no,Uint16Array.from(fit));
    const {path,hz,min,hits,at}=solve(m);
    console.log(no,hz,min.toFixed(2),at.toFixed(2),hits);
    check(m,hz,path);
    const values=[no,hz,path.length,ms.length,...path.flat().map(x=>4*x),...ms,...fit];
    assert(values.every(x=>Number.isInteger(x)&&x>=0&&x<65536));
    const bytes=Buffer.from(Uint16Array.from(values).buffer);
    const digest=createHash('sha256').update(bytes).digest('hex').slice(0,12);
    writeFileSync(join(out,no+'.bin'),bytes);
    index[no]=[video,part,start,digest];
  }
  const previous=existsSync(indexPath)?JSON.parse(readFileSync(indexPath)):{};
  writeFileSync(indexPath,JSON.stringify({...previous,...index},null,2)+'\n');
}

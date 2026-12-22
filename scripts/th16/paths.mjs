import {field} from '../../src/lib/th16/engine.ts';
import {solve} from '../th08/plan.mjs';
import {verify} from '../th08/clearance.mjs';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {strict as assert} from 'node:assert';

export function layout(no,data){
  const m=field(no,data);
  function obstacles(t,fn){
    if(no===119){
      const c=m.emitter(t);
      fn(c.x,c.y,24,0,0);
    }
    m.visit(t,(id,x,y,u,v,a)=>{
      if(a<.35)return;
      if(id===64)return fn(x,y,3.85,0,0);
      if(id===146)return fn(x,y,3.9*a,u,v);
      if(id===145)return fn(x,y,1.65,u,v);
      if(id===59)return fn(x,y,1.34,0,0);
      if(id===56)return fn(x,y,2.18,0,0);
      if(id===50&&Math.hypot(u,v)<1.5)return;
      if(id===49||id===61)return fn(x,y,4.6,0,0);
      if(id===34)return fn(x,y,3.55,0,0);
      if(id===39)return fn(x-u*1.7,y-v*1.7,2.02,3.4*u,3.4*v);
      if(id===33)return fn(x,y,4.08,0,0);
      if(id===19)return fn(x,y,19.8,0,0);
      if(id===32||id===31||id===20||id===21||id===22)return fn(x,y,2.1,0,0);
      if(id===7){
        const m=2.05/Math.hypot(u,v);
        return fn(x-m*u,y-m*v,1.78,2*m*u,2*m*v);
      }
      if(id===8||id===17||id===37||id===48)return fn(x,y,3.85,0,0);
      if(id>=140&&id<200)return fn(x,y,id===141?1.14:id===143?1.18:id===142?1.65:2.2,u,v);
      fn(x,y,id===23||id===24?1.93:id===18?2.12:id===13||id===14?2.34:id===2?2.12:id===4?2.64:1.68,0,0);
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
  const out='public/danmaku/th16',indexPath='src/lib/th16/index.json';
  mkdirSync(out,{recursive:true});
  const index={};
  for(const id of ids){
    const no=Number(id);
    const {times,video,part,cover,fit=[]}=JSON.parse(readFileSync(join(root,no+'.json')));
    const start=times[0],ms=times.map(s=>Math.round((s-start)*1000));
    assert(ms.length>60 && ms.at(-1)<65536 && ms.every((x,i)=>!i||x>ms[i-1]));
    const m=layout(no,Uint16Array.from(fit));
    const solution=solve(m);
    const {path,hz,min,hits,at}=solution;
    console.log(no,hz,min.toFixed(2),at.toFixed(2),hits);
    check(layout(no,Uint16Array.from(fit)),hz,path);
    const values=[no,hz,path.length,ms.length,...path.flat().map(x=>4*x),...ms,...fit];
    assert(values.every(x=>Number.isInteger(x)&&x>=0&&x<65536));
    const bytes=Buffer.from(Uint16Array.from(values).buffer);
    const digest=createHash('sha256').update(bytes).digest('hex').slice(0,12);
    writeFileSync(join(out,no+'.bin'),bytes);
    index[no]=[video,part,start,digest,cover];
  }
  const previous=existsSync(indexPath)?JSON.parse(readFileSync(indexPath)):{};
  writeFileSync(indexPath,JSON.stringify({...previous,...index},null,2)+'\n');
}

import {field} from '../../src/lib/th13/engine.ts';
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
      if(a<.35||id===208)return;
      if(id===203||id===204||id===205||id===239||id===254)return fn(x,y,1.96,0,0);
      if(id===200)return fn(x,y,2.37,0,0);
      if(id>=242&&id<=245)return fn(x,y,4.95,0,0);
      if(id>=246&&id<=251)return fn(x,y,2.1,0,0);
      if(id===148)return fn(x,y,2.16,u,v);
      if(id===252||id===253)return fn(x,y,4.6,0,0);
      if(id===255)return fn(x,y,3.93,0,0);
      if(id>=260&&id<=263)return fn(x,y,id===263?3.8:2.95,0,0);
      if(id===267)return fn(x,y,5.6,0,0);
      if(id===265||id===266)return fn(x,y,2.25,0,0);
      if(id===264)return fn(x,y,1.95,0,0);
      if(id===241)return fn(x,y,5.5,0,0);
      if(id===240)return fn(x,y,1.96,0,0);
      if(id===238)return fn(x,y,6,0,0);
      if(id===230)return fn(x,y,3.75,0,0);
      if(id>=231&&id<=237)return fn(x,y,2.02,0,0);
      if(id===220)return fn(x,y,2.23,0,0);
      if(id===221)return fn(x,y,1.96,0,0);
      if(id===223||id===225)return fn(x,y,1.86,0,0);
      if(id===210||id===211)return fn(x,y,2.63,0,0);
      if(id===206)return fn(x,y,1.93,0,0);
      if(id===202)return fn(x,y,2.12,0,0);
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
  const out='public/danmaku/th13',indexPath='src/lib/th13/index.json';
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

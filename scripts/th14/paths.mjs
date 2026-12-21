import {core,magnification} from '../../src/lib/th14/mallet.ts';
import {field} from '../../src/lib/th14/engine.ts';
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
      if(a<.35||id===271)return;
      if(id===272)return fn(x,y,1.45,0,0);
      if(id===270)return fn(x,y,4.5,0,0);
      if(id===273)return;
      if(id===150||id===151)return fn(x,y,2.05,u,v);
      if(id===200)return fn(x,y,1.85,0,0);
      if(id===206)return fn(x,y,2.18,0,0);
      if(id===201)return fn(x,y,2.65,0,0);
      if(id>=202&&id<=205)return fn(x,y,2.22,0,0);
      if(id===207||id===208)return fn(x,y,id===207?1.63:2.04,0,0);
      if(id===274)return;
      if(id===209||id===210)return fn(x,y,id===209?3:2.1,0,0);
      if(id===211||id===212)return fn(x,y,id===211?3.15:2.15,0,0);
      if(id>=213&&id<=219)return fn(x,y,1.81,0,0);
      if(id===220)return fn(x,y,3.27,0,0);
      if(id===222)return fn(x,y,1.78,0,0);
      if(id===223)return fn(x,y,2.66,0,0);
      if(id===224)return fn(x,y,2.25,0,0);
      if(id>=225&&id<=230)return fn(x,y,1.68,0,0);
      if(id===231)return fn(x,y,1.55,0,0);
      if(id===232||id===233)return fn(x,y,1.42,0,0);
      if(id===276)return;
      if(id>=234&&id<=236)return fn(x,y,core(no,id,Math.hypot(u,v))*.69+.5,0,0);
      if(id===237)return fn(x,y,2.19,0,0);
      if(id===239)return fn(x,y,1.15+1.1*magnification(t*30),0,0);
      if(id===238){
        const s=7/Math.hypot(u,v);
        return fn(x-s*u,y-s*v,no>=97?2.3+1.1*magnification(t*30):3.04,2*s*u,2*s*v);
      }
      if(id===240||id===241)return fn(x,y,id===240?1.5:4.45,0,0);
      if(id>=243&&id<=252)return fn(x,y,id<250?1.62:4.21,0,0);
      if(id===253||id===254)return fn(x,y,10,0,0);
      if(id===255)return fn(x,y,1.48,0,0);
      if(id===256||id===257)return fn(x,y,id===256?3.58:1.86,0,0);
      if(id===258||id===259)return fn(x,y,id===258?4.25:10,0,0);
      if(id===260)return fn(x,y,1.37,0,0);
      if(id===261)return fn(x,y,4.22,0,0);
      if(id===152)return fn(x,y,1.98,u,v);
      if(id===262)return fn(x,y,1.58,0,0);
      if(id===153||id===154)return fn(x,y,id===153?5.75:4,u,v);
      if(id===263)return;
      if(id>=264&&id<=268)return fn(x,y,id===264?1.72:1.44,0,0);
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
  const out='public/danmaku/th14',indexPath='src/lib/th14/index.json';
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

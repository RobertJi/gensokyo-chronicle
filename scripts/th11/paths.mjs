import {field} from '../../src/lib/th11/engine.ts';
import {solve} from '../th08/plan.mjs';
import {reach} from '../../src/lib/th08/motion.ts';
import {verify} from '../th08/clearance.mjs';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {strict as assert} from 'node:assert';

export function layout(no,data,m=field(no,data)){
  function obstacles(t,fn){
    if(no>=67&&no<=70){const p=m.emitter(t);fn(p.x,p.y,24,0,0)}
    if(no===173){const p=m.emitter(t);fn(p.x,p.y,10,0,0)}
    m.visit(t,(id,x,y,u,v,a)=>{
      if(a<.35)return;
      if(id===63)return fn(x,y,2.4,0,0);
      if(id>=216&&id<=218)return fn(x,y,2.28+7*u,0,0);
      if(id===215)return fn(x,y,2.45,0,0);
      if(id>=211&&id<=214)return fn(x,y,3.05,0,0);
      if(id===209)return fn(x,y,v,0,0);
      if(id===206)return fn(x,y,2.39,0,0);
      if(id===205)return fn(x,y,18,0,0);
      if(id===204)return fn(x,y,4,0,0);
      if(id===203)return fn(x,y,4.25,0,0);
      if(id===202)return fn(x,y,2.14,0,0);
      if(id===160){
        let px=x+u,py=y;
        for(let i=1;i<=32;i++){
          const q=i*Math.PI/16,sx=x+u*Math.cos(q),sy=y+u*Math.sin(q);
          fn(px,py,2.55,sx-px,sy-py);px=sx;py=sy;
        }
        return;
      }
      if(id===201)return fn(x,y,1.87,0,0);
      if(id===200)return fn(x-31*u,y-31*v,7.75,62*u,62*v);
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

function bindBursts(solution,fit){
  const {path,hz}=solution;
  for(let i=0;i<fit.length/2;i++){
    const u=Math.min(path.length-1,(4*i+1)*hz/30),k=Math.floor(u);
    for(let j=0;j<2;j++){
      const q=path[k][j]+(path[Math.min(path.length-1,k+1)][j]-path[k][j])*(u-k);
      fit[2*i+j]=Math.round(q*128);
    }
  }
  return layout(170,Uint16Array.from(fit));
}

// A burst is coupled to the earlier crane position. Resolve close passes
// on both sides of the constraint and check again after quantisation.
function adjustBursts(solution,fit){
  const {path,hz}=solution;
  for(let pass=0;pass<28;pass++){
    const bound=bindBursts(solution,fit);
    const result=verify(bound,solution);
    if(!result.hits)return {...solution,...result};
    const changes=path.map(()=>[0,0]);
    function move(k,dx,dy){
      for(let i=Math.max(0,k-3);i<=Math.min(path.length-1,k+3);i++){
        const w=1-Math.abs(i-k)/4;
        const p=changes[i];
        if(Math.hypot(...p)<w*Math.hypot(dx,dy))changes[i]=[w*dx,w*dy];
      }
    }
    for(let i=0;i<3300;i++){
      const t=i/120,u=t*hz,k=Math.floor(u);
      const x=path[k][0]+(path[k+1][0]-path[k][0])*(u-k);
      const y=path[k][1]+(path[k+1][1]-path[k][1])*(u-k);
      bound.visit(t,(id,px,py,vx,vy,a,key)=>{
        if(a<.35)return;
        const beam=id>=140;
        if(beam){
          const z=Math.max(0,Math.min(1,((x-px)*vx+(y-py)*vy)/(vx*vx+vy*vy)));
          px+=z*vx;py+=z*vy;
        }
        const d=Math.hypot(x-px,y-py),margin=(beam?2.52:2)+.66-d;
        if(margin<=0)return;
        const dx=(x-px)/Math.max(d,.01),dy=(y-py)/Math.max(d,.01);
        move(Math.round(u),margin*dx*.8,margin*dy*.8);
        if(beam)return;
        const b=Math.floor((key-20)/8),q=Math.round((4*b+1)*hz/30);
        const r=Math.hypot(px-93,py-112);
        const amp=-margin*.72*(dx*(px-93)+dy*(py-112))/(r*r);
        move(q,amp*(path[q][0]-93),amp*(path[q][1]-112));
      });
    }
    for(let i=0;i<path.length;i++){
      for(let j=0;j<2;j++){
        const a=path[i][j]+changes[i][j];
        path[i][j]=Math.round(Math.max(3,Math.min(j?220:189,a))*4)/4;
      }
    }
  }
  return null;
}

export function build(root,ids){
  const out='public/danmaku/th11',indexPath='src/lib/th11/index.json';
  mkdirSync(out,{recursive:true});
  const index={};
  for(const id of ids){
    const no=Number(id);
    const {times,video,part,cover,fit=[]}=JSON.parse(readFileSync(join(root,no+'.json')));
    const start=times[0],ms=times.map(s=>Math.round((s-start)*1000));
    assert(ms.length>60 && ms.at(-1)<65536 && ms.every((x,i)=>!i||x>ms[i-1]));
    const m=layout(no,Uint16Array.from(fit));
    let solution=solve(m);
    if(no===170){
      // Bind every stationary burst to the actual demonstration path.
      const hint=fit.slice();
      for(let pass=0;pass<5;pass++){
        const trial={...solution,path:solution.path.map(p=>p.slice())};
        const bound=bindBursts(solution,fit);
        const result=verify(bound,solution);
        console.log('Polygraph',pass,result);
        if(!result.hits){solution={...solution,...result};break}
        if(pass>=1){
          const fixed=adjustBursts(trial,fit);
          if(fixed){solution=fixed;break}
          bindBursts(solution,fit);
        }
        if(pass===4)throw Error('Unable to clear the stationary bursts');
        for(let i=0;i<hint.length;i++)hint[i]=Math.round(.45*hint[i]+.55*fit[i]);
        const guided=layout(no,Uint16Array.from(hint));
        const obstacles=guided.obstacles;
        guided.obstacles=(t,fn)=>obstacles(t,(x,y,r,u,v)=>fn(x,y,r+(!u&&!v?1.3:0),u,v));
        solution=solve(guided);
      }
    }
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

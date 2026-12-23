import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {solve} from '../th08/plan.mjs';
import {verify} from '../th08/clearance.mjs';
import {field,decode} from '../../src/lib/th10/engine.ts';
const [root,mode,...keys]=process.argv.slice(2);
const book=JSON.parse(readFileSync('scripts/th10/windows.json'));
const folder='public/danmaku/th10';
mkdirSync(folder,{recursive:true});
const hash=buf=>createHash('sha256').update(buf).digest('hex').slice(0,12);
const data=buf=>new Uint16Array(Uint8Array.from(buf).buffer);
const out={};
for(const no of (keys.length?keys.map(Number):Object.keys(book).map(Number))){
  const {config,ms}=JSON.parse(readFileSync(join(root,no+'.json')));
  const target=join(folder,no+'.bin');
  if(mode==='index'){
    const buf=readFileSync(target);
    const {video,part,start,seconds,full}=book[no];
    const {cover}=JSON.parse(readFileSync(join(root,no+'.summary')));
    out[no]=[video,part,start,hash(buf),cover,seconds,full];
    continue;
  }
  const spline=data(readFileSync(join(root,no+'.spline')));
  const m=field(no,config,spline);
  const trace=[],counts=[];
  for(const t of ms){
    const k=trace.length;
    m.visit(t/1000,(id,x,y,u,v,a,size)=>{
      if(a<.32||id>=80&&id<=82)return;
      const n=id>=140?Math.ceil(Math.hypot(u,v)/2):1;
      if(id>=140&&size<.31)return;
      for(let j=0;j<n;j++){
        const px=x+j*u/n,py=y+j*v/n;
        if(px>=0&&px<192&&py>12&&py<218)trace.push(px,py);
      }
    });
    counts.push((trace.length-k)/2);
  }
  writeFileSync(join(root,no+'.model'),Float32Array.from(counts.concat(trace)));
  if(mode==='sample')continue;
  const {hz,path}=solve(m);
  const json=Buffer.from(JSON.stringify(config));
  assert(json.length<65536,'Profile too large '+no);
  const header=[no,hz,path.length,ms.length,...path.flat().map(x=>4*x),...ms.map((t,i)=>t-(ms[i-1]??0)),json.length];
  assert(header.every(x=>Number.isInteger(x)&&x>=0&&x<65536));
  const buf=Buffer.concat([Buffer.from(Uint16Array.from(header).buffer),json,Buffer.alloc(json.length%2),Buffer.from(spline.buffer)]);
  const scene=decode(data(buf));
  const result=verify(scene.model,{hz,path:scene.path.map(([,x,y])=>[x/2.25,y/2.25])});
  assert.equal(result.hits,0,'Route collision in '+no);
  let cover=4,best=0;
  for(let i=0;i<ms.length;i+=5){
    const t=ms[i]/1000;
    if(t<2||t>m.horizon-.32)continue;
    const cells=new Set();
    m.visit(t,(id,x,y,u,v,a,size)=>{
      if(a<.55||x<0||x>192||y<4||y>222)return;
      const n=id>=140?Math.ceil(Math.hypot(u,v)/13):1;
      for(let j=0;j<n;j++)cells.add(Math.floor((x+u*j/n)/16)+16*Math.floor((y+v*j/n)/16));
    });
    const s=cells.size-.13*t;
    if(s>best){best=s;cover=t}
  }
  // The highest cell count is in the dispersed tail. Show the five-way
  // bursts just as the leading pairs cross and the violet trails are lit.
  if(no===17||no===18)cover=ms[no===17?114:121]/1000;
  const summary={cover,bytes:buf.length,hz,...result};
  console.log(no,buf.length,hz,result.hits,result.min.toFixed(2),result.at.toFixed(2),cover);
  writeFileSync(join(root,no+'.summary'),JSON.stringify(summary));
  writeFileSync(target,buf);
}
if(mode==='index')writeFileSync('src/lib/th10/index.json',JSON.stringify(out,null,1)+'\n');

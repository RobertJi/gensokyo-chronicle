import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {solve} from '../th08/plan.mjs';
import {verify} from '../th08/clearance.mjs';
import {field,decode} from '../../src/lib/th17/engine.ts';
const [root,mode,...keys]=process.argv.slice(2);
const book=JSON.parse(readFileSync('scripts/th17/windows.json'));
const folder='public/danmaku/th17';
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
  const layers=[];
  if(no<=4||no>=13&&no<=32||no>=37&&no<=40||no===89||no===91)layers.push('spline');
  if(no>=5&&no<=16||no>=65&&no<=68)layers.push('balls');
  if(no>=41&&no<=44||no>=77&&no<=88||[90,92,94,95,97,98,99,101].includes(no))layers.push('flights');
  if(no>=45&&no<=60||no>=73&&no<=76)layers.push('darts');
  const spline=data(Buffer.concat(layers.map(name=>readFileSync(join(root,no+'.'+name)))));
  const m=field(no,config,spline,mode==='sample');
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
  assert(json.length<65536);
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
  const summary={cover,bytes:buf.length,hz,...result};
  console.log(no,buf.length,hz,result.hits,result.min.toFixed(2),result.at.toFixed(2),cover);
  writeFileSync(join(root,no+'.summary'),JSON.stringify(summary));
  writeFileSync(target,buf);
}
if(mode==='index')writeFileSync('src/lib/th17/index.json',JSON.stringify(out,null,1)+'\n');

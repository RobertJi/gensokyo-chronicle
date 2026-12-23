// node scripts/th17/build.mjs [编号…]   重算路线并写入 .bin
// node scripts/th17/build.mjs index     按现有 .bin 重写 index.json
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {readFileSync,writeFileSync} from 'node:fs';
import {solve} from '../th08/plan.mjs';
import {verify} from '../th08/clearance.mjs';
import {field,decode} from '../../src/lib/th17/engine.ts';
import {beam} from '../../src/lib/th17/field.ts';

const keys=process.argv.slice(2);
const book=JSON.parse(readFileSync('scripts/th17/windows.json'));
// Posters picked by eye. The rest take the frame that fills the field best.
const posters=JSON.parse(readFileSync('scripts/th17/posters.json'));
const place=no=>'public/danmaku/th17/'+no+'.bin';
const load=no=>new Uint16Array(Uint8Array.from(readFileSync(place(no))).buffer);
// Length of the footage by its own frame clock, the value the player uses
const length=raw=>raw.subarray(4+2*raw[2],4+2*raw[2]+raw[3]).reduce((a,b)=>a+b,0)/1000;
const hash=buf=>createHash('sha256').update(buf).digest('hex').slice(0,12);

function poster(m,seconds){
  let cover=4,best=0;
  for(let t=2;t<Math.min(m.horizon,seconds)-.32;t+=1/6){
    const cells=new Set();
    m.visit(t,(id,x,y,u,v,a)=>{
      if(a<.55||x<0||x>192||y<4||y>222)return;
      const n=beam(id)?Math.ceil(Math.hypot(u,v)/13):1;
      for(let j=0;j<n;j++)cells.add(Math.floor((x+u*j/n)/16)+16*Math.floor((y+v*j/n)/16));
    });
    const s=cells.size-.13*t;
    if(s>best){best=s;cover=t}
  }
  return Math.round(cover*1000)/1000;
}
if(keys[0]==='index'){
  const out={};
  for(const no of Object.keys(book).map(Number)){
    const {video,part,start,full}=book[no],seconds=length(load(no));
    out[no]=[video,part,start,hash(readFileSync(place(no))),posters[no]??poster(field(no,seconds,full),seconds),seconds,full];
  }
  writeFileSync('src/lib/th17/index.json',JSON.stringify(out,null,1)+'\n');
}else for(const no of (keys.length?keys:Object.keys(book)).map(Number)){
  const {full}=book[no],old=load(no),seconds=length(old),skip=4+2*old[2];
  const clock=old.subarray(skip,skip+old[3]);
  const m=field(no,seconds,full),{hz,path}=solve(m);
  const values=[no,hz,path.length,clock.length,...path.flat().map(x=>4*x),...clock,full?1:0];
  assert(values.every(x=>Number.isInteger(x)&&x>=0&&x<65536));
  const raw=Uint16Array.from(values),scene=decode(raw);
  const result=verify(scene.model,{hz,path:scene.path.map(([,x,y])=>[x/2.25,y/2.25])});
  console.log(no,hz,'hits',result.hits,'gap',result.min.toFixed(2),'at',result.at.toFixed(2));
  writeFileSync(place(no),Buffer.from(raw.buffer));
}

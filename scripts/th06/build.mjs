// node scripts/th06/build.mjs [键…]   重算路线并写入 public/danmaku/th06/键.bin，键如 2-Normal
// node scripts/th06/build.mjs index   按现有 .bin 重写 index.json
// node scripts/th06/build.mjs clock   只换原片帧时刻，路线不动
// 原片帧时刻存在 .bin 里。设 CLOCK=时刻表.json 时改从该表读取，截到 windows.json 的 seconds。
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {solve} from '../th08/plan.mjs';
import {verify} from '../th08/clearance.mjs';
import {field,decode} from '../../src/lib/th06/engine.ts';
import {beam} from '../../src/lib/th06/field.ts';
import {names} from '../../src/lib/th06/chart.ts';

const args=process.argv.slice(2);
const book=JSON.parse(readFileSync('scripts/th06/windows.json'));
const clocks=process.env.CLOCK?JSON.parse(readFileSync(process.env.CLOCK)):null;
// Posters picked by eye. The rest take the frame that fills the field best.
const posters=JSON.parse(readFileSync('scripts/th06/posters.json'));
const place=key=>'public/danmaku/th06/'+key+'.bin';
const load=key=>new Uint16Array(Uint8Array.from(readFileSync(place(key))).buffer);
const clockOf=raw=>raw.subarray(5+2*raw[3],5+2*raw[3]+raw[4]);
const hash=buf=>createHash('sha256').update(buf).digest('hex').slice(0,12);
const split=key=>{const [no,rank]=key.split('-');return [Number(no),rank]};
function clock(key){
  if(!clocks)return existsSync(place(key))?[...clockOf(load(key))]:[];
  let at=0;
  return (clocks[key]??[]).filter(ms=>ms>=12&&ms<=book[key].seconds*1000+20).map(ms=>{const d=ms-at;at=ms;return d});
}
function poster(m){
  let cover=4,best=0;
  for(let t=2;t<Math.min(m.horizon,14);t+=1/6){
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
if(args[0]==='index'){
  const out={};
  for(const key of Object.keys(book)){
    const {video,part,start,full}=book[key],raw=load(key),seconds=clockOf(raw).reduce((a,b)=>a+b,0)/1000;
    out[key]=[video,part,start,hash(readFileSync(place(key))),posters[key]??poster(decode(raw).model),seconds,full];
  }
  writeFileSync('src/lib/th06/index.json','{\n'+Object.entries(out).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');
}else if(args[0]==='clock'){
  assert(clocks,'需要 CLOCK');
  for(const key of Object.keys(book)){
    const raw=[...load(key)],n=5+2*raw[3],ticks=clock(key);
    raw[4]=ticks.length;
    writeFileSync(place(key),Buffer.from(Uint16Array.from([...raw.slice(0,n),...ticks,book[key].full?1:0]).buffer));
  }
}else for(const key of args.length?args:Object.keys(book)){
  const [no,rank]=split(key),{full}=book[key],ticks=clock(key),seconds=ticks.reduce((a,b)=>a+b,0)/1000;
  const m=field(no,rank,seconds,full),{hz,path}=solve(m);
  const values=[no,names.indexOf(rank),hz,path.length,ticks.length,...path.flat().map(x=>4*x),...ticks,full?1:0];
  assert(values.every(x=>Number.isInteger(x)&&x>=0&&x<65536),key);
  const raw=Uint16Array.from(values),scene=decode(raw);
  const result=verify(scene.model,{hz,path:scene.path.map(([,x,y])=>[x/2.25,y/2.25])});
  console.log(key,hz,'hits',result.hits,'gap',result.min.toFixed(2),'at',result.at.toFixed(2));
  writeFileSync(place(key),Buffer.from(raw.buffer));
}

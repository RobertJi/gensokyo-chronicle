// node scripts/th13/ruled.mjs [编号…]   按规则重算路线并写入 public/danmaku/th13/编号.bin
// node scripts/th13/ruled.mjs index    按现有 .bin 重写 rule/index.json
// 原片帧时刻存在 .bin 里。设 CLOCK=时刻表.json 时改从该表读取，截到 ruled.json 的 seconds。
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {solve} from '../th08/plan.mjs';
import {verify} from '../th08/clearance.mjs';
import {field,decode} from '../../src/lib/th13/rule/engine.ts';
import {table} from '../../src/lib/th13/rule/cards/index.ts';

const args=process.argv.slice(2),load=p=>JSON.parse(readFileSync(p));
const book=load('scripts/th13/ruled.json'),clocks=process.env.CLOCK?load(process.env.CLOCK):null;
// Posters picked by eye
const posters=load('scripts/th13/posters.json');
const place=no=>'public/danmaku/th13/'+no+'.bin';
const words=no=>new Uint16Array(Uint8Array.from(readFileSync(place(no))).buffer);
const clockOf=raw=>raw.subarray(4+2*raw[2],4+2*raw[2]+raw[3]);
function clock(no){
  if(!clocks)return existsSync(place(no))?[...clockOf(words(no))]:[];
  let at=0;
  return (clocks[no]??[]).filter(ms=>ms>=12&&ms<=book[no].seconds*1000+20).map(ms=>{const d=ms-at;at=ms;return d});
}
if(args[0]==='index'){
  const out={},names=load('src/data/cards/th13.json');
  for(const no of Object.keys(book)){
    const {video,part,start,full,survival}=book[no],buf=readFileSync(place(no));
    const hash=createHash('sha256').update(buf).digest('hex').slice(0,12),seconds=clockOf(words(no)).reduce((a,b)=>a+b,0)/1000;
    out[no]=[video,part,start,hash,posters[no]??4,seconds,full,survival,full?names[no-1].ja:''];
  }
  writeFileSync('src/lib/th13/rule/index.json','{\n'+Object.entries(out).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');
}else for(const key of args.length?args:Object.keys(book)){
  const no=Number(key),{full,rank}=book[key],ticks=clock(key),seconds=ticks.reduce((a,b)=>a+b,0)/1000;
  const m=field(no,rank,seconds,full,table),{hz,path}=solve(m);
  const values=[no,hz,path.length,ticks.length,...path.flat().map(x=>4*x),...ticks,full?1:0];
  assert(values.every(x=>Number.isInteger(x)&&x>=0&&x<65536),key);
  const raw=Uint16Array.from(values),scene=decode(raw,rank,table);
  const result=verify(scene.model,{hz,path:scene.path.map(([,x,y])=>[x/2.25,y/2.25])});
  console.log(key,rank,hz,'hits',result.hits,'gap',result.min.toFixed(2),'at',result.at.toFixed(2));
  writeFileSync(place(key),Buffer.from(raw.buffer));
}

// node scripts/th20/ruled.mjs [编号…]   按规则重算路线并写入 public/danmaku/th20/编号.bin
// node scripts/th20/ruled.mjs index    按现有 .bin 重写 src/lib/th20/index.json
// 原片恒定 30 帧，帧时刻由 ruled.json 的 seconds 算出
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {readFileSync,writeFileSync} from 'node:fs';
import {solve} from '../th08/plan.mjs';
import {verify} from '../th08/clearance.mjs';
import {field,decode} from '../../src/lib/th20/engine.ts';
import {table} from '../../src/lib/th20/cards/index.ts';

const args=process.argv.slice(2),load=p=>JSON.parse(readFileSync(p));
const book=load('scripts/th20/ruled.json');
// Posters picked by eye
const posters=load('scripts/th20/posters.json');
const place=no=>'public/danmaku/th20/'+no+'.bin';
const words=no=>new Uint16Array(Uint8Array.from(readFileSync(place(no))).buffer);
const clockOf=raw=>raw.subarray(4+2*raw[2],4+2*raw[2]+raw[3]);
const at=i=>Math.round(i*1000/30);
const clock=no=>Array.from({length:Math.round(book[no].seconds*30)},(_,i)=>at(i+1)-at(i));
if(args[0]==='index'){
  const out={};
  for(const no of Object.keys(book)){
    const {video,part,start,full,survival,ja}=book[no],buf=readFileSync(place(no));
    const hash=createHash('sha256').update(buf).digest('hex').slice(0,12),seconds=clockOf(words(no)).reduce((a,b)=>a+b,0)/1000;
    out[no]=[video,part,start,hash,posters[no]??4,seconds,full,survival,full?ja:''];
  }
  writeFileSync('src/lib/th20/index.json','{\n'+Object.entries(out).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');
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

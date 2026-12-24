// node scripts/th09/ruled.mjs [编号-档…]  按规则重算路线并写入 public/danmaku/th09/编号-档.bin（档 2、3 为蓄力，4 为 Boss）
// node scripts/th09/ruled.mjs index       按现有 .bin 重写 src/lib/th09/index.json
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {readFileSync,writeFileSync} from 'node:fs';
import {solve} from '../th08/plan.mjs';
import {verify} from '../th08/clearance.mjs';
import {field,decode} from '../../src/lib/th09/engine.ts';
import {table} from '../../src/lib/th09/cards/index.ts';
import {keys} from './keys.mjs';

const args=process.argv.slice(2),place=key=>'public/danmaku/th09/'+key+'.bin';
if(args[0]==='index'){
  const posters=JSON.parse(readFileSync('scripts/th09/posters.json')),out={};
  for(const key of keys)out[key]=[createHash('sha256').update(readFileSync(place(key))).digest('hex').slice(0,12),posters[key]??4];
  writeFileSync('src/lib/th09/index.json','{\n'+Object.entries(out).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');
}else for(const key of args.length?args:keys){
  const [no,kind]=key.split('-').map(Number),m=field(no,kind,table),{hz,path}=solve(m);
  const values=[no*10+kind,hz,path.length,...path.flat().map(x=>4*x)];
  assert(values.every(x=>Number.isInteger(x)&&x>=0&&x<65536),key);
  const raw=Uint16Array.from(values),scene=decode(raw,no,kind,table);
  const result=verify(scene.model,{hz,path:scene.path.map(([,x,y])=>[x/2.25,y/2.25])});
  console.log(key,hz,'hits',result.hits,'gap',result.min.toFixed(2),'at',result.at.toFixed(2));
  writeFileSync(place(key),Buffer.from(raw.buffer));
}

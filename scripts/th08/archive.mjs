// Package each original number separately. This also checks adjacent-title
// grouping, e.g. Last Word is a separate rank even when issued by a stage boss.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { unpack } from '../../src/lib/th08/motion.ts';
const root=process.argv[2];
const only=Number(process.argv[3]);
const previous=only?JSON.parse(readFileSync('src/lib/th08/index.json')):null;
const counts=only?JSON.parse(readFileSync('scripts/th08/samples.json')):null;
const rows=JSON.parse(readFileSync('src/data/cards/th08.json'));
const out='public/danmaku/th08', index={}, samples=[], report=[];
mkdirSync(out,{recursive:true});
let last,group,stage,frames=0;
for(const row of rows) {
  const no=row.no, title=row.ja.replace(/[ 　]+-[^-「」]+-(?=」)/,'');
  if(last!==title || stage!==row.stage || index[group+'-'+row.lv[0]])group=no;
  last=title;stage=row.stage;
  const key=group+'-'+row.lv[0];
  if(index[key])throw Error('Duplicate rank: '+key);
  if(only && no!==only){
    if(previous[key]?.[0]!==no)throw Error('Regenerate all groups after regrouping');
    index[key]=previous[key];
    samples.push('  "' + no + '": ' + JSON.stringify(counts[no]));
    continue;
  }
  const raw=readFileSync(join(root,'compiled',no+'.bin'));
  const motion=unpack(new Uint16Array(raw.buffer,raw.byteOffset,raw.length/2));
  const {path,hz,min,hits}=JSON.parse(readFileSync(join(root,'paths',no+'.json')));
  if(hits || min<0 || motion.no!==no)throw Error('Invalid route '+no);
  const route=new Uint16Array([hz,path.length,...path.flat().map(v=>v*4)]);
  const joined=Buffer.concat([Buffer.from(route.buffer),raw]);
  const digest=createHash('sha256').update(joined).digest('hex').slice(0,10);
  writeFileSync(join(out,no+'.bin'),joined);
  const history=readFileSync(join(root,'compiled',no+'.csv'),'utf8').trim().split('\n').map(row=>row.split(',').map(Number));
  frames+=history.length;
  if(motion.ms.length!==history.length)throw Error('Missing frame '+no);
  samples.push('  "' + no + '": ' + JSON.stringify(history));
  index[key]=[no,motion.part,digest];
  report.push([no,group,row.lv[0],motion.part,motion.start,history.length,min.toFixed(2),joined.length]);
}
writeFileSync('src/lib/th08/index.json',JSON.stringify(index,null,1)+'\n');
writeFileSync('scripts/th08/samples.json','{\n'+samples.join(',\n')+'\n}\n');
console.log(report.length,frames,'frames',new Set(report.map(r=>r[1])).size,'groups',report.reduce((a,b)=>a+b[7],0),'bytes');

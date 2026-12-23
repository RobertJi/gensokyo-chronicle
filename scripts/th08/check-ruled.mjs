// node scripts/th08/check-ruled.mjs   规则生成的各档：数据、时码、封面、路线和空场
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {decode} from '../../src/lib/th08/rule/engine.ts';
import {table} from '../../src/lib/th08/rule/cards/index.ts';
import {glow} from '../../src/lib/th08/rule/art.ts';
import {beam} from '../../src/lib/th08/rule/field.ts';
import {verify} from './clearance.mjs';

const load=p=>JSON.parse(readFileSync(p)),index=load('src/lib/th08/rule/index.json'),book=load('scripts/th08/ruled.json');
const old=Object.fromEntries(Object.values(load('src/lib/th08/index.json')).map(row=>[row[0],row])),cards=load('src/data/cards/th08.json');
const keys=Object.keys(book),only=process.argv.slice(2);
assert.deepEqual(Object.keys(index),keys);
assert.deepEqual(cards.map(c=>c.no).filter(no=>!book[no]),[]);
const listed=table.flatMap(([l])=>l);
assert.equal(new Set(listed).size,listed.length);
assert.deepEqual([...listed].sort((a,b)=>a-b),keys.map(Number));
let frames=0,checks=0,narrow=['',9];
const gaps=[];
for(const key of only.length?only:keys){
  const no=Number(key),buf=readFileSync('public/danmaku/th08/'+key+'.bin'),e=book[key];
  assert.equal(cards[no-1].lv[0].replace(/\s/g,''),e.rank);
  const {seconds,full,model,stamps,path,hz,no:own}=decode(new Uint16Array(Uint8Array.from(buf).buffer),e.rank,table);
  const hash=createHash('sha256').update(buf).digest('hex').slice(0,10),cover=index[key][4];
  assert.equal(own,no);
  assert.deepEqual(index[key],[e.video,e.part,e.start,hash,cover,seconds,e.full,e.survival,e.full?cards[no-1].ja:'']);
  assert.deepEqual(old[no].slice(0,3),[no,e.part,hash]);
  assert.equal(full,e.full);
  assert.ok(Math.abs(seconds-e.seconds)<.09,key+' '+seconds+' '+e.seconds);
  assert.ok(full||seconds<=27.53,key);
  assert.ok(stamps.every((ms,i)=>i?ms>stamps[i-1]&&ms-stamps[i-1]<=1100:ms<90),key);
  assert.ok(cover>0&&cover<model.horizon);
  assert.ok(path.at(-1)[0]>=model.horizon-1e-6);
  assert.ok(path.every(([,x,y])=>x>=0&&x<=432&&y>=0&&y<=504));
  let drawn=0,gap=0,worst=0,when=0;
  for(let i=0;i<model.horizon*60;i++){
    const t=i/60;
    let count=0;
    model.visit(t,(id,x,y,u,v,a,s)=>{
      if(!Number.isFinite(x+y+u+v+a+s)||s<0||a<0||a>1.000001)throw Error('Invalid ink '+key+' '+t);
      if(glow(id))return;
      if(a>.21&&(beam(id)||x>=0&&x<192&&y>=0&&y<224))count++;
    });
    if(t>4)gap=count?0:gap+1;
    if(gap>worst){worst=gap;when=t}
    drawn+=count;
  }
  assert.ok(drawn>0,key);
  if(worst>68)gaps.push([key,(when-worst/60).toFixed(2),(worst/60).toFixed(2)]);
  const result=verify(model,{hz,path:path.map(([,x,y])=>[x/2.25,y/2.25])});
  assert.equal(result.hits,0,'Route mismatch for '+key+' at '+result.at);
  if(result.min<narrow[1])narrow=[key,result.min];
  checks+=Math.ceil(model.horizon*120);frames+=stamps.length;
}
console.log({ranks:only.length||keys.length,frames,checks,narrow,gaps});

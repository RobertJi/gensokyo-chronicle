// node scripts/th09/check.mjs [编号-档…]   数据、封面、原片对照点、路线和空场
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {decode,footage} from '../../src/lib/th09/engine.ts';
import {table} from '../../src/lib/th09/cards/index.ts';
import {glow} from '../../src/lib/th09/art.ts';
import {beam} from '../../src/lib/th08/rule/field.ts';
import {verify} from '../th08/clearance.mjs';
import {keys} from './keys.mjs';

const index=JSON.parse(readFileSync('src/lib/th09/index.json')),only=process.argv.slice(2);
assert.deepEqual(Object.keys(index),keys);
const listed=table.flatMap(([l])=>l);
assert.equal(new Set(listed).size,35);
assert.equal(listed.length,35);
let checks=0,narrow=['',9];
const gaps=[];
for(const key of only.length?only:keys){
  const [no,kind]=key.split('-').map(Number),buf=readFileSync('public/danmaku/th09/'+key+'.bin');
  const {model,path,hz}=decode(new Uint16Array(Uint8Array.from(buf).buffer),no,kind,table),{calls}=model.card;
  const [hash,cover]=index[key];
  assert.equal(createHash('sha256').update(buf).digest('hex').slice(0,12),hash);
  assert.ok(cover>0&&cover<model.horizon);
  assert.ok(calls.length>0,key);
  assert.ok(calls.every((c,i)=>c.level&&c.at>0&&c.at<3279&&(!i||c.f>calls[i-1].f)),key+' calls');
  assert.ok(footage(calls,0)>0&&footage(calls,model.horizon)<3279);
  if(kind<4)assert.ok(calls.every(c=>c.level.includes(kind===2?'Fairy':'Witch')),key+' level');
  assert.ok(path.at(-1)[0]>=model.horizon-1e-6);
  assert.ok(path.every(([,x,y])=>x>=54&&x<=378&&y>=0&&y<=504),key+' leaves the field');
  let drawn=0,gap=0,worst=0,when=0;
  for(let i=0;i<model.horizon*60;i++){
    const t=i/60;
    let count=0;
    model.visit(t,(id,x,y,u,v,a,s)=>{
      if(!Number.isFinite(x+y+u+v+a+s)||s<0||a<0||a>1.000001)throw Error('Invalid ink '+key+' '+t);
      if(!glow(id)&&a>.21&&(beam(id)||x>=24&&x<168&&y>=0&&y<224))count++;
    });
    gap=count?0:gap+1;
    if(gap>worst){worst=gap;when=t}
    drawn+=count;
  }
  assert.ok(drawn>0,key);
  if(worst>(kind<4?270:110))gaps.push([key,(when-worst/60).toFixed(2),(worst/60).toFixed(2)]);
  const result=verify(model,{hz,path:path.map(([,x,y])=>[x/2.25,y/2.25])});
  assert.equal(result.hits,0,'Route mismatch for '+key+' at '+result.at);
  if(result.min<narrow[1])narrow=[key,result.min];
  checks+=Math.ceil(model.horizon*120);
}
console.log({demos:only.length||keys.length,checks,narrow,gaps});

// node scripts/th18/check.mjs th18|th19
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {decode,beam,harmless} from '../../src/lib/th18/engine.ts';
import {verify} from '../th08/clearance.mjs';

const game=process.argv[2];
assert(game==='th18'||game==='th19','先写 th18 或 th19');
const {book:set}=await import('../../src/lib/'+game+'/cards/index.ts');
const load=path=>JSON.parse(readFileSync(path,'utf8'));
const index=load('src/lib/'+game+'/index.json');
const book=load('scripts/'+game+'/windows.json');
const facts=load('scripts/'+game+'/facts.json');
const cards=load('src/data/cards/'+game+'.json');
assert.equal(cards.length,{th18:97,th19:36}[game]);
assert.equal(Object.keys(index).length,cards.length);
let frames=0,checks=0,long=0,bytes=0,most=[0,0],slow=[0,0];
const gaps=[],models=new Map(),edge=set.edge;
for(const {no} of cards){
  const buf=readFileSync('public/danmaku/'+game+'/'+no+'.bin'),entry=book[no],from=performance.now();
  const {seconds,full,model,stamps,path,hz,no:actual}=decode(set,new Uint16Array(Uint8Array.from(buf).buffer));
  const spent=performance.now()-from;
  if(spent>slow[1])slow=[no,Math.round(spent)];
  const hash=createHash('sha256').update(buf).digest('hex').slice(0,12);
  const cover=index[no][4];
  models.set(no,model);
  assert.equal(actual,no);
  assert.deepEqual(index[no],[entry.video,entry.part,entry.start,hash,cover,seconds,entry.full]);
  assert.ok(Math.abs(seconds-entry.seconds)<.09,'Length of '+no);
  assert.equal(full,entry.full);
  assert.ok(full||seconds<=27.5);
  assert.ok(cover>=0&&cover<model.horizon);
  assert.ok(stamps.every((ms,i)=>i?ms>stamps[i-1]:ms===0));
  assert.ok(path.at(-1)[0]>=model.horizon-1e-6);
  assert.ok(path.every(([,x,y])=>x>=edge*2.25&&x<=432-edge*2.25&&y>=0&&y<=504),'Route leaves the field '+no);
  let drawn=0,gap=0,worst=0,when=0;
  for(let i=0;i<model.horizon*60;i++){
    const t=i/60;
    let count=0;
    model.visit(t,(id,x,y,u,v,a,s)=>{
      if(!Number.isFinite(x+y+u+v+a+s)||s<0||a<0||a>1.000001)throw Error('Invalid ink '+no+' '+t);
      if(harmless(set.sprites,id))return;
      if(a>.21&&(beam(id)||x>=edge&&x<192-edge&&y>=0&&y<224))count++;
    });
    if(count>most[1])most=[no,count];
    if(t>3.33)gap=count?0:gap+1;
    if(gap>worst){worst=gap;when=t}
    drawn+=count;
  }
  assert.ok(drawn>0);
  if(worst>68)gaps.push([no,(when-worst/60).toFixed(2),(worst/60).toFixed(2)]);
  const result=verify(model,{hz,path:path.map(([,x,y])=>[x/2.25,y/2.25])});
  assert.equal(result.hits,0,'Route mismatch for '+no+' at '+result.at);
  checks+=Math.ceil(model.horizon*120);
  bytes+=buf.length;
  frames+=stamps.length;
  if(full)long++;
}
// Numbers read off the footage: [card, frame, sprite ids, bullets in the field, allowed error]
for(const [no,f,ids,n,slack=0] of facts){
  let seen=0;
  models.get(no).visit(f/30,(id,x,y,u,v,a)=>{if(ids.includes(id)&&a>.35&&x>edge&&x<192-edge&&y>0&&y<224)seen++});
  assert.ok(Math.abs(seen-n)<=slack,'No.'+no+' frame '+f+': '+seen+' instead of '+n);
}
console.log({cards:cards.length,facts:facts.length,frames,long,checks,bytes,most,slow,gaps});

// node scripts/th06/check.mjs   数据、时码、封面、路线与若干从原片读出的数目
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {decode} from '../../src/lib/th06/engine.ts';
import {beam,glow} from '../../src/lib/th06/field.ts';
import {verify} from '../th08/clearance.mjs';

const load=path=>JSON.parse(readFileSync(path,'utf8'));
const index=load('src/lib/th06/index.json'),book=load('scripts/th06/windows.json');
const keys=load('src/data/cards/th06.json').flatMap(c=>c.lv.map(rank=>c.no+'-'+rank));
assert.equal(keys.length,132);
assert.deepEqual(Object.keys(index),keys);
assert.deepEqual(Object.keys(book),keys);
let frames=0,checks=0,bytes=0,narrow=['',9];
const gaps=[],bare=[],models=new Map();
for(const key of keys){
  const buf=readFileSync('public/danmaku/th06/'+key+'.bin'),entry=book[key];
  const {seconds,full,model,stamps,path,hz,no,rank}=decode(new Uint16Array(Uint8Array.from(buf).buffer));
  const hash=createHash('sha256').update(buf).digest('hex').slice(0,12),cover=index[key][4];
  models.set(key,model);
  assert.equal(no+'-'+rank,key);
  assert.deepEqual(index[key],[entry.video,entry.part,entry.start,hash,cover,seconds,entry.full]);
  assert.equal(full,entry.full);
  if(entry.video){
    assert.ok(Math.abs(seconds-entry.seconds)<.09,key+' '+seconds+' '+entry.seconds);
    assert.ok(full||seconds<=27.5,key);
    assert.ok(stamps.every((ms,i)=>i?ms>stamps[i-1]&&ms-stamps[i-1]<=1100:ms<90),key);
  }else{assert.equal(stamps.length,0);bare.push(key)}
  assert.ok(cover>=0&&cover<model.horizon);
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
    if(t>3.33)gap=count?0:gap+1;
    if(gap>worst){worst=gap;when=t}
    drawn+=count;
  }
  assert.ok(drawn>0,key);
  if(worst>68)gaps.push([key,(when-worst/60).toFixed(2),(worst/60).toFixed(2)]);
  const result=verify(model,{hz,path:path.map(([,x,y])=>[x/2.25,y/2.25])});
  assert.equal(result.hits,0,'Route mismatch for '+key+' at '+result.at);
  if(result.min<narrow[1])narrow=[key,result.min];
  checks+=Math.ceil(model.horizon*120);
  bytes+=buf.length;
  frames+=stamps.length;
}
checkRules();
console.log({ranks:keys.length,frames,checks,bytes,narrow,bare,gaps});

// Frames of the 30 Hz footage, one kind of bullet at a time
function shown(key,f,...ids){
  const items=[];
  models.get(key).visit(f/30,(id,x,y,u,v,a,size)=>{if(ids.includes(id)&&a>.35)items.push({x,y,u,v,size})});
  return items;
}
// Numbers read off the footage, see docs/th06-demos.md
function checkRules(){
  // Rings and sheaves: how many bullets of a sort are out at a given frame
  for(const [key,f,n,...ids] of [
    ['1-Hard',30,42,1],['4-Normal',20,6,16],['5-Hard',18,24,16],['5-Lunatic',18,39,16],['19-Normal',20,8,55],
    ['24-Hard',30,96,1],['24-Lunatic',30,120,1],['28-Easy',14,80,60],['28-Hard',14,160,60],
    ['31-Normal',14,30,7],['31-Hard',14,40,7],['31-Lunatic',14,56,7],['36-Normal',30,128,21],
    ['38-Hard',30,22,70],['38-Lunatic',30,40,70],['39-Hard',30,48,60],['39-Lunatic',30,104,60],
    ['49-Hard',12,6,74],['49-Lunatic',12,8,74],['64-Extra',32,88,11]])
    assert.equal(shown(key,f,...ids).length,n,key+' @ '+f);
  // Perfect Freeze: every ball of the burst is white and at rest once it has frozen
  const still=[110,130].map(f=>shown('6-Hard',f,6));
  assert.ok(still[0].length>60&&still[0].every((p,i)=>Math.hypot(p.x-still[1][i].x,p.y-still[1][i].y)<.01));
}

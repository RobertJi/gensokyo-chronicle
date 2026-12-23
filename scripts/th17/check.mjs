import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {decode} from '../../src/lib/th17/engine.ts';
import {beam,glow} from '../../src/lib/th17/field.ts';
import {verify} from '../th08/clearance.mjs';

const load=path=>JSON.parse(readFileSync(path,'utf8'));
const index=load('src/lib/th17/index.json');
const book=load('scripts/th17/windows.json');
const cards=load('src/data/cards/th17.json');
assert.equal(cards.length,101);
assert.equal(Object.keys(index).length,cards.length);
let frames=0,checks=0,long=0,bytes=0;
const gaps=[],models=new Map();
for(const {no} of cards){
  const buf=readFileSync('public/danmaku/th17/'+no+'.bin');
  const entry=book[no];
  const {seconds,full,model,stamps,path,hz,no:actual}=decode(new Uint16Array(Uint8Array.from(buf).buffer));
  const hash=createHash('sha256').update(buf).digest('hex').slice(0,12);
  const cover=index[no][4];
  models.set(no,model);
  assert.equal(actual,no);
  assert.deepEqual(index[no],[entry.video,entry.part,entry.start,hash,cover,seconds,entry.full]);
  assert.ok(Math.abs(seconds-entry.seconds)<.09);
  assert.equal(full,entry.full);
  assert.ok(full||seconds<=27.5);
  assert.ok(cover>=0&&cover<model.horizon);
  assert.equal(stamps.length,entry.window[1]-entry.window[0]);
  assert.ok(stamps.every((ms,i)=>i?ms>stamps[i-1]:ms===0));
  assert.ok(path.at(-1)[0]>=model.horizon-1e-6);
  assert.ok(path.every(([,x,y])=>x>=0&&x<=432&&y>=0&&y<=504));
  let drawn=0,gap=0,worst=0,when=0;
  for(let i=0;i<model.horizon*60;i++){
    const t=i/60;
    let count=0;
    model.visit(t,(id,x,y,u,v,a,s)=>{
      if(!Number.isFinite(x+y+u+v+a+s)||s<0||a<0||a>1.000001)throw Error('Invalid ink '+no+' '+t);
      if(glow(id))return;
      if(a>.21&&(beam(id)||x>=0&&x<192&&y>=0&&y<224))count++;
    });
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
checkRules();
console.log({cards:cards.length,frames,long,checks,bytes,gaps});

// Frames of the 30 Hz footage, one kind of bullet at a time
function shown(no,f,...ids){
  const items=[];
  models.get(no).visit(f/30,(id,x,y,u,v,a,size)=>{if(ids.includes(id)&&a>.35)items.push({x,y,u,v,size})});
  return items;
}
function away(p,x,y){return Math.hypot(p.x-x,p.y-y)}

// Numbers read off the footage, see docs/th17-demos.md
function checkRules(){
  // Rings of stones: 10, 20, 20, 26 in limbo and 5, 10, 14, 16 for the babies
  for(const [no,f,n] of [[5,56,10],[6,60,20],[8,56,26],[9,55,5],[10,58,10],[11,55,14],[12,55,16]])
    assert.equal(shown(no,f,56,77).length,n,'Ring of '+no);
  // Seeds of the last card: neighbours in time are 137.5 degrees apart
  const seeds=shown(101,120,17).map(p=>Math.atan2(p.y-64,p.x-96)*180/Math.PI),step=((seeds[1]-seeds[0])%360+360)%360;
  assert.ok(Math.min(Math.abs(step-137.5),Math.abs(step-222.5))<.1,'Golden angle '+step);
  // Ten souls in the first wave of the endurance card
  assert.equal(shown(100,200,36).length,10);
}

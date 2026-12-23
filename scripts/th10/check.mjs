import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {decode} from '../../src/lib/th10/engine.ts';
import {verify} from '../th08/clearance.mjs';

const load=path=>JSON.parse(readFileSync(path,'utf8'));
const index=load('src/lib/th10/index.json');
const book=load('scripts/th10/windows.json');
const cards=load('src/data/cards/th10.json');
assert.equal(cards.length,110);
assert.equal(Object.keys(index).length,cards.length);
let frames=0,checks=0,full=0,bytes=0,measured=0;
const gaps=[];
for(const {no} of cards){
  const buf=readFileSync('public/danmaku/th10/'+no+'.bin');
  const entry=book[no];
  const {fit,model,stamps,path,hz,spline,no:actual}=decode(new Uint16Array(Uint8Array.from(buf).buffer));
  const hash=createHash('sha256').update(buf).digest('hex').slice(0,12);
  const cover=index[no][4];
  assert.equal(actual,no);
  if(no===17||no===18)checkAmulet(model,no);
  assert.deepEqual(index[no],[entry.video,entry.part,entry.start,hash,cover,fit.seconds,fit.full]);
  assert.equal(fit.seconds,entry.seconds);
  assert.equal(fit.full,entry.full);
  assert.ok(fit.full||fit.seconds<=27.5);
  if([51,52,53,90,91,92,93,94,95,96,97,103,108,109,110].includes(no))assert.ok(fit.full);
  assert.ok(Math.abs(stamps.at(-1)-fit.seconds*1000)<1);
  assert.ok(fit.knots.flat().every(Number.isFinite));
  assert.ok(fit.profiles.flat().every(Number.isFinite));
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
      if(id>=80&&id<=82)return;
      if(a>.21&&(id>=140||x>=0&&x<192&&y>=0&&y<224))count++;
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
  if(fit.full)full++;
  if(spline.length||fit.profiles.length)measured++;
}
console.log({cards:cards.length,frames,measured,full,checks,bytes,gaps});

function checkAmulet(model,no){
  const first=no===17?70:72,arms=no===17?10:12;
  function frame(f,id=18){
    const items=[];
    model.visit(f/30,(kind,x,y,u,v,a)=>{
      if(kind===id&&a>.35)items.push({x,y,u,v});
    });
    return items;
  }
  assert.equal(frame(first+2).length,arms*5);
  assert.equal(frame(first+7).length,arms*10);
  assert.equal(frame(first+8,82).length,arms);
  assert.ok(frame(first+40,81).length>=arms);
  assert.equal(frame(first+70,81).length,0);
  const before=frame(first+26),after=frame(first+42);
  // Follow the outward grain of each of the first two bursts.
  for(const [i,sign] of [[0,1],[arms*5,-1]]){
    const a=before[i],b=after[i];
    assert.ok(Math.abs(a.u*b.v-a.v*b.u-sign)<1e-5);
  }
  for(let wave=1;wave<=4;wave++){
    const f=first+180*wave;
    const {x,y}=model.emitter(f/30);
    assert.ok(frame(f-4).some(p=>p.y>120),'Old wave cut short');
    assert.ok(frame(f+2).filter(p=>Math.hypot(p.x-x,p.y-y)<14).length>=arms*5);
  }
}

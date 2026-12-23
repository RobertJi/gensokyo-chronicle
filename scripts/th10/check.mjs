import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {decode} from '../../src/lib/th10/engine.ts';
import {beam,glow} from '../../src/lib/th10/field.ts';
import {verify} from '../th08/clearance.mjs';

const load=path=>JSON.parse(readFileSync(path,'utf8'));
const index=load('src/lib/th10/index.json');
const book=load('scripts/th10/windows.json');
const cards=load('src/data/cards/th10.json');
assert.equal(cards.length,110);
assert.equal(Object.keys(index).length,cards.length);
let frames=0,checks=0,long=0,bytes=0;
const gaps=[],models=new Map();
for(const {no} of cards){
  const buf=readFileSync('public/danmaku/th10/'+no+'.bin');
  const entry=book[no];
  const {seconds,full,model,stamps,path,hz,no:actual}=decode(new Uint16Array(Uint8Array.from(buf).buffer));
  const hash=createHash('sha256').update(buf).digest('hex').slice(0,12);
  const cover=index[no][4];
  models.set(no,model);
  assert.equal(actual,no);
  assert.deepEqual(index[no],[entry.video,entry.part,entry.start,hash,cover,entry.seconds,entry.full]);
  assert.ok(Math.abs(seconds-entry.seconds)<.001);
  assert.equal(full,entry.full);
  assert.ok(full||seconds<=27.5);
  if([51,52,53,90,91,92,93,94,95,96,97,103,108,109,110].includes(no))assert.ok(full);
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
for(const no of [15,16,17,18])checkAmulet(models.get(no),no);
checkRules();
console.log({cards:cards.length,frames,long,checks,bytes,gaps});

// Frames of the 30 Hz footage, one kind of bullet at a time
function shown(no,f,...ids){
  const items=[];
  models.get(no).visit(f/30,(id,x,y,u,v,a,size)=>{if(ids.includes(id)&&a>.35)items.push({x,y,u,v,size})});
  return items;
}
function away(p,x,y){return Math.hypot(p.x-x,p.y-y)}

// Numbers read off the footage, see docs/th10-demos.md
function checkRules(){
  // Sanae's stars: 100 grains, three or five copies from frame 98 on
  assert.equal(shown(58,96,11).length,100);
  assert.equal(shown(59,96,11).length,100);
  assert.equal(new Set(shown(59,140,11).map(p=>Math.round((p.x+p.y*999)*9))).size>300,true);
  // Guest stars: a needle every two frames, 11.25 degrees apart
  const needles=shown(62,70,151).filter(p=>p.x<60).map(p=>Math.atan2(p.v,p.u)*180/Math.PI).sort((a,b)=>a-b);
  assert.ok(needles.some((a,i)=>i&&Math.abs(a-needles[i-1]-11.25)<.01));
  // The sunflower head: neighbours in time are 137.5 degrees apart
  const seeds=shown(74,120,11).filter(p=>away(p,96,112)>40),turn=p=>Math.atan2(p.y-112,p.x-96)*180/Math.PI;
  const step=((turn(seeds.at(-1))-turn(seeds.at(-2)))%360+360)%360;
  assert.ok(Math.min(Math.abs(step-137.5),Math.abs(step-222.5))<4,'Golden angle '+step);
  // Porridge bowls: 34 husks on Easy, 50 above, centred 32 units apart
  for(const [no,n] of [[82,34],[83,50],[85,50]])
    assert.equal(shown(no,50,130).filter(p=>Math.abs(away(p,112,84)-shown(no,50,130).map(q=>away(q,112,84))[0])<.01).length,n);
  // Mishaguji: rings of 60
  const reach=shown(110,60,23).map(p=>away(p,96,64)).sort((a,b)=>a-b);
  assert.ok(reach[59]-reach[0]<.01&&reach[60]-reach[0]>5);
  // Moriya's iron hoops: three rings of 42 stand still before they roll
  for(const q of [24,32,40])assert.equal(shown(103,63.5,18).filter(p=>Math.abs(away(p,96,112)-q)<.05).length,42);
  // Pillars come down in mirrored pairs
  const pillars=shown(78,100,152);
  assert.ok(pillars.length>=4&&pillars.every(p=>pillars.some(q=>Math.abs(p.x+q.x-192)<1e-6)));
  // The five-lobed wreath
  assert.equal(shown(94,99,40).length,240);
}

function checkAmulet(model,no){
  const first=[70,69,70,72][no-15],arms=[6,8,10,12][no-15];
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
    assert.ok(frame(f-4).some(p=>p.y>108),'Old wave cut short');
    assert.ok(frame(f+2).filter(p=>Math.hypot(p.x-x,p.y-y)<14).length>=arms*5);
  }
}

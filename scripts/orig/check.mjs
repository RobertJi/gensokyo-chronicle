// node scripts/orig/check.mjs
// 龙胆一华的九张符卡共十二档：路线无碰撞，数目和节奏与符卡释义里写的一致。
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {decode,harmless,beam} from '../../src/lib/th18/engine.ts';
import {book} from '../../src/lib/orig/cards/index.ts';
import {ceasefire} from '../../src/lib/orig/cards/street.ts';
import {verify} from '../th08/clearance.mjs';

const load=path=>JSON.parse(readFileSync(path,'utf8'));
const index=load('src/lib/orig/index.json'),cards=load('src/data/cards/orig.json'),posters=load('scripts/orig/posters.json');
assert.equal(cards.length,12);
assert.equal(Object.keys(index).length,12);
const models=new Map();
let checks=0;
for(const {no,lv} of cards){
  assert.deepEqual(lv,[no<=4?['Easy','Normal','Hard','Lunatic'][no-1]:'Lunatic']);
  const buf=readFileSync('public/danmaku/orig/'+no+'.bin');
  const {seconds,full,model,path,hz,no:actual}=decode(book,new Uint16Array(Uint8Array.from(buf).buffer));
  assert.equal(actual,no);
  assert.equal(full,false);
  assert.ok(Math.abs(seconds-27.5)<.09);
  assert.deepEqual(index[no],['',0,0,createHash('sha256').update(buf).digest('hex').slice(0,12),posters[no],seconds,false]);
  assert.ok(path.every(([,x,y])=>x>=0&&x<=432&&y>=0&&y<=504),'纸鹤出界 '+no);
  for(let i=0;i<model.horizon*60;i++)model.visit(i/60,(id,x,y,u,v,a,s)=>{
    if(!Number.isFinite(x+y+u+v+a+s)||s<0||a<0||a>1.000001)throw Error('Invalid ink '+no+' '+i/60);
  });
  const result=verify(model,{hz,path:path.map(([,x,y])=>[x/2.25,y/2.25])});
  assert.equal(result.hits,0,'Route mismatch for '+no+' at '+result.at);
  checks+=Math.ceil(model.horizon*120);
  models.set(no,model);
}
// 某一帧（30 Hz）上某几种弹的清单
const shown=(no,f,...ids)=>{
  const items=[];
  models.get(no).visit(f/30,(id,x,y,u,v,a,size)=>{if(ids.includes(id)&&a>0)items.push({x,y,u,v,size})});
  return items;
};
// 一碗饭八十八粒，四档都是：三十粒漆碗，五十八粒米。Lunatic 双手齐泼，是两碗
for(const no of [1,2,3])assert.deepEqual([shown(no,60,10).length,shown(no,60,16).length],[30,58],'Bowl of '+no);
assert.deepEqual([shown(4,60,10).length,shown(4,60,16).length],[60,116]);
// 一碗的间隔 76、46、34、26 帧，碗底的弹速逐档加快
const pace=no=>Math.max(...shown(no,75,10).map(b=>Math.hypot(b.x-96,b.y-62)));
assert.ok(pace(1)<pace(2)&&pace(2)<pace(3)&&pace(3)<pace(4));
const served=(no,until)=>{let n=0;for(let f=52;f<until;f++)if(shown(no,f,10).length>shown(no,f-1,10).length)n++;return n};
assert.deepEqual([1,2,3,4].map(no=>served(no,52+4*[76,46,34,26][no-1])),[4,4,5,4]);
// 四相各占 195 帧，气的颜色依次是蓝、粉、黄、红
for(const [f,id] of [[100,320],[300,321],[500,322],[700,323]])assert.equal(shown(6,f,id).length,1,'Stance at '+f);
// 返技：纸鹤打 18 发、停 54 帧；她攒够三发还一记，对准自机的一颗最快
assert.equal(Array.from({length:30},(_,k)=>ceasefire((42+4.5*k)/30)).filter(x=>!x).length,18);
assert.ok(ceasefire(1)&&!ceasefire(42/30)&&ceasefire((42+81)/30));
assert.equal(shown(7,42+4.5*2+2,100).length,3);
assert.equal(shown(7,42+4.5*1+2,100).length,0);
// 替身：每轮收三十六颗
assert.equal(shown(8,44+40,0).length,36);
// 牢房十年后剩 44 × 58，自机一直在牢房里
const bars=shown(9,820,146);
assert.equal(bars.length,4);
assert.ok(Math.abs(Math.max(...bars.map(b=>Math.abs(b.u)))-44)<.01&&Math.abs(Math.max(...bars.map(b=>Math.abs(b.v)))-58)<.01);
// 五个孩子，晚钟每 240 帧一次
assert.equal(shown(10,300,350,351,352,353,354).length,5);
assert.equal(shown(10,245,357).length,1);
// 无睛之龙：一颗头六十节身子。点睛之后四十节，最后化成雨
assert.equal(shown(11,400,360).length,1);
assert.equal(shown(11,400,361).length,60);
// 扑过头的时候龙会游出版面，所以取整段追逐里露出最多的一帧
const hunt=Array.from({length:39},(_,k)=>100+10*k);
assert.equal(Math.max(...hunt.map(f=>shown(12,f,362).length)),1);
assert.equal(Math.max(...hunt.map(f=>shown(12,f,361).length)),40);
assert.equal(shown(12,800,361,362).length,0);
assert.ok(shown(12,800,11,16,62).length>250);
// 不伤人的光和小人不算弹
for(const id of [320,332,340,342,350,357,363,364])assert.ok(harmless(book.sprites,id)&&!beam(id));
console.log({cards:cards.length,checks,ok:true});

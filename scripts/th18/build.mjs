// node scripts/th18/build.mjs th18|th19|orig [编号…]   重算路线并写入 .bin
// node scripts/th18/build.mjs th18|th19|orig index     按现有 .bin 重写 index.json
// orig 是站内自拟的人物，没有原片：windows.json 里只记时长。
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {solve} from '../th08/plan.mjs';
import {verify} from '../th08/clearance.mjs';
import {field,decode,beam} from '../../src/lib/th18/engine.ts';

const [game,...keys]=process.argv.slice(2);
assert(['th18','th19','orig'].includes(game),'先写 th18、th19 或 orig');
const {book:set}=await import('../../src/lib/'+game+'/cards/index.ts');
mkdirSync('public/danmaku/'+game,{recursive:true});
const book=JSON.parse(readFileSync('scripts/'+game+'/windows.json'));
// Posters picked by eye. The rest take the frame that fills the field best.
const posters=JSON.parse(readFileSync('scripts/'+game+'/posters.json'));
const place=no=>'public/danmaku/'+game+'/'+no+'.bin';
const load=no=>new Uint16Array(Uint8Array.from(readFileSync(place(no))).buffer);
const hash=buf=>createHash('sha256').update(buf).digest('hex').slice(0,12);
// The footage runs at a steady 30 Hz: every third step rounds up to 34 ms
const clock=seconds=>Array.from({length:Math.round(seconds*30)},(_,i)=>i?Math.round(i*100/3)-Math.round((i-1)*100/3):0);
const sum=list=>list.reduce((a,b)=>a+b,0)/1000;

function poster(m,seconds){
  let cover=4,best=0;
  for(let t=2;t<Math.min(m.horizon,Math.max(seconds,12))-.32;t+=1/6){
    const cells=new Set();
    m.visit(t,(id,x,y,u,v,a)=>{
      if(a<.55||x<set.edge||x>192-set.edge||y<4||y>222)return;
      const n=beam(id)?Math.ceil(Math.hypot(u,v)/13):1;
      for(let j=0;j<n;j++)cells.add(Math.floor((x+u*j/n)/16)+16*Math.floor((y+v*j/n)/16));
    });
    const s=cells.size-.13*t;
    if(s>best){best=s;cover=t}
  }
  return Math.round(cover*1000)/1000;
}
if(keys[0]==='index'){
  const out={};
  for(const no of Object.keys(book).map(Number).filter(no=>existsSync(place(no)))){
    const {video,part,start,full}=book[no],raw=load(no),skip=4+2*raw[2],seconds=sum([...raw.subarray(skip,skip+raw[3])]);
    out[no]=[video,part,start,hash(readFileSync(place(no))),posters[no]??poster(field(set,no,seconds,full),seconds),seconds,full];
  }
  writeFileSync('src/lib/'+game+'/index.json',JSON.stringify(out,null,1)+'\n');
}else for(const no of (keys.length?keys:Object.keys(book)).map(Number)){
  const {full,seconds}=book[no],beat=clock(seconds);
  const m=field(set,no,sum(beat),full),{hz,path}=solve(m);
  const values=[no,hz,path.length,beat.length,...path.flat().map(x=>4*x),...beat,full?1:0];
  assert(values.every(x=>Number.isInteger(x)&&x>=0&&x<65536));
  const raw=Uint16Array.from(values),scene=decode(set,raw);
  const result=verify(scene.model,{hz,path:scene.path.map(([,x,y])=>[x/2.25,y/2.25])});
  console.log(no,hz,'hits',result.hits,'gap',result.min.toFixed(2),'at',result.at.toFixed(2));
  writeFileSync(place(no),Buffer.from(raw.buffer));
}

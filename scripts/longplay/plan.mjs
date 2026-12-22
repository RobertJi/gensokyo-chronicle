import {trinityLaunches} from '../../src/lib/longplay/launches.ts';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {classic} from '../../src/lib/longplay/classic.ts';
import {complete} from '../../src/lib/longplay/model.ts';
import {unpack} from '../../src/lib/th08/motion.ts';
import {solve} from '../th08/plan.mjs';
import {verify} from '../th08/clearance.mjs';
const [root,...keys]=process.argv.slice(2);
const sheet=JSON.parse(readFileSync('scripts/longplay/spans.json','utf8').replace(/^\uFEFF/,''));
const folder='public/danmaku/longplay/';
const buffer=file=>Uint8Array.from(readFileSync(file)).buffer;
function read(file){return new Uint16Array(buffer(file))}
if(keys[0]==='index'){
  const index={};
  for(const [key,v]of Object.entries(sheet)){
    const digest=createHash('sha256').update(readFileSync(folder+key+'.bin')).digest('hex').slice(0,12);
    const card=JSON.parse(readFileSync('src/data/cards/th'+key.slice(0,2)+'.json','utf8'))[Number(key.slice(3))-1];
    index[key]=[digest,v.video,v.part,v.start,v.lead,v.clear,v.survival,v.track,card.ja];
  }
  writeFileSync('src/lib/longplay/index.json',JSON.stringify(index,null,1)+'\n');
  process.exit();
}

function pcb(g,n,long){
  const id=g===6?String(n):'th07-'+(n<=116?113:n);
  const rank=g===6?'Extra':n<=116?['Easy','Normal','Hard','Lunatic'][n-113]:n>=139?'Phantasm':'Extra';
  const c=classic(id,rank,long);
  const visit=(t,ink)=>c.visit(t,(shape,hue,r,x,y,a,speed,len,opacity)=>{
    if(shape==='guide'||opacity<=.35)return;
    const beam=shape==='beam',width=beam?r/4.5+.64:shape==='ring'?r/4.5+.78:shape==='butterfly'?1.98:1.74;
    const l=beam?len/2.25:0;
    ink(beam?140:0,x/2.25,y/2.25,l*Math.cos(a),l*Math.sin(a),opacity,width);
  });
  const obstacles=(t,fn)=>visit(t,(_,x,y,u,v,a,r)=>fn(x,y,r,u,v));
  const sight=t=>n===127||n===139?{x:c.boss(t).x/2.25,y:c.boss(t).y/2.25+8}:null;
  return {no:n,visit,obstacles,sight};
}
for(const key of keys){
  const [g,no]=key.split('-').map(Number),v=sheet[key],file=root+'/'+key;
  const ms=new Int32Array(buffer(file+'.pts'));
  const aux=existsSync(file+'.aux')?read(file+'.aux'):[];
  const fit=v.track?read(file+'.fit'):[];
  const config={...v,fit,aux,duration:Math.ceil(v.clear+2.2),path:[[0,216,449]]};
  let m;
  if(g<8)m=pcb(g,no,config);
  else{
    const raw=read('public/danmaku/th'+key.slice(0,2)+'/'+no+'.bin');
    if(g===8)m=complete(g,no,unpack(raw.subarray(2+2*raw[1])),config);
    else{
      const {field}=await import('../../src/lib/th'+g+'/engine.ts');
      const {layout}=await import('../th'+g+'/paths.mjs');
      const source=raw.subarray(4+2*raw[2]+raw[3]);
      const data=g===15&&no===118?trinityLaunches(source,v.lead):source;
      m=layout(no,data,complete(g,no,field(no,data),config));
    }
  }
  m.horizon=v.clear;
  m.sight??=()=>null;
  const {hz,path}=solve(m);
  const route=path.flat().map(v=>Math.round(v*4));
  if(g<8)m={...pcb(g,no,{...config,path:path.map(([x,y],i)=>[i/hz,x*2.25,y*2.25])}),horizon:v.clear};
  const {min,hits,at}=verify(m,{hz,path});
  const header=[hz,path.length,ms.length,aux.length,...route,...ms.map((t,i)=>t-(ms[i-1]??0))];
  if(!header.every(n=>Number.isInteger(n)&&n>=0&&n<65536))throw Error(key+' overflow');
  const output=new Uint16Array(header.length+aux.length+fit.length);
  output.set(header);output.set(aux,header.length);output.set(fit,header.length+aux.length);
  writeFileSync(folder+key+'.bin',output);
  // Compare every actual PTS, including unequal intervals and the final incomplete second.
  const trace=[];
  for(const stamp of ms){
    let count=0,lower=0,xs=0,ys=0,beams=0;
    m.visit(stamp/1000,(id,x,y,u,v,a)=>{
      if(![x,y,u,v,a].every(Number.isFinite))throw Error(key+' non-finite at '+stamp);
      if(a<.25)return;
      if(id>=140&&id<200){beams++;return}
      if(x<0||y<10||x>=192||y>=219)return;
      count++;if(y>56)lower++;
      xs+=x;ys+=y;
    });
    trace.push(count,lower,xs/(count||1),ys/(count||1),beams);
  }
  writeFileSync(file+'.model',Float32Array.from(trace));
  console.log(key,hz,hits,min.toFixed(2),at.toFixed(2),ms.length);
}

import type { Rank, Script } from '../th06/chart.ts';
import { url } from '../url';
import index from './index.json';

export function classicKey(id:string,rank:Rank){
  if(id==='63'||id==='64')return '06-'+id;
  if(!id.startsWith('th07-'))return;
  const n=Number(id.slice(5))+(id==='th07-113'?['Easy','Normal','Hard','Lunatic'].indexOf(rank):0);
  if('07-'+n in index)return '07-'+n;
}

const cache=new Map<string,Promise<Sequence>>();
type Entry=[string,string,number,number,number,number,boolean,boolean,string];
type Sequence=ReturnType<typeof decode>;
export type { Sequence };

function decode(bytes:ArrayBuffer,[,video,part,start,lead,clear,survival,track,title]:Entry){
  // Time deltas allow 16-bit storage without a 65.535 s limit.
  const raw=new Uint16Array(bytes);
  const [hz,count,n,auxiliary]=raw;
  let i=4,clock=0;
  const path=Array.from({length:count},(_,j)=>[j/hz,raw[i++]*.5625,raw[i++]*.5625]);
  const stamps=Uint32Array.from({length:n},()=>clock+=raw[i++]);
  const aux=raw.subarray(i,i+auxiliary);
  const fit=raw.subarray(i+auxiliary);
  if(!hz||count<=Math.floor((clear-.001)*hz)||!n||Math.abs(clock/1000-clear)>.12||track!==!!fit.length)
    throw Error('完整演示数据不符');
  const clip:Script['clip']={title,video,part,start,seconds:clear,study:track?'trajectory':'cadence',stamps,frames:[n,0,1000/30]};
  return {path,clip,survival,lead,clear,duration:Math.ceil(clear+2.2),fit,aux};
}

export function sequence(key:string){
  const row=(index as unknown as Record<string,Entry>)[key];
  if(!row)return;
  let pending=cache.get(key);
  if(!pending){
    pending=fetch(url('/danmaku/longplay/'+key+'.bin?v='+row[0])).then(async r=>{
      if(!r.ok)throw Error('完整演示载入失败 '+key);
      return decode(await r.arrayBuffer(),row);
    }).catch(e=>{cache.delete(key);throw e});
    if(cache.size>=10)cache.delete(cache.keys().next().value!);
    cache.set(key,pending);
  }
  return pending;
}

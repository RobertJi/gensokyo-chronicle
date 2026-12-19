// Quantify how much the compressed curves move away from the original
// detections. Tests the packaged motion, never the pre-compression fit.
// Counts are matched within two cells, one-to-one, in each source frame.
import { readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { sample } from './observations.mjs';
import { unpack } from '../../src/lib/th08/motion.ts';
import { stormAt,stormClock } from '../../src/lib/th08/butterflyStorm.ts';
const root=process.argv[2];
const result={};

// Compare the intact pattern with clearly visible cores in the original
// single-panel capture. Measure the phase fit and the displayed (de-duplicated)
// clock separately. Keep the ordinary all-peak statistics as well.
function compareStorm(m) {
  const controls=JSON.parse(readFileSync(join(root,'206.cores')));
  assert.equal(controls.length,m.ms.length);
  function check(measured){
    let count=0,matched=0,squared=0;
    for(const [i,[tick,seeds,wings]] of controls.entries()){
      const field=[[],[]];
      const collect=(id,x,y,u,v,a)=>{
        if(a>0)field[Number(id!==28)].push([2*x,2*y]);
      };
      if(measured)stormAt(tick,collect);
      else m.visit(m.ms[i]/1000,collect);
      for(const [type,points] of [seeds,wings].entries()){
        count+=points.length;
        const nearest=new Float64Array(field[type].length).fill(Infinity);
        for(const [x,y] of points){
          let best=-1,low=16;
          for(let k=0;k<field[type].length;k++){
            const [u,v]=field[type][k],d=(u-x)**2+(v-y)**2;
            if(d<=low){low=d;best=k;}
          }
          if(best>=0)nearest[best]=Math.min(nearest[best],low);
        }
        for(const d of nearest)if(Number.isFinite(d)){matched++;squared+=d;}
      }
    }
    return {count,matched,rms:+Math.sqrt(squared/matched).toFixed(3)};
  }
  const maxPhaseError=Math.max(...controls.map(([tick],i)=>Math.abs(stormClock(m.ms[i]/1000)-tick)));
  return {source:check(true),display:check(false),maxPhaseError:+maxPhaseError.toFixed(3)};
}
for(let no=1;no<=222;no++) {
  const source=sample(readFileSync(join(root,no+'.raw')));
  const data=readFileSync('public/danmaku/th08/'+no+'.bin');
  const bytes=new Uint16Array(data.buffer,data.byteOffset,data.length/2);
  const m=unpack(bytes.subarray(2+bytes[1]*2));
  assert.equal(m.no,no);
  assert.equal(m.ms.length,source.n);
  let observed=0,rendered=0,matched=0,squared=0;
  for(const [j,{pixels,buckets}] of source.frames.entries()){
    observed+=pixels.length;
    m.tracked(m.ms[j]/1000,(id,x,y)=>{
      if(id>=130||x<0||y<0||x>=192||y>=224)return;
      rendered++;
      let nearest,dist=4;
      for(let b=Math.max(0,(y-2)>>3);b<=Math.min(27,(y+2)>>3);b++){
        for(let a=Math.max(0,(x-2)>>3);a<=Math.min(23,(x+2)>>3);a++){
          for(const p of buckets[b*24+a]){
            if(p.used)continue;
            const d=(p.x-x)**2+(p.y-y)**2;
            if(d<=dist){dist=d;nearest=p;}
          }
        }
      }
      if(nearest){
        nearest.used=true;
        matched++;squared+=4*dist;
      }
    });
  }
  result[no]={observed,rendered,matched,rms:+Math.sqrt(squared/matched).toFixed(3)};
  if(no===206)result[no].controls=compareStorm(m);
}
writeFileSync('scripts/th08/alignment.json',JSON.stringify(result,null,1)+'\n');
console.log(Object.keys(result).length,'clips checked');

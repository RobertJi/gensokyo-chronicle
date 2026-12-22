// Quantify how much the compressed curves move away from the original
// detections. Tests the packaged motion, never the pre-compression fit.
// Counts are matched within two cells, one-to-one, in each source frame.
import { readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { sample } from './observations.mjs';
import { unpack,halfWidth } from '../../src/lib/th08/motion.ts';
import { hypnosis,exposure } from '../../src/lib/th08/reisen.ts';
import { stormAt,stormClock } from '../../src/lib/th08/butterflyStorm.ts';
const root=process.argv[2];
const only=Number(process.argv[3]);
const result=only?JSON.parse(readFileSync('scripts/th08/alignment.json')):{};

// A close pair may appear as one local maximum. Compare the area of the
// union of the cores to an independent brightness count from measure.py.
function compareArea(m){
  const ref=JSON.parse(readFileSync(join(root,m.no+'.area')));
  assert.equal(ref.length,m.ms.length);
  const mask=new Uint8Array(192*224);
  const model=ref.map((_,i)=>{
    mask.fill(0);
    let full=0,lower=0;
    m.visit(m.ms[i]/1000,(id,x,y,u,v,alpha)=>{
      if(alpha<=0||x<0||x>=192||y<0||y>=224)return;
      const r=id===60?4:id===28?1:2;
      for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
        if(a*a+b*b>r*r)continue;
        const px=Math.floor(x)+a,py=Math.floor(y)+b;
        if(px<0||px>=192||py<15||py>=213||mask[py*192+px])continue;
        mask[py*192+px]=1;
        full++;
        if(py>=56)lower++;
      }
    });
    return [full,lower];
  });
  return [0,1].map(k=>{
    const mean=rows=>rows.reduce((s,r)=>s+r[k],0)/rows.length;
    const x=mean(ref),y=mean(model);
    let xx=0,xy=0,yy=0;
    for(let i=0;i<ref.length;i++){
      const a=ref[i][k]-x,b=model[i][k]-y;
      xx+=a*a;xy+=a*b;yy+=b*b;
    }
    return +(xy/Math.sqrt(xx*yy)).toFixed(3);
  });
}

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

// The recording contains a moving aperture. Compare from visible peaks
// towards the field, never counting a hidden bullet as a false detection.
// Also measure accidental matches with the same field shifted by 21 frames.
function compareVisible(m,source){
  const stamp=new Uint8Array(192*224);
  const frames=source.frames.map(({pixels})=>pixels.filter(p=>p.y>=17 && p.y<210));
  const cores=m.no>=22 && m.no<=32?JSON.parse(readFileSync(join(root,m.no+'.exposed'))):null;
  if(cores)assert.equal(cores.length,frames.length);
  let seen=0,found=0;
  const lit=[14,15,24,25,26,27,34,36,39,41,42,44,67,69,72,75,80].includes(m.part)?{hits:0,early:0,late:0}:null;
  let count=0,hits=0,early=0,late=0;
  function covered(points){
    let n=0;
    for(const p of points)n+=stamp[Math.floor(p.y)*192+Math.floor(p.x)];
    return n;
  }
  for(let i=0;i<frames.length;i++){
    stamp.fill(0);
    const visible=cores?.[i];
    const paired=visible && new Uint8Array(visible.length);
    const veil=m.no>=101&&m.no<=119?hypnosis(m.no,m.ms[i]/1000).veil:0;
    m.visit(m.ms[i]/1000,(id,x,y,u,v,alpha)=>{
      if(alpha<=0||id>=140||exposure(m.no,id,veil)<.35)return;
      if(visible && (id===1||id===61||id===2)){
        for(let j=0;j<visible.length;j++){
          const [a,b]=visible[j];
          if((a-x)**2+(b-y)**2<=9)paired[j]=1;
        }
      }
      for(let b=Math.max(0,Math.floor(y)-3);b<=Math.min(223,y+3);b++){
        for(let a=Math.max(0,Math.floor(x)-3);a<=Math.min(191,x+3);a++){
          if((a+.5-x)**2+(b+.5-y)**2<=9)stamp[b*192+a]=1;
        }
      }
    });
    count+=frames[i].length;
    if(paired){
      seen+=paired.length;
      for(const p of paired)found+=p;
    }
    hits+=covered(frames[i]);
    early+=covered(frames[(i+frames.length-21)%frames.length]);
    late+=covered(frames[(i+21)%frames.length]);
    if(lit){
      // Include the centre lines in a separate pass. These are the
      // same 6 field pixels of tolerance as for a point above.
      m.visit(m.ms[i]/1000,(id,x,y,u,v,alpha)=>{
        if(id<140||alpha<.4)return;
        const len=Math.hypot(u,v);
        if(id>=160){
          // A saturated fan has area, not a ridge. Test each cell
          // against the same opening profile as the renderer.
          for(let b=17;b<210;b++)for(let a=0;a<192;a++){
            const dx=a+.5-x,dy=b+.5-y,d=(u*dx+v*dy)/len;
            if(d>=0 && d<=len && Math.abs(v*dx-u*dy)<=len*halfWidth(id,d,alpha))stamp[b*192+a]=1;
          }
          return;
        }
        for(let d=0;d<=len;d++){
          const cx=x+d*u/len,cy=y+d*v/len;
          if(cx< -3||cy< -3||cx>=195||cy>=227)continue;
          for(let b=Math.max(0,Math.floor(cy)-3);b<=Math.min(223,cy+3);b++){
            for(let a=Math.max(0,Math.floor(cx)-3);a<=Math.min(191,cx+3);a++){
              if((a+.5-cx)**2+(b+.5-cy)**2<=9)stamp[b*192+a]=1;
            }
          }
        }
      });
      lit.hits+=covered(frames[i]);
      lit.early+=covered(frames[(i+frames.length-21)%frames.length]);
      lit.late+=covered(frames[(i+21)%frames.length]);
    }
  }
  return {count,hits,early,late,...(cores && {seen,found}),...(lit && {lit})};
}

// The midpoint of a detected ridge must lie on a finite, lit segment.
// Measure both displaced controls. Hough ridges sometimes join adjacent
// short shots into a single line and have no reliable head/tail ordering.
function compareRidges(m){
  const frames=JSON.parse(readFileSync(join(root,m.no+'.geo'))).map(row=>row[0]);
  assert.equal(frames.length,m.ms.length);
  let count=0,hits=0,early=0,late=0;
  const tolerance=Math.sin(4*Math.PI/180);
  function check(lines,beams){
    let matches=0;
    for(const [x,y,a,d] of lines){
      const c=Math.cos(a),s=Math.sin(a);
      const cx=x+d*c/2,cy=y+d*s/2;
      if(beams.some(([u,v,dx,dy,len])=>{
        if(Math.abs(c*dy-s*dx)>tolerance)return false;
        const along=(cx-u)*dx+(cy-v)*dy;
        return along>=-5 && along<=len+5 && Math.abs((cx-u)*dy-(cy-v)*dx)<=3;
      }))matches++;
    }
    return matches;
  }
  for(let i=0;i<frames.length;i++){
    const beams=[];
    m.visit(m.ms[i]/1000,(id,x,y,u,v,a)=>{
      if(id<140||a<.4)return;
      const len=Math.hypot(u,v);
      beams.push([x,y,u/len,v/len,len]);
    });
    count+=frames[i].length;
    hits+=check(frames[i],beams);
    early+=check(frames[(i+frames.length-21)%frames.length],beams);
    late+=check(frames[(i+21)%frames.length],beams);
  }
  return {count,hits,early,late};
}

// Dice overlap of the projected beam bodies with white areas in
// the original panels. The two controls shift only the recording.
function compareBeams(m){
  const frames=m.ms.length,size=48*56;
  const mask=readFileSync(join(root,m.no+'.mask'));
  assert.equal(mask.length,frames*size);
  const record=mask.reduce((sum,v)=>sum+v,0);
  const model=new Uint8Array(size);
  let lit=0,hits=0,early=0,late=0;
  for(let i=0;i<frames;i++){
    model.fill(0);
    m.visit(m.ms[i]/1000,(id,x,y,u,v,alpha)=>{
      if(id<160 || alpha<.4)return;
      const len=Math.hypot(u,v);
      for(let j=0;j<size;j++){
        const dx=4*(j%48)+2-x,dy=4*Math.floor(j/48)+2-y,d=(u*dx+v*dy)/len;
        if(d>=0 && d<=len && Math.abs(v*dx-u*dy)<=len*halfWidth(id,d,alpha))model[j]=1;
      }
    });
    for(let j=0;j<size;j++)if(model[j]){
      lit++;
      hits+=mask[i*size+j];
      early+=mask[(i+frames-21)%frames*size+j];
      late+=mask[(i+21)%frames*size+j];
    }
  }
  const dice=q=>+(2*q/(record+lit)).toFixed(3);
  return {record,lit,dice:dice(hits),early:dice(early),late:dice(late)};
}

for(let no=only||1;no<=(only||222);no++) {
  const source=sample(readFileSync(join(root,no+'.raw')));
  const data=readFileSync('public/danmaku/th08/'+no+'.bin');
  const bytes=new Uint16Array(data.buffer,data.byteOffset,data.length/2);
  const m=unpack(bytes.subarray(2+bytes[1]*2));
  assert.equal(m.no,no);
  assert.equal(m.ms.length,source.n);
  let observed=0,rendered=0,matched=0,squared=0;
  for(const [j,{pixels,buckets}] of source.frames.entries()){
    observed+=pixels.length;
    const veil=no>=101&&no<=119?hypnosis(no,m.ms[j]/1000).veil:0;
    m.tracked(m.ms[j]/1000,(id,x,y,u,v,alpha)=>{
      if(id>=130||alpha<=0||exposure(no,id,veil)<.35||x<0||y<0||x>=192||y>=224)return;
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
  if(no<=13)result[no].area=compareArea(m);
  if(no>=14 && no!==206)result[no].visible=compareVisible(m,source);
  if(no>=48 && no<=54 || no===86 || no===87 || [26,34,36,39,41,42,44].includes(m.part))result[no].ridges=compareRidges(m);
  if(m.part===25 || m.part===27 || m.part===75)result[no].beams=compareBeams(m);
  if(no===206)result[no].controls=compareStorm(m);
}
writeFileSync('scripts/th08/alignment.json',JSON.stringify(result,null,1)+'\n');
console.log(only?1:Object.keys(result).length,'clips checked');

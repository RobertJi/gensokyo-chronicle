import { verify, horizonFor } from './clearance.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { nextFrame } from '../../src/lib/th06/reference.ts';
import { unpack } from '../../src/lib/th08/motion.ts';
import { hypnosis,exposure } from '../../src/lib/th08/reisen.ts';
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const rows=read('src/data/cards/th08.json'), index=read('src/lib/th08/index.json');
const alignment=read('scripts/th08/alignment.json');
const samples=read('scripts/th08/samples.json');
const windows=read('scripts/th08/windows.json');
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
function correlation(a,b) {
  const u=mean(a),v=mean(b);
  const prod=mean(a.map((x,i)=>(x-u)*(b[i]-v)));
  return prod/Math.sqrt(mean(a.map(x=>(x-u)**2))*mean(b.map(x=>(x-v)**2)));
}
const total=x=>x[0]+x[1]+x[2]+x[3], lower=x=>total(x)-x[0];
const report=[];
const seen=new Set();
let frames=0, max=0;
for(const [key,[no,part,digest]] of Object.entries(index)){
  const [group,rank]=key.split('-'),row=rows[no-1];
  assert.equal(no,report.length+1);
  assert.equal(row.lv[0],rank);
  const [start,len,first,last]=windows[part-1];
  assert.ok(no>=first&&no<=last);
  const raw=readFileSync('public/danmaku/th08/'+no+'.bin');
  assert.equal(createHash('sha256').update(raw).digest('hex').slice(0,10),digest);
  const bytes=new Uint16Array(raw.buffer,raw.byteOffset,raw.length/2);
  const hz=bytes[0],length=bytes[1];
  const data=unpack(bytes.subarray(2+length*2));
  const encoded=bytes.subarray(2+length*2);
  const shapeHash=createHash('sha256').update(encoded.subarray(3)).digest('hex');
  assert.ok(!seen.has(shapeHash),'Reused field '+key);
  seen.add(shapeHash);
  const clip={stamps:data.ms,seconds:data.period};
  assert.equal(data.part,part);assert.equal(no,data.no);
  assert.ok(data.start>=start-.001 && data.start<start+.035);
  assert.ok(Math.abs(data.period-len)<.05);
  assert.ok((length-1)/hz>=horizonFor(data));
  const path=Array.from({length},(_,k)=>[bytes[2+2*k]/4,bytes[3+2*k]/4]);
  assert.ok(path.every(([x,y])=>x>0 && x<192 && y>0 && y<224));
  const clearance=verify(data,{path,hz});
  assert.equal(clearance.hits,0,'Route intersects field '+no+' at '+clearance.at);
  const rec=[],fit=[],bright=[],kinds=new Set();
  let largest=0;
  assert.equal(samples[no].length,data.ms.length);
  for(const [j,[pts,...row]] of samples[no].entries()) {
    const t=data.ms[j]/1000;
    const mark=data.emitter(t);
    assert.ok(mark.x>0 && mark.x<192 && mark.y>0 && mark.y<224,'Marker '+key);
    assert.equal(nextFrame(clip,t),j+1<data.ms.length?data.ms[j+1]/1000:data.period);
    const error=Math.abs(pts/1000-(data.start+t)*1000);
    max=Math.max(error,max);
    assert.ok(error<.501 && (!j||t*1000>data.ms[j-1]));
    const hist=[0,0,0,0],litHist=[0,0,0,0];
    const veil=no>=101&&no<=119?hypnosis(no,t).veil:0;
    data.visit(t,(id,x,y,u,v,alpha)=>{
      if(alpha<=0 || x<0 || x>=192 || y<0 || y>=224)return;
      if(!Number.isFinite(x+y+u+v+alpha))throw Error('Non-finite '+no);
      kinds.add(Math.floor(id/10));
    });
    data.tracked(t,(id,x,y,u,v,alpha)=>{
      if(id<130 && alpha>0 && exposure(no,id,veil)>=.35 && x>=0 && x<192 && y>=0 && y<224){
        hist[Math.floor(y/56)]++;
        if(id<100)litHist[Math.floor(y/56)]++;
      }
    });
    largest=Math.max(largest,total(hist));
    fit.push(hist);bright.push(litHist);rec.push(row);frames++;
  }
  assert.ok(largest>0 && kinds.size>0,key);
  const measured=alignment[no];
  assert.equal(measured.observed,rec.map(total).reduce((a,b)=>a+b));
  assert.equal(measured.rendered,fit.map(total).reduce((a,b)=>a+b));
  if(no<=13){
    // A single peak can cover several intact arms, especially in P4.
    // Check both directions of the one-to-one match and the independent
    // bright-area signal. Keep P1 (large orbs) and P2 (paired fans)
    // separate from the chains of tiny cores in P3 and P4.
    const [recall,precision,error]=[
      [.54,.64,2.2],[.60,.49,2.1],[.69,.61,2],[.90,.46,2]
    ][part-1];
    assert.ok(measured.matched/measured.observed>=recall && measured.matched/measured.rendered>=precision);
    assert.ok(measured.rms<error && measured.area[0]>=.80 && measured.area[1]>=.78,key);
    if(no===9)assert.ok(measured.matched/measured.observed>.87 && measured.rms<1.85);
  }else if(no<=32){
    // P5–9 keep the whole wave, including merged cores and (P7–9) the
    // unseen area. Require evidence in the recorded panel above both
    // phase-shifted controls, as well as one-to-one matches at 4 px.
    const {count,hits,early,late,seen,found}=measured.visible;
    const [paired,precision,error,coverage,gain,cores]=[
      [.40,.41,2.6,.56,.32,0],
      no<=19?[.31,.50,2.3,.39,.19,0]:[.69,.51,2.3,.81,.50,0],
      [.32,.20,2.65,.46,.17,.47],
      [.15,.13,2.6,.21,.08,.51],
      [.19,.055,2.5,.28,.10,.65]
    ][part-5];
    assert.ok(measured.matched/measured.observed>=paired && measured.matched/measured.rendered>=precision && measured.rms<error,key);
    assert.ok(count>6000 && hits/count>=coverage && (hits-Math.max(early,late))/count>=gain,key);
    if(cores)assert.ok(seen>1800 && found/seen>=cores,key);
  }else if(no<=54){
    // The recording has many local peaks on the same beam. Keep the
    // point-to-point test and separately require agreement for its axis.
    const {count,hits,early,late,lit}=measured.visible;
    const [recall,precision,error,coverage,gain]=[
      no<35?[.4,.82,1.7,.44,.31]:[.67,.76,1.9,.73,.50],
      [.51,.60,1.6,.57,.42],
      no<42?[.60,.72,1.6,.65,.41]:[.75,.52,2.1,.82,.46],
      [.50,.58,1.5,.54,.40],
      no===48?[.10,.62,1.6,.11,.08]:[.25,.41,1.9,.30,.07],
      [.31,.62,1.65,.35,.045]
    ][part-10];
    assert.ok(measured.matched/measured.observed>=recall && measured.matched/measured.rendered>=precision && measured.rms<error,key);
    assert.ok(count>34000 && hits/count>=coverage && (hits-Math.max(early,late))/count>=gain,key);
    if(part>=14){
      const r=measured.ridges;
      assert.ok(r.count>1100 && r.hits/r.count>=(part===14 ? .69 : .85),key);
      assert.ok((r.hits-Math.max(r.early,r.late))/r.count>=(part===14 ? .13 : .53),key);
      assert.ok(lit.hits/count>=.74 && (lit.hits-Math.max(lit.early,lit.late))/count>=.24,key);
    }
  }else if(no<=100){
    // A gate, a parked seal, and a saturated beam generate very
    // different numbers of peaks. Compare the 4 px one-to-one fit
    // and the improvement over both time-shifted controls separately.
    const [recall,precision,error,coverage,gain]=[
      [.14,.13,3,.24,.14], [.12,.38,2.8,.25,.17], [.22,.28,2.6,.35,.075],
      [.16,.28,2.7,.29,.11], [.32,.25,2.9,.47,.25], [.08,.14,3.1,.35,.055],
      [.18,.54,2.2,.22,.19], [.36,.50,2.7,.44,.12], [.08,.11,2.5,.10,.065],
      [.06,.20,2.8,.11,.07], [.23,.29,2.7,.32,.12], [.10,.13,3,.20,.02]
    ][part-16];
    const {count,hits,early,late}=measured.visible;
    assert.ok(measured.matched/measured.observed>=recall && measured.matched/measured.rendered>=precision && measured.rms<error,key);
    assert.ok(count>25000 && hits/count>=coverage && (hits-Math.max(early,late))/count>=gain,key);
    if(no===86 || no===87 || part===26){
      // In P24 H/L the emitters are almost entirely outside the field.
      const r=measured.ridges;
      assert.ok(r.count>600 && r.hits/r.count>=(part===24 ? .82 : .55),key);
      assert.ok((r.hits-Math.max(r.early,r.late))/r.count>(part===24 ? .79 : .33),key);
    }
    if(part===25 || part===27){
      const b=measured.beams;
      assert.ok(b.record>150000 && b.dice>=(part===25 ? .72 : .64),key);
      assert.ok(b.dice-Math.max(b.early,b.late)>(part===25 ? .08 : .13),key);
    }
  }else if(no<=119){
    // During the eye, a single recorded round can leave several ghost
    // peaks. Test the solid field against both displaced clocks as well.
    const [recall,precision,error,coverage,gain]=[
      [.39,.50,2.1,.44,.26],[.38,.60,2,.44,.31],[.34,.58,2,.37,.27],
      [.43,.40,2.1,.51,.25],[.40,.50,1.8,.44,.34]
    ][part-28];
    const {count,hits,early,late}=measured.visible;
    assert.ok(measured.matched/measured.observed>=recall && measured.matched/measured.rendered>=precision && measured.rms<error,key);
    assert.ok(count>49000 && hits/count>=coverage && (hits-Math.max(early,late))/count>=gain,key);
  }else if(no<=191){
    // One-to-one positions, illuminated peaks, and the 21-frame controls
    // measure different failure modes. Lasers are not isolated peaks.
    const [recall,precision,error,coverage,gain]=[
      [.51,.63,1.6,.56,.27],[.22,.62,1.3,.33,.14],[.18,.30,2,.24,.03],
      [.46,.25,2,.56,.07],[.56,.24,2.1,.66,.26],[.27,.50,1.8,.30,.21],
      [.34,.40,1.5,.45,.12],[.35,.56,1.8,.39,.27],[.23,.35,2,.37,.23],
      [.07,.33,2.4,.39,.08],[.12,.10,2.5,.18,.08],[.04,.07,3,.62,.14],
      [.47,.66,1.6,.52,.24],[.82,.74,1.2,.84,.09],[.69,.56,1.8,.77,.26],
      [.52,.55,2.5,.57,.38],[.49,.37,2.3,.57,.27],[.33,.30,2.2,.43,.23]
    ][part-33];
    const {count,lit}=measured.visible;
    const {hits,early,late}=lit??measured.visible;
    assert.ok(measured.matched/measured.observed>=recall && measured.matched/measured.rendered>=precision && measured.rms<error,key);
    assert.ok(count>35000 && hits/count>=coverage && (hits-Math.max(early,late))/count>=gain,key);
    if(part===36){
      // The source peaks see the white spiral but miss the dark hollow
      // rounds. Keep both in the report, check the bright spiral separately.
      for(const fn of [total,lower])assert.ok(correlation(rec.map(fn),bright.map(fn))>.84,key);
    }
    if([41,42,44].includes(part)){
      const r=measured.ridges;
      const [min,delta]=part===41?[.7,.50]:part===42?[.90,.16]:[.83,.38];
      assert.ok(r.count>=300 && r.hits/r.count>=min && (r.hits-Math.max(r.early,r.late))/r.count>=delta,key);
    }
  }else if(no<=205){
    // P57 square outlines and P58 nearly stationary beams cover the
    // same pixels for many frames. Keep separate tests for their density.
    const [recall,precision,error,coverage,gain]=[
      [.68,.62,1.9,.72,.42],[.61,.63,1.8,.68,.46],[.46,.37,2.5,.61,.32],
      [.53,.70,1.5,.55,.45],[.39,.50,1.7,.45,.14],[.50,.70,1.8,.57,.51],
      [.20,.14,2.8,.33,.03],[.36,.28,2.4,.50,.01],[.48,.64,1.6,.52,.30],
      [.57,.38,1.9,.63,.42],[.49,.45,1.8,.52,.36],[.60,.54,1.6,.62,.48],
      [.45,.64,1.8,.49,.30],[.30,.27,2.5,.40,.15]
    ][no-192];
    const {count,hits,early,late}=measured.visible;
    assert.ok(measured.matched/measured.observed>=recall && measured.matched/measured.rendered>=precision && measured.rms<error,key);
    assert.ok(count>12000 && hits/count>=coverage && (hits-Math.max(early,late))/count>=gain,key);
  }else if(no===206){
    // Analytic arcs persist behind overlapping sprites. The count of visible
    // peaks is not an upper bound on bullets. Verify the inverse mapping
    // against independent, high-contrast centres in the full-size field.
    const {source,display,maxPhaseError}=measured.controls;
    assert.ok(source.count>53000 && source.count===display.count);
    assert.ok(source.rms<.8 && source.matched/source.count>.97);
    assert.ok(display.rms<1.7 && display.matched/display.count>.96);
    assert.ok(maxPhaseError<1.1);
    assert.ok(measured.rms<1.9 && measured.matched>108000);
  }else{
    // For the laser and flash cards, test the actual geometry in addition
    // to isolated peaks. The 21-frame control is uninformative on a
    // stationary comb. Check its column spacing across all three slashes.
    const [coverage,gain,precision,error]=[
      [.58,.23,.08,1.5],[.66,.09,.34,1.9],[.30,0,.20,3.1],[.68,.14,.39,2.1],
      [.55,.26,.53,2],[.41,.23,.25,2],[.34,.14,.29,2.4],[.59,.36,.62,2.3],
      [.27,.06,.22,2],[.31,.02,.03,3],[.28,.01,.07,3],[.32,null,.07,2.9],
      [.61,.28,.50,1.6],[.42,.31,.48,2],[.66,.32,.24,1.8],[.56,.28,.49,1.5]
    ][no-207];
    const {count,lit}=measured.visible;
    const {hits,early,late}=lit??measured.visible;
    assert.ok(count>0 && hits/count>=coverage && (gain===null || (hits-Math.max(early,late))/count>gain),key);
    assert.ok(measured.rms<error && measured.matched/measured.rendered>precision,key);
    if(no===216){
      const b=measured.beams;
      assert.ok(b.record>180000 && b.dice>.65 && b.dice-Math.max(b.early,b.late)>.40,key);
    }
    if(no===222){
      // Check all ten formations at their holds, including the transition
      // across the 16-bit timestamp limit and the red-only contraction.
      assert.equal(data.ms.length,4028);
      assert.ok(data.ms.at(-1)>134300 && data.ms.at(-1)<134400);
      const wave=(t,types,min)=>{
        const kinds=new Set();
        let n=0,distance=0;
        data.visit(t,(id,x,y,u,v,a)=>{
          if(a<.5 || x<0 || y<0 || x>=192 || y>=224)return;
          kinds.add(id);
          distance+=Math.hypot(x-96,y-112);
          n++;
        });
        assert.deepEqual(kinds,new Set(types),'Wrong formation at '+t);
        assert.ok(n>=min,'Sparse formation at '+t);
        return distance/n;
      };
      for(const t of [10.8,25.1,39.5,53.6,68.6])wave(t,[40,46],120);
      for(const t of [82.2,94.4])wave(t,[50,55,57],320);
      for(const t of [103.9,112.8])wave(t,[55,57],180);
      assert.ok(wave(122.2,[55],400)>wave(130.4,[55],400)+8);
      wave(134.4,[55],360);
    }
    if(no===218){
      for(const [t,x] of [[75,147.4],[225,138.4],[354,130.4]]){
        const points=[];
        data.visit(t/30,(id,px,py)=>{if(id===18 && Math.abs(px-x)<.4 && py>0 && py<224)points.push(py)});
        assert.ok(points.length>=14 && points.every((y,i)=>!i||Math.abs(y-points[i-1]-15)<.05),key);
      }
    }
  }
  const r=[total,lower].map(fn=>correlation(rec.map(fn),fit.map(fn)));
  report.push({no,part,key,frames:rec.length,peak:largest,full:+r[0].toFixed(3),lower:+r[1].toFixed(3),ratio:+(mean(fit.map(total))/mean(rec.map(total))).toFixed(3),gap:+clearance.min.toFixed(3),kinds:[...kinds]});
}
assert.equal(report.length,222);
assert.equal(new Set(report.map(r=>r.key.split('-')[0])).size,118);
const player=read('src/lib/th08/activation.json');
assert.equal(player.length,16);
for(const clip of player)assert.ok(clip.length>60 && clip.every(([t,v],i)=>v>=0&&v<=255&&(!i||t>clip[i-1][0])));
const low=report.filter(r=>{
  // The P7–9 capture only counts peaks inside the moving mask. The full
  // field can grow as the visible area shrinks. Use the colour components
  // and the time-shifted controls above instead of correlating unlike areas.
  if(r.no>=22 && r.no<=32)return false;
  // Triangles, dense overlaps and bright ridges all skew counts of
  // individual points. Also require the aligned vs shifted tests above.
  if(r.no>=207){
    // Count correlation is unsuitable inside an aperture, a fan of light,
    // or stationary overlapping columns. Geometry is checked above.
    if([207,208,218].includes(r.no))return false;
    const [full,bottom]=[
      [.42,.44],[.42,.45],[.80,.81],[.89,.82],[.86,.80],[.82,.76],[.78,.66],
      [.39,.37],[.57,.58],null,[.60,.56],[.32,.49],[.64,.60],[.85,.82]
    ][r.no-209];
    return !(r.full>=full && r.lower>=bottom);
  }
  if(r.no>=192 && r.no<=205){
    const [full,bottom]=[
      [.73,.60],[.79,.76],[.42,.49],[.90,.90],[.86,.84],[.90,.91],[.89,.87],
      [.82,.81],[.84,.83],[.88,.83],[.59,.56],[.75,.78],[.79,.78],[.63,.66]
    ][r.no-192];
    return !(r.full>=full && r.lower>=bottom);
  }
  if(r.no>=120 && r.no<=191){
    if(r.part===36)return false; // Independent bright-spiral check above.
    const [full,bottom]=[
      [.93,.92],[.50,.48],[.80,.71],null,[.42,.28],[.77,.73],
      [.80,.84],[.92,.90],[.61,.62],[.35,.34],[.65,.47],[.54,.36],
      [.75,.62],[.92,.90],[.80,.81],[.28,.31],[.53,.36],[.31,.40]
    ][r.part-33];
    return !(r.full>=full && r.lower>=bottom);
  }
  if(r.no>=101 && r.no<=119){
    // P30 has overlapping circles from fixed lamps and bright red eyes.
    const [full,bottom]=[[.85,.84],[.85,.85],[.50,.58],[.89,.89],[.85,.85]][r.part-28];
    return !(r.full>=full && r.lower>=bottom);
  }
  if(r.no>=55 && r.no<=100){
    // Broad light and background highlights dominate the raw count
    // in P24–27. Beam overlap and phase are checked independently.
    const [full,bottom]=[
      [.84,.86],[.29,.37],[.50,.55],[.81,.83],[.85,.87],[.79,.71],
      [.44,.42],[.82,.81],[.30,.31],[.37,.20],[.54,.47],[.34,.18]
    ][r.part-16];
    return !(r.full>=full && r.lower>=bottom);
  }
  if(r.no>=33 && r.no<=54){
    const [full,bottom]=[
      r.no===33?[.47,.53]:[.74,.77],
      [.76,.71],
      r.no===42?[.62,.61]:[.85,.82],
      r.no===44?[.62,.55]:[.86,.87],
      r.no===48?[.55,.51]:[.73,.67],
      [.85,.78]
    ][r.part-10];
    return !(r.full>=full && r.lower>=bottom);
  }
  if(r.no>=18 && r.no<=21)return !(r.full>=.83 && r.lower>=.89);
  if(r.no>=14 && r.no<=17)return r.no===14?!(r.full>=.63 && r.lower>=.55):!(r.full>=.76 && r.lower>=.74);
  // In the two nested waves on Lunatic, merged peaks undercount the
  // second wave. Require area correlation and spatial agreement as well.
  if(r.no===13){
    const {area,matched,observed}=alignment[r.no];
    return !(r.full>=.72 && r.lower>=.73 && Math.min(...area)>.81 && matched/observed>.94);
  }
  return !(r.full>=.78 && r.lower>=.76);
});
if(process.argv.includes('--json'))console.log(JSON.stringify(report));
else {
  console.log(report.length,'routes, 120 Hz through each clear');
  console.log(frames,'frames, max PTS error',max.toFixed(3),'ms',player.flat().length,'activation frames');
  console.log('Min. correlation',Math.min(...report.map(r=>r.full)),Math.min(...report.map(r=>r.lower)));
}
assert.deepEqual(low.map(r=>r.no),[],'Review density outliers');

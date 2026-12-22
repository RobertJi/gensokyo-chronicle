import { horizonFor } from './clearance.mjs';
// Measure positions at 60 Hz using the actual runtime, not just its knots.
// Compare consecutive displacement vectors of the SAME particle. RMS here
// includes intentional acceleration, so it is useful for regression only.
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { hypnosis, exposure } from '../../src/lib/th08/reisen.ts';
import { unpack } from '../../src/lib/th08/motion.ts';

// Include non-uniform frame spacing, a reversal and an outgoing straight line.
function checkKnots() {
  const ms=[0,33,67,100,133,167,200];
  const path=[60,0,80,80,2,92,87,3,96,90,4,101,87,6,113,80];
  const c=unpack(Uint16Array.from([9,192,51,ms.length,0,0,...ms,0,0,path.length,...path]));
  const read=t=>{
    const points=[];
    c.visit(t,(_,x,y,u,v,a)=>points.push([x,y,u,v,a]));
    return points[0];
  };
  for(const t of [.067,.1,.133,c.period]){
    const before=read(t-1e-7), after=read(t+1e-7);
    for(let k=0;k<5;k++)assert.ok(Math.abs(before[k]-after[k])<.0001,'Discontinuity at '+t);
  }
  assert.equal(read(.1)[3],0,'Vertical velocity at reversal');
  const at=read(.132);
  for(let frame=0;frame<24;frame++){
    const [,y]=read(frame/120);
    assert.ok(y<=22.5 && y>=20,'Overshoot');
  }
  assert.deepEqual(at,read(.132),'Seeking changed position');
}
checkKnots();

// A low acceleration score says nothing about an ID that disappears in
// the middle of the screen. Include both the sample and the extension.
function checkContinuity(c){
  const storm=c.no===206;
  const lunar=c.no>=101 && c.no<=119;
  let previousVeil=0,elapsed=-1;
  let previous=new Map(),steps=0,radius=Infinity;
  for(let i=0;i<=horizonFor(c)*120;i++){
    if(c.no>=22 && c.no<=32){
      const {r}=c.sight(i/120);
      assert.ok(r<=radius && r>=19 && (i===0 || radius-r<4),'Aperture jumped on '+c.no);
      radius=r;
    }
    if(lunar){
      const phase=hypnosis(c.no,i/120);
      assert.ok(phase.elapsed>=elapsed-1e-8 && (!i || phase.elapsed-elapsed<=.251));
      assert.ok(Math.abs(exposure(c.no,95,phase.veil)-exposure(c.no,95,previousVeil))<.036);
      elapsed=phase.elapsed;previousVeil=phase.veil;
    }
    const next=new Map();
    c.visit(i/120,(id,x,y,u,v,alpha,key,bloom,seed)=>{
      assert.ok(key>0 && key<32768 && !next.has(key),'Duplicate particle '+key+' on '+c.no);
      assert.ok(alpha>=0 && alpha<=1 && Number.isFinite(x+y+u+v));
      if(c.no>=14 && c.no<=222 && i && !previous.has(key) && x>5 && x<187 && y>5 && y<219){
        assert.ok(alpha<=.11,'Appeared fully formed on '+c.no+' at '+i+' for '+key);
      }
      next.set(key,{id,x,y,u,v,alpha,bloom,seed});
    });
    for(const [key,p] of previous){
      if(p.id>=140){
        const q=next.get(key);
        if(!q){
          assert.ok(p.alpha<.04||p.x<0||p.x>192||p.y<0||p.y>224,'Beam lost on '+c.no);
        }else{
          assert.ok(p.id===q.id && Math.abs(q.alpha-p.alpha)<=.051);
          const sweeping=c.part===72||c.part===58||c.part===63||c.part===36||c.part===39||c.part>=41&&c.part<=44;
          assert.ok(Math.hypot(q.x-p.x,q.y-p.y)<(sweeping?1.25:.65),'Beam origin jump '+c.no+' at '+i);
          assert.ok(Math.hypot(q.x+q.u-p.x-p.u,q.y+q.v-p.y-p.v)<(c.no===213?4.9:c.part===27||sweeping?1.6:.65),'Beam tip jump '+c.no+' at '+i);
        }
        continue;
      }
      if(p.x<5 || p.x>187 || p.y<5 || p.y>219)continue;
      const q=next.get(key);
      // At a square gate wait for both ends of the crossing to dim.
      const gate=c.part===16 && Math.max(Math.abs(p.x-96),Math.abs(p.y-104))>=28 ||
        c.part===20 && Math.max(Math.abs(p.x-96),Math.abs(p.y-112))>=61;
      if(gate && !q && p.alpha<=.084)continue;
      // Stationary Life Game generations expire in place. Lamp and
      // warning effects must still fade continuously before removal.
      const dissipating=[209,211,214,215,218,219,220,221,222].includes(c.no) || c.no===213 && p.id===15 ||
        c.no>=207 && p.id>=110 && p.id<120 || [192,193,194,196,200].includes(c.no) || c.no===198 && (p.id===50||p.id===55) || c.no===202 && (p.id===15||p.id===5||p.id===135) ||
        c.no===204 || c.no===205 || c.no>=192&&c.no<=205&&p.id>=110&&p.id<120 || c.no<=2 && p.id===0 || c.part===35 && p.id===0 ||
        c.part>=33 && c.part<=45 && p.id>=110 && p.id<120;
      if(dissipating && !q && p.alpha<=.051)continue;
      assert.ok(q,'In-field loss on '+c.no+' at '+i+' for '+key);
      assert.ok(Math.hypot(q.x-p.x,q.y-p.y)*2<(storm?2.7:4),'Position jump at '+i);
      assert.ok(q.alpha>=p.alpha-(gate ? .084 : dissipating ? .051 : 0),'Fading in the field at '+i);
      if(p.id!==q.id){
        const opening=c.no>=18 && c.no<=29 && q.seed===p.id && q.id>=40 && q.id<50;
        const rest=c.part===19 && p.id===58 && q.id===55 && p.bloom<.04 && q.seed===8;
        assert.ok(rest || opening || p.id===28 || (c.no<=2 && p.id===1 && q.id===0));
        assert.ok(q.bloom<=.11,'Abrupt opening');
      }else if(p.bloom!==undefined){
        if(c.part===19 && p.seed===8)assert.ok(Math.abs(q.bloom-p.bloom)<=.032 && q.seed===8,'Lost white core at '+i);
        else assert.ok(q.bloom>=p.bloom,'Lost sprite at '+i);
      }
      if(storm && p.id===28)continue;
      steps++;
    }
    previous=next;
  }
  assert.ok(steps>(storm?750000:80000),'Incomplete coverage for '+c.no);
  return steps;
}

function metrics() { return {frames:0,trips:0,energy:0,abrupt:0,distance:0,steps:0}; }
function inspect(c,capacity) {
  const stats=[metrics(),metrics(),metrics()];
  const age=new Int32Array(capacity).fill(-2);
  const x=new Float64Array(capacity),y=new Float64Array(capacity);
  const u=new Float64Array(capacity),v=new Float64Array(capacity);
  const dt=1/60;
  for(let i=0;i*dt<c.period;i++){
    c.tracked(i*dt,(id,px,py,dx,dy,alpha,k)=>{
      if(id>=140)return;
      const type=Math.floor(id/10);
      const m=stats[type===13 || type===6?1:type===0 || type===2?0:2];
      assert.ok(Number.isFinite(px+py+dx+dy+alpha) && k>0);
      m.frames++;
      if(age[k]===i-1){
        const a=2*(px-x[k]),b=2*(py-y[k]);
        m.steps++;m.distance+=Math.sqrt(a*a+b*b);
        if(Number.isFinite(u[k])){
          const d=(a-u[k])**2+(b-v[k])**2;
          m.energy+=d;m.trips++;
          if(d>.25)m.abrupt++;
        }
        u[k]=a;v[k]=b;
      }else u[k]=NaN;
      age[k]=i;x[k]=px;y[k]=py;
    });
  }
  return stats;
}
const totals=[metrics(),metrics(),metrics()];
const report=[];
let stageSteps=0,secondSteps=0,thirdSteps=0,fourthSteps=0,fifthSteps=0,sixASteps=0,sixBSteps=0,extraSteps=0,wordSteps=0;
for(let no=1;no<=222;no++){
  const file=readFileSync('public/danmaku/th08/'+no+'.bin');
  const b=new Uint16Array(file.buffer,file.byteOffset,file.length/2);
  const c=unpack(b.subarray(2+2*b[1]));
  if(no>=206)wordSteps+=checkContinuity(c);
  if(no<=13)stageSteps+=checkContinuity(c);
  if(no>=14 && no<=32)secondSteps+=checkContinuity(c);
  if(no>=33 && no<=54)thirdSteps+=checkContinuity(c);
  if(no>=55 && no<=100)fourthSteps+=checkContinuity(c);
  if(no>=101 && no<=119)fifthSteps+=checkContinuity(c);
  if(no>=120 && no<=147)sixASteps+=checkContinuity(c);
  if(no>=148 && no<=191)sixBSteps+=checkContinuity(c);
  if(no>=192 && no<=205)extraSteps+=checkContinuity(c);
  // Procedural keys are independent of the encoded byte offsets.
  const stats=inspect(c,32768);
  if(no>=14)for(const m of stats)assert.equal(m.abrupt,0,'Speed spike on '+no);
  report.push(stats);
  for(let i=0;i<stats.length;i++)for(const k of Object.keys(stats[i]))totals[i][k]+=stats[i][k];
}
if(!process.argv.includes('--json'))console.log('Stage 1 continued in-field steps (120 Hz)',stageSteps);
if(!process.argv.includes('--json'))console.log('Stage 2 continued in-field steps (120 Hz)',secondSteps);
if(!process.argv.includes('--json'))console.log('Stage 3 continued in-field steps (120 Hz)',thirdSteps);
if(!process.argv.includes('--json'))console.log('Stage 4 continued in-field steps (120 Hz)',fourthSteps);
if(!process.argv.includes('--json'))console.log('Stage 5 continued in-field steps (120 Hz)',fifthSteps);
if(!process.argv.includes('--json'))console.log('Stage 6A/6B continued in-field steps (120 Hz)',sixASteps,sixBSteps);
if(!process.argv.includes('--json'))console.log('Extra continued in-field steps (120 Hz)',extraSteps);
if(!process.argv.includes('--json'))console.log('Last Word continued in-field steps (120 Hz)',wordSteps);
if(process.argv.includes('--json')) console.log(JSON.stringify(report));
else for(const [i,m] of totals.entries()){
  console.log(['小玉','大玉','其他弹型'][i],m.trips,'steps',
    'mean displacement',(m.distance/m.steps).toFixed(4),'px',
    'RMS change',Math.sqrt(m.energy/m.trips).toFixed(4),'px',
    'change > 0.5px',m.abrupt,(m.abrupt/m.trips*100).toFixed(3)+'%');
}

// Leave headroom above the observed 0.065–0.070 px while preventing
// regression to the piecewise-linear playback (0.19–0.23 px).
for(const m of totals) {
  assert.ok(m.trips>0 && Math.sqrt(m.energy/m.trips)<.1);
  assert.ok(m.abrupt/m.trips<.005);
}

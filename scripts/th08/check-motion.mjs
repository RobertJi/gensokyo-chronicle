// Measure positions at 60 Hz using the actual runtime, not just its knots.
// Compare consecutive displacement vectors of the SAME particle. RMS here
// includes intentional acceleration, so it is useful for regression only.
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { unpack } from '../../src/lib/th08/motion.ts';

// Include non-uniform frame spacing, a reversal and an outgoing straight line.
function checkKnots() {
  const ms=[0,33,67,100,133,167,200];
  const path=[60,0,80,80,2,92,87,3,96,90,4,101,87,6,113,80];
  const c=unpack(Uint16Array.from([9,1,1,ms.length,0,0,...ms,0,0,path.length,...path]));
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
function checkStorm(c){
  let previous=new Map(),steps=0;
  for(let i=0;i<=27.5*120;i++){
    const next=new Map();
    c.visit(i/120,(id,x,y,u,v,alpha,key,bloom)=>{
      assert.ok(key>0 && !next.has(key),'Duplicate storm particle');
      next.set(key,{id,x,y,alpha,bloom});
    });
    for(const [key,p] of previous){
      if(p.x<5 || p.x>187 || p.y<5 || p.y>219)continue;
      const q=next.get(key);
      assert.ok(q,'In-field loss at '+i+' for '+key);
      assert.ok(Math.hypot(q.x-p.x,q.y-p.y)*2<2.7,'Position jump at '+i);
      assert.ok(q.alpha>=p.alpha,'Fading in the field at '+i);
      if(p.id===28)continue; // A white node may open into a butterfly.
      assert.equal(q.id,p.id,'Changed wing colour');
      assert.ok(q.bloom>=p.bloom,'Wings disappeared at '+i);
      steps++;
    }
    previous=next;
  }
  assert.ok(steps>750000,'Incomplete butterfly coverage');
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
for(let no=1;no<=222;no++){
  const file=readFileSync('public/danmaku/th08/'+no+'.bin');
  const b=new Uint16Array(file.buffer,file.byteOffset,file.length/2);
  const c=unpack(b.subarray(2+2*b[1]));
  if(no===206)checkStorm(c);
  // Procedural keys are independent of the encoded byte offsets.
  const stats=inspect(c,no===206?16384:b.length);
  report.push(stats);
  for(let i=0;i<stats.length;i++)for(const k of Object.keys(stats[i]))totals[i][k]+=stats[i][k];
}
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

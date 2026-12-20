// Compare the exact coefficients and original time stamps served to a
// visitor. Use 120 Hz for movement and for interpolated crane positions.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {layout,check} from './paths.mjs';
const index=JSON.parse(readFileSync('src/lib/th11/index.json'));
const dir=process.argv[2],ids=process.argv.slice(3);
let moves=0,count=0;
for(const no of (ids.length?ids:Object.keys(index)).map(Number)){
  const b=readFileSync('public/danmaku/th11/'+no+'.bin');
  const arr=new Uint16Array(b.buffer,b.byteOffset,b.length/2);
  const [id,hz,n,frames]=arr;
  assert.equal(id,no);
  const [video,part,start,hash]=index[no];
  assert.equal(createHash('sha256').update(b).digest('hex').slice(0,12),hash);
  const path=Array.from({length:n},(_,i)=>[arr[4+2*i]/4,arr[5+2*i]/4]);
  const offset=4+n*2;
  const ms=arr.subarray(offset,offset+frames);
  assert.equal(ms[0],0);
  const c=layout(no,arr.subarray(offset+frames));
  if(no===170){
    const bound=arr.subarray(offset+frames);
    for(let i=0;i<bound.length/2;i++){
      const u=Math.min(n-1,(4*i+1)*hz/30),k=Math.floor(u);
      for(let j=0;j<2;j++){
        const q=path[k][j]+(path[Math.min(n-1,k+1)][j]-path[k][j])*(u-k);
        assert.equal(bound[i*2+j],Math.round(q*128),'Radius sample '+i);
      }
    }
  }
  const {min}=check(c,hz,path);
  const visit=t=>{
    const points=new Map();
    c.visit(t,(id,x,y,u,v,a,k)=>{
      assert.ok(Number.isFinite(x+y+u+v+a)&&a>0&&a<=1&&k>0&&!points.has(k),no+' invalid ID '+k+' at '+t);
      points.set(k,[id,x,y,u,v,a]);
    });
    return points;
  };
  const recorded=[];
  for(let i=0;i<frames;i++){
    assert.ok(i===0||ms[i]>ms[i-1]);
    recorded.push([...visit(ms[i]/1000).values()].map(a=>a.map(x=>Math.round(x*1000)/1000)));
  }
  count+=frames;
  if(dir&&dir!=='-'){
    const meta=JSON.parse(readFileSync(join(dir,no+'.json')));
    assert.equal(meta.video,video);assert.equal(meta.part,part);
    assert.equal(meta.times.length,frames);
    for(let i=0;i<frames;i++)assert.ok(Math.abs(1000*(meta.times[i]-start)-ms[i])<=.501);
    writeFileSync(join(dir,'model'+no+'.json'),JSON.stringify(recorded));
  }
  let last=new Map(),speeds=new Map(),accel=0,peak=0,steps=0;
  for(let i=0;i<=3300;i++){
    const boss=c.emitter(i/120);
    assert.ok(Number.isFinite(boss.x+boss.y)&&Math.abs(boss.x-96)<205&&Math.abs(boss.y-112)<242,no+' emitter off course at '+i);
    const now=visit(i/120),next=new Map();
    peak=Math.max(peak,now.size);
    for(const [k,[id,x,y,u,v,a]] of now){
      const origin=last.get(k);
      if(id>=140&&id<200){
        if(origin){
          const dx=x-origin[1],dy=y-origin[2];
          assert.ok(Math.hypot(dx,dy)<2.6&&Math.hypot(dx+u-origin[3],dy+v-origin[4])<2.6,no+' beam jump '+k+' at '+i);
          assert.ok(Math.abs(a-origin[5])<.091,no+' beam blink '+k+' at '+i);steps++;
        }
        continue;
      }
      if(!origin){
        if(i&&x>4&&x<188&&y>4&&y<220)assert.ok(a<=.11,no+' pop '+k+' at '+i);
        continue;
      }
      assert.equal(origin[0],id);
      if(id>=216&&id<=218){
        assert.ok(u>=0&&u<=1&&Math.abs(u-origin[3])<.15,no+' flower size jump at '+i);
      }
      const dx=x-origin[1],dy=y-origin[2];
      assert.ok(Math.hypot(dx,dy)<(id===206?3.03:id===137?2.001:id===200?3:id===61&&no<=2?2.2:2),no+' jump '+k+' at '+i);
      assert.ok(Math.abs(a-origin[5])<.091,no+' blink '+k+' at '+i);
      if(speeds.has(k)){
        const [vx,vy]=speeds.get(k);
        // 24-unit orbits turn pi/32 per check. Bound the second
        // difference by their chord change plus centre acceleration.
        const delta=Math.hypot(vx-dx,vy-dy);
        if(id===206)assert.ok(delta<4*24*Math.sin(Math.PI/64)**2+.003,no+' orbital jump at '+i);
        else accel=Math.max(accel,delta);
      }
      next.set(k,[dx,dy]);steps++;
    }
    for(const [k,[id,x,y,u,v,a]] of last){
      if(!now.has(k)&&x>4&&x<188&&y>4&&y<220)assert.ok(a<=.11,no+' vanished '+k+' at '+i);
    }
    last=now;speeds=next;
  }
  assert.ok(steps>25000&&accel<.09,no+' steps '+steps+' acceleration '+accel);
  assert.deepEqual(visit(3.5),visit(3.5));
  moves+=steps;
  console.log(no,frames,peak,steps,accel.toFixed(4),min.toFixed(2));
}
console.log('Frames',count,'steps',moves);

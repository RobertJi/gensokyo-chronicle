// Compare the exact coefficients and original time stamps served to a
// visitor. Use 120 Hz for movement and for interpolated crane positions.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {layout,check} from './paths.mjs';
const index=JSON.parse(readFileSync('src/lib/th12/index.json'));
const dir=process.argv[2],ids=process.argv.slice(3);
let moves=0,count=0;
for(const no of (ids.length?ids:Object.keys(index)).map(Number)){
  const b=readFileSync('public/danmaku/th12/'+no+'.bin');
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
  if(no===113){
    // Check the actual renderer, including both sides and the accelerated
    // final sweep beyond the old excerpt. Half opacity marks the split.
    assert.equal(frames,1348);
    const rain=f=>{
      const sides=[0,0];
      for(const [id,x,,,,alpha] of visit(f/30).values()){
        if(id===18&&alpha>=.5-1e-8)sides[Number(x>=96)]++;
      }
      return sides;
    };
    for(const [f,step,left,right] of [[83,1.5,4,0],[452,1.5,0,6],[740,1.5,4,4],[1093,1,3,3]]){
      assert.deepEqual(rain(f-.25),[0,0]);
      assert.deepEqual(rain(f),[left,right]);
      assert.deepEqual(rain(f+step-.25),[left,right]);
      assert.deepEqual(rain(f+step),[2*left,2*right]);
    }
    for(const f of [363,695,1069])assert.equal(visit(f/30).size,0,'Uncleared wave at '+f);
  }
  let last=new Map(),speeds=new Map(),accel=0,peak=0,steps=0;
  const end=no===113?Math.ceil(ms.at(-1)*.12):3300;
  for(let i=0;i<=end;i++){
    const now=visit(i/120),next=new Map();
    peak=Math.max(peak,now.size);
    for(const [k,[id,x,y,u,v,a]] of now){
      const origin=last.get(k);
      if(id>=140&&id<200){
        if(no>=101&&id<160&&no!==103&&no!==107&&origin){
          const dx=x-origin[1],dy=y-origin[2];
          assert.ok(Math.hypot(dx,dy)<1.51&&Math.hypot(dx+u-origin[3],dy+v-origin[4])<1.51,no+' beam jump '+k+' at '+i);
          assert.ok(Math.abs(a-origin[5])<.091,no+' beam blink '+k+' at '+i);steps++;
        }
        if(no===107&&origin){
          const dx=x-origin[1],dy=y-origin[2];
          assert.ok(Math.hypot(dx,dy)<1.26&&Math.hypot(dx+u-origin[3],dy+v-origin[4])<1.26);
          assert.ok(Math.abs(a-origin[5])<.051);steps++;
        }
        if(no===103&&origin){
          assert.ok(Math.hypot(x-origin[1],y-origin[2])<.4);
          assert.ok(Math.abs(a-origin[5])<.06);
          if(a>.35&&origin[5]>.35)assert.ok(Math.hypot(u-origin[3],v-origin[4])<.15);
          steps++;
        }
        if([165,166,167].includes(id)&&origin){
          assert.ok(Math.hypot(x-origin[1],y-origin[2])<1.1);
          assert.ok(Math.abs(a-origin[5])<.06);steps++;
        }
        if(id===163&&origin){
          const dx=x-origin[1],dy=y-origin[2];
          assert.ok(Math.abs(Math.hypot(u,v)-126)<1e-6);
          assert.ok(Math.hypot(dx,dy)<1.001&&Math.hypot(dx-u+origin[3],dy-v+origin[4])<1e-6);
          assert.ok(Math.abs(a-origin[5])<.032);steps++;
        }
        if(no>=39&&no<=42&&origin){
          const dx=x-origin[1],dy=y-origin[2];
          assert.ok(Math.hypot(dx,dy)<.626&&Math.hypot(dx+u-origin[3],dy+v-origin[4])<.626);
          assert.ok(Math.abs(a-origin[5])<.05);steps++;
        }
        continue;
      }
      if(!origin){
        if(i&&x>4&&x<188&&y>4&&y<220)assert.ok(a<=.11,no+' pop '+k+' at '+i);
        continue;
      }
      assert.equal(origin[0],id);
      const dx=x-origin[1],dy=y-origin[2];
      assert.ok(Math.hypot(dx,dy)<(id===202||id===203?2.7:id===200?3:2),no+' jump '+k+' at '+i);
      assert.ok(Math.abs(a-origin[5])<.091,no+' blink '+k+' at '+i);
      if(speeds.has(k)){
        const [vx,vy]=speeds.get(k);
        accel=Math.max(accel,Math.hypot(vx-dx,vy-dy));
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

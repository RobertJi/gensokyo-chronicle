import { barrierField } from './braids.ts';
import { wordField,wordPosition } from './words.ts';
// All distances here use the 192×224 analysis grid. Rendering scales to
// 384×448; a recorded time, rather than the display frame rate, drives motion.
import { extraField,extraPosition } from './extra.ts';
import { butterflyStorm } from './butterflyStorm.ts';
import { bugField, wrigglePosition } from './wriggle.ts';
import { jewelGlints, keineField, keinePosition } from './keine.ts';
import { eirinField,eirinPosition } from './eirin.ts';
import { kaguyaField,kaguyaPosition } from './kaguya.ts';
import { watchField } from './nightWatches.ts';
import { reisenField, reisenPosition } from './reisen.ts';
import { marisaField, marisaPosition } from './marisa.ts';
import { reimuField, reimuPosition } from './reimu.ts';
import { mystiaField, mystiaPosition } from './mystia.ts';
export type Ink=(id:number,x:number,y:number,dx:number,dy:number,alpha:number,track?:number,bloom?:number,seed?:number)=>void;
export const reach=[1.62,1.25,1.17,1.62,1.35,1.52,2.7,1.48,2.35,1.42,1.35,1.8,1.42,5.35,1.22,1.55];
// The wide beams share the same profile. Each preset uses the measured
// half-width of a saturated sweep on the 192 × 224 grid.
const beamRadii=[28,28,28,81,68,62,36,44,50,73];
export function halfWidth(id:number,distance:number,alpha:number) {
  const radius=beamRadii[id-160]??28;
  const f=clamp(distance/93);
  return radius*alpha*Math.sqrt(f*(2-f));
}

export const tau=Math.PI*2;
const clamp=(a:number)=>Math.max(0,Math.min(1,a));
const rate=(a:number,b:number,t:number)=>clamp((t-a)/(b-a));

/** Supplemental geometry for dark outlines and broad, saturated light.
 * Core tracking alone cannot distinguish the inside of a beam from empty space.
 */
function layers(part:number,no:number,t:number,ink:Ink,emitter:(t:number)=>{x:number,y:number}) {
  const ring=(id:number,n:number,x:number,y:number,r:number,angle:number,fade=1)=>{
    if(r<0 || r>316 || fade<=0)return;
    for(let i=0;i<n;i++){
      const a=angle+i*tau/n;
      ink(id,x+r*Math.cos(a),y+r*Math.sin(a),Math.cos(a),Math.sin(a),fade);
    }
  };
  const beam=(id:number,x:number,y:number,a:number,len:number,alpha:number)=>
    ink(id,x,y,Math.cos(a)*len,Math.sin(a)*len,alpha);
  if(part===57){
    // The seals and the open rings are separate. The radius advances by
    // 48 cells between successive launches, with a gap facing down.
    for(let start=2.34;start<t;start+=.998){
      const radius=(t-start)*48;
      if(radius>171)continue;
      for(let j=0;j<88;j++){
        const a=tau*(j/88+.25);
        if(j<6||j>82)continue;
        ink(14,96+radius*Math.cos(a),96+radius*Math.sin(a),Math.cos(a),Math.sin(a),clamp(radius/16));
      }
    }
  }
  if(part===75){
    // Blazing Star travels across the top, alternating sides on each dash.
    const k=Math.floor(t/3.15), age=t-.94-3.15*k;
    const alpha=rate(0,.69,age)*rate(1.58,1.09,age);
    if(alpha){
      const theta=k%2?1.78:1.32;
      const x=[95,35,113,82,123,34][k]??96;
      beam(169,x,-74,theta,Math.min(370,68+age*363),alpha);
    }
  }
  if(part===58){
    // Centre lines fitted to the three observed sweeps. Dim leading
    // portion telegraphs the beam until it reaches the aimed direction.
    for(const [start,a,rate] of [[2.5,1.31,.451],[7.28,1.9,-.456],[11.84,1.28,.437]]){
      const s=t-start;
      if(s<0 || s>2.18)continue;
      beam(145,96,64,a+rate*s,259,s<.51 ? .22 :clamp((2.18-s)*6));
    }
  }
  if(part===77){
    const s=t%4.46;
    const count=t<4.46?7:t<8.92?9:13;
    for(let i=0;i<count;i++){
      for(let y=(42*t)%14;y<224;y+=14){
        const x=(i+.63)*192/count;
        ink(s<2.26?97:98,x,y,0,s<2.26?1:-1,.95);
      }
    }
  }
  if(part===67){
    const s=t%5.87;
    const fade=rate(2.13,2.9,s)*rate(5.9,5.35,s);
    for(let j=0;j<64;j++){
      const a=j*tau/64+.057*Math.floor(t/5.87);
      beam(s>4.6?145:140,96,57,a,272,fade*rate(2.68,3.56,s+j/76));
    }
  }
  if(part===72){
    const s=t%7.35, a=Math.min(Math.PI/2,Math.max(0,s-.68)*2.45)+Math.floor(t/7.35)*.31;
    for(const sign of [-1,1]){
      const x=96+sign*33;
      const theta=sign===1?a:Math.PI-a;
      const fade=rate(0,.33,s)*rate(7.35,6.96,s);
      for(const d of [-.14,.14])beam(155,x,52,theta+d*rate(1.3,.64,s),310,fade);
      beam(155,x,52,theta+Math.PI,106,rate(1,1.5,s)*fade);
    }
  }
}

// Two clips have no readable HUD marker. Angles of the first three rings
// locate Mystia, and the midpoint of the red wings locates Mokou in P62.
// Time in seconds, x/y on the same 192 × 224 grid as the other anchors.
const phoenix = [[0,48,213],[.5,47,189],[1,45,133],[1.5,45,87],[2.5,45,29],[3,47,12],
  [3.5,68,10],[4.5,117,11],[5,136,19],[5.5,143,30],[6,144,49],[8.5,144,195],
  [9.15,140,213],[9.5,129,213],[10.9,53,213],[11.5,45,201],[13,43,132],
  [15.5,43,48],[16,54,43],[17.35,54,43],[18,61,39],[18.5,88,49],[19,110,66],
  [19.5,131,86],[20,136,114],[20.5,135,136],[21,129,156],[21.5,110,170],
  [22,93,179],[22.5,76,182]];
function positionAt(path:number[][], time:number) {
  let i=0;
  while(i+1<path.length && path[i+1][0]<=time)i++;
  const [start,x,y]=path[i];
  if(i+1===path.length)return {x,y};
  const [end,u,v]=path[i+1], a=clamp((time-start)/(end-start));
  return {x:x+(u-x)*a,y:y+(v-y)*a};
}

export function unpack(bytes:Uint16Array){
  const [version,no,part,n,low,high]=bytes;
  if((version!==9 && version!==10 && !(version===11 && no===222 && part===81)) || !part || n<2)throw new Error('无效的弹道数据');
  const start=(high*65536+low)/1e6;
  const ms=version===11?Uint32Array.from(bytes.subarray(6,6+n)):bytes.slice(6,6+n);
  if(version===11)for(let i=1;i<n;i++)ms[i]+=ms[i-1];
  const period=(ms[n-1]+33.333)/1000;
  let offset=6+n;
  const count=bytes[offset++], aperture=bytes.subarray(offset,offset+count);
  offset+=count;
  const size=bytes[offset++], centers=bytes.subarray(offset,offset+size);
  offset+=size;
  function sampleTime(t:number) {
    let i=Math.min(n-1,Math.max(0,Math.floor(t*30)));
    const at=t*1000;
    while(i>0 && ms[i]>at)i--;
    while(i+1<n && ms[i+1]<=at)i++;
    return i+(at-ms[i])/((ms[i+1]??period*1000)-ms[i]);
  }
  if(version===11){
    const field=barrierField(bytes.subarray(offset));
    const barrier=(t:number,ink:Ink)=>field(sampleTime(Math.min(Math.max(t,0),period)),ink);
    return {no,part,start,period,ms,sight:()=>undefined,visit:barrier,tracked:barrier,emitter:()=>({x:centers[1],y:centers[2]})};
  }
  const extra=version===10?bytes[offset++]:0;
  const coefficients=bytes.subarray(offset,offset+extra);
  offset+=extra;
  // Share one velocity at each knot. Limit each component at extrema, so
  // interpolation cannot overshoot a reversal or move a stationary bullet.
  // In contrast to easing each chord, a straight shot never slows at a knot.
  const tangents=new Float32Array(bytes.length);
  function prepare(first:number,end:number){
    for(let k=first;k<=end;k+=3){
      const a=k===first?k:k-3, b=k===end?k:k+3;
      const dt0=(ms[bytes[k]]-ms[bytes[a]])*.03;
      const dt1=(ms[bytes[b]]-ms[bytes[k]])*.03;
      for(let axis=1;axis<=2;axis++){
        const left=dt0?(bytes[k+axis]-bytes[a+axis])/(4*dt0):0;
        const right=dt1?(bytes[b+axis]-bytes[k+axis])/(4*dt1):0;
        if(!dt0 || !dt1)tangents[k+axis]=left+right;
        else if(left*right>0){
          const slope=(left*dt1+right*dt0)/(dt0+dt1);
          tangents[k+axis]=Math.sign(slope)*Math.min(Math.abs(slope),2*Math.abs(left),2*Math.abs(right));
        }
      }
    }
  }
  const bins:number[][]=Array.from({length:Math.ceil(n/12)},()=>[]);
  while(offset<bytes.length){
    const length=bytes[offset++],width=bytes[offset]>=140?5:3;
    if(length<2*width+1 || offset+length>bytes.length)throw new Error('弹道数据不完整');
    const first=bytes[offset+1], end=bytes[offset+length-width];
    if(width===3)prepare(offset+1,offset+length-width);
    for(let j=Math.floor(first/12);j<=Math.floor(end/12);j++)bins[j].push(offset);
    offset+=length;
  }
  function emitter(t:number) {
    const local=t%period;
    if(no===206)return {x:96,y:64};
    if(no===203)return positionAt(phoenix,local);
    // The concentric rings in the first four watches can hide the countdown ring.
    if(part>=46 && part<=49)return {x:96,y:96};
    const ft=sampleTime(local);
    let i=0;
    while(i+3<size && centers[i+3]<=ft)i+=3;
    const f=i+3<size?clamp((ft-centers[i])/(centers[i+3]-centers[i])):0;
    const value=(k:number)=>centers[i+k]*(1-f)+(centers[i+k+3]??0)*f;
    const x=size?value(1):96;
    let y=size?value(2):0;
    if(part===75)y=21;
    return {x,y:y||63};
  }
  function sight(t:number) {
    if(no===207)return {x:96,y:160,r:30+46*(1-clamp(t/2))**2};
    if(!aperture.length)return;
    const night=no>=22 && no<=32;
    const ft=sampleTime(night?Math.min(t,ms[n-1]/1000):t%period);
    let i=0;
    while(i+4<count && aperture[i+4]<=ft)i+=4;
    const f=i+4<count?clamp((ft-aperture[i])/(aperture[i+4]-aperture[i])):0;
    const value=(k:number)=>aperture[i+k]*(1-f)+(aperture[i+k+4]??0)*f;
    if(night){
      // Individual radius estimates spike when a bright row reaches the
      // rim. Close once, then keep the measured plateau through the tail.
      const target=[92,88,75,60,55,47,33,22,27,21,19][no-22];
      const s=no>=30?1:clamp((30*t-(no<26?16:72))/40);
      const tail=clamp((t-period)/2);
      // The lower edge of a wide aperture is cropped by the playfield.
      // Its visible centroid can sit well above the player's position.
      const y=no<26?Math.min(202,value(2)+46):no<30?value(2)+(1-s)*55+[21,10,3,0][no-26]:value(2);
      return {x:value(1)*(1-tail)+(96+23*Math.sin(t*.94))*tail,
        y:y*(1-tail)+(181+8*Math.sin(t*.56))*tail,
        r:target+(235-target)*(1-s)**3};
    }
    return {x:value(1),y:value(2),r:value(3)};
  }
  // Hermite interpolation uses elapsed milliseconds. Seeking, slowing down
  // or switching views samples the same curve with its analytic velocity.
  function field(at:number,ink:Ink,tail=0,wrapped=false){
    const ft=tail?n-1:sampleTime(at);
    const list=bins[Math.min(bins.length-1,Math.floor(ft/12))];
    const now=tail?period*1000+tail*1000:at*1000;
    for(const index of list){
      const id=bytes[index], width=id>=140?5:3;
      const end=index+bytes[index-1]-width, last=bytes[end], first=bytes[index+1];
      if(ft<first || ft>=last+1 || tail && width===5)continue;
      let a=index+1;
      while(a+width<end && bytes[a+width]<=ft)a+=width;
      const b=a+width;
      if(width===5){
        const f=(ft-bytes[a])/(bytes[b]-bytes[a]);
        const x=(bytes[a+1]*(1-f)+bytes[b+1]*f)/4;
        const y=(bytes[a+2]*(1-f)+bytes[b+2]*f)/4;
        const u=(bytes[a+3]*(1-f)+bytes[b+3]*f)/4;
        const v=(bytes[a+4]*(1-f)+bytes[b+4]*f)/4;
        ink(id,x,y,u-x,v-y,Math.min(1,(ft-first+1)*.48,(last+1-ft)*.55));
        continue;
      }
      let x,y,dx,dy;
      if(ft>=last){
        // Coast from the END of the last frame, including the fractional
        // interval before the loop boundary. Never jump back to its start.
        const age=(now-ms[last])*.03;
        dx=tangents[end+1];dy=tangents[end+2];
        x=bytes[end+1]/4+age*dx;y=bytes[end+2]/4+age*dy;
      }else{
        const span=(ms[bytes[b]]-ms[bytes[a]])*.03;
        const f=(now-ms[bytes[a]])*.03/span;
        const u=tangents[a+1], v=tangents[a+2];
        const ax=(bytes[b+1]-bytes[a+1])/(span*4), ay=(bytes[b+2]-bytes[a+2])/(span*4);
        const cx=u+tangents[b+1]-2*ax, cy=v+tangents[b+2]-2*ay;
        const bx=ax-u-cx, by=ay-v-cy;
        x=bytes[a+1]/4+span*f*(u+f*(bx+f*cx));
        y=bytes[a+2]/4+span*f*(v+f*(by+f*cy));
        dx=u+f*(2*bx+3*f*cx);dy=v+f*(2*by+3*f*cy);
      }
      const entry=first===0 && !wrapped?1:(ft-first+.34)/1.68;
      const exit=last===n-1?1-tail/1.2:(last+1-ft)/1.68;
      const f=clamp(Math.min(entry,exit));
      ink(id,x,y,dx,dy,f*f*(3-2*f),index);
    }
  }
  function visit(t:number,ink:Ink){
    const local=t%period;
    if(t>=period && local<1.2)field(0,ink,Math.max(.0000001,local));
    layers(part,no,local,ink,emitter);
    field(local,ink,0,t>=period);
  }
  // The stable track index also lets the offline check follow the very
  // same bullet at adjacent display times, including in a dense crossing.
  function tracked(t:number,ink:Ink){field(t,ink);}
  if(no<=13){
    const stageOne=(t:number,ink:Ink)=>bugField(no,t,ink,coefficients);
    return {no,part,start,period,ms,sight,visit:stageOne,emitter:(t:number)=>wrigglePosition(no,t),tracked:stageOne};
  }
  if(no<=32){
    const stageTwo=(t:number,ink:Ink)=>mystiaField(no,t,ink);
    return {no,part,start,period,ms,sight,visit:stageTwo,emitter:(t:number)=>mystiaPosition(no,t),tracked:stageTwo};
  }
  if(no<=54){
    const glints=jewelGlints(no,coefficients);
    // 源片的亮点统计包含大玉的亮边。回放和碰撞只使用去重后的弹道。
    const tracked=(t:number,ink:Ink)=>keineField(no,t,coefficients,ink);
    const visit=glints ? (t:number,ink:Ink)=>keineField(no,t,coefficients,ink,glints) : tracked;
    return {no,part,start,period,ms,sight,visit,emitter:(t:number)=>keinePosition(no,t),tracked};
  }
  if(no<=77){
    const shrine=(t:number,ink:Ink)=>reimuField(no,t,coefficients,ink);
    return {no,part,start,period,ms,sight,visit:shrine,emitter:(t:number)=>reimuPosition(no,t),tracked:shrine};
  }
  if(no<=100){
    const stars=(t:number,ink:Ink)=>marisaField(no,t,coefficients,ink);
    return {no,part,start,period,ms,sight,visit:stars,emitter:(t:number)=>marisaPosition(no,t),tracked:stars};
  }
  if(no<=119){
    const lunar=(t:number,ink:Ink)=>reisenField(no,t,coefficients,ink);
    return {no,part,start,period,ms,sight,visit:lunar,emitter:(t:number)=>reisenPosition(no,t),tracked:lunar};
  }
  if(no<=151){
    const eirin=(t:number,ink:Ink)=>eirinField(no,t,coefficients,ink);
    return {no,part,start,period,ms,sight,visit:eirin,emitter:(t:number)=>eirinPosition(no,t),tracked:eirin};
  }
  if(no<=171){
    const kaguya=(t:number,ink:Ink)=>kaguyaField(no,t,coefficients,ink);
    return {no,part,start,period,ms,sight,visit:kaguya,emitter:(t:number)=>kaguyaPosition(no,t),tracked:kaguya};
  }
  if(no<=191){
    const watches=(t:number,ink:Ink)=>watchField(no,t,coefficients,ink);
    return {no,part,start,period,ms,sight,visit:watches,emitter:()=>({x:96,y:no<188?112:72}),tracked:watches};
  }
  if(no<=205 && version===10){
    const extra=(t:number,ink:Ink)=>extraField(no,t*30,coefficients,ink);
    return {no,part,start,period,ms,sight,visit:extra,tracked:extra,emitter:(t:number)=>extraPosition(no,t*30,emitter)};
  }
  if(no>=207 && version===10){
    const last=(t:number,ink:Ink)=>wordField(no,t*30,coefficients,ink);
    return {no,part,start,period,ms,sight,visit:last,tracked:last,emitter:(t:number)=>wordPosition(no,t*30,emitter)};
  }
  if(no===206)return {no,part,start,period,ms,sight,visit:butterflyStorm,emitter,tracked:butterflyStorm};
  return {no,part,start,period,ms,sight,visit,emitter,tracked};
}
export type Motion=ReturnType<typeof unpack>;

// All distances here use the 192×224 analysis grid. Rendering scales to
// 384×448; a recorded time, rather than the display frame rate, drives motion.
export type Ink=(id:number,x:number,y:number,dx:number,dy:number,alpha:number)=>void;
export const reach=[1.62,1.25,1.17,1.62,1.35,1.52,2.7,1.48,2.35,1.42,1.35,1.8,1.42,5.35,1.22,1.55];
// Beam half-width on the measurement grid. The nozzle opens progressively.
export function halfWidth(id:number,distance:number,alpha:number) {
  const radius=id===169?73:id===168?50:28;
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
  if(part===25){
    const burst=Math.floor((t+.4)/8.35), age=t-1.17-burst*8.35;
    const alpha=rate(-.17,.86,age)*rate(4.95,4.24,age);
    // Aim stays locked during the shot. The next one starts after the move.
    const angle=burst%2?[.105,.47,.585,.706][no-90]:Math.PI/2;
    const source=emitter(1.17+burst*8.35);
    for(const delta of no>=92?[-.193,.193]:[0]){
      if(age>-.78 && age<.6)for(const side of [-1,1]){
        beam(148,source.x,source.y,angle+delta+side*.18,260,rate(-.78,-.24,age)*rate(.6,.11,age)*.52);
      }
      if(alpha)beam(168,source.x,source.y,angle+delta,295,alpha);
    }
  }
  if(part===27){
    // Final Spark pivots from the left. The three ranks turn at different times.
    const second=t>=15, age=t-(second?16.43:[9.82,9.2,9.09][no-98]);
    const alpha=rate(0,.93,age)*rate(4.26,3.45,age);
    const u=rate(.44,3.74,age);
    const theta=second?-.37+.97*u:Math.PI/2+.43-[.74,.98,.69][no-98]*u;
    const source=emitter(second?17.25:10.2);
    if(alpha)beam(169,source.x,source.y,theta,305,alpha);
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
  if(part===14 || part===15){
    const s=(t-1.9)%3.68;
    if(t>1.9){
      const count=part===14?5+(no-48)*2:8+(no-52)*2;
      for(const side of [-1,1]){
        const x=96+side*(36+14*Math.cos(1.71*t)), y=60+16*Math.sin(t*1.71);
        for(let j=0;j<count;j++){
          const a=side*(j*Math.PI/count+Math.PI*.24+.52*s);
          beam(no<50 || part===15?140:145,x,y,a,188,rate(.2,.85,s)*rate(3.58,2.79,s));
        }
      }
    }
  }
  if(part===24 && t>2.5){
    for(let j=0;j<6;j++){
      const a=tau*j/6-.32*(t-2.5),r=110+26*Math.cos(j+t);
      beam(140+j,96+r*Math.cos(a),66+r*Math.sin(a),a+.73,126,rate(2.5,4,t));
    }
  }
  if(part===36){
    const s=t-1.2, fade=rate(7.2,5.8,s);
    for(let k=0;k<=s*2;k++){
      const r=(s-k/2)*28;
      ring(100+(k%2?0:5),13+2*(no-132),96,144,r,k*.31,fade);
    }
  }
  if(part===37){
    const s=t%7.95;
    const branches=[6,11,13,15][no-136];
    const x=96+Math.floor(t/7.95)*30;
    for(let k=0;k<10;k++){
      const red=k>4, r=Math.min(92,(s-.53)*93)-k*5.25;
      ring(red?100:105,branches*4,x,60,r,k*.075+(red?-.4:.4)*Math.min(1.6,s),rate(3.03,2.35,s));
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

export function unpack(bytes:Uint16Array){
  const [version,no,part,n,low,high]=bytes;
  if(version!==9 || !part || n<2)throw new Error('无效的弹道数据');
  const start=(high*65536+low)/1e6;
  const ms=bytes.slice(6,6+n), period=(ms[n-1]+33.333)/1000;
  let offset=6+n;
  const count=bytes[offset++], aperture=bytes.subarray(offset,offset+count);
  offset+=count;
  const size=bytes[offset++], centers=bytes.subarray(offset,offset+size);
  offset+=size;
  const bins:number[][]=Array.from({length:Math.ceil(n/12)},()=>[]);
  while(offset<bytes.length){
    const length=bytes[offset++],width=bytes[offset]>=140?5:3;
    if(length<2*width+1 || offset+length>bytes.length)throw new Error('弹道数据不完整');
    const first=bytes[offset+1], end=bytes[offset+length-width];
    for(let j=Math.floor(first/12);j<=Math.floor(end/12);j++)bins[j].push(offset);
    offset+=length;
  }
  function sampleTime(t:number) {
    let i=Math.min(n-1,Math.max(0,Math.floor(t*30)));
    const at=t*1000;
    while(i>0 && ms[i]>at)i--;
    while(i+1<n && ms[i+1]<=at)i++;
    return i+(at-ms[i])/((ms[i+1]??period*1000)-ms[i]);
  }
  function emitter(t:number) {
    const ft=sampleTime(t%period);
    let i=0;
    while(i+3<size && centers[i+3]<=ft)i+=3;
    const f=i+3<size?clamp((ft-centers[i])/(centers[i+3]-centers[i])):0;
    const value=(k:number)=>centers[i+k]*(1-f)+(centers[i+k+3]??0)*f;
    const x=size?value(1):96;
    let y=size?value(2):0;
    if(part===27 && ft>258)y=ft<437?29:37;
    if(part===75)y=21;
    return {x,y:y||63};
  }
  function sight(t:number) {
    if(!aperture.length)return;
    const ft=sampleTime(t%period);
    let i=0;
    while(i+4<count && aperture[i+4]<=ft)i+=4;
    const f=i+4<count?clamp((ft-aperture[i])/(aperture[i+4]-aperture[i])):0;
    const value=(k:number)=>aperture[i+k]*(1-f)+(aperture[i+k+4]??0)*f;
    return {x:value(1),y:value(2),r:value(3)};
  }
  // Positions and velocities come from the same knots on the first and all
  // subsequent passes. At the join, outgoing particles coast and fade.
  function field(ft:number,ink:Ink,tail=0){
    const list=bins[Math.min(bins.length-1,Math.floor(ft/12))];
    for(const index of list){
      const id=bytes[index], width=id>=140?5:3;
      const end=index+bytes[index-1]-width, last=bytes[end];
      if(ft<bytes[index+1] || ft>=last+1 || tail && width===5)continue;
      let a=index+1;
      while(a+width<end && bytes[a+width]<=ft)a+=width;
      const b=a+width,dt=bytes[b]-bytes[a];
      const dx=(bytes[b+1]-bytes[a+1])/(dt*4),dy=(bytes[b+2]-bytes[a+2])/(dt*4);
      const age=ft-bytes[a]+tail*30;
      const x=bytes[a+1]/4+age*dx,y=bytes[a+2]/4+age*dy;
      if(width===5){
        const f=age/dt;
        const u=(bytes[a+3]*(1-f)+bytes[b+3]*f)/4;
        const v=(bytes[a+4]*(1-f)+bytes[b+4]*f)/4;
        ink(id,x,y,u-x,v-y,Math.min(1,(ft-bytes[index+1]+1)*.48,(last+1-ft)*.55));
      }else {
        const alpha=tail?clamp(1-tail/1.2):Math.min(1,(ft-bytes[index+1]+1)*.77,(last+1-ft)*.9);
        ink(id,x,y,dx,dy,alpha);
      }
    }
  }
  function visit(t:number,ink:Ink){
    const local=t%period;
    if(t>=period && local<1.2)field(n-1,ink,Math.max(.00001,local));
    layers(part,no,local,ink,emitter);
    field(sampleTime(local),ink);
  }
  // Diagnostics use only the observations that have a counterpart in the
  // bright-core measurement. Dark fills and authored lasers are tested in visit.
  function tracked(t:number,ink:Ink){field(sampleTime(t),ink);}
  return {no,part,start,period,ms,sight,visit,emitter,tracked};
}
export type Motion=ReturnType<typeof unpack>;

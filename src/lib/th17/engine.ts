import {barrierField} from '../th08/braids.ts';
import {timeline,clip,sn,type Ink} from './field.ts';
import {woods,trial} from './river.ts';
import {dragon,carapace,haniwa} from './beasts.ts';
import {mould,creatures,idola,sculptor,squareTime} from './idol.ts';
import {crowd,extra,triangle,rider,lure} from './extra.ts';

export type Fit={knots:number[][],rings?:number[][],mesh?:number[][],delays:number[],seconds:number,full:boolean};
export const hitRadius=(id:number,s:number)=>{
  if(id===35)return 17.2;
  if(id===7)return 3.9*s;
  if(id===5||id===6)return 3.28*s;
  if(id===8)return 2.61;
  if(id>=30&&id<=34)return 2.37*s;
  if(id===91)return 3.5;
  if(id===54||id===55||id===52||id===53||id===57)return 2.05;
  if(id>=60&&id<70)return 1.86;
  return 1.68;
};
export function field(no:number,fit:Fit,spline:Uint16Array,sample=false){
  const {seconds,delays,full,knots}=fit;
  const horizon=full?seconds:27.5;
  const f=timeline(no,horizon+1.5,knots);
  const time=(t:number)=>{
    if(!delays.length)return no===63?squareTime(t):t;
    const i=Math.min(delays.length-2,Math.max(0,Math.floor(t*2)));
    const local=Math.max(0,t+delays[i]+(delays[i+1]-delays[i])*clip(t*2-i));
    return no===63?squareTime(local):local;
  };
  const emitter=(t:number)=>{
    if(no>=61&&no<=64)return sculptor(no-61,time(t));
    if(no===95||no===100)return {x:96,y:112};
    if(no===96)return triangle(time(t)%17.1);
    if(no===99)return rider(time(t));
    if(no>=33&&no<=36){
      const q=clip((t-6.17)/.68)+clip((t-12.01)/.68);
      return {x:96+q*(no===36?-12:12),y:64+q*(no===36?-4:5)};
    }
    return f.centre(time(t));
  };
  if(no<=4)woods(f);
  else if(no<=16){/* measured round cores, with radius over time */}
  else if(no<=32||no===90)trial(f);
  else if(no<=36)carapace(f);
  else if(no<=40){/* homing fire uses measured paths */}
  else if(no<=44){if(no===43)dragon(f)}
  else if(no<=60||no>=73&&no<=76)haniwa(f);
  else if(no<=64||no>=69&&no<=72)mould(f,fit.mesh);
  else if(no<=68){
    const count=[48,64,72,86][f.rank];
    f.run([1.71,1.77,2.38,1.51][f.rank],[13.55,13.8,14.25,12.4][f.rank],t=>{
      f.ring(count,0,a=>f.add(t,2.66,(s,ink)=>{
        const r=34*Math.min(1,s*1.94);
        ink(8,96+r*Math.cos(a),64+r*sn(a),0,1,clip(s*6)*clip((2.66-s)*2.4),.95);
      }));
    });
  }
  else if(no<=84)creatures(f);
  else if(no<=88){if(no===87)idola(f)}
  else if(no===100)crowd(f,fit.rings!);
  else if(no!==94&&no!==101)extra(f);

  const tracks=spline.length&&!sample?barrierField(spline,true):undefined;
  // The growth coefficients ride alongside the centre splines. A long
  // chain can cross several time bins, so use its stable key, not draw order.
  const growth:{start:number,duration:number,a:number,b:number}[]=[];
  for(let i=0,key=1;i<spline.length;key++){
    const code=spline[i+1]-1000,count=spline[i+2];
    if(code>=0)growth[key]={start:spline[i]-90,duration:6*(count-1),a:Math.floor(code/100),b:code%100};
    i+=3+count*2;
  }
  // A bomb erased the end of the sample in these runs. Continue the
  // preceding launches without reproducing a gap in the diagram.
  const stop:Record<number,number>={11:9.4,15:12.7,19:17.35,23:8.25,39:10.6,47:7.72,59:10.12};
  const sourceEnd=stop[no]??seconds;
  const overlap=Math.min(no===15?6.4:no===11?4.5:no===47?3.93:3.23,sourceEnd*.55),period=sourceEnd-overlap;
  function visit(t:number,draw:Ink){
    const paint:Ink=(id,x,y,u,v,a,s)=>{
      if(a<=0)return;
      if(id<140&&(x< -43||y< -43||x>235||y>267))return;
      draw(id,x,y,u,v,a,s);
    };
    if(sample)f.visit(time(t),paint);
    else if(no===43||no>=85&&no<=88){
      // Supply the missing phase on either side of a clear in the Hard take.
      const mix=no===43?clip((t-8.06)/1.1)*clip((19.83-t)/1.45):no===87?
        Math.max(clip((t-21)/1.4)*clip((33-t)/1.6),clip((t-55)/1.86)):0;
      if(mix>0)f.visit(time(t),(id,x,y,u,v,a,s)=>paint(id,x,y,u,v,a*mix,s));
    }else if(no>=45&&no<=60||no>=73&&no<=76){
      f.visit(time(t),(id,x,y,u,v,a,size)=>{
        // The fitted strings replace the regular rows. Preserve the issuing
        // figures and the small shots which are lost directly under them.
        let blend=1;
        if(id===50||id===51||id===52){
          blend=no===51?Math.max(clip(1.6-Math.abs(t-15.45)),clip(t-24.48)):0;
        }else if(id===54){
          blend=no>=73?clip((122-y)/25):clip((68-y)/18);
          if(no===75)blend=Math.max(blend,clip(t-7.38));
          if(no===73)blend=Math.max(blend,clip(t-9.6));
        }
        if(blend>0)paint(id,x,y,u,v,a*blend,size);
      });
    }else if(no>=81&&no<=84){
      // Inside the tightly packed square, preserve the perimeter even
      // where cores overlap. Hand the outer arms to the measured paths.
      f.visit(time(t),(id,x,y,u,v,a,size)=>{
        const r=Math.hypot(x-95.5,y-63.5);
        paint(id,x,y,u,v,a*clip((71-r)/23),size);
      });
    }else if(no>=90&&no<100){
      f.visit(time(t),(id,x,y,u,v,a,size)=>{
        if(no===90&&id===21||no===92&&id===0||no===99&&id===1)return;
        if(no===95){
          if(id===33)return;
          a*=clip((y-113)/27)*.7;
        }
        if(no===97&&id===90&&Math.hypot(x-96,y-64)>36)return;
        paint(id,x,y,u,v,a,size);
      });
    }else f.visit(time(t),paint);
    if(!tracks)return;
    // Overlap the trailing flights with the start of the next emission.
    for(let cycle=full?0:Math.max(0,Math.ceil((t-sourceEnd)/period));cycle*period<=t;cycle++){
      const s=t-cycle*period;
      if(s<sourceEnd)tracks(s*30,(id,x,y,u,v,a,key)=>{
        const fade=(full?1:clip((sourceEnd-s)*2))*(cycle?clip(s-.56):1);
        const gate=clip((s-(no>=41&&no!==95?1.63:1.33))*4);
        if(!gate||!fade)return;
        const g=growth[key??0];
        const size=g?(g.a+(g.b-g.a)*(s*30-g.start)/g.duration)/26:id===52?1.18:id===50||id===51?.86:1;
        const outer=no>=81&&no<=84;
        const blend=outer?clip((Math.hypot(x-95.5,y-63.5)-39)/19):1;
        paint(g?7:id,x,y,u,v,a*fade*gate*blend,outer?.87:size);
      });
      if(full)break;
    }
  }
  function obstacles(t:number,stamp:(x:number,y:number,r:number,dx:number,dy:number)=>void){
    if(no===96||no===100){
      const p=emitter(t);stamp(p.x,p.y,8,0,0);
    }
    visit(t,(id,x,y,u,v,a,size)=>{
      if(a<.35||id>=80&&id<=82)return;
      if(id>=140){
        if(size>=.35)stamp(x,y,.85+size*1.15,u,v);
      }else stamp(x,y,hitRadius(id,size),0,0);
    });
  }
  return {no,horizon,sourceEnd,visit,emitter,obstacles,sight:no===96?lure:()=>null};
}

export function decode(raw:Uint16Array){
  const [no,hz,count,n]=raw;
  const start=4+2*count;
  let at=0;
  const stamps=Uint32Array.from(raw.subarray(start,start+n),delta=>at+=delta);
  const i=start+n,len=raw[i];
  const fit=JSON.parse(new TextDecoder().decode(new Uint8Array(raw.buffer,2*i+2,len))) as Fit;
  if(Math.abs(at/1000-fit.seconds)>.09||!n||!hz)throw Error('演示时码不完整');
  const spline=raw.subarray(i+1+Math.ceil(len/2));
  const path=Array.from({length:count},(_,j)=>[j/hz,raw[4+j*2]*.5625,raw[5+j*2]*.5625]);
  return {no,fit,path,hz,stamps,spline,model:field(no,fit,spline)};
}

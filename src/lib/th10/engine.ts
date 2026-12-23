import {amulet} from './amulet.ts';
import {barrierField} from '../th08/braids.ts';
import {clip,cs,sn,ring,type Ink} from './field.ts';
import {lights} from './light.ts';
import {annual,faith,iron,harvest,vortex} from './shrine.ts';

type Fit={knots:number[][],seconds:number,full:boolean,profiles:number[][]};
const radius=[1.94,1.57,1.74,2.15,1.83,3.38,2.35,1.47,1.7,2.16,1.68,4.8];
export function field(no:number,fit:Fit,spline:Uint16Array){
  const {seconds,full,knots,profiles}=fit;
  const horizon=full?seconds:27.5;
  const broken=no===17||no===18?amulet(no,profiles,horizon):undefined;
  const tracks=spline.length?barrierField(spline,true):undefined;
  // Red Frog leaves stationary grains. Store each chain's own lifetime
  // so colour changes remain stable when stepping backwards.
  const grains:{start:number,end:number,x:number,y:number}[]=[];
  if(no===108||no===109){
    for(let i=0,key=1;i<spline.length;key++){
      const count=spline[i+2],start=spline[i]-90;
      grains[key]={start,end:start+6*(count-1),x:spline[i+3]/128-128,y:spline[i+4]/128-128};
      i+=3+2*count;
    }
  }
  const overlap=Math.min(seconds*.47,no===39||no===40||no===41?2.6:3.63);
  const period=seconds-overlap;
  const sourceEnd=seconds;
  function centre(t:number){
    const frame=t*(no>=51&&no<=53?10:5);
    const i=Math.max(0,Math.min(knots.length-2,Math.floor(frame)));
    const s=clip(frame-i);
    return {x:knots[i][0]*(1-s)+knots[i+1][0]*s,y:knots[i][1]*(1-s)+knots[i+1][1]*s};
  }
  function emitter(t:number){
    if(broken)return broken.emitter(t);
    if(full||t<period)return centre(t);
    const q=t%period;
    const a=centre(q+period),b=centre(q),s=clip(q/overlap);
    return {x:a.x*(1-s)+b.x*s,y:a.y*(1-s)+b.y*s};
  }
  function visit(t:number,draw:Ink){
    if(broken)return broken.visit(t,draw);
    for(let cycle=full?0:Math.max(0,Math.ceil((t-sourceEnd)/period));cycle*period<=t;cycle++){
      const s=t-period*cycle,f=s*30;
      const fade=(full?1:clip((sourceEnd-s)*1.55))*(cycle?clip(s-.67):1);
      if(fade<=0)continue;
      const paint:Ink=(id,x,y,u,v,a,size)=>{
        if(a<=0||id<140&&(x< -15||x>207||y< -15||y>239))return;
        draw(id,x,y,u,v,fade*a,size);
      };
      if(no===110)annual(profiles,f,paint);
      else if(no>=94&&no<=97)faith(profiles,f,paint);
      else if(no>=82&&no<=85)harvest(no,profiles,f,paint);
      else if(no===86||no===87)vortex(profiles,f,paint);
      else if(no===103)iron(f,paint);
      else if(profiles.length||no===100)lights(no,profiles,f,paint);
      const open=clip((s-(no===109?1.1:no===103?1.65:1.54))*3.3);
      if(tracks&&open)tracks(f,(id,x,y,u,v,a,key)=>{
        const g=grains[key??0];
        if(g&&no===108&&id===20){
          if(g.start<12)return;
          const age=f-g.start,life=g.end-g.start,tail=g.end-f;
          const white=clip((age/life-.65)*9);
          if(life>64&&age<11){
            const pulse=clip(age/5)*clip((11-age)/6);
            paint(80,x,y,0,0,pulse*.55,1);
          }
          if(white<1)paint(20,x,y,u,v,a*open*(1-white),1);
          if(white>0)paint(16,x,y,u,v,a*open*white,1.2);
          if(tail<17&&life>60){
            const theta=1.18*(key??0),r=(17-tail)*.97;
            for(const sign of [-1,1])paint(16,x+sign*r*cs(theta),y+sign*r*sn(theta),cs(theta),sn(theta),a*open*clip(r/4),1);
          }
          return;
        }
        if(g&&no===109&&(id===13||id===14)){
          const shift=Math.hypot(x-g.x,y-g.y);
          const pink=clip((f-g.start-12)/13+shift/16);
          if(pink<1)paint(13,x,y,u,v,a*open*(1-pink),1);
          if(pink>0)paint(14,x,y,u,v,a*open*pink,1);
          return;
        }
        if(id>=120&&id<=123){
          const r=[39.15,32.6,26.1,20][id-120];
          ring(paint,id<122?20:26,48,x,y,r,.021*f,a*open,.85,.55);
        }else if(id===124){
          paint(50,x,y,0,1,a*open,1);
          ring(paint,70,12,x,y,10.4,f*.05,a*open,.96);
        }else{
          const alpha=no>=94&&no<=97?clip((Math.hypot(x-96,y-80)-60)/22):1;
          const size=no>=82&&no<=85||no===106?1.26:no===105?.81:1;
          paint(id,x,y,u,v,a*open*alpha,size);
        }
      });
      if(full)break;
    }
  }
  function obstacles(t:number,stamp:(x:number,y:number,r:number,dx:number,dy:number)=>void){
    const p=emitter(t);
    stamp(p.x,p.y,8,0,0);
    visit(t,(id,x,y,u,v,a,size)=>{
      if(a<.35||id>=80&&id<=82)return;
      if(id>=140){if(size>=.33)stamp(x,y,.74+size*1.18,u,v)}
      else stamp(x,y,radius[Math.floor(id/10)]*size,0,0);
    });
  }
  return {no,horizon,sourceEnd,visit,emitter,obstacles,sight:()=>null};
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

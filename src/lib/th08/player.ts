import samples from './activation.json' with { type: 'json' };
import { timeline,clamp,tau } from '../th06/chart.ts';
import { crane, glow } from '../icicleFall';
import { bullet,beam,colors } from './art.ts';

export function playerStudy(id:string,owner:string,poster:boolean) {
  const i=Number(id.slice(6)), frames=samples[i-1];
  const offset=frames[0][0], stamps=Uint16Array.from(frames.map(f=>f[0]-offset));
  const span=(stamps[stamps.length-1]+33)/1000, last=i%2===0;
  const c=timeline(id,'Bomb',[[0,216,304]]);
  c.duration=Math.ceil(span+.2);
  c.clear=span;
  c.clip={video:'BV1bA411N7YE',start:offset/1000,study:'activation',seconds:span,
    frames:[frames.length,0,1000/30],stamps};
  function draw(p:CanvasRenderingContext2D,time:number,replay:boolean){
    const f=clamp(time/span), t=time;
    p.setTransform(p.canvas.width/432,0,0,p.canvas.height/504,0,0);
    p.clearRect(0,0,432,504);
    p.fillStyle='#09051dba';p.fillRect(0,0,432,504);
    const frame=stamps.findIndex(ms=>ms>time*1000);
    const intensity=frame<0 ? (time<span ? frames.at(-1)![1]/255 : 0) : frames[Math.max(0,frame-1)][1]/255;
    const fx=(x:number,y:number,r:number,c:string)=>{
      p.save();p.translate(x,y);glow(p,r,c);p.restore();
    };
    const tone=colors[[5,7,1,6,0,5,3,7][Math.floor((i-1)/2)]];
    // Expanding clear cue shows which side of the wave has already passed.
    if(!poster && replay)for(let j=0;j<64;j++){
      const a=j*tau/64+.26*t, r=32+(j*47%234);
      const x=216+r*Math.cos(a),y=304+r*Math.sin(a);
      const age=t-r/527;
      if(age<0)bullet(p,0,x,y,a);
      else if(age<.4)fx(x,y,13*(1-age/.4),'#ffeabb');
    }
    p.save();p.translate(216,304);
    p.globalAlpha=clamp((1-f)*7);
    p.globalCompositeOperation='lighter';
    fx(0,0,72+intensity*80,tone+'b0');
    if(owner==='reimu'){
      const n=last?16:8;
      for(let j=0;j<n;j++){
        const a=tau*j/n+t*2.7, u=clamp((f-.23-.18*j/n)*2.12);
        const r=Math.min(1,t*3.15)*(last?126:91)*(1-u);
        const x=r*Math.cos(a),y=r*Math.sin(a)-u*180;
        fx(x,y,62,colors[j%8]+'cf');
        p.strokeStyle=colors[j%8];p.lineWidth=4;
        p.beginPath();p.arc(x,y,31+3*Math.sin(j+t*8),0,tau);p.stroke();
        bullet(p,60+j%8,x,y,a);
      }
    }else if(owner==='yukari'){
      for(let j=0;j<(last?8:4);j++){
        const r=clamp((f-j*.041)*3.4)*(110+17*j);
        p.save();p.rotate((j%2?1:-1)*f*2.5+j*.4);
        p.shadowColor='#a34aff';p.shadowBlur=13;
        p.strokeStyle=j%2?'#ea87ff':'#835bff';p.lineWidth=last?3.5:2;
        p.strokeRect(-r,-r,r*2,r*2);p.restore();
      }
    }else if(owner==='marisa'){
      const k=clamp(f*4)*clamp((1-f)*5);
      p.save();p.scale(last?2.18:1.64,1);
      beam(p,last?165:161,0,12,7*Math.sin(t*1.7),-456,k);
      for(let j=0;j<30;j++){
        const h=(j*103+t*337)%403;
        bullet(p,70+j%8,Math.sin(j*31)*(6+.24*h)*k,-h,-t+j);
      }
      p.restore();
    }else if(owner==='alice'){
      for(let j=0;j<(last?8:3);j++){
        const a=t*2.6+j*2.09;
        const x=119*Math.cos(a),y=-48+90*Math.sin(a);
        p.strokeStyle='#e8dcffac';p.lineWidth=2;p.beginPath();p.ellipse(0,-48,140,64,j*1.04,0,tau);p.stroke();
        fx(x,y,38,colors[j%6]);
        bullet(p,53,x,y,a);
        if(last)fx(x,y,210*clamp((f-.35)*3),'#ffddedb0');
      }
    }else if(owner==='sakuya'){
      for(let j=0;j<(last?88:48);j++){
        const s=clamp((f-.28*(j%8)/8)*1.55),a=j*2.4;
        const r=Math.sin(Math.PI*s)*152;
        const x=r*Math.cos(a),y=.64*r*Math.sin(a)-s*210;
        if(!replay)beam(p,140,x,y,-x*.23,(-210-y)*.23,.42);
        bullet(p,129,x,y,Math.atan2(-210-y,-x));
      }
    }else if(owner==='remilia'){
      const n=last?16:8;
      for(let j=0;j<n;j++){
        const a=j*tau/n+f*(last?3.4:1.57),r=clamp(f*3)*(j%2?136:279);
        p.save();p.rotate(a);
        p.fillStyle=j%2?'#ef17359d':'#ee0e2dce';p.shadowColor='#ff0d35';p.shadowBlur=14;
        p.beginPath();p.moveTo(0,-9);p.lineTo(r*.73,-21);p.lineTo(r,0);
        p.lineTo(r*.73,21);p.lineTo(0,9);p.fill();
        beam(p,155,0,0,r,0,.93);p.restore();
      }
    }else if(owner==='youmu'){
      const n=last?9:3;
      for(let j=0;j<n;j++){
        const s=clamp((f-j*.57/n)*3.4);
        const a=j*1.72+f*.6, dx=346*Math.cos(a),dy=346*Math.sin(a);
        beam(p,last?155:151,-dx,-52-dy,2*dx*s,2*dy*s,Math.sin(Math.PI*s));
      }
      if(last)beam(p,155,0,-330,0,560,clamp((f-.64)*6));
    }else{
      for(let k=0;k<(last?8:5);k++)for(let j=0;j<28;j++){
        const a=j*tau/28+k*.23+f*(k%2?1:-1);
        const r=clamp(f*2-k*.09)*(104+k*29);
        bullet(p,36+k%2,r*Math.cos(a),r*Math.sin(a)-f*58,a);
      }
    }
    p.restore();
    if(!poster && replay)crane(p,t,c.point(0),c.point(0),-1);
    if(intensity>.1){
      p.fillStyle='rgba(255,227,240,'+intensity*.39+')';
      p.fillRect(0,0,432,504);
    }
  }
  return {chart:c,draw,cover:span*.45};
}

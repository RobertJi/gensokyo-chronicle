import {type Ink,clip,dot,rad,tau} from '../th12/field.ts';

// Continuous orbit in source ticks. Later phases start one and four full
// orbits earlier respectively, without speeding up either the boss or shots.
function orbit(h:number){
  const t=Math.max(0,h+3.75);
  const a=rad*(.0025*Math.min(200,t)**2+Math.max(0,t-200));
  return {x:96.2-80*Math.sin(a),y:112.2+96*Math.cos(a)};
}

export function anarchy(no:number,d:Uint16Array){
  const angles=[...Array.from(d.slice(6),x=>x/160),-102.4,-65.4,-45.8,-23];
  // Angles of the first spoke modulo 11.25 degrees, at the later changes
  // of phase in the clip. The site crane does not steer the ring.
  const spokes=[[8.55,5.72,4.05,.42],[.6,3.5,1.1,10.5,6.4,9.86,4]];
  const rings=[angles,[21.6,54.3,71.2,81,102,114.2],[127.1,144.8,-166.8,-153.9,-137.1,-103.8,-96.9,-91.8,-80.2,-57]];
  function visit(t:number,ink:Ink){
    const f=30*t-9;
    function tips(start:number,stop:number,rate:number,offset:number,base:number,red=false){
      const period=red?3.5:2.5;
      const fade=clip((stop+6-f)/6);
      if(fade<=0)return;
      for(let j=Math.max(0,Math.floor((f-start-170)/period));;j++){
        const h=start+j*period;
        if(h>f||h>=stop)break;
        const c=orbit(h+offset),a=(-90-rate*j)*rad,x=Math.cos(a),y=Math.sin(a);
        for(let k=0;k<(red?4:3);k++){
          const s=2+k/(red?3:2),r=10+s*(f-h);
          dot(ink,red?66:63,base+4*j+k,c.x+r*x,c.y+r*y,s*x,s*y,clip((f-h)/4)*fade);
        }
      }
    }
    for(let j=0;j<2;j++){
      tips((j?298.25:-3.75)+d[j*3]/10000-2,j?575:294,9+d[j*3+1]/60000,d[j*3+2]/10000-3,1+600*j);
    }
    tips(579.5,696,9.45,0,1201);
    tips(700.45,900,9.45,0,1801);
    tips(700.75,900,15.45,0,2401,true);
    for(let p=0;p<2;p++){
      const fade=p?1:clip((702-f)/6);
      if(fade<=0)continue;
      for(let j=0;j<spokes[p].length;j++){
        const h=(p?730:580)+30*j,age=f-h;
        if(age<0)break;
        const c=orbit(h-.25);
        for(let k=0;k<32;k++){
          const a=spokes[p][j]*rad+k*tau/32,x=Math.cos(a),y=Math.sin(a);
          dot(ink,65,3000+p*500+j*32+k,c.x+x*age,c.y+y*age,x,y,fade*clip(age/5));
        }
      }
    }
    for(let p=0;p<3;p++){
      const fade=p===2?1:clip(((p?702:581)-f)/6);
      if(fade<=0)continue;
      for(let j=0;j<rings[p].length;j++){
        const h=[296,596,716][p]+20*j,age=f-h;
        if(age< -2)break;
        const c=orbit(h+1.75),a=rings[p][j]*rad;
        const acc=Math.max(0,age-59.7),v=.075*Math.min(acc,40);
        const r=.0375*Math.min(acc,40)**2+3*Math.max(0,acc-40);
        const x=c.x+r*Math.cos(a),y=c.y+r*Math.sin(a);
        for(let k=0;k<24;k++){
          const b=k*tau/24;
          dot(ink,64,4000+p*500+j*24+k,x+12.1*Math.cos(b),y+12.1*Math.sin(b),
            v*Math.cos(a),v*Math.sin(a),clip((age+2)/4)*fade);
        }
      }
    }
  }
  return {no,visit,emitter:(t:number)=>orbit(30*t-9),sight:(t:number)=>{
    const p=orbit(30*t-9);
    return {x:96+(p.x-96)*.69,y:Math.min(182,p.y+86)};
  }};
}

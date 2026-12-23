import {type Ink,random,clip,dot,rad,spline} from '../th12/field.ts';

export function performer(no:number,d:Uint16Array){
  const offset=55+3*d[54];
  function emitter(t:number){
    const f=t*30;
    const x=spline([16,16,31,50,68,86,104,122,140,158,176,176,176,167,149,131,113,95,77,59,41,23,16,16,16],(f%405)/16.875);
    return {x,y:196};
  }
  function visit(t:number,ink:Ink){
    const f=t*30;
    for(let i=0;7.5*i<f+8;i++){
      const age=f-122.94-i*7.5;
      if(age>178)continue;
      const j=i%54;
      const x=j<27?Math.min(176.4,(i>=54?21.6:16.7)+8*j):Math.max(16.4,173.3-8*(j-27));
      const turn=d[j]/1000-10;
      const q=Math.max(0,age+17),way=.02*(q*q-Math.max(0,q-50)**2);
      for(let k=0;k<7;k++){
        const r=16+way*(.82+.36*random(i*7+k+.4));
        const a=(turn-140+16*k+13*random(i*7+k))*rad,u=Math.cos(a),v=Math.sin(a);
        dot(ink,60,1+i*8+k,x+u*r,232+v*r,u,v,clip((age+123)/7));
      }
    }
    for(let m=0;m*590<f;m++){
      const h=f-m*590;
      for(let i=55;i<offset;i+=3){
        const age=h-d[i]/100;
        dot(ink,61,20000+m*2000+i,d[i+1]/250,.8*age,1,0,clip((age+8)/6)*clip((d[i+2]/100-age)/6));
      }
      for(let i=offset;i<d.length;i+=4){
        const age=h-d[i]/100;
        if(age>=170)continue;
        const u=d[i+3]/20000-1,v=Math.sqrt(2.25-u*u);
        dot(ink,29,100000+m*2000+i,d[i+1]/250-12+age*u,d[i+2]/250-12+age*v,u,v,clip(age/5));
      }
    }
  }
  return {no,visit,emitter,sight:(t:number)=>({x:emitter(t).x,y:154})};
}

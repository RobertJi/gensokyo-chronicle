import {type Ink,clip,dot,spline,rad,tau,ease} from '../th12/field.ts';

export function golem(no:number,d:Uint16Array){
  const k=no-39,delay=[2.2,3,3.4,3.2][k],period=285;
  const x:number[]=[],y:number[]=[];
  for(let i=0;i<114;i+=2){x.push(d[i]/64);y.push(d[i+1]/64)}
  y[y.length-1]=y[0];
  function giant(r:number,s:number){
    const slow=(h:number)=>h<8?h*h*(16-h)/64:h;
    const j=(s<140?slow(s):280-slow(Math.max(0,280-s)))/5;
    return {x:r%2?x[0]+x.at(-1)!-spline(x,j):spline(x,j),y:spline(y,j)};
  }
  function emitter(t:number){
    const f=Math.max(0,30*t-delay),r=Math.floor(f/period),h=f-r*period;
    const u=giant(r,0).x,v=giant(r,280).x;
    return {x:u+(v-u)*ease((h-55)/100),y:56};
  }
  const dt=k===2?4.08:5,speed=[3.106,3.149,3.55,3.673][k];
  const arms=Math.max(1,k);
  function visit(t:number,ink:Ink){
    const f=t*30-delay;
    if(f<=0)return;
    const current=Math.floor(f/period),pos=giant(current,f-current*period);
    dot(ink,19,1,pos.x,pos.y,0,0,clip(f/6));
    for(let r=Math.max(0,current-1);r<=current;r++){
      const h=f-period*r,base=1000+r*4096;
      for(let j=Math.max(0,Math.floor((h-79)/dt));j*dt<Math.min(h,225);j++){
        const age=h-j*dt;
        const alpha=clip(age/4)*clip((76-age)/5);
        if(alpha<=0)continue;
        const p=giant(r,Math.max(0,j*dt-[1.5,.8,2.6,3.6][k])),q=Math.min(age,63);
        const radius=[28.25,26.56,28,26.32][k]+speed*(q-q*q/126);
        for(let m=0;m<arms;m++){
          for(let side=0;side<2;side++){
            const a=rad*(90+(side?1:-1)*(j+1)*10)+m*tau/arms,u=Math.cos(a),v=Math.sin(a);
            dot(ink,20,base+j*8+m*2+side,p.x+radius*u,p.y+radius*v,u,v,alpha);
          }
        }
      }
      if(k){
        const count=k===1?10:16;
        for(let j=0;j<d.length-114;j++){
          const start=225+j*(k===1?5:4);
          const age=h-start;
          if(age<=0||age>142)continue;
          const p=giant(r,start);
          for(let i=0;i<count;i++){
            const a=rad*d[114+j]/64+i*tau/count;
            const u=Math.cos(a),v=Math.sin(a),radius=(k===2?1.9:2)*age;
            dot(ink,21,base+700+j*20+i,p.x+radius*u,p.y+radius*v,u,v,clip(age/6));
          }
        }
      }
    }
  }
  return {no,emitter,visit,sight:()=>null};
}

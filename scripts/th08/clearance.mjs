import { hypnosis, exposure } from '../../src/lib/th08/reisen.ts';
import { reach, halfWidth } from '../../src/lib/th08/motion.ts';
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function obstacles(c,t,fn) {
  if(c.obstacles)return c.obstacles(t,fn);
  const veil=c.no>=101&&c.no<=119?hypnosis(c.no,t).veil:0;
  c.visit(t,(id,x,y,dx,dy,alpha)=>{
    if(alpha*exposure(c.no,id,veil)<.35)return;
    const type=Math.floor(id/10);
    if(type<14)fn(x,y,reach[type]+.72,0,0);
    else if(type===16) {
      const length=Math.hypot(dx,dy);
      // Chord sections share the renderer's taper and time envelope.
      for(let j=0;j<6;j++){
        const from=j*16,to=j===5?length:from+16;
        if(length<=from)break;
        const r=halfWidth(id,from,alpha)+1;
        fn(x+dx*from/length,y+dy*from/length,r,dx*(to-from)/length,dy*(to-from)/length);
      }
    }else fn(x,y,type===15?2.35:1.72,dx,dy);
  });
}
export const horizonFor=c=>c.horizon??(c.no===222?Math.round(c.period*100)/100:27.5);
export function verify(c,{hz,path}) {
  let min=Infinity,at=0,hits=0;
  for(let i=0;i<horizonFor(c)*120;i++){
    const t=i/120, f=t*hz,k=Math.floor(f),a=f-k;
    const x=path[k][0]*(1-a)+path[k+1][0]*a, y=path[k][1]*(1-a)+path[k+1][1]*a;
    let best=Infinity;
    obstacles(c,t,(px,py,r,dx,dy)=>{
      const u=x-px,v=y-py;
      if(!dx && !dy && (Math.abs(u)>r+3 || Math.abs(v)>r+3))return;
      const len=dx*dx+dy*dy, q=len?clamp((dx*u+dy*v)/len,0,1):0;
      best=Math.min(best,Math.hypot(u-q*dx,v-q*dy)-r);
    });
    if(best<min){min=best;at=t;}
    if(best<0)hits++;
  }
  return {min,at,hits};
}

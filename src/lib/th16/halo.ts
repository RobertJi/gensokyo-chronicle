import {type Ink,clip,ease,dot,rad,edge} from '../th12/field.ts';

export function halo(no:number,d:Uint16Array){
  const first=d[0]/100,step=d[1]/1000,v=d[2]/10000;
  const count=d[3],n=d.length-4;
  function emitter(t:number){
    const h=t*30,period=n*step,pass=Math.floor(h/period);
    const w=ease((h-period*pass)/51);
    const drift=pass%2?w:pass?1-w:0;
    return {x:96.25+drift*[26,-12,25,27][no-71],y:64.25+drift*[7,12,-10,-4][no-71]};
  }
  const rays=[];
  for(let j=0;j*step<910;j++){
    for(let i=0;i<count;i++){
      const {x,y}=emitter((first+j*step+8)/30);
      const a=(d[4+j%n]/100-400+(i-(count-1)/2)*30-2*Math.floor(j/n))*rad;
      const u=Math.cos(a),w=Math.sin(a),r=edge(x,y,a),bx=x+r*u,by=y+r*w;
      const side=bx<.001||bx>191.999;
      rays.push({x,y,s:first+step*j,k:j*10+i*2+1,u,w,bx,by,hit:r/v,dx:side?-u:u,dy:side?w:-w});
    }
  }
  function visit(t:number,ink:Ink){
    const f=30*t;
    for(const p of rays){
      const h=f-p.s;
      if(h<8)break;
      const life=h-p.hit;
      if(life<0){
        dot(ink,no===74?30:29,p.k,p.x+v*h*p.u,p.y+v*h*p.w,p.u,p.w,clip((h-8)/7));
      }else if(life<132){
        // The returning light lengthens while the tail touches the border.
        // Its head keeps the incoming velocity before accelerating.
        const gain=life<27?0:life<33?(life-27)**2/12:life-30;
        const head=v*life+1.96*gain;
        const tail=Math.max(0,head-49);
        ink(143,p.bx+tail*p.dx,p.by+tail*p.dy,p.dx*(head-tail),p.dy*(head-tail),clip((life+.3)/3),p.k+1);
      }
    }
  }
  return {no,emitter,visit,sight:()=>null};
}

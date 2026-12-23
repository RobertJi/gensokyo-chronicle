import {type Ink,rad,clip,dot,ease,tau} from '../th12/field.ts';

// Integrate a constant turn rate. The tangent of the final straight
// section is independent of time and of the source video frame rate.
function tip(rank:number,h:number){
  let x=0,y=0;
  function arc(degrees:number,omega:number,duration:number){
    const length=Math.min(duration,Math.max(0,h))*4;
    const a=degrees*rad,w=rad*omega,b=a+w*length;
    x+=w?(Math.sin(b)-Math.sin(a))/w:length*Math.cos(a);
    y+=w?(Math.cos(a)-Math.cos(b))/w:length*Math.sin(a);
    h-=duration;
  }
  arc(1,-1,15);
  if(rank===3)arc(-66,6,15);
  const turn=Math.min(rank,2);
  arc(-60-turn,turn,15);
  arc(-60+60*turn,0,94);
  return [x,y];
}
export function pinwheel(no:number,d:Uint16Array){
  const k=no-27,m=k?16:12,period=[141.4,145,91.5,82][k],gap=[36.15,39.3,29.7,23.2][k];
  const first=[4.6,5.8,2.35,2.65][k],late=k<2?2.5:0,hold=k<2?31:29;
  function centre(round:number){
    const i=round%(d.length-2),j=Math.min(i,d.length-2-i)*2;
    return {x:d[j]+.25,y:d[j+1]+.25};
  }
  function emitter(t:number){
    const h=Math.max(0,30*t-first),r=Math.floor(h/period),p=centre(r),q=centre(r+1);
    const s=ease((h-period*r-period+23)/21);
    return {x:p.x+(q.x-p.x)*s,y:p.y+(q.y-p.y)*s};
  }
  // Bind each segment to a fixed interval of arc length. Only the tip
  // and the retreating end are clipped as the pulse travels along it.
  const step=k===3?.5:1,limit=[52,55,68,83][k];
  const curve=Array.from({length:limit/step+1},(_,i)=>tip(k,i*step));
  function visit(t:number,ink:Ink){
    const f=t*30-first;
    for(let r=Math.max(0,Math.floor((f-240)/period));r*period<f;r++){
      const h=f-period*r;
      const c=centre(r);
      for(let side=0;side<2;side++){
        const age=h-side*gap;
        if(age<=0||age>=limit+hold)continue;
        const tail=Math.max(0,age-hold),head=Math.min(limit,age);
        const from=Math.floor(tail/step),to=Math.ceil(head/step);
        const back=tip(k,tail),front=tip(k,head);
        for(let j=0;j<m;j++){
          const a=(k?7.5*rad:0)+tau*j/m;
          const u=Math.cos(a),v=Math.sin(a),sign=side?-1:1;
          let x=c.x+back[0]*u-back[1]*v*sign,y=c.y+back[0]*v+back[1]*u*sign;
          const group=1+r*32+side*m+j;
          for(let l=from;l<to;l++){
            const [p,q]=l+1===to?front:curve[l+1];
            const xx=c.x+p*u-q*v*sign,yy=c.y+p*v+q*u*sign;
            ink(140,x,y,xx-x,yy-y,1,1000*group+l);
            x=xx;y=yy;
          }
        }
      }
      const turns=[25,25,45,67][k],spacing=[2,2,1.5,1][k];
      for(let i=0;i<turns;i++){
        const age=h-[78.5,76.8,80.85,76.45][k]+late-spacing*i;
        if(age<=0)break;
        const dist=30+age*(k?2.43:1.93);
        if(dist>207)continue;
        const point=k<2?c:centre(r+1);
        const width=k?2:1,offset=(i+1)%8<4?1:-1;
        for(let j=-width;j<=width;j++){
          const a=rad*(132-i*137.5+2*(j+width*offset));
          const u=Math.cos(a),v=Math.sin(a);
          dot(ink,15,1000000+1000*r+i*8+j,point.x+dist*u,point.y+dist*v,u,v,clip(age/4));
        }
      }
    }
  }
  return {no,emitter,visit,sight:()=>null};
}

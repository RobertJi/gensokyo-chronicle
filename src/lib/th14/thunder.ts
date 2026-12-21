import {clip,dot,ease,rad,spline,tau,type Ink} from '../th12/field.ts';

function origin(no:number,i:number){
  if(no===118)return {x:96+8*(i%2),y:72+6*(i%2)};
  return {x:[96,87,78,93,109,118,110,101][i%8],y:[72,72,74,71,73,70,72,74][i%8]};
}
export function cloud(no:number,f:number){
  const period=no===115?115:150,i=Math.floor(f/period);
  const q=ease((f-i*period-period+30)/30),p=origin(no,i),r=origin(no,i+1);
  return {x:p.x+(r.x-p.x)*q,y:p.y+(r.y-p.y)*q};
}

// For both attacks a travelling interval reveals the head and
// removes the tail. Each chord has its own identity for seek and replay.
function fork(ink:Ink,id:number,x:number,y:number,a:number,age:number,mode:number){
  const many=mode===0||mode===3;
  const speed=many?3.45:4.65;
  const span=many?25:51;
  if(age<0||age>span+221/speed)return;
  const start=Math.max(0,(age-span)*speed),end=Math.min(age*speed,220);
  const angle=(r:number)=>{
    if(many){
      const bend=spline([0,-1,-.3,1.9,1.45,.56,0,0,.36,1,1.6],r/16);
      return a+(mode===0?-1:1)*rad*(.3*r-bend);
    }
    const turn=spline([0,6.4,11,15.1,15.7,13.8,11.5,8.45,5.4,2.4,-1.25,-4.5,-8.4,-12.1,-15],r/14);
    // The reversal travels out from the centre. Blend the two
    // curvatures *along* a single arc so no seam opens at the front.
    const delta=(24.85-2*turn)*rad;
    const width=5+Math.abs(delta)*r*.18;
    return a+rad*turn+delta*ease(.5+(age-25.5-r/speed)/width);
  };
  let r=start,b=angle(r),px=x+r*Math.cos(b),py=y+r*Math.sin(b);
  for(let j=Math.floor(start/6);r<end;j++){
    r=Math.min(end,6*(j+1));b=angle(r);
    const qx=x+r*Math.cos(b),qy=y+r*Math.sin(b);
    const alpha=clip(Math.min(age-j*6/speed,span+(j+1)*6/speed-age)/3);
    if(alpha>0&&px>-14&&px<206&&py>-14&&py<238)
      ink(152,px,py,qx-px,qy-py,alpha,id+j);
    px=qx;py=qy;
  }
}

export function surge(no:number,f:number,ink:Ink,d:Uint16Array){
  const wrath=no===118,period=wrath?150:115;
  for(let i=0;i<=Math.floor(f/period);i++){
    const base=i*period,now=f-base;
    if(now>480)continue;
    const {x,y}=origin(no,i);
    if(wrath){
      const sign=i%2?1:-1,phase=(sign>0?185.7:61.55)+Math.floor(i/2)*13.3;
      for(let j=-1;j<29+2*i;j++){
        fork(ink,1+i*4000+48*(j+1),x,y,(phase+sign*j*137.507)*rad,now-25-j,sign<0?0:3);
      }
    }else{
      for(let j=0;j<13;j++){
        const a=tau*j/13+2*rad*(i%2);
        fork(ink,1+i*4000+100*j,x,y,a,now-2,1);
      }
    }
    for(let j=0;j<d.length;j+=6){
      const raw=Math.max(0,d[j]/10-5),phase=wrath&&raw>100?1:0;
      if(wrath&&phase!==i%2)continue;
      const dur=d[j+1]/10,age=now-raw+phase*150;
      if(age<=0)continue;
      const sx=wrath?x:cloud(no,Math.max(0,base+raw)).x;
      const dx=d[j+2]/100-10-(wrath?x:96),dy=d[j+3]/100-10-(wrath?y:72);
      const ax=(d[j+4]-30000)/1.5e6,ay=(d[j+5]-30000)/1.5e6;
      const drift=Math.max(0,age-dur),cap=Math.min(115,drift);
      const q=1-clip(1-age/dur)**2,k=cap*(2*drift-cap);
      const v=2*clip(1-age/dur)/dur;
      dot(ink,261,40001+i*1000+j,sx+dx*q+ax*k,y+dy*q+ay*k,dx*v+2*ax*cap,dy*v+2*ay*cap,clip(age/5));
      // Denser off-beats in later repetitions. Diverge symmetrically
      // from the travelling source before curving back across the field.
      if(!wrath&&i>=2&&(j/6+i)%5<Math.min(3,i-1)){
        const reach=.82+.16*Math.cos(i+j);
        dot(ink,261,50001+i*1000+j,sx-dx*q*reach-ax*k,y-dy*q+ay*k,
          -dx*v*reach-2*ax*cap,-dy*v+2*ay*cap,clip(age/5));
      }
    }
  }
}

import {type Ink,dot,clip,ease,rad,spline} from '../th12/field.ts';

const fanLength=3+37*2;
function fanSource(i:number,d:Uint16Array){
  const n=d[4],k=5+Math.max(0,i%n)*fanLength;
  const join=ease(((i%n)-n+5)/5);
  return {x:(d[k]*(1-join)+d[5]*join)/128,y:(d[k+1]*(1-join)+d[6]*join)/128};
}
export function stringsAt(no:number,f:number,d:Uint16Array){
  if(no>=61)return seat(f-d[0]/100);
  if(no>=57&&no<=60){
    const j=Math.max(0,(f-d[0]/100)/d[1]),i=Math.floor(j);
    const p=originAt(i,d),q=originAt(i+1,d),alpha=ease(j-i);
    return {x:p.x+(q.x-p.x)*alpha,y:p.y+(q.y-p.y)*alpha};
  }
  const row=Math.max(0,(f-d[0]/100)/d[1]),i=Math.floor(row);
  const a=fanSource(i,d),b=fanSource(i+1,d),t=ease(row-i);
  return {x:a.x*(1-t)+b.x*t,y:a.y*(1-t)+b.y*t};
}
export function strings(no:number,f:number,ink:Ink,d:Uint16Array){
  if(no<=56)return pluck(no,f,ink,d);
  if(no<=60)return echo(f,ink,d);
  return requiem(no,f,ink,d);
}
// The koto fan is represented in a local frame. Only a single pair of
// coordinates per knot is needed, regardless of the number of arms.
function axis(d:Uint16Array,k:number,t:number){
  const i=Math.max(0,Math.min(35,Math.floor(t))),u=t-i;
  const at=(j:number)=>(d[k+2*j]-32768)/96;
  const a=at(i),b=at(i+1);
  const m=i===0?b-a:(b-at(i-1))*.5,n=i===35?b-a:(at(i+2)-a)*.5;
  if(u>1)return b+(u-1)*n;
  return a+u*(m+u*(3*(b-a)-2*m-n+u*(2*(a-b)+m+n)));
}
function pluck(no:number,f:number,ink:Ink,d:Uint16Array){
  const start=d[0]/100,step=d[1],ways=d[2],gap=d[3],rows=d[4];
  const first=Math.max(0,Math.floor((f-start-275)/step));
  for(let j=first;j*step+start<f;j++){
    const age=f-start-j*step,w=Math.floor(j/rows),i=j%rows;
    const alpha=clip(Math.min(age,266-age)/5);
    if(!alpha)continue;
    const k=5+i*fanLength,q=age/6,origin=fanSource(j,d);
    const x=axis(d,k+3,q),y=axis(d,k+4,q);
    const u=(axis(d,k+3,q+.05)-x)/.3,v=(axis(d,k+4,q+.05)-y)/.3;
    const drift=no===53?-161*w:0;
    const turn=w?Math.sin(w*3.98+j*.13)*9:0;
    // Lunatic 的扇面先朝下停一秒，之后匀速逆时针转，86.3 帧一圈。
    const heading=no===56?94-Math.max(0,5*j-27)*360/86.3:d[k+2]/100+turn+drift;
    for(let l=0;l<ways;l++){
      const a=(heading+(l-(ways-1)*.5)*gap)*rad;
      const c=Math.cos(a),s=Math.sin(a);
      dot(ink,214,1+j*16+l,origin.x+(x*c-y*s),origin.y+x*s+y*c,(u*c-v*s),u*s+v*c,alpha);
    }
  }
}
// The top and sides reflect repeatedly. Round the tip over a short interval
// so the normal velocity passes through zero at the turn.
function bend(x:number){
  const q=Math.abs(x);
  return q<4.25?q*q/8.5+2.125:q;
}
function reflect(x:number){
  const u=(x+192*9)%384-192;
  return 192-bend(192-bend(u));
}
function originAt(j:number,d:Uint16Array){
  const last=d[4]-1,i=last-Math.abs((j%(last*2))-last);
  const k=5+i*3;
  return {x:d[k]/128,y:d[k+1]/128,offset:d[k+2]/100-1};
}
function echo(f:number,ink:Ink,d:Uint16Array){
  const start=d[0]/100,dt=d[1],ways=d[2];
  for(let j=0;j*dt+start-1<f;j++){
    const p=originAt(j,d),age=f-start-j*dt-p.offset;
    if(age<=0)continue;
    for(let l=0;l<ways;l++){
      const angle=rad*(j*dt+l*360/ways),speed=d[3]/1000;
      const u=speed*Math.cos(angle),v=speed*Math.sin(angle);
      const x=p.x+age*u,y=p.y+age*v;
      if(Math.abs(y)>252)continue;
      const px=reflect(x),py=bend(y);
      dot(ink,213,1+j*ways+l,px,py,(reflect(x+.1*u)-px)*10,(bend(y+.1*v)-py)*10,clip(age/4));
    }
  }
}
// Two runs between the left and right pauses last 280 ticks. The last
// 280 ticks of bottom emissions join the next traversal at the same site.
function seat(h:number){
  if(h<=86)return {x:166,y:64};
  const t=(h-86)%280,b=t%140;
  const q=clip(b/106),r=.68*q+.32*ease(q);
  return {x:t<140?166-140*r:26+140*r,y:64};
}
const climb=[231,217,203,190,180,170,160,150,139,128,117,107,97.5,88];
function requiem(no:number,f:number,ink:Ink,d:Uint16Array){
  const now=f-d[0]/100,step=d[1],lanes=d[2];
  for(let j=0;j*140+196<now;j++){
    const age=now-196-j*140;
    const angle=(d[3+(j<3?j:2-j%2)]/100)*rad;
    for(let l=0;l<6;l++){
      const dir=angle+l*20*rad,u=1.2*Math.cos(dir),v=1.2*Math.sin(dir);
      dot(ink,209,10000+j*6+l,(j%2?166:26)+age*u,64+age*v,u,v,clip(age/5));
    }
  }
  for(let j=Math.max(0,Math.floor((now-500)/step));j*step<now+6;j++){
    const h=now-j*step;
    const i=j*step<420?j:Math.min(420/step-1,Math.round((140+(j*step-140)%280)/step));
    for(let l=0;l<lanes;l++){
      const k=6+(i*lanes+l)*7;
      if(h>=d[k+6])continue;
      const sx=d[k]/128-32,bow=d[k+1]/256-32;
      const ex=d[k+2]/100-128,ey=d[k+3]/100;
      const a=d[k+4]/10000-3-Math.PI/2,omega=d[k+5]/600000-.05;
      const along=(t:number)=>{
        if(t>=55){
          const dt=t-55,q=Math.min(255,dt),phi=q*omega*.5;
          const r=1.72*q*(Math.abs(phi)<1e-5?1:Math.sin(phi)/phi),tail=1.72*(dt-q);
          return {x:ex+r*Math.cos(a+phi)+tail*Math.cos(a+2*phi),y:ey+r*Math.sin(a+phi)+tail*Math.sin(a+2*phi)};
        }
        const p=t/55,q=clip((t-44)/11),g=11*q*q*(q-1);
        const dx=1.72*Math.cos(a)-(ex-sx-4*bow)/55,dy=1.72*Math.sin(a)+1.9-2*(ey-97.5)/55;
        return {x:sx+(ex-sx)*p+4*bow*p*(1-p)+g*dx,
          y:(t<=0?217-t*2.8:spline(climb,1+t/5))+p*p*(ey-97.5)+g*dy};
      };
      const z=along(h),v=along(h+.1);
      dot(ink,no<=62?213:214,1+j*lanes+l,z.x,z.y,(v.x-z.x)*10,(v.y-z.y)*10,clip(Math.min(h+6,d[k+6]-h)/5));
    }
  }
}

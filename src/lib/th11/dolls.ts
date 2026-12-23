import {type Ink,random,clip,dot,ease,rad,ray,spline,tau} from '../th12/field.ts';

function kyotoAt(data:Uint16Array,f:number){
  const wave=Math.floor(f/120),t=f-wave*120;
  function coord(j:number){
    const center=(w:number)=>data[(w%6?15+2*(w%6):0)+j];
    if(!wave&&t<105){
      const a=[data[j],...Array.from({length:7},(_,i)=>data[3+2*i+j])];
      return spline(a,Math.max(0,(t-70)/5))/4;
    }
    const start=wave?center(wave):data[15+j];
    return (start+(center(wave+1)-start)*ease((t-75)/32))*.25;
  }
  return {x:coord(0),y:coord(1)};
}
function offset(data:Uint16Array,wave:number){
  let i=0;
  for(let k=0;k<wave%8;k++)i+=4+4*data[i+3];
  return i;
}
export function dollsAt(no:number,f:number,data:Uint16Array){
  if(no<=86)return kyotoAt(data,f);
  if(no<=90){
    // 一边朝左或朝右撒出人偶，一边自己移到另一侧。
    let k=0;while(toss(no,k+1)<=f)k++;
    const side=k%2?-1:1;
    return {x:92+32*side*(k?2*ease((f-toss(no,k))/22)-1:1),y:64+4*Math.sin(f*.05)};
  }
  const step=no===94?75:80,wave=Math.floor(f/step),t=f-wave*step;
  const p=offset(data,wave),next=offset(data,wave+1),h=ease((t-32)/(step-32));
  return {x:data[p]+h*(data[next]-data[p]),y:data[p+1]+h*(data[next+1]-data[p+1])};
}

// 「ストロードールカミカゼ」：第 k 次撒人偶的时刻。Easy 是一长一短，其余等间隔。
function toss(no:number,k:number){
  if(no===87)return k%2?122+175*(k-1)/2:9+175*k/2;
  return [5,2,5][no-88]+[58.7,40,35][no-88]*k;
}
export function strawTarget(f:number){
  return {x:96-64*Math.cos(f*.0081),y:211+4*Math.sin(f*.031)};
}
// 人偶先散成一道弧，二十帧后一起冲向当时自机所在的位置。
function straw(no:number,wave:number,i:number){
  const start=toss(no,wave),go=start+20,side=wave%2?1:-1,key=wave*31+i;
  const h=(i+.5*random(key))/strands;
  const a=(125-122*h)*rad,r=70+48*h*h;
  const x=96+side*(r*Math.cos(a)-16),y=62-r*Math.sin(a);
  const q=strawTarget(go),dx=q.x+18*(random(key+7)-.5)-x,dy=q.y-y,d=Math.hypot(dx,dy);
  return {start,go,x,y,u:dx/d,v:dy/d};
}
const strawSpeed=3.7,strands=8;
function spring(no:number,f:number,ink:Ink,data:Uint16Array){
  const ways=[4,12,14,16][no-83],speed=[1,1,1.2,1.5][no-83];
  for(let wave=0;wave*120<=f;wave++){
    for(let j=0;j<20;j++){
      const born=10+wave*120+5*j,t=f-born;
      if(t<0||t*speed>319)continue;
      const {x,y}=kyotoAt(data,born),r=15+Math.abs(12-j)*3.78;
      for(let k=0;k<ways;k++){
        const axis=rad*(data[2]*.01+wave*23)+k*tau/ways;
        const a=axis-30*j*rad,b=axis+9.485*j*rad;
        for(let side=0;side<2;side++){
          ray(ink,12,1+wave*640+j*32+2*k+side,x+r*Math.cos(a),y+r*Math.sin(a),b+side*Math.PI,speed+.05*j,t);
        }
      }
    }
  }
}
function trail(no:number,f:number,ink:Ink){
  // 人偶身后隔一帧半留下一颗弹，左右交错；停二十一帧以后沿同一方向加速追上来。
  const gap=no<=88?1.35:1.55,wobble=no<=88?2.3:1.5;
  for(let wave=0;toss(no,wave)+20<f;wave++){
    if(f-toss(no,wave)>265)continue;
    for(let i=0;i<=strands;i++){
      const p=straw(no,wave,i);
      for(let j=0;j*gap<78;j++){
        const age=f-p.go-j*gap;
        if(age<=0)break;
        const r=j*gap*strawSpeed,w=wobble*(Math.sin(j*2.1+i)*.6+random(i*97+j)-.5),s=Math.max(0,age-21);
        const h=Math.min(60,s),d=r+.02*h*(2*s-h),x=p.x+p.u*d-p.v*w,y=p.y+p.v*d+p.u*w;
        if(x< -14||x>206||y< -14||y>238)continue;
        dot(ink,3,1+wave*1000+i*80+j,x,y,p.u*.04*h,p.v*.04*h,clip(age/5));
      }
    }
  }
}
function flares(no:number,f:number,ink:Ink,data:Uint16Array){
  const step=no===94?75:80;
  for(let j=0;j*step<=f;j++){
    const p=offset(data,j),t=f-j*step-86;
    if(t<0||t>310)continue;
    const alpha=clip(t/9)*clip((310-t)/12);
    for(let i=0;i<data[p+3];i++){
      const q=p+4+4*i,a=data[q+2]/10000-Math.PI,s=(data[q+3]%100)/10000;
      const age=Math.max(0,t-Math.floor(data[q+3]/100)),h=Math.min(age,62.5);
      const u=Math.cos(a)*s,v=Math.sin(a)*s,d=h*(2*age-h);
      dot(ink,5,1+j*1024+i,data[q]/64-16+d*u,data[q+1]/64-16+d*v,2*h*u,2*h*v,alpha);
    }
  }
}
export function dolls(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=86)return spring(no,f,ink,data);
  if(no<=90)return trail(no,f,ink);
  flares(no,f,ink,data);
}

// The attendants and flare are visual cues behind the flying marks.
type Pen=CanvasRenderingContext2D;
function doll(ctx:Pen,x:number,y:number,alpha:number){
  ctx.save();ctx.translate(x*2,y*2);ctx.globalAlpha*=alpha;
  ctx.fillStyle='#ddede8';ctx.beginPath();ctx.ellipse(0,3,10,3,0,0,tau);ctx.fill();
  ctx.fillStyle='#58ba8a';ctx.beginPath();ctx.moveTo(0,-3);ctx.lineTo(7,11);ctx.lineTo(-7,11);ctx.fill();
  ctx.fillStyle='#f0c28b';ctx.beginPath();ctx.arc(0,-3,5.5,0,tau);ctx.fill();
  ctx.fillStyle='#f36177';ctx.fillRect(-6,-9,12,3);ctx.restore();
}
export function dollLight(ctx:Pen,no:number,f:number,data:Uint16Array){
  const boss=dollsAt(no,f,data);
  if(no<=86){
    const ways=[4,12,14,16][no-83],wave=Math.floor(f/120),j=(f-wave*120-10)/5;
    const r=15+Math.min(12,Math.abs(12-j))*3.78;
    for(let k=0;k<ways;k++){
      const a=(data[2]/100-30*j+wave*23)*rad+k*tau/ways;
      doll(ctx,boss.x+r*Math.cos(a),boss.y+r*Math.sin(a),clip((j+2)/2)*clip((22-j)/2));
    }
    return;
  }
  if(no<=90){
    for(let wave=0;toss(no,wave)<f;wave++){
      const t=f-toss(no,wave);
      if(t>100)continue;
      for(let i=0;i<=strands;i++){
        const p=straw(no,wave,i);
        if(t<20){
          const h=Math.sin(Math.min(1,t/20)*Math.PI/2),q=dollsAt(no,p.start,data);
          doll(ctx,q.x+(p.x-q.x)*h,q.y+(p.y-q.y)*h,clip(t/5));continue;
        }
        for(const [lag,size] of [[0,17],[2,15],[4,12],[6,9]]){
          const r=(t-20-lag)*strawSpeed;
          if(r<0)continue;
          const x=2*(p.x+p.u*r),y=2*(p.y+p.v*r);
          const g=ctx.createRadialGradient(x,y,0,x,y,size);
          g.addColorStop(0,'#f4ffffb8');g.addColorStop(.55,'#d2f1ee72');g.addColorStop(1,'#a9dfe200');
          ctx.fillStyle=g;ctx.fillRect(x-size,y-size,2*size,2*size);
        }
      }
    }
    return;
  }
  const step=no===94?75:80,ways=no===94?6:no===93?5:4;
  for(let j=0;j*step<=f;j++){
    const p=offset(data,j),t=f-j*step;
    if(t>=105)continue;
    const h=clip((t-28)/47),r=(40+14*ease(t/34)+11*h)*ease(t/21);
    for(let k=0;k<ways+(no===91?0:2);k++){
      const d=k<ways?r:2.35*r;
      const a=rad*(data[p+2]-30)+Math.PI/2+(k<ways?k*tau/ways:(k===ways?-1:1)*Math.PI/ways);
      const x=data[p]+d*Math.cos(a),y=data[p+1]+d*Math.sin(a);
      if(t<40)doll(ctx,x,y,clip(t/6)*clip((40-t)/8));
      if(t<=28)continue;
      const radius=16+74*Math.sqrt(h);
      ctx.save();ctx.translate(2*x,2*y);ctx.globalAlpha*=clip((t-28)/8)*clip((105-t)/15);
      const g=ctx.createRadialGradient(0,0,0,0,0,radius);
      const light=clip((94-t)/9);
      const core='rgba(255,'+Math.round(80+175*light)+','+Math.round(91+164*light)+','+(.53+.47*light)+')';
      g.addColorStop(0,core);g.addColorStop(.69,core);
      g.addColorStop(.82,'#ff414bd7');g.addColorStop(1,'#ff244000');
      ctx.fillStyle=g;ctx.fillRect(-radius,-radius,2*radius,2*radius);ctx.restore();
    }
  }
}

import {type Ink,clip,dot,rad,tau,spline} from '../th12/field.ts';

type Wisp={x:number,y:number,dx:number[],dy:number[]};
const cache=new WeakMap<Uint16Array,Wisp[]>();
function wisps(data:Uint16Array){
  const stored=cache.get(data);
  if(stored)return stored;
  const rows:Wisp[]=[];
  for(let i=0;i<data.length;i+=44){
    const dx=[],dy=[];
    for(let j=2;j<44;j+=2){
      dx.push(data[i+j]/96-320);dy.push(data[i+j+1]/96-320);
    }
    rows.push({x:data[i]/128,y:data[i+1]/128,dx,dy});
  }
  cache.set(data,rows);
  return rows;
}

const order=(i:number)=>Math.min(i%160,159-i%160);
function flameAt(t:number,data:Uint16Array){
  const rows=wisps(data),f=t%420;
  const g=Math.floor(f/105),h=f%105;
  const j=Math.min(19,Math.floor(h/5)),r=rows[order(Math.floor(t/420)*80+20*g+j)],next=rows[order(Math.floor(t/420)*80+20*g+j+1)];
  const u=(h-j*5)/(j===19?10:5);
  return {x:r.x+(next.x-r.x)*u,y:r.y+(next.y-r.y)*u};
}
function flame(t:number,ink:Ink,data:Uint16Array){
  const rows=wisps(data);
  for(let i=Math.max(0,Math.floor((t-200)/5));i*5<t;i++){
    if(i%21===20)continue;
    const f=t-i*5;
    if(f>=200)continue;
    const {x,y,dx,dy}=rows[order(i-Math.floor(i/21))];
    const p=spline(dx,f/10),q=spline(dy,f/10);
    const u=(spline(dx,(f+.5)/10)-spline(dx,(f-.5)/10));
    const v=(spline(dy,(f+.5)/10)-spline(dy,(f-.5)/10));
    for(let k=0;k<12;k++){
      const a=k*tau/12,b=Math.cos(a),c=Math.sin(a);
      dot(ink,210,i*12+k+1,x+p*b-q*c,y+q*b+p*c,u*b-v*c,v*b+u*c,clip(f/5)*clip((200-f)/6));
    }
  }
}

function fan(j:number){
  const k=j-Math.floor((j+1)/21);
  return 3*order(k);
}
function skyfish(t:number,ink:Ink,data:Uint16Array){
  for(let j=0;j*5+.5<t;j++){
    if(j%21===20)continue;
    const age=t-j*5-.5,index=fan(j),y0=data[index+1]/128;
    for(let i=0;i<13;i++){
      const a=(data[index+2]/2048-15+15*i)*rad,u=Math.cos(a),v=Math.sin(a);
      let x=data[index]/128,y=y0,s=2,h=age,pass=0;
      while(h>0&&x>=-12&&x<=204){
        const dt=v>0?(232.4-y)/(v*s):Infinity;
        const id=j*512+i*32+pass+1;
        if(h<dt){
          dot(ink,254,id,x+u*s*h,y+v*s*h,u*s,v*s,pass===0?clip(h/4):1);break;
        }
        h-=dt;x+=u*s*dt;y=-8.4;
        s=pass===0?3:Math.min(4,s+.5);
        pass++;
      }
    }
  }
}
function jewelOrigin(f:number){
  return {x:spline([96,96,101,102,104,110,111,106,103,98,94],f/50),
    y:spline([72,72,68,65.5,66,64,58.5,63,65,71,72],f/50)};
}
function jewels(t:number,ink:Ink,data:Uint16Array){
  const smooth=(a:number)=>a< -1.8?0:a<1.8?(a+1.8)**2/7.2:a;
  for(let i=0;i<34;i++){
    const j=(i<28?i:24+i%4)*14;
    const extra=i>=28,birth=extra?150*Math.floor((i-22)/2):data[j+2]/64;
    if(t<=birth)continue;
    let {x,y}=extra?jewelOrigin(birth):{x:data[j]/128,y:data[j+1]/128};
    let a=0,h=birth,blue=0;
    for(let b=0;b<=31;b++){
      if(!extra&&b<data[j+3]){
        h=data[j+4+2*b]/64;
        a=data[j+5+2*b]/128*rad;
      }else if(!b)a=(i%2?1:-1)*.118;
      else if(b%2)a=Math.atan2(162+22*Math.sin(h*.02)-y,95+25*Math.cos(h*.031)-x);
      const u=2.2*Math.cos(a),v=2.2*Math.sin(a);
      const dx=Math.abs(u)<1e-6?Infinity:((u>0?192:0)-x)/u;
      const dy=Math.abs(v)<1e-6?Infinity:((v>0?224:0)-y)/v;
      const dt=Math.min(dx,dy);
      const next=!extra&&b+1<data[j+3]?data[j+6+2*b]/64:h+dt+30;
      if(t<next-1.8){
        const r=smooth(t-h)-smooth(t-h-dt);
        dot(ink,255,i+1,x+u*r,y+v*r,blue,b,clip((t-birth)/4));
        break;
      }
      x=dx<dy?(u>0?192:0):x+dt*u;
      y=dy<=dx?(v>0?224:0):y+dt*v;
      a=dx<dy?Math.PI-a:-a;
      blue=b%2;
      h=next;
    }
  }
}
export function nueAt(n:number,f:number,data:Uint16Array){
  if(n===108){
    const j=Math.max(0,(f-.5)/5),i=Math.floor(j),a=fan(i),b=fan(i+1);
    return {x:(data[a]+(j-i)*(data[b]-data[a]))/128,y:(data[a+1]+(j-i)*(data[b+1]-data[a+1]))/128};
  }
  if(n===107)return flameAt(f,data);
  return jewelOrigin(f);
}
export function nue(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n===109)return jewels(f,ink,data);
  if(n===108)return skyfish(f,ink,data);
  if(n===107)return flame(f,ink,data);
}

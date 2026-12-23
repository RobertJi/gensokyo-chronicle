import {curves} from './curves.ts';
import {type Ink,random,clip,ease,dot,rad,tau,ray,spline} from '../th12/field.ts';

export function pureAt(no:number,f:number,data:Uint16Array){
  if(no>=95&&no<=102)return {x:96+.45*(no%2===0?1:0),y:96.25};
  if(no>=83&&no<=86){
    const t=f%350;
    let x=96,y=64,i=1;
    for(let j=0;j<data[0];j++){
      const next=data[i]/10,px=data[i+1]/10,py=data[i+2]/10;
      if(t<next){
        const z=ease(1+(t-next)/26);
        return {x:x+z*(px-x),y:y+z*(py-y)};
      }
      x=px;y=py;i+=7+4*data[i+6];
    }
    const z=ease((t-275)/65);
    return {x:x+z*(96-x),y:y+z*(64-y)};
  }
  return {x:no%2===0?96.45:96.05,y:64.25};
}
export function pure(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=82)return palm(no,f,ink,data);
  if(no<=86)return lily(no,f,ink,data);
  if(no<=90){
    // 实机的弹成簇，叠在一起时逐颗跟踪会漏数。按差额在已测弹旁边补上同色的弹。
    const share=[.62,.75,.85,.85][no-87];
    const cluster:Ink=(id,x,y,u,v,a,k)=>{
      ink(id,x,y,u,v,a,k);
      const r=random(k%100000*1.7);
      if(r>share)return;
      const d=8+5*random(k%100000+.3),b=tau*random(k%100000+.7);
      dot(ink,id,k+400000,x+d*Math.cos(b),y+d*Math.sin(b),u,v,a);
    };
    curves(cluster,f,data,1);
    if(f>600)curves(cluster,f-(no<89?650:690),data,100000);
    return;
  }
  if(no<=94)return frost(no,f,ink,data);
  if(no<=98)return psyche(no,f,ink,data);
  if(no<=102)return purity(no,f,ink,data);
  if(no<=106)return hell(no,f,ink,data);
}
const front=[9,10.5,12,13,14,15,16,17.3,19.3,22,27,34,42.5,53.5,65,77,89,99,107,113,117,120,122,124.15];
function radius(t:number){
  return t>=30?124.15+.71*(t-30):spline(front,13+t/3);
}

function palm(no:number,f:number,ink:Ink,data:Uint16Array){
  const p=pureAt(no,f,data);
  for(let j=0;j<18;j++){
    const i=j%6,red=i>=3;
    const t=f-290*Math.floor(j/6)-(red?248+5*(i-3):38+50*i)+(no%2===0?.5:0);
    if(t< -38)break;
    if(t>196)continue;
    const count=red?(no===79?15:33):[48,96,108,112][no-79];
    const r=radius(t),v=(radius(t+.1)-radius(t-.1))*5;
    const head=56+.69*t+.032*t*t;
    const start=Math.max(54,head-56);
    for(let k=0;k<count;k++){
      const a=data[j%12]*rad/100+tau*k/count;
      const key=300*j+2*k+1,u=Math.cos(a),w=Math.sin(a);
      dot(ink,red?115:119,key,p.x+r*u,p.y+r*w,u*v,w*v,clip((t+38)/7));
      if(t<=0||start>211)continue;
      const b=a+Math.PI/count,dx=Math.cos(b),dy=Math.sin(b);
      ink(red?145:149,p.x+start*dx,p.y+start*dy,(head-start)*dx,(head-start)*dy,clip(t/4)*clip((211-start)/21),key+1);
    }
  }
}

function lily(no:number,f:number,ink:Ink,data:Uint16Array){
  for(let loop=0;loop<3;loop++){
    const time=f-350*loop;
    if(time<0||time>435)continue;
    let i=1;
    for(let e=0;e<data[0];e++){
      const start=data[i]/10,bx=data[i+1]/10,by=data[i+2]/10,t=data[i+3],z=data[i+4],side=data[i+5],m=data[i+6];
      i+=7;
      const age=time-t,base=10000*loop+500*e+1;
      if(time>=start&&age<=150){
        const x=side<2?z:side===2?0:192,y=side>=2?z:side===0?224:0;
        const u=side<2?0:side===2?1:-1,v=side>=2?0:side===0?-1:1;
        const dx=1-Math.abs(u),dy=1-Math.abs(v);
        if(age<=4){
          const r=(time-start)/(t-start);
          dot(ink,138,base,bx+r*(x-bx),by+r*(y-by),(x-bx)/(t-start),(y-by)/(t-start),clip((time-start)/4)*clip((4-age)/4));
        }
        if(age>0&&age<72){
          const length=side<2?224:192;
          const width=clip((age-12)/15)*clip((69-age)/17);
          ink(155,x,y,u*length,v*length,clip(age/4)*(.15+.85*width)*clip((72-age)/6),base+1);
          for(let pair=0;pair<4;pair++){
            const inner=pair<2,sign=pair%2?1:-1;
            const offset=(s:number)=>sign*s*(inner?.535-.00295*s:.90-.00335*s);
            for(let j=0;j<length/8;j++){
              const s=j*8,h=age-(inner?4:15)-(s+4)/10;
              const a=clip(h/4)*clip((24-h)/6);
              if(!a)continue;
              const l=offset(s),dl=offset(s+8)-l;
              ink(145,x+u*s+dx*l,y+v*s+dy*l,8*u+dx*dl,8*v+dy*dl,a,base+3+30*pair+j);
            }
          }
        }
        if(age>1){
          for(let j=0;j<m;j++){
            const k=i+4*j,h=age-15,p=(data[k+2]-3000)/1000,q=(data[k+3]-3000)/1000;
            const s=(data[k]-500)/10+p*h;
            const r=(data[k+1]-500)/10+q*h+.03*(h*h-Math.max(0,h-60)**2);
            const d=q+.06*Math.min(h,60);
            dot(ink,5,base+150+j,x+u*r+dx*s,y+v*r+dy*s,u*d+dx*p,v*d+dy*p,clip((age-1)/8)*clip((150-age)/8));
          }
        }
      }
      i+=4*m;
    }
  }
}

function frost(no:number,f:number,ink:Ink,data:Uint16Array){
  const small=no<93,step=small?45.5:58.5,p=pureAt(no,f,data);
  for(let i=Math.max(0,Math.floor((f-190)/step));i<=f/step;i++){
    const k=Math.min([60,84,84,88][no-91],[30,42,66,88][no-91]+6*i);
    for(let j=0;j<(small?5:7);j++){
      const age=f-i*step-6.5*j;
      if(age<=0||age>142)continue;
      const a=(data[i%data.length]*rad/100+j*Math.PI)/k;
      for(let l=0;l<k;l++)ray(ink,119,1000*i+j*100+l+1,p.x,p.y,a+l*tau/k,1.5,age);
    }
  }
}
// The knots specify radius and unwrapped angle at each change in
// curvature. Fold each observation about a single spoke, then reflect
// the entire path for the alternate wave.
const petals=[
  [0,0,28],[4,11,12.5],[7,19,1],[10,27,-12],[12,34,-26],[13,37,-34],
  [14,40,-41],[15.5,42.4,-53],[17,41,-64],[18.5,38,-68],[20.5,34,-80],
  [22,36,-90],[23,40,-101],[24,46,-105.3],[26,53,-106.2],[28,63,-103.4],
  [30,71,-97.6],[31,75,-92],[32.5,77,-82],[34,74,-74],[36,70,-66],
  [38,71,-56],[40,76,-49],[42,82,-45.9],[45,90,-44.1],[48,98,-44],
  [51,106,-45.3],[54,114,-46.3],[57,121,-45.3],[60,128,-43],
  [63,132,-39.3],[66,134,-36],[70,141,-35.3],[74,148,-36],[79,160,-39],[85,175,-39]
];
const flare=[
  [0,47,-3],[3,50,5.8],[5,54,10.9],[8,60,14.5],[11,68,15.64],[14,75,14.9],
  [17,82,12.8],[20,88,10],[23,94,5.48],[26,98,.64],[29,100,-3.9],[33,104,-10.45],
  [37,110,-17.33],[42,118,-23.89],[47,128,-29.83],[52,138,-34.24],[59,153,-39],[67,173,-42]
];
function traceSpoke(knots:number[][]){
  const x=knots.map(([,r,a])=>r*Math.cos(a*rad)),y=knots.map(([,r,a])=>r*Math.sin(a*rad));
  const path=[];
  for(let j=0;j<knots.length-1;j++){
    const t=knots[j][0],dt=knots[j+1][0]-t;
    const count=Math.ceil(Math.hypot(x[j+1]-x[j],y[j+1]-y[j])/5.5);
    for(let k=0;k<count;k++){
      const p=j+k/count,q=j+(k+1)/count;
      path.push([t+dt*(k+.5)/count,spline(x,p),spline(y,p),spline(x,q),spline(y,q)]);
    }
  }
  return path;
}
const curled=traceSpoke(petals),flared=traceSpoke(flare);
const chord=Array.from({length:60},(_,i)=>[(i-29.5)*2,150-i*5,45,145-i*5,45]);
function psyche(no:number,f:number,ink:Ink,data:Uint16Array){
  const k=[16,32,32,36][no-95],p=pureAt(no,f,data);
  for(let j=0;j<5;j++){
    const t=f-165*j,sign=j%2?-1:1;
    if(t<0||t>278)continue;
    for(let l=0;l<k;l++){
      for(let group=0;group<3;group++){
        if(!group&&t>148||group&&t<98||group===2&&no<=96)continue;
        const a=data[j*2+(group?1:0)]*rad/100+l*tau/k,u=Math.cos(a),v=Math.sin(a);
        const path=group===0?curled:group===1?chord:flared;
        for(let i=0;i<path.length;i++){
          const [time,x,y,b,c]=path[i];
          if(group===1&&no>=97&&time>0)continue;
          const h=t-(group?162:0)-time;
          const alpha=group?clip((h+3)/5)*clip((48-h)/16):clip((h+4)/5)*clip((68-h)/33);
          if(!alpha)continue;
          const ox=p.x+u*x-v*y*sign,oy=p.y+v*x+u*y*sign;
          if(ox< -13||ox>205||oy< -13||oy>237)continue;
          ink(146,ox,oy,u*(b-x)-v*(c-y)*sign,v*(b-x)+u*(c-y)*sign,alpha,20000*j+400*l+100*group+i+1);
        }
      }
    }
  }
}

export function anchor(f:number,data:Uint16Array){
  const offset=(i:number)=>data[i]/50-34;
  for(let i=0;i<data.length;i+=9){
    const h=f-offset(i);
    if(h<=0)return {x:data[i+1]/100,y:data[i+2]/100};
    if(i+9>=data.length)break;
    const dt=offset(i+9)-offset(i);
    if(h>dt)continue;
    const cut=Math.min(dt-1,34),first=h<=cut;
    const a=first?i+1:i+4,b=first?i+4:i+10;
    const u=first?h/cut:(h-cut)/(dt-cut);
    return {x:(data[a]+(data[b]-data[a])*u)/100,y:(data[a+1]+(data[b+1]-data[a+1])*u)/100};
  }
  const j=data.length-9;
  return {x:data[j+1]/100,y:data[j+2]/100};
}
function purity(no:number,f:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<data.length;i+=9){
    const x=data[i+1]/100,y=data[i+2]/100,h=f-data[i]/50;
    if(h< -35||h>196)continue;
    for(let layer=0;layer<=(no===102?1:0);layer++){
      const n=layer?11:[10,22,26,22][no-99];
      const a=data[i+3+3*layer]/100*rad,t=h-15*layer;
      const radius=layer?72.25:49.45;
      const tx=data[i+4+3*layer]/100,ty=data[i+5+3*layer]/100;
      const r=radius-.026*Math.min(t,0)**2;
      const acc=layer?.08:.04;
      const d=acc*.5*(Math.max(0,t)**2-Math.max(0,t-60)**2);
      for(let j=0;j<n;j++){
        const u=Math.cos(a+j*tau/n),v=Math.sin(a+j*tau/n);
        const bx=x+u*r,by=y+v*r;
        const angle=Math.atan2(ty-by,tx-bx),dx=Math.cos(angle),dy=Math.sin(angle);
        const speed=acc*clip(t/60)*60;
        dot(ink,layer?0:5,10*i+30*layer+j+1,bx+d*dx,by+d*dy,
          t<0?-.052*t*u:speed*dx,t<0?-.052*t*v:speed*dy,clip((h+35)/5));
      }
    }
  }
}

function hell(no:number,f:number,ink:Ink,data:Uint16Array){
  const rank=no-103;
  const phases=[[2,[397,401,413,412][rank],[766,780,779,780][rank]],[rank===3?10:15,rank===3?15:20,[60,55,50,30][rank]]];
  for(let group=0;group<3;group++){
    const launches=[];
    for(let i=0;i<data.length;i+=5)if(data[i]===group)launches.push(i);
    const sides=group?2:1,period=phases[1][group];
    const origin=phases[0][group];
    for(let j=Math.max(0,Math.floor((f-origin-270)/period));j*period+origin<=f+2;j++)for(let side=0;side<sides;side++){
      const row=j*sides+side,i=launches[row%launches.length];
      const delta=data[i+1]/60-[2,200,410][group]-Math.floor(row%launches.length/sides)*period;
      const age=f-origin-j*period-delta;
      if(age<=0)continue;
      const speed=group===0?2:group===1?[1,1,1.4,1.9][rank]:[1.5,2,2.4,2.5][rank];
      if(age*speed>270)continue;
      const k=group===0?[15,22,24,28][rank]:group===1?(rank?10:7):(rank?52:40);
      for(let l=0;l<k;l++){
        ray(ink,[5,7,0][group],1+group*16000+row*64+l,data[i+2]/100-10,data[i+3]/100,data[i+4]*rad/100+tau*l/k,speed,age);
      }
    }
  }
  const p=pureAt(no,f,data);
  for(let i=0;i<=70;i++){
    const h=f-1132-i*5;
    if(h<=0||h>55)continue;
    for(let j=0;j<24;j++)ray(ink,19,50000+i*24+j,p.x,p.y,tau*(j+.5)/24,4,h);
  }
}

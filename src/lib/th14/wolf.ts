import {type Ink,clip,dot,ray,random,rad,tau,ease,spline} from '../th12/field.ts';

export function wolfAt(no:number,f:number,d:Uint16Array){
  if(no<=28)return {x:96,y:70};
  if(no<=32)return dash(no,f);
  if(no<=36)return {x:96,y:72};
  return rush(no,f);
}
export function wolf(no:number,f:number,ink:Ink,d:Uint16Array){
  if(no<=28)return teeth(no,f,ink,d);
  if(no<=32)return transform(no,f,ink,d);
  if(no<=36)return howl(no,f,ink,d);
  return pounce(no,f,ink,d);
}

function teeth(no:number,f:number,ink:Ink,d:Uint16Array){
  const hard=no===27,step=d[1],count=hard?100:143;
  for(let wave=0;wave*step+d[0]<f+33;wave++){
    const age=f-wave*step-d[0],angle=(wave===3?(hard?113:54):d[2+wave%3]-180)*rad;
    const key=1000*(wave%6)+1;
    if(age>=-32&&age<5){
      const alpha=clip((age+32)/7)*clip((5-age)/7);
      dot(ink,274,key,96,70,Math.cos(angle),Math.sin(angle),alpha);
    }
    if(age<=0||age>=170)continue;
    for(let j=0;j<count;j++){
      const index=j+wave*500,born=34*j/count;
      const a=angle+(random(index+.3)-.5)*(hard?.67:.78);
      const v=(hard?2.97:3.62)+(random(index+.7)-.5)*.36;
      if(age<151)ray(ink,208,key+j+1,96,70,a,v,age-born);
      // 每颗红牙在飞出的头几帧甩下两粒米弹，方向完全随机，速度都是 2。
      for(let i=0;i<2;i++){
        const q=index*7+i*3.1,r=60*random(q),b=tau*random(q+1.7);
        ray(ink,207,key+200+2*j+i,96+r*Math.cos(a),70+r*Math.sin(a),b,2,age-born-r/v);
      }
    }
  }
}

// 两轮一组，左右各一次，组内和组间的间隔不同。
const waveStart=(star:boolean,w:number)=>(w>>1)*(star?315:275)+(w%2)*(star?157.5:147);
const waveAt=(star:boolean,t:number)=>{let w=0;while(waveStart(star,w+1)<=t)w++;return w};
function dash(no:number,f:number){
  const star=no>30,period=star?141:128;
  const w=waveAt(star,f-15),t=Math.max(0,f-15-waveStart(star,w));
  const xs=star?[96,176,16,176,16,96]:[96,176,16,96];
  const ys=star?[72,128,96,96,128,64]:[72,128,128,64];
  const h=star?21:27,n=xs.length-1,i=Math.min(n-1,Math.floor(t/h));
  const q=1-(1-clip(t/h-i))**2;
  const x=xs[i]+q*(xs[i+1]-xs[i]);
  const y=ys[i]+q*(ys[i+1]-ys[i])+8*ease((t-n*h-18)/(period-n*h-18));
  return {x:w%2?192-x:x,y};
}

function transform(no:number,f:number,ink:Ink,d:Uint16Array){
  const last=waveAt(no>30,f);
  for(let w=Math.max(0,last-2);w<=last;w++){
    const age=f-waveStart(no>30,w),sign=w%2?-1:1;
    for(let j=0;j<d.length;j+=11){
      const born=age-d[j]/100;
      if(born<=0)continue;
      // 越晚留下的白弹裂得越早。
      const t=born,late=born+18*clip((d[j]/100-20)/95);
      const x0=d[j+1]/128,y0=d[j+2]/128,x1=d[j+3]/128-80,y1=d[j+4]/128-80;
      const u=d[j+7]/4096-4,v=d[j+8]/4096-4;
      const drift=1-(1-clip(t/12))**2,turn=ease((late-36)/19);
      const h=Math.max(0,late-20)**2/60,lag=late-37;
      const ax=d[j+9]/8192-3,ay=d[j+10]/8192-3;
      const x=x0+(x1-x0)*drift+(d[j+5]/128-80-x1+u*lag)*turn+ax*h*(1-turn);
      const y=y0+(y1-y0)*drift+(d[j+6]/128-80-y1+v*lag)*turn+ay*h*(1-turn);
      const k=10000*w+2*j+1;
      const a=clip((late-48)/6),r=clip((12-t)/12)/6,b=(1-turn)*Math.max(0,late-20)/30;
      const vx=(r*(x1-x0)+u*turn+ax*b)*sign,vy=r*(y1-y0)+v*turn+ay*b;
      dot(ink,209,k,96+(x-96)*sign,y,vx,vy,clip(t/4)*(1-a));
      dot(ink,210,k+1,96+(x-96)*sign,y,vx,vy,a);
      // 星牙的白弹叠得更密，录像里分不开，每颗补一颗方向随机的红弹。
      if(no>30&&a>0&&j%22===0){
        const b=tau*random(j+w*999),g=late-44,q=1.05+random(j+3),r=g<12?g*g/24:g-6;
        dot(ink,210,k+6,96+(x1-96)*sign+q*r*Math.cos(b),y1+q*r*Math.sin(b),q*Math.cos(b),q*Math.sin(b),a);
      }
    }
  }
}

function howl(no:number,f:number,ink:Ink,d:Uint16Array){
  const start=d[0]/10,period=d[1];
  for(let w=0;w*period+start<f;w++){
    const age=f-start-w*period;
    if(age>350)continue;
    const base=w%2?3+6*d[2]:2;
    const q=clip(age/39),open=q*(1.56-q*(.12+.44*q));
    const L=36,s=clip((age-45)/L),r=s*s*(3-2*s);
    const accel=s*s*(3-s*2)*3-L*s*s*(1-s)+Math.max(0,age-81);
    const rate=6*s*(1-s)/L;
    const v=3*rate+3*s*s-2*s;
    const a=clip(age/5);
    for(let j=0;j<d[base];j++){
      const k=base+1+6*j,key=1+w*900+2*j;
      const bx=d[k]/128-224,by=d[k+1]/128-200;
      const dx=d[k+2]/128-224-bx,dy=d[k+3]/128-200-by;
      const u=d[k+4]/4096-4,h=d[k+5]/4096-4;
      const x=96+open*bx+r*dx+accel*u,y=72+open*by+r*dy+accel*h;
      const speed=(1.56-.24*q-1.32*q*q)/39;
      const vx=speed*bx+rate*dx+v*u,vy=speed*by+rate*dy+v*h;
      const red=clip((age-54-10*random(key))/9);
      dot(ink,209,key,x,y,vx,vy,a*(1-red));
      dot(ink,210,key+1,x,y,vx,vy,red);
    }
  }
}

const wolfTimes=[
  [10,66,147,190,230,378],
  [2,63,148,187,224,367],
  [1,61,146,171,193,329],
  [4,50,107,139,160,264]
];
function rush(no:number,f:number){
  const [a,b,c,l,r,end]=wolfTimes[no-37];
  const w=Math.floor(Math.max(0,f-15)/end),t=Math.max(0,f-15)-w*end;
  // 第一轮从右上角起步，之后每轮从场地中间起步，左右逐轮对调。
  const x0=w?96:160,y0=w?112:48;
  const times=[0,a,b,c,l,r,end-23,end],xs=[x0,x0,40,152,14,184,96,96],ys=[y0,y0,128,96,215,212,112,112];
  let i=0;
  while(t>times[i+1])i++;
  const phase=clip((t-times[i])/Math.min(39,times[i+1]-times[i]));
  const u=1-(1-phase)**2;
  const x=xs[i]+(xs[i+1]-xs[i])*u;
  return {x:w%2?192-x:x,y:ys[i]+(ys[i+1]-ys[i])*u};
}
const corners=[
  [[14,10,191,.47,20,0],[9,12,227,.45,20,-2.04]],
  [[12,9,188,.48,20,-1.45],[9,12,224,.45,20,2.57]],
  [[15,10,171,.79,40,2.68],[9,13,191,.79,40,2.99]],
  [[15,8,139.5,1.49,55,1.32],[9,12,160,1.49,55,.29]]
];

// A dash brushes away the old spray. Cache the first close approach
// in local cycle time so a seek gives the same result as playback.
const swept=new WeakMap<Uint16Array,Map<number,number>>();
function pounce(no:number,f:number,ink:Ink,d:Uint16Array){
  const rank=no-37,period=wolfTimes[rank][5];
  let cache=swept.get(d);
  if(!cache){cache=new Map();swept.set(d,cache)}
  for(let w=0;w*period+15<f;w++){
    const age=f-15-w*period;
    const key=w*3000+1,flip=w%2===1,shape=w?w%2+1:0;
    const mirror=(x:number)=>flip?192-x:x,sign=flip?-1:1;
    const fly=(id:number,index:number,x:number,y:number,u:number,v:number,t:number)=>{
      x=mirror(x);u*=sign;
      const X=x+u*t,Y=y+v*t;
      if(X< -28||Y< -28||X>220||Y>252)return;
      const slot=index-key+shape*3000;
      let end=cache.get(slot);
      if(end===undefined){
        end=1000;
        for(let h=15;h<540;h+=2){
          const rx=x+h*u,ry=y+h*v;
          if(rx< -30||rx>222||ry< -30||ry>254)break;
          const b=rush(no,age-t+h+15+w*period);
          if(Math.hypot(rx-b.x,ry-b.y)<7){
            const prev=rush(no,age-t+h+13+w*period);
            if(Math.hypot(prev.x-b.x,prev.y-b.y)>1.5){end=h;break}
          }
        }
        cache.set(slot,end);
      }
      dot(ink,id,index,X,Y,u,v,clip(t/4)*clip((end+2-t)/5));
    };
    let k=0;
    for(let j=0;j<2;j++){
      const start=d[k++],count=d[k++],t=age-start;
      const q=age-([10,3,0,5][rank]+(j?[65,64,60,47][rank]:0));
      const dx=w&&!j?-64:0;
      for(let i=0;i<8;i++){
        const x=d[k++]/128-80+dx,y=d[k++]/128-80-dx,b=key+500*j+30*i;
        if(t<4&&q>0){
          const a=(i*45+(j?[-10,-22,-7,20]:[-3,4,-8,-14])[rank])*rad;
          const r=37*(1-(1-clip(q/15))**2),turn=ease((q-21)/25);
          const u=(j?40:160+dx)+r*Math.cos(a),v=(j?128:48-dx)+r*Math.sin(a);
          dot(ink,211,b,mirror(u+turn*(x-u)),v+turn*(y-v),sign*Math.cos(a),Math.sin(a),clip(q/4)*clip((4-t)/5));
        }
        for(let l=0;l<count;l++,k+=4){
          if(t<=0)continue;
          const u=d[k+2]/4096-4,v=d[k+3]/4096-4;
          fly(210,b+l+1,d[k]/128-80+dx,d[k+1]/128-80-dx,u,v,t);
        }
      }
    }
    for(let side=0;side<2;side++){
      const [x,y,start,speed,count,phase]=corners[rank][side];
      const h=age-start;
      if(h<=0)continue;
      for(let i=0;i<count;i++){
        const a=(i*tau+phase)/count;
        fly(212,key+1500+side*80+i,side?192-x:x,224-y,(side?-1:1)*Math.cos(a)*speed,-Math.sin(a)*speed,h);
      }
    }
    // 回到中间后连放几波环弹，每波快慢两圈，方向逐波错开。
    const start=d[k]-15,waves=[6,6,8,9][rank],ways=[8,12,16,16][rank];
    for(let i=0;i<waves;i++){
      const h=age-start-5*i;
      if(h<=0)break;
      for(let j=0;j<2*ways;j++){
        const a=(j+.5*((i+(j<ways?0:1))%2)+.05*i)*tau/ways,v=j<ways?1.36-.03*i:.9-.035*i;
        fly(212,key+1800+i*40+j,96,112,Math.cos(a)*v,Math.sin(a)*v,h);
      }
    }
  }
}

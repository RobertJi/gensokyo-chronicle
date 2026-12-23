import {clip,random,dot,ease,spline,rad,tau,type Ink} from '../th12/field.ts';

export function flameAt(no:number,f:number,data:Uint16Array){
  if(no<=134)return {x:96,y:64};
  return {x:96,y:no>=139?64:80};
}
function needles(no:number,f:number,ink:Ink,data:Uint16Array){
  const k=[18,20,24,24][no-131],speed=[1,1,1.5,2][no-131];
  const dt=[110,118,97,78][no-131],count=no===131?4:7;
  for(let rep=0;rep<2;rep++){
    let p=1;
    const period=dt*data[0]/2;
    for(let i=0;i<data[0];i++,p+=3){
      const t=f-data[p]-rep*period,phase=data[p+1]/10000-1;
      if(t< -3||t>345)continue;
      for(let j=0;j<14;j++){
        const u=t-data[p+2]/2+2.5*j;
        const r=16+j*8+speed/64*(Math.max(0,u)**2-Math.max(0,u-32)**2);
        const a=phase+(i%2?-1:1)*j*.1,alpha=clip((t+3-j*1.4)/6);
        if(r>240||!alpha)continue;
        for(let h=0;h<k;h++){
          const co=Math.cos(a+tau*h/k),si=Math.sin(a+tau*h/k);
          dot(ink,no<=132?18:15,1+rep*14000+i*400+j*25+h,106+r*co,52+r*si,co,si,alpha);
        }
      }
    }
    const span=(data.length-p)/(count+2)*dt;
    for(;p<data.length;p+=count+2){
      const t=f-data[p]-span*rep;
      if(t< -89||t>81)continue;
      for(let i=0;i<count;i++){
        const j=i-(count-1)/2,age=t+68-j*2.5;
        const a=rad*(data[p+1]+j*(count===4?60:30));
        const d=23+.022*(Math.max(0,age)**2-Math.max(0,age-58)**2);
        const x=106+d*Math.cos(a),y=52+d*Math.sin(a);
        for(let h=0;h<5;h++){
          const b=data[p+2+i]/10000-1+(i%2?-1:1)*Math.PI*t/8+h*tau/5;
          const co=Math.cos(b),si=Math.sin(b);
          dot(ink,206,9000+rep*14000+p*36+i*5+h,x+24*co,y+24*si,co,si,clip((age+9)/7));
        }
      }
    }
  }
}
const flutter=[
  [[96,96,95,62,48,20,28,56,117,161,177,180,170,104,58,66],[86,85,188,119,90,36,19,19,20,43,123,172,201,194,146,110]],
  [[96,96,94,92,47,24,54,93,145,163,177,181,165,107,62,61],[86,84,187,146,87,76,60,25,24,52,106,177,182,180,136,112]],
  [[96,96,95,69,42,23,30,61,113,155,164,136,105,93,72,65],[86,85,190,122,49,24,14,24,60,96,143,185,207,186,140,108]],
  [[96,96,95,80,55,39,50,78,133,172,170,142,105,104,76,61],[86,85,187,140,80,47,20,23,64,119,166,197,199,191,140,107]]
];
// 小妖精从左右两边各七只出发，追着自机挤成一团。每隔一秒半放下一颗弹，
// 弹停在原地一阵再裂开。自机绕着版面走，它们的队形就把走过的地方填满。
export function ashPrey(no:number,f:number){
  const p=(f+26)/52;
  return {x:spline(flutter[no-135][0],p),y:spline(flutter[no-135][1],p)};
}
function fairy(no:number,i:number,f:number){
  const left=i%2===0,row=(i-i%2)/2,x0=left?9:183,y0=14+32*row;
  const p=(f-8)/52-.42*(1-ease((f-150)/70)),q=ease((f-44-row%3*5)/104)**.8;
  const a=2.4*i+.01*f,r=5+17*random(i*3+1);
  const x=spline(flutter[no-135][0],p)+r*Math.cos(a),y=spline(flutter[no-135][1],p)+r*Math.sin(a);
  return {x:x0+(x-x0)*q,y:y0+(y-y0)*q};
}
function ashes(no:number,f:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<14;i++){
    const p=fairy(no,i,f);
    dot(ink,203,1+i,p.x,p.y,0,0,clip((f-14)/12));
    for(let j=0;54+46*j<f;j++){
      const t=f-54-46*j;
      if(t>300)continue;
      const p=fairy(no,i,54+46*j),ways=no-134,speed=[.32,.45,.7,1.06][ways-1]*(j?.65+.7*random(i*13+j):1),s=Math.max(0,t-37),h=Math.min(s,10);
      const d=speed*(s-h+h*h/20);
      for(let k=0;k<ways;k++){
        const a=(j?360*random(i*7+j*3):no===135?90:0)*rad+tau*k/ways,u=Math.cos(a),v=Math.sin(a);
        dot(ink,j%5>2?5:0,100+j%8*80+i*5+k,p.x+u*d,p.y+v*d,u*speed*h/10,v*speed*h/10,clip(t/7)*clip((300-t)/10));
      }
    }
  }
  for(let i=0;i<data.length;i+=6){
    const u=data[i+4]/4096-5,v=data[i+5]/4096-5;
    if(data[i+1]!==135)continue;
    for(let rep=0;rep<2;rep++){
      if(rep&&data[i]<345)continue;
      const age=f-data[i]-rep*365;
      if(age<=0)continue;
      dot(ink,135,1000+i+rep*5000,data[i+2]/64-40+age*u,data[i+3]/64-40+age*v,u,v,clip(age/7));
    }
  }
}
// Each spoke has a bent inner end. Interpolate along its length
// and through time separately to keep both tips smooth while seeking.
const back=[0,18,36,54,72,90,108,127,146,165,184,203,222,241];
const front=[1,22,40,59,84,109,136,163,191,219,247,275,303,331];
const bends=[
  [0,3,5,7.8,11.6,13.5,14.8,15.6,16.2,16.6,17,17.4,17.8,18],
  [0,3,5,7.6,10.4,11.6,12,12.4,12.5,12.7,12.9,13,13.2,13.3],
  [0,3,5,7.3,6.2,6.1,6.9,7.7,8.4,8.9,9.1,9.3,9.4,9.5],
  [0,3,5,7.1,2.1,2.9,3.5,4,4.4,4.7,4.9,5,5.1,5.2],
  [0,3,5,6,.3,.1,.1,.1,.1,.1,.1,.1,.1,.1]
];
function wheel(no:number,f:number,ink:Ink,data:Uint16Array){
  const count=[12,24,26,28][no-139];
  for(let i=0;i<54;i++){
    const start=i<data.length?data[i]:data[data.length-1]+15*(i-data.length+1);
    const t=f-start+2+(no>=141?.65:0);
    if(t<=0||t>=130)continue;
    const s=t/10,r=spline(back,s),length=spline(front,s)-r;
    const angles=bends.map(points=>spline(points,s));
    const direction=i%2?1:-1,alpha=clip(t/6)*clip((130-t)/6);
    for(let k=0;k<count;k++){
      let x=0,y=0;
      for(let j=0;j<=9;j++){
        const h=j/9,a=tau*(k+(no===141?.5:0))/count+direction*rad*spline(angles,4*h);
        const nx=96+(r+h*length)*Math.cos(a),ny=64+(r+h*length)*Math.sin(a);
        if(j&&Math.min(nx,x)<204&&Math.max(nx,x)>-12&&Math.min(ny,y)<236&&Math.max(ny,y)>-12){
          ink(i%2?148:147,x,y,nx-x,ny-y,alpha,i*320+k*10+j);
        }
        x=nx;y=ny;
      }
    }
  }
}
export function flame(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=134)return needles(no,f,ink,data);
  if(no<=138)return ashes(no,f,ink,data);
  wheel(no,f,ink,data);
}

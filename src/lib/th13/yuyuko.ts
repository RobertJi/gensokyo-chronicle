import {type Ink,tau,rad,dot,spline,clip,random} from '../th12/field.ts';

// Four flocks orbit together. Radius and unwrapped phase sampled every
// eight ticks, pooled across the spokes and smoothed through overlaps.
const radius=[0,13,28,39.6,46.3,48,46.1,42.6,40,39.3,38.8,38.4,40.5,46.5,56,67.4,78.9,90.2,104.4,121.4,141.5,163.9,188,214];
const turn=[-12,-5,1.6,12.7,24.9,35.6,43.7,48.3,48.8,48.6,47.1,42.1,35,29.2,27.2,29.9,35.9,43.6,50.6,56.3,61,65,68.3,71.3];
const wide=[0,13,28,39.6,46.3,48,46.1,42.6,40,39.3,38.8,38.4,40.7,47.4,58,70.4,83,95.4,110.8,129.8,151.8,176.5,203,231];
const sweep=[-12,-5,1.9,13.3,25.3,36.2,44.5,48.8,49.6,49.3,47.6,42.2,34.3,28.2,26.6,29.5,35.9,44.1,51.3,57.3,62,66,69.5,72.4];
const blue=[
  [],[-9,-4.7,5,-4.9,-6.2,5.3,-15.7,10.4], [14.1,13.2,-8.2,5.1,-4.1,10,-17.3,10.7],
  [-3.9,6.5,-3.3,4.2,3.5,-.6,3,-7.8], [2.5,1,-2.3,3.6,-5.3,-2.8,1.7,4.2]
];
// Bearings at the release, from the intersections of the straight flights.
const red=[
  [],[],[11.6,8.2,-21.4,17.1,-11.5,4,13,-5],
  [17.7,-4.4,-18.2,-11.7,-12.1,16.7,22.3,20.4,14.2,-1.3,20,-10,
    -11.3,-13.6,6.8,14.4,14.8,-19.5,18.1,2.8,15.3,-4.9,15,6.5],
  [9.35,-9,4.68,-5.1,10.5,-9.3,8.4,-2,3.6,2.5,1.5,-.1,-5.9,-5.1,-10.9,-2.4,-3.1,-4.7]
];
const aim=[[],[],[0,0,-3,-11,-11,2,10,22],[10,10,17.5,32,12,9,4,-8],[-10,-10,-10,1,16,4]];
const redR=[0,0,10,27,47,62.6,69.7,70,64.6,55.8,46.6,37,29];
const redA=[-85,-82,-76,-67.5,-55,-45,-31,-18,-8,-2,0,0,0];
function dance(n:number,f:number,ink:Ink){
  const l=n===4,count=[0,12,12,24,32][n],spokes=l?16:8;
  f=f*[0,1,.989,.995,1][n]+[0,0,.8,.54,0][n];
  for(let g=0,start=0;start<=f;start+=Math.max(120,(l?140:180)-10*g++)){
    const sign=g%2?-1:1;
    for(let j=0;j<4;j++){
      const h=f-start-20*j,k=g*4+j;
      if(h<=0||h>206)continue;
      const angle=blue[n][k]??random(k+31)*360;
      if(h<182){
        const r=spline(l?wide:radius,h/8),b=rad*(angle+sign*spline(l?sweep:turn,h/8));
        const dr=spline(l?wide:radius,(h+.5)/8)-r,db=r*sign*rad*(spline(l?sweep:turn,(h+.5)/8)-spline(l?sweep:turn,h/8));
        for(let i=0;i<count;i++){
          const a=b+tau*i/count,c=Math.cos(a),s=Math.sin(a);
          dot(ink,110,k*100+1+i,96+r*c,72+r*s,2*(dr*c-db*s),2*(dr*s+db*c),clip((h-4)/8));
        }
      }
      if(n===1||h<=13)continue;
      const age=h-81.85;
      // Round off the instantaneous change in velocity, keeping both
      // asymptotes and the aiming point fixed.
      const elapsed=age>=2?age:age<=-2?0:(age+2)**2/8;
      const a=h-elapsed,rr=l?spline(redR,a/8):spline(radius,(a-10)/8);
      const shift=sign*rad*(l?spline(redA,a/8):spline(turn,(a-10)/8)-48.6);
      const target=aim[n][k]??26*Math.sin(.77*k);
      for(let side=n===2?0:-1;side<=(n===2?0:1);side++){
        const lane=n===2?k:k*3+1+side;
        const phi=rad*(red[n][lane]??360*random(lane+87));
        for(let i=0;i<spokes;i++){
          const b=phi+tau*i/spokes,c=rr*Math.cos(b+shift),s=rr*Math.sin(b+shift);
          const d=Math.atan2(144-(l?44.7:39.35)*Math.sin(b),target-(l?44.7:39.35)*Math.cos(b))+side*Math.PI/4;
          const u=2*Math.cos(d),v=2*Math.sin(d);
          dot(ink,115,5001+lane*20+i,96+c+u*elapsed,72+s+v*elapsed,age<0?-s*sign*.021:u,age<0?c*sign*.021:v,clip((h-13)/8));
        }
      }
    }
  }
}
export function yuyukoAt(n:number,f:number,data:Uint16Array){
  if(n>=9&&n<=12)return {x:96.25,y:96.25};
  if(n>12)return {x:96.25,y:64.25};
  return {x:96,y:72};
}
export function yuyuko(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n<=4)return dance(n,f,ink);
  if(n<=12)return night(n,f,ink,data);
  return storm(n,f,ink,data);
}

// Time zero for a burst is its crossing of the 55-unit measurement
// circle. Each lane accelerates up to its own terminal speed.
function night(n:number,f:number,ink:Ink,data:Uint16Array){
  const width=n===9?2:4,depth=Math.max(2,n-8),observed=data[0];
  const base=n<=10?25:n===11?20:15;
  let t=0;
  for(let g=0;g<130;g++){
    const j=g%observed;
    if(g<observed)t=data[1+2*g]/50;
    else t+=Math.max(base*.6,base-.5*Math.floor((g+1)/3));
    const h=f-t;
    if(h< -26)break;
    if(h>490)continue;
    for(let i=0;i<width;i++){
      const a=rad*(data[2+2*j]/100+15*(i-(width-1)*.5));
      const c=Math.cos(a),s=Math.sin(a);
      const wall=93.4/Math.max(Math.abs(c),-s,.001);
      for(let k=0;k<depth;k++){
        const q=k/(depth-1),key=(g*width+i)*depth+k+1;
        const top=3+.39*q;
        const edge=(wall-47.2-10.98*q)/top;
        const age=h-edge;
        if(age<3){
          const r=47.65+2.7*h+.05*(h*h-Math.max(0,h-3)**2)+(10.98+.39*h)*q;
          const speed=top+Math.min(0,(h-3)*.1);
          dot(ink,110,key,96.25+c*r,96.25+s*r,c*speed,s*speed,clip((h+26)/6)*clip((3-age)/4));
        }
        if(age<=-1)continue;
        const offset=1+observed*2+6*((j*width+i)*depth+k);
        let x=96.25+wall*c,y=96.25+wall*s,u,v,ax,ay;
        if(data[offset]===1)continue;
        if(data[offset]){
          x+=(data[offset]-32000)/500;y+=(data[offset+1]-32000)/500;
          u=(data[offset+2]-32000)/10000;v=(data[offset+3]-32000)/10000;
          ax=(data[offset+4]-32000)/10000;ay=(data[offset+5]-32000)/10000;
        }else{
          const b=Math.atan2(155-y,96-x),d=b+(random(key)-.5)*3;
          const speed=.12+random(key+229)*.55;
          u=speed*Math.cos(d);v=speed*Math.sin(d);
          ax=Math.cos(b);ay=Math.sin(b);
        }
        const l=Math.min(85,age),r=.009*l*(age-l*.5);
        dot(ink,18,key+5000,x+u*age+ax*r,y+v*age+ay*r,u+ax*.009*l,v+ay*.009*l,
          clip((age+1)/5)*clip((485-h)/18));
      }
    }
  }
}

// One polar flight, measured every four ticks. Past the rim the arc
// straightens and the transverse velocity carries the seeds across.
const snowR=[2,4.6,6.8,9,11.4,14,16.9,19.9,23.15,26.4,30.5,34.3,38.36,42.53,46.96,51.39,55.88,60.49,65.09,69.57,74.05,78.48,82.85,87.13,91.18,95.11,98.83,102.34,105.85,110.34,115.78,122.33,129.54,137.44,146.04,155,164.3,174,184.1,194.5,205.2,216.2,227.4];
const bend=[0,-.1,-.1,0,.1,.3,.6,.9,1.16,1.03,.5,-.71,-2.22,-4.6,-7.4,-10.2,-13.5,-17,-20.7,-24.7,-28.8,-33.1,-37.5];
function storm(n:number,f:number,ink:Ink,data:Uint16Array){
  const od=n===120,t=(f-44)*(n===13?10/10.04:1);
  function ring(h:number,sign:number,phase:number,key:number){
    if(h<=-44||h>116)return;
    const r=spline(snowR,(h+44)/4);
    const dr=spline(snowR,(h+45)/4)-r;
    const a=(phase+sign*(1.497*h+spline(bend,(h-36)/4)))*rad;
    const v=sign*r*rad*(1.497+spline(bend,(h-35)/4)-spline(bend,(h-36)/4));
    for(let i=0;i<12;i++){
      const q=a+i*tau/12,c=Math.cos(q),s=Math.sin(q);
      dot(ink,18,key+i,96.25+c*r,64.25+s*r,c*dr-s*v,s*dr+c*v,clip((h+44)/10));
    }
  }
  const dt=od?11:n===13?10:7;
  for(let j=Math.max(0,Math.ceil((t-116)/dt));j*dt<=t+44;j++){
    ring(t-j*dt,od||j%2?-1:1,data[j%data.length]/1000,1+j*12);
  }
  if(od)for(let j=Math.max(0,Math.ceil((t-116)/4));j*4<=t+44;j++){
    ring(t-j*4,1,5.85-5*j,5001+j*12);
  }
}

export function danceTarget(n:number,time:number){
  const f=time*30*[0,1,.989,.995,1][n]+[0,0,.8,.54,0][n];
  for(let g=0,start=0;start<=f;start+=Math.max(120,(n===4?140:180)-10*g++)){
    const j=Math.round((f-start-81.85)/20);
    if(j<0||j>=4||Math.abs(f-start-81.85-20*j)>4)continue;
    const k=g*4+j;
    return {x:96+(aim[n][k]??26*Math.sin(.77*k)),y:213};
  }
  return null;
}

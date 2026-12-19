import type { Ink } from './motion.ts';
import { between, clip, deg, dot, ray, turn, type Light } from './four.ts';

// Preserve orientation while at rest. The tiny tangent draws no
// perceptible trail and keeps atan2 away from (±0, ±0) at release.
const tangent=(s:number)=>Math.max(.0001,clip(s));
const spectrum=[5,4,3,2,1,0,7,6];
const star=(k:number)=>spectrum[(k%8+8)%8];
function milkyWay(n:number,f:number,ink:Ink){
  const count=[4,9,17,21][n],step=[10,7.5,6.5,6][n];
  const phase=[-34.1,14.25,9.69,4.74][n];
  for(let k=Math.max(0,Math.floor((f-145)/step));step*k+7<f;k++){
    const age=f-7.24-step*k;
    for(let j=0;j<count;j++){
      const a=phase+k*(n<2?-7.5:7.5)+360*j/count;
      ray(ink,80+((k+j)%2?0:5),1+24*k+j,96,64,a,n===3?2.1:1.8,age);
    }
  }
  // Short, faster strings thread through the larger rotating stars.
  for(let k=0;k*85+41<f;k++)for(let j=0;j<4;j++){
    const t=f-41-85*k-5*j;
    if(t>105)continue;
    for(let i=0;i<4;i++)ray(ink,70+star(i+2*k),5001+k*16+4*j+i,96,64,
      90*i+5.6*j+24*k-3,2.3,t);
  }
}

// The arms are laid down from the centre out. Each star waits until
// its turn to cross the centre. At closest approach its offset is
// perpendicular to the outgoing velocity, not a new emission point.
function stardust(n:number,f:number,ink:Ink){
  const count=[4,7,9,10][n],dt=n===3?4.5:5;
  const phase=[-8.65,3.14,-3.55,19.9][n];
  for(let wave=0;wave*510<f;wave++){
    const local=f-510*wave;
    for(let j=-7;j<31;j++){
      const age=local-96-j*dt;
      if(age<=0)continue;
      const r=j<0?48:(n===3?49.42:50.67)+dt*.533*j;
      const a=phase+(j<0?[88,78,58,40,25,14,6][j+7]:-1.125*dt*j);
      const release=local-(n===3?254:260)-dt*j;
      const move=turn(release,3),s=tangent((release+3)/6);
      const off=j<0?0:26.6-3*Math.exp(-j/7);
      const offset=Math.asin(off/r);
      for(let i=0;i<count;i++){
        const b=(a+360*i/count)*deg;
        const u=-Math.cos(b+offset),v=-Math.sin(b+offset);
        const key=1+wave*2500+(j+7)*10+i;
        dot(ink,70+star(i),key,96+r*Math.cos(b)+move*u,112+r*Math.sin(b)+move*v,s*u,s*v,clip(age/5));
      }
    }
    // Second winding travels back towards the centre.
    for(let j=0;j<26;j++){
      const age=local-352-j*dt;
      if(age<=0)continue;
      const r=(n===3?120.11:121)-j*dt*.9;
      const leave=local-530-j*dt;
      for(let i=0;i<count;i++){
        const a=deg*(360*i/count+[-26,13,0,1][n]+r*1.75);
        const b=a+deg*75,u=Math.cos(b),v=Math.sin(b);
        dot(ink,70+star(i),501+wave*2500+10*j+i,
          96+r*Math.cos(a)+u*turn(leave,3),112+r*Math.sin(a)+v*turn(leave,3),
          u*tangent((leave+3)/6),v*tangent((leave+3)/6),clip(age/5));
      }
    }
  }
}

// Two rings of five orbiting emitters rotate in opposite directions.
// In the outer configuration only the lower part enters the playfield.
function orbit(n:number,f:number,side:number){
  return (n<2?(side?44.6-.435*f:14.5+.435*f):(side?20.5-.426*f:-5.5+.426*f));
}
function typhoon(n:number,f:number,ink:Ink){
  const outside=n>=2,r=outside?128:32;
  for(let side=0;side<2;side++){
    const angle=orbit(n,f,side);
    const age=f-(side?103:70);
    const period=165,cycle=Math.floor(age/period);
    const local=age-period*cycle;
    const power=cycle<0?0:clip(local/22)*clip(((outside?115:side?132:115)-local)/19);
    for(let i=0;i<5;i++){
      const a=deg*(angle+72*i),c=Math.cos(a),s=Math.sin(a);
      const span=outside?44:37;
      const d=r*(turn(f-12,5)-turn(f-12-span,5))/span;
      const x=96+d*c,y=64+d*s;
      const key=1+side*5+i;
      dot(ink,110+star(i*2+side),key,x,y,-s,c,clip((f-9)/10));
      if(power>0)ink(140+star(2*i+side),x,y,c*210,s*210,power,20+cycle*10+key);
    }
  }
  const step=[16.5,6.5,14,9][n];
  for(let k=0;k*step+159<f;k++){
    // Four volleys per six beats, then the emitters recharge.
    if(k%6>=4)continue;
    const birth=[168.4,168.4,159.6,160][n]+step*k,age=f-birth;
    if(age>170||age<=0)continue;
    for(let side=0;side<2;side++){
      const a=180+(outside?(side?22-.436*birth:-8.5+.436*birth):
        (side?48.6-.436*birth:9.8+.436*birth));
      for(let j=0;j<5;j++){
        const angle=deg*(a+j*72),c=Math.cos(angle),s=Math.sin(angle);
        dot(ink,80+star(j*2+side),101+k*10+5*side+j,
          96+c*(age*2-r),64+s*(age*2-r),2*c,2*s,clip(age/4));
      }
    }
  }
  if(outside)for(let j=0;175+2.5*j<f;j++){
    const t=f-175-2.5*j;
    if(t>280)continue;
    const a=deg*j*137.51;
    ray(ink,70+star(j),3001+j,96+32*Math.cos(a),64+32*Math.sin(a),90+62*Math.sin(j*9.31),.9,t);
  }
}

export const spark=[
  [[57,47,90],[76,46,6]],
  [[66,37,90],[86,42,27]],
  [[57,53,90],[77,48,33.5]],
  [[56,62,90],[75,54,40.4]]
];
function master(n:number,f:number,data:Uint16Array,ink:Ink){
  const count=[10,11,13,15][n],double=n>=2;
  for(let k=0;k*245<f;k++){
    const age=f-k*245;
    if(age>470)continue;
    const [x,y,bearing]=spark[n][k%2];
    const beam=k%2?(n===1?168:166):167;
    const width=clip((age-(double?31:34))/29)*clip(((double&&k%2?185:182)-age)/20);
    const warning=clip((age-8)/12)*clip((55-age)/14);
    const key=1+400*k;
    for(let i=0;i<=(double?1:0);i++){
      const a=deg*(bearing+(double?22*i-11:0));
      const u=Math.cos(a),v=Math.sin(a);
      if(warning>0)ink(148,x,y,260*u,260*v,warning*.68,key+i);
      if(width>0)ink(beam,x,y,260*u,260*v,width,key+2+i);
    }
    for(let j=0;j<data.length;j+=4){
      if(data[j]!==k%2)continue;
      const t=age-data[j+1]/8,phase=data[j+2]/4096/deg,speed=data[j+3];
      if(t<=0||t*speed>237)continue;
      for(let i=0;i<count;i++)
        ray(ink,80+star(Math.floor(data[j+1]/288)+k),2001+k*1200+j*4+i,x,y,phase+360*i/count,speed,t);
    }
  }
}

// The two lower ranks cast paired spirals. The upper ranks instead
// launch short, stepped fans as the caster moves across the field.
const spirals=[
  [[95,64,329.2],[102,65,213.2],[115,67,338.9],[117,67,219.9],[115,67,341.1],[117,67,222.2],
    [101,55,334.1],[101,54,214.5],[99,54,331.7],[101,54,213.4],[82,64,324.3],[84,65,205.8]],
  [[96,64,338],[92,66,218],[77,70,331.3],[78,71,210.7],[77,71,316.9],[78,71,198.9],
    [93,61,335.1],[95,60,205.7],[94,60,321],[95,60,203],[110,71,339.7],[113,71,220.9]]
];
const fans=[
  [[0,96,64,139],[4,76,68,132],[10,76,68,132],[15,92,55,128],[20,75,43,117],
    [25,95,46,121],[30,79,58,117],[35,65,68,112],[40,78,62,116],[44,96,64,139]],
  [[0,96,64,129],[4,81,51,120],[9,81,51,120],[12,66,50,112],[16,80,54,116],
    [19,62,55,109],[23,79,53,114],[27,65,60,106],[31,79,50,108],[35,62,45,99],[40,75,42,106],[44,96,64,129]]
];
function fan(n:number,k:number){
  const path=fans[n-2],t=Math.max(0,k)%44;
  let j=0;
  while(t>path[j+1][0])j++;
  const [a,x,y,aim]=path[j],[b,u,v,end]=path[j+1],s=(t-a)/(b-a);
  return {x:x+s*(u-x),y:y+s*(v-y),aim:aim+s*(end-aim)};
}
const curtains:[number,number[]][][]=[
  [[176,[16,56,96,136,176]],[296,[168,128,88,48,8]],[420,[12,46,80,113,143,177]]],
  [[176,[2,41,81,121,161]],[296,[174,134,94,54,14]],[416,[19,53,82,113,146,181]]],
  [[176,[3,43,83,123,163]],[222,[164,126,86,46,6]],[267,[10,46,79,108,142,168]],
    [316,[168,129,97,68,44,9]],[365,[8,27,56,82,110,139,176]],[417,[187,151,138,104,79,49,25]]],
  [[176,[21,61,101,141,181]],[206,[166,126,86,46,6]],[239,[26,48,87,119,145,177]],
    [270,[178,138,115,83,51,16]],[307,[2,32,62,91,120,152,185]],[342,[185,160,136,111,88,73,47,23]],
    [380,[9,34,60,85,111,145,171]],[418,[178,152,133,117,90,67,42,16]]]
];
function columns(n:number,f:number,ink:Ink){
  const flash=(x:number,t:number,key:number,red:boolean)=>{
    const power=(.17*clip((t+27)/6)+.83*clip((t+2)/5))*clip((29-t)/6);
    if(power>0)ink(red?145:140,x,-10,0,244,power,key);
  };
  for(let i=0;i<4;i++)flash([15,31,159,175][i],f-75,5000+i,i%2===0);
  for(let k=0;k<2;k++)curtains[n].forEach(([start,xs],j)=>{
    xs.forEach((x,i)=>flash(x,f-k*340-start-4*i,5010+k*100+10*j+i,j%2===0));
  });
  if(n>=2){
    for(let k=0;k*10+47.9<f;k++){
      const t=f-47.9-10*k,{x,y,aim}=fan(n,k);
      for(let i=0;i<5;i++)for(let j=0;j<3;j++)
        ray(ink,73,1+15*k+3*i+j,x,y,aim-60+30*i,[.75,1,1.5][j],t);
    }
    return;
  }
  const path=spirals[n];
  for(let k=0;47.9+k*72<f;k++){
    for(let side=0;side<2;side++){
      const t=f-47.9-72*k-10*side,[x,y,a]=path[(2*k+side)%path.length];
      for(let i=0;i<36;i++)for(let h=0;h<2;h++)
        ray(ink,73,1+160*k+72*side+2*i+h,x,y,a+i*(n?9:360/28)*(side?-1:1),(39-i)*(h?.065:.09),t);
    }
    if(n===1)for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const [x,y]=path[(2*k+2)%path.length];
      ray(ink,73,145+160*k+i*4+j,x,y,65+25*i,.9+.43*j,f-87-72*k);
    }
  }
}

// Start/end, origin, bearings and beam preset for each sweep.
const sweeps=[
  [[59,195,113,60,-49,-100,164],[301,455,20,27,110,54,169],[544,681,40,24,-12,36,163]],
  [[59,189,115,65,-64,-106,164],[282,422,20,30,113,43,169],[511,645,40,45,-21,36,164]],
  [[59,177,116,65,-64,-118,165],[284,399,29,26,116,58,165],[484,598,43,36,-18,33,169]]
];
const repeat=[748,700,660];
// Fold the measured positions into eight 45° sectors. At a fixed
// radius the arms advance by 1.5°/frame. The second set winds back.
// Integrate the changing radius, then differentiate the same polar
// curve for the tangent so a star need not turn abruptly at release.
function spiral(n:number,k:number,local:number,j:number,end:number){
  const reverse=k===1,sign=reverse?-1:1;
  const clock=reverse?[525,480,460][n]:k===0?255:end+71;
  const first=reverse?clock-97:k===0?[171,164,159][n]:end-20;
  const age=local-first-j*4.35;
  const time=turn(age,5),h=clip((age+5)/10);
  const mix=clip((age+28)/32),ease=mix*mix*(3-2*mix);
  const offset=6*Math.sin(j*2.4);
  const r=31+offset*(1-ease)+time*(.65+.0088*time);
  const radial=(.65+.0176*time)*h-offset*6*mix*(1-mix)/32;
  const phase=reverse?[25,25,9][n]:[12,27,6][n];
  const slope=reverse?1.36:n===2?.80:.88,curve=reverse?.0035:.00195;
  const d=r-50,span=reverse?125:144,a=Math.min(span,d);
  const shape=(slope-curve*a)*a+(d-a)*(slope-2*curve*a);
  const angle=deg*(phase+sign*(shape-1.5*(local-clock)+17*Math.cos(2.26*j)*(1-ease)));
  const omega=deg*sign*((slope-2*curve*a)*radial-1.5-17*Math.cos(2.26*j)*6*mix*(1-mix)/32);
  return {angle,r,radial,swirl:r*omega};
}
function finale(n:number,f:number,ink:Ink){
  for(let wave=0;wave*repeat[n]<f;wave++){
    const local=f-repeat[n]*wave;
    for(let k=0;k<3;k++){
      const [start,end,x,y,a,b,beam]=sweeps[n][k],age=local-start;
      const power=clip(age/26)*clip((end-local)/22);
      const key=1+wave*900+k*300;
      if(power>0){
        const theta=deg*(a+(b-a)*clip((age-11)/(end-start-26)));
        ink(beam,x,y,300*Math.cos(theta),300*Math.sin(theta),power,key);
      }
      for(let j=0;j<28;j++){
        const t=age+(k? -6:9)-j*4;
        if(t<=0)continue;
        const {angle,r,radial,swirl}=spiral(n,k,local,j,end);
        if(r>300)continue;
        for(let i=0;i<8;i++){
          const a=angle+45*i*deg,u=Math.cos(a),v=Math.sin(a);
          dot(ink,80+((i+j)%2?0:5),key+1+8*j+i,x+r*u,y+r*v,
            radial*u-swirl*v,radial*v+swirl*u,clip(t/6));
        }
      }
    }
  }
}

export function marisaPosition(no:number,t:number){
  const f=t*30;
  if(no<=81||no>=86&&no<=89)return {x:96,y:64};
  if(no<=85)return between([96,64],[96,112],(f-5)/44);
  if(no<=93){
    const path=spark[no-90],j=Math.floor(f/245)%2;
    return between(path[j],path[1-j],(f%245-194)/45);
  }
  if(no<=95){
    const path=spirals[no-94],time=Math.max(0,f-47.9),j=2*(Math.floor(time/72)%6);
    return time%72<10?between(path[j],path[j+1],time%72/10):
      between(path[j+1],path[(j+2)%12],(time%72-10)/38);
  }
  if(no<=97)return fan(no-94,(f-47.9)/10);
  const n=no-98,local=f%repeat[n],path=sweeps[n];
  const k=local<path[1][0]?0:local<path[2][0]?1:2;
  const [x,y]=path[k].slice(2),[u,v]=path[(k+1)%3].slice(2);
  return between([x,y],[u,v],(local-path[k][1])/((k===2?repeat[n]:path[k+1][0])-path[k][1]));
}
export function marisaField(no:number,t:number,data:Uint16Array,ink:Ink){
  const f=t*30;
  if(no<=81)milkyWay(no-78,f,ink);
  else if(no<=85)stardust(no-82,f,ink);
  else if(no<=89)typhoon(no-86,f,ink);
  else if(no<=93)master(no-90,f,data,ink);
  else if(no<=97)columns(no-94,f,ink);
  else finale(no-98,f,ink);
}
export function marisaLights(no:number,t:number,glow:Light){
  const {x,y}=marisaPosition(no,t);
  if(no>=90&&no<=93||no>=98){
    const s=t*30/(no>=98?52:37);
    const shades=['#716fff','#ff5352','#56ea8c','#fff5a1','#ff8850','#9983ff'];
    for(let i=0;i<2;i++)glow(x,y,40+3*Math.sin(t*8.1),i?s%1:1-s%1,shades[(Math.floor(s)+i)%6]);
  }else glow(x,y,23,.6+.2*Math.cos(t*5),'#ebdaff');
}

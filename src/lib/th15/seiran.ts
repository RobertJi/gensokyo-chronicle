import {type Ink,clip,ease,dot,rad} from '../th12/field.ts';

// The halo gives a separate position measurement even when the body is
// obscured by the white launch flare. Interpolate only during the move.
const strikes=[
  [96,64,107.5,54.5,122,56,133.5,47,123,58,136,53,122,54,135,61,120,63,107,55,93,59],
  [96,64,84.5,54,72,48,86,51,71,50,59,59,73,54,87,54,73,51,87,58,101,62]
];
function place(path:number[],t:number){
  const k=2*Math.max(0,Math.min(path.length/2-2,Math.floor(t))),w=t-k/2;
  return {x:path[k]+(path[k+2]-path[k])*w,y:path[k+1]+(path[k+3]-path[k+1])*w};
}
export function seiranAt(no:number,f:number,data:Uint16Array){
  if(no>=7)return barrelAt(no,f+181);
  if(no>=3)return eagleAt(no,f+167);
  const k=Math.floor(f/(no===1?85.25:86.9));
  return place(strikes[no-1],k+ease((f-k*(no===1?85.25:86.9)-39)/37));
}

// Angle and speed are paired. A coarse set of fast rays grows into
// interleaved lines, with the extra slow tiers hanging inside on Lunatic.
function strike(no:number,f:number,ink:Ink){
  for(let i=0;i<=Math.floor(f/(no===1?85.25:86.9));i++){
    const t=f-i*(no===1?85.25:86.9);
    const {x,y}=place(strikes[no-1],i);
    const h=Math.max(0,t-57);
    const bend=h<38?.003*h*h:4.332+10.4*(1-Math.exp(-(h-38)/56));
    const spread=(h<38?.006*h:.186*Math.exp(-(h-38)/56))*rad;
    for(let m=no===1?4:0;m<=34;m++){
      const speed=.52+.0893*m;
      const r=40.1+5.7*m+.0301*m*m+speed*(t-73)+2.12*speed*(1-ease((t-30)/29));
      if(r<0||r>252)continue;
      const alpha=Math.min(clip(t/5),clip(r/12)*(.54+.46*ease((r-26)/32)));
      for(let j=m-34;j<=34-m;j+=2){
        const a=(99.93+111.275*j+bend)*rad,c=Math.cos(a),s=Math.sin(a);
        dot(ink,16,1+i*4000+m*80+j+34,x+c*r,y+s*r,c*speed-s*r*spread,s*speed+c*r*spread,alpha);
      }
    }
  }
}
export function seiran(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=2)return strike(no,f,ink);
  if(no<=6)return eagle(no,f+167,ink);
  return gun(no,f+181,ink,data);
}

type Point={x:number,y:number};
function cone(ink:Ink,p:Point,key:number,t:number,axis:number,n:number,v:number,gap:number,step:number,off=0){
  if(t<0||t>285/v+gap*n)return;
  for(let j=0;j<n;j++){
    const age=t-j*gap,r=age*v;
    if(r<off)break;
    for(let l=0;l<=j;l++){
      const a=rad*(axis+(l-.5*j)*step),c=Math.cos(a),s=Math.sin(a);
      dot(ink,99,key+j*16+l,p.x+r*c,p.y+r*s,v*c,v*s,clip((r-off)/(v*4)));
    }
  }
}

// The distance model for the white carriers ends with zero radial speed.
// Cross-fade the two tangents separately from the carrier so neither
// direction ever inherits a velocity discontinuity.
function split(ink:Ink,key:number,p:Point,t:number,phi:number,R:number,v:number,bias:number,lead=0){
  if(t< -51||t>188)return;
  const c=Math.cos(phi*rad),s=Math.sin(phi*rad);
  if(t<4){
    const h=Math.min(0,t),r=R*(1-h*h/2500);
    dot(ink,68,key,p.x+c*r,p.y+s*r,c,s,clip((r-23)/9)*clip((3-t)/7)*(1-.8*ease((t+lead)/6)));
  }
  if(t> -2){
    for(const dir of [-1,1]){
      const heading=(phi+dir*(90-bias))*rad;
      const u=v*Math.cos(heading),w=v*Math.sin(heading);
      dot(ink,45,key+(dir>0?1:2),p.x+R*c+u*t,p.y+R*s+w*t,u,w,clip((t+2)/6));
    }
  }
}

const eaglePaths=[
 [96,64,109,59,94,59,106,68,90,65,102,57,116,60,102,62,87,59,97,68,108,59,93,56],
 [96,64,85,53,98,60,111,66,97,59,85,63,99,67,113,61,100,56,86,64],
 [96,64,81.5,65,91,73,105,72,116,64,108,79,93,78,81,70,96,69,110,65,97,58,82,61,73,71,87,76,101,70,115,63,100,59,86,65,75,71,90,77],
 [96,64,84,73,70,75,83,68,96,61,109,64,120,74,106,71,92,69,81,58,67,61,81,68,94,60,108,67,119,76,105,76,92,65,78,69,92,76,104,66]
];
const intervals=[83,125,147,213];
function eagleAt(no:number,f:number){
  const j=no-3,path=eaglePaths[j],period=intervals[j];
  const shift=no<=4?225:no===5?174:185;
  if(f<shift)return place(path,0);
  const k=Math.floor((f-shift)/period),t=f-shift-k*period;
  if(no<=4)return place(path,k+ease(t/37));
  const step=no===5?49:61;
  return place(path,3*k+ease(t/24)+ease((t-step)/24)+ease((t-2*step)/24));
}

function eagle(no:number,f:number,ink:Ink){
  const period=intervals[no-3];
  for(let i=0;i<=Math.floor((f-165)/period);i++){
    const start=period*i-(no<5?1.8:0),k=1+i*50000;
    const base=(no===3?[11.25,12.7,4.6,9.3]:no===4?[18.2,11.4,7,23.6]:no===5?[9.3,21,6,14]:[18.7,10.4,3.6,14])[i%4];
    const count=no===3?5:no===4?20:no===5?15:11;
    for(let b=0;b<count;b++){
      const turn=start+(no===6?215:217.5)+b*(no<5?3:2);
      const p=eagleAt(no,turn-50);
      const width=no===3?Math.min(6,b+2):no===4?Math.min(12,b+2):no===5?Math.min(12,2*b+3):Math.min(12,1+b);
      const step=30;
      const shift=step*((b+(no===4?1:0))%2)/2;
      for(let l=0;l<width;l++){
        const a=no===6?26+5*(b-5)+step*l:base+step*Math.round((90-base-shift)/step-(width-1)/2)+shift+l*step;
        split(ink,k+b*60+l*3,p,f-turn,a,no<5?60:72,no<5?1.5:2,[-1.9,2.05,2.8,-1.3][no-3]);
      }
    }
    if(no>=4){
      const ways=no===6?16:12;
      const total=no===4?14:no===5?23:52;
      const begin=no===4?255:no===5?245:239;
      for(let b=0;b<total;b++){
        const turn=start+begin+b*(no===4?1.5:no===5?2:2.5);
        if(turn>f+51||turn<f-161)continue;
        const p=eagleAt(no,turn-50);
        for(let l=0;l<ways;l++)split(ink,k+2000+b*60+l*3,p,f-turn,base+360*l/ways,no===4?60:72,no===4?1.5:2,no===4?2.05:no===5?2.8:-1.3,9);
      }
    }
  }
  const dirs=[[82.3,72,119,89,112],[82,95,114,77,105],[115.1,86.4,102.5,70,96,118],[114.2,85.4,87,109,64,96]][no-3];
  for(let i=0;i<18;i++){
    const v=[1.5,2,2.5,2.5][no-3],launch=[258.8,261,209.5,215][no-3]+i*[100,96,50,65][no-3];
    cone(ink,eagleAt(no,launch),700000+i*200,f-launch,dirs[i%dirs.length],8,v,2,no<5?1.5:1.35);
  }
}

const barrelPaths=[
  [96,64,100.5,58,95,54,88,55,95,55,97,49,103,53,110,57,104,62,98,58,92,54,99,59,106,62],
  [96,64,103,61,109,65,115,61,109,57,103,61,97,56,91,59,86,64,93,60,99,56,105,58,100,63],
  [96,64,102,67,108,62,100,61,94,56,88,60,94,64,101,61,106,56,100,61,94,57],
  [96,64,103,66,110,67,116,63,109,58,103,62,97,58,91,61,97,66,101,60,95,56]
];
function barrelAt(no:number,f:number){
  const period=no<=8?75:95;
  const k=Math.max(0,Math.floor((f-165)/period));
  return place(barrelPaths[no-7],k+ease((f-165-period*(1+k))/14));
}
function gun(no:number,f:number,ink:Ink,data:Uint16Array){
  const period=no<=8?75:95;
  const fans=[[0,60,-60,-30,30],[-45,0,-30,15,-15]];
  for(let i=0;i<=Math.floor((f-175)/period);i++){
    const start=period*i+(no===7?178.5:no===8?180.5:184.8);
    const p=barrelAt(no,start+32);
    const aim=[[84.2,65.5,87,112,96],[89.8,96.1,107,73,95],[90,91.5,94,112,78],[89.8,94.2,100,73,107]][no-7][i%5];
    const v=no===7?1.5:no===8?2:3.5;
    for(let b=0;b<(no<9?1:2);b++){
      const angle=b?[96.3,no===10?108:102,76,93,114][i%5]-(no===10?5:0):aim;
      fans[b].forEach((offset,l)=>{
        const age=f-start-b*25-l*5;
        cone(ink,p,1+2000*i+(b*5+l)*180,age,angle+offset,no===7?7:8,v,no===7?7/3:2,no===7?1.6:2,30);
      });
    }
  }
  if(no===10){
    for(let i=Math.max(0,Math.floor((f-365)/2));i*2+221<f;i++){
      const born=221.4+i*2,t=f-born;
      const p=barrelAt(no,born),r=32+1.8*t;
      for(let j=0;j<10;j++){
        if(j>=5&&i<10)continue;
        const a=rad*(17.8+6.49*i+72*(j%5)+(j>=5?43:0)),c=Math.cos(a),s=Math.sin(a);
        dot(ink,99,50000+10*i+j,p.x+r*c,p.y+r*s,1.8*c,1.8*s,clip(t/4));
      }
    }
  }else{
    for(let i=0;220+20*i<f;i++){
      if(no===7&&(i<5||(i-5)%4>=2))continue;
      const born=220+i*20,t=f-born;
      if(t>308)continue;
      const p=barrelAt(no,born);
      for(let j=0;j<16;j++){
        const a=rad*(data[i%data.length]/4+j*22.5),c=Math.cos(a),s=Math.sin(a);
        for(let l=0;l<6;l++){
          const v=.8+.04*l,r=32+t*v;
          dot(ink,99,50000+i*100+6*j+l,p.x+r*c,p.y+r*s,v*c,v*s,clip(t/4));
        }
      }
    }
  }
}

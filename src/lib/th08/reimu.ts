import type { Ink } from './motion.ts';
import { type Light, between, clip, deg, dot, measured, ray, turn } from './four.ts';

// Two square gates. On crossing, the exiting end and the entering end
// coexist briefly at the two edges. Never draw a chord between them.
function barrier(n:number,f:number,ink:Ink){
  const outer=n<2?70:86;
  for(let pass=0;pass<=(n?1:0);pass++){
    const dt=pass?[0,3,1.5,1][n]:.5;
    const speed=pass?2:1.2,start=pass?223:45;
    for(let j=Math.max(0,Math.floor((f-start-170)/dt));start+j*dt<f;j++){
      const age=f-start-j*dt;
      const a=deg*(pass?90-j*dt*3:j*dt*4+[-8,-6,-10,-8][n]);
      const c=Math.cos(a),s=Math.sin(a),p=Math.max(Math.abs(c),Math.abs(s));
      const cut=34/(p*speed),exit=outer/(p*speed);
      for(let l=0;l<2;l++){
        const key=1+pass*10500+j*6+l*3;
        const u=(l?-1:1)*c*speed,v=(l?-1:1)*s*speed;
        const id=pass?58:55;
        if(age<cut+2)dot(ink,id,key,96+u*age,104+v*age,u,v,clip(age/3)*clip((cut+2-age)/4));
        if(age>cut-2&&age<exit+2){
          const t=age-cut-exit+(pass?0:.38);
          dot(ink,id,key+1,96+u*t,104+v*t,u,v,clip((age-cut+2)/4)*clip((exit+2-age)/4));
        }
        if(age>exit-2)dot(ink,id,key+2,96+u*(age-(pass?1.8:2.3)),104+v*(age-(pass?1.8:2.3)),u,v,clip((age-exit+2)/4));
      }
    }
  }
}

const scatter=[
  [[96,64,-7.03],[134,51,-2.01],[103,25,7.48],[141,37,-1.32],[111,62,-1.16]],
  [[96,64,-.32],[136,59,1.99],[171,39,-3.3],[133,51,.77],[104,25,-4.69]],
  [[96,64,-.03],[136,60,-2.93],[104,36,2.53],[135,62,3.74],[95,59,-1.04]],
  [[96,64,-1.87],[127,38,-2.98],[92,55,-4.17],[128,38,-4.28],[92,55,-2.82]]
];
function scatterSeal(n:number,f:number,ink:Ink){
  const count=[20,32,36,40][n];
  for(let j=0;92*j+16<f;j++){
    const age=f-92*j-16.85;
    if(age>200)continue;
    const [x,y,phase]=scatter[n][j%5];
    for(let h=0;h<4;h++)for(let i=0;i<count;i++){
      const speed=1.35+.25*n+h*[.55,.8,1.05,1.28][n];
      ray(ink,n<2?58:55,1+180*j+42*h+i,x,y,phase+i*360/count,speed,age);
    }
  }
}

// The eight spokes are phase-locked. At the first turn the middle
// seal continues on its original axis and two pairs open to the sides.
const spokes=[
  [48.5,20.32,2.97,13.67,2.536,29.85,2,19.56],
  [47.98,20.27,2.67,14.37,2.532,30.69,2,19.51],
  [51.88,59.92,5.84,7.64,4.813,18.12,4.4,60.11],
  [52.2,60.26,5.86,7.67,4.816,18.21,4.4,59.84]
];
const lockedAngles=[
  [[-2.11],[-1.52]],
  [[.09,-.72,1.72,-2.38,.41,-1.97],[-1.51,2.31,1.39,-2.56,-2.04,-.27]],
  [[.81,-.6,-1.69,.63,-1.57,-2.15],[.41,-1.22,-.14,2.17,-.32,-1.66]],
  [[-1.18,-2.37,-1.63,2.66,-1.1,2.44],[.17,2.6,-1.6,-.81,2.31,.07],[-1.05,2.7,-1.89,1.71,-.5,-.09]]
];
function shrine(n:number,f:number,ink:Ink){
  const [r,step,s0,t1,s1,t2,s2,extra]=spokes[n];
  const interval=[6,6,5,4][n];
  for(let k=Math.max(0,Math.floor((f-165)/interval));k*interval<f;k++){
    const t=f-k*interval;
    const h=n<2?1:4.6,z=turn(t-t2,h),b=clip((t-t2+h)/(2*h));
    for(let j=0;j<8;j++){
      const angle=deg*((n<2?11.25:22.5)+45*j);
      const x=Math.cos(angle),y=Math.sin(angle);
      for(let l=-2;l<=2;l++){
        if(l&&t<=t1)continue;
        const q=l?t-t1:turn(t-t1,1.5),g=l?1:clip((t-t1+1.5)/3);
        const a=angle+deg*l*step,d=a+deg*l*extra;
        const u=s1*Math.cos(a),v=s1*Math.sin(a),du=s2*Math.cos(d)-u,dv=s2*Math.sin(d)-v;
        const p=r+s0*(t-t1-q);
        dot(ink,n>=2&&Math.abs(l)===1?53:55,3+k*40+j*5+l,
          96+x*p+u*q+du*z,64+y*p+v*q+dv*z,
          x*s0*(1-g)+g*u+b*du,y*s0*(1-g)+g*v+b*dv,clip((l?t-t1:t)/3));
      }
    }
  }
  // White beads brake to six measured radii, hang, then release.
  const period=[103,103,88,58][n];
  for(let k=0;k*period+120<f;k++){
    const phases=lockedAngles[n][k%lockedAngles[n].length];
    for(let h=0;h<phases.length;h++){
      const t=f-k*period-[190,140,139,129][n]-h*[0,10,7.5,2.5][n];
      if(t<=0||t>255)continue;
      const radius=n===0?59.5:92.55-6.6*h;
      const p=clip(t/26);
      for(let j=0;j<60;j++){
        const a=deg*(phases[h]+6*j);
        const age=t-[69,74,65,51][n]-8*Math.sin(a*3+k);
        const speed=1.36+.28*Math.sin(37*j+4*h);
        const d=radius*p*(2-p)+speed*turn(age,4);
        const s=2*radius*(1-p)/26+speed*clip((age+4)/8);
        const x=Math.cos(a),y=Math.sin(a);
        if(d<=204)ink(55,96+x*d,64+y*d,s*x,s*y,clip(t/3),10001+k*360+h*60+j,clip((age+3)/6),8);
      }
    }
  }
}

const gather=[
  [[96,64,0],[84,54,0],[68,49,0],[58,45,0],[71,47,0],[57,43,0],[70,36,0],[56,36,0],[69,37,0],[84,43,0],[97,50,0],[111,41,0]],
  [[96,64,0],[84,55,.6],[70,50,-2.4],[59,40,-3.8],[73,47,4.2],[56,46,3],[68,36,-1],[56,43,2.2],[68,38,-5.2],[83,39,3.7],[96,47,-2],[109,38,-5.5]],
  [[96,64,.2],[81,58,-1.6],[69,52,-4.5],[53,50,-1.9],[65,40,2.2],[51,42,4.1],[63,36,.1],[78,41,-3.4],[88,50,.2],[99,39,-1.7],[112,31,1.7],[126,33,-3.7]],
  [[96,64,-1.5],[83,58,-.4],[96,51,2.6],[82,47,2.5],[70,38,2.1],[56,40,1.7],[70,43,-1],[83,33,1.6],[94,40,-3],[107,34,-1.4],[121,38,.2],[136,40,-3.1]]
];
function gatherSeal(n:number,f:number,data:Uint16Array,ink:Ink){
  const count=[0,32,36,48][n];
  for(let j=0;30*j+44<f;j++){
    const [x,y,angle]=gather[n][j%12],age=f-30*j-44.6;
    if(age>160)continue;
    for(let i=0;i<count;i++)ray(ink,68,1+j*48+i,x,y,angle+360*i/count,1+n*.5,age);
  }
  // Each short train can stop once or twice. Integrate its velocity
  // through the stop, retaining both the key and the angle of the card.
  for(let wave=0;360*wave<f;wave++){
    const t=f-wave*360;
    for(let i=0;i<data.length;i+=12){
      const start=data[i],age=t-start;
      if(age<=0)break;
      const a=data[i+3],b=data[i+4],c=data[i+7],d=data[i+8];
      const x=data[i+5]/2,y=data[i+6]/2,u=data[i+9]/2,v=data[i+10]/2;
      const heading=deg*data[i+11];
      let px=u,py=v,dx=2*Math.cos(heading),dy=2*Math.sin(heading);
      if(t<a+4){
        dx=(x-data[i+1]/4+128)/(a-start);
        dy=(y-data[i+2]/4+128)/(a-start);
        px=x-dx*turn(a-t,4);py=y-dy*turn(a-t,4);
      }else if(t<d-4 && c>b){
        dx=(u-x)/(c-b);dy=(v-y)/(c-b);
        const q=turn(t-b,4)-turn(t-c,4);
        px=x+dx*q;py=y+dy*q;
      }else{
        px+=dx*turn(t-d,4);py+=dy*turn(t-d,4);
      }
      if(px< -9||px>201||py< -9||py>233)continue;
      const rest=(s:number,e:number)=>clip((t-s+4)/8)*clip((e+4-t)/8);
      const white=Math.max(rest(a,b),c>b?rest(c,d):0);
      ink(t<a+4?58:55,px,py,dx,dy,clip(age/4),2001+wave*500+i/12,1-white,8);
    }
  }
}

// P20: fixed opening angles, then the two sets counter-rotate at
// different times. The seals already in flight retain their bearing.
function boundary(n:number,f:number,ink:Ink){
  for(let side=0;side<2;side++){
    const count=(side?[4,8,4,8]:[4,4,8,8])[n];
    const phase=(side?[78.87,11.49,56,33.91]:[33.75,33.72,10.2,10.31])[n];
    const speed=(side?[1.18,1.52,1.6,1.75]:[1.17,1.45,1.56,1.65])[n];
    const turnAt=(side?[260,259,260,261]:[205.5,204,206,205])[n];
    const omega=(side?[.516,.518,.516,.531]:[-.482,-.482,-.481,-.483])[n];
    const dt=2.5;
    for(let j=Math.max(0,Math.floor((f-310)/dt));j*dt+150<f;j++){
      const start=150+j*dt,t=f-start;
      const angle=phase+omega*Math.max(0,start-turnAt);
      for(let i=0;i<count;i++){
        const a=deg*(angle+i*360/count),x=Math.cos(a),y=Math.sin(a);
        const p=Math.max(Math.abs(x),Math.abs(y)),d=speed*t;
        const key=1+side*6000+j*16+i*2,id=side?55:58;
        // Inside the square the seals move outwards. The matching
        // stream outside approaches the same edge from off-screen.
        const edge=68/p;
        if(d<edge)dot(ink,id,key,96+x*d,112+y*d,x*speed,y*speed,clip(t/3)*clip((edge-d)/(3*speed)));
        const outside=180/p-d;
        if(outside>edge&&outside<167)dot(ink,id,key+1,96+x*outside,112+y*outside,-x*speed,-y*speed,
          clip((outside-edge)/(3*speed))*clip((167-outside)/6));
      }
    }
  }
}

// P21: rise, coast to a stop, then leave the parked position with a
// 1.6 cell/frame aimed velocity. Each card retains the same ID and core.
function instant(f:number,data:Uint16Array,ink:Ink){
  for(let wave=0;wave*408<f;wave++){
    const t=f-wave*408;
    for(let i=0;i<data.length;i+=6){
      const start=data[i]-36,end=data[i+1];
      const age=t-start;
      if(age<0)break;
      const a=deg*data[i+4],b=deg*data[i+5];
      const time=Math.max(0,29-age),r=-.04*time*time;
      const p=turn(t-end,2)*1.6,s=clip((t-end+2)/4)*1.6;
      const u=Math.cos(a),v=Math.sin(a),c=Math.cos(b),d=Math.sin(b);
      const x=data[i+2]/2+r*u+c*p,y=data[i+3]/2+r*v+d*p;
      if(x< -8||x>200||y< -8||y>232)continue;
      ink(55,x,y,(.08*time+.0001)*u+s*c,(.08*time+.0001)*v+s*d,clip(age/4)*clip(t/4),1+wave*2000+i/6,clip((t-end+3)/6),58);
    }
  }
}

const dash=[[0,16,51],[10,-15,38],[30,208,205],[60,5,116],[71,-10,111],
  [86,196,94],[108,15,42],[123,141,87],[145,17,195],[161,187,58],
  [186,19,185],[211,147,63],[235,28,91],[266,179,63],[286,155,137],
  [309,141,129],[338,18,149],[365,39,67],[392,93,91],[408,16,51]];
function caster(no:number,f:number){
  if(no<=58)return {x:96,y:104};
  if(no<=62){
    const k=Math.floor(f/92),centres=scatter[no-59];
    return between(centres[k%5],centres[(k+1)%5],(f%92-35)/25);
  }
  if(no<=66)return {x:96,y:64};
  if(no<=70){
    const time=Math.max(0,f-45),k=Math.floor(time/30),centres=gather[no-67];
    return between(centres[k%12],centres[(k+1)%12],(time%30-2)/26);
  }
  if(no<=74)return {x:96,y:112};
  const t=f%408;
  let j=0;
  while(dash[j+1][0]<t)j++;
  const [t0,x,y]=dash[j],[t1,x1,y1]=dash[j+1];
  const p=(t-t0)/(t1-t0);
  return {x:Math.max(3,Math.min(189,x+p*(x1-x))),y:y+p*(y1-y)};
}
export function reimuPosition(no:number,t:number){return caster(no,t*30)}
export function reimuField(no:number,t:number,data:Uint16Array,ink:Ink){
  const f=t*30;
  if(no<=58)barrier(no-55,f,ink);
  else if(no<=62){
    scatterSeal(no-59,f,ink);
    measured(data,ink,f,460);
  }else if(no<=66)shrine(no-63,f,ink);
  else if(no<=70)gatherSeal(no-67,f,data,ink);
  else if(no<=74)boundary(no-71,f,ink);
  else instant(f,data,ink);
}

export function reimuLights(no:number,t:number,glow:Light){
  const f=30*t,{x,y}=caster(no,f);
  if(no>=59&&no<=62)glow(x,y,24,clip(1-Math.abs(f%92-21)/20),'#ff5261');
  if(no>=67&&no<=70){
    for(let j=0;j<8;j++){
      const a=deg*(j*45+f*1.36),r=32*clip((f-44)/40);
      glow(x+r*Math.cos(a),y+r*Math.sin(a),10,clip((f-44)/10),j%2?'#ff8080':'#fff4cc');
    }
    if(no!==67)glow(x,y,24,clip(1-Math.abs((f+1)%30-15)/10)*clip((f-39)/5));
  }
  if(no>=71&&no<=74)for(let j=0;j<8;j++){
    const a=deg*(45*j+f*(j%2?.52:-.48)),r=13*clip((f-64)/55);
    glow(x+r*Math.cos(a),y+r*Math.sin(a),11,clip((f-60)/12),j%2?'#fd4457':'#e1cfff');
  }
  if(no>=75)for(let j=0;j<6;j++){
    const p=caster(no,Math.max(0,f-j*.75));
    glow(p.x,p.y,13,1-j*.14,'#ff696e');
  }
}

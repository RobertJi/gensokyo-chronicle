import {type Ink,random,clip,dot,spline,tau,rad,ease,beam} from '../th12/field.ts';

// Lateral offsets of the bright leading edge at 20 tick intervals.
// The luminous tail follows the same path at a delay.
const bends=[
  [[0,0,0,-4,-11,-16,-21],[0,0,-2,-13,-34,-56,-74],[0,1,3,7,13,19,24]],
  [[0,1,-2,-13,-37,-59,-68],[0,0,-5,-24,-47,-66,-79],[0,-1,0,7,21,39,52]],
  [[0,0,-2,-3,-4,-4,-4],[0,0,-4,5,25,44,53],[0,0,-1,-4,-9,-16,-26]],
  [[0,0,-4,-25,-51,-64,-66],[0,0,-4,2,18,37,49],[0,0,-3,-16,-39,-59,-70]]
];
export function bankiAt(no:number,f:number,d:Uint16Array){
  if(no<23)return {x:96,y:no===12?58:72};
  const period=d[2]*d[3]/100;
  const h=Math.max(0,((f-d[1]/100+period)%period-(no===24?64:59))/(no===24?112:100));
  const i=Math.min(2,Math.floor(h)),q=1-Math.max(0,1-(h-i)*2)**2;
  const at=(k:number)=>d[i+k]*(1-q)+d[i+k+1]*q;
  return {x:at(4),y:at(8)};
}
function fall(ink:Ink,id:number,key:number,t:number,x:number,y:number,bend:number[],v:number,span:number){
  if(t<=0||t>=span+134)return;
  const start=Math.max(0,t-span),end=Math.min(134,t);
  const point=(age:number)=>x+spline(bend,age/20);
  for(let i=0;i<end;i+=4){
    const a=Math.max(start,i),b=Math.min(i+4,end);
    if(a>=b||y+a*v>238)continue;
    const X=point(a);
    ink(id,X,y+a*v,point(b)-X,(b-a)*v,clip((b-a)/3),key+i);
  }
  dot(ink,271,key+155,point(t),y+t*v,0,v,clip(t/5));
}

export function banki(no:number,f:number,ink:Ink,d:Uint16Array){
  if(no>=23)return knight(no,f,ink,d);
  if(no>=19)return clones(no,f,ink,d);
  if(no>=15)return pursuit(no,f,ink,d);
  const L=no===14,rows=L?5:3,step=L?10:15;
  const first=d[0]/128;
  const origin=(w:number,j:number)=>{
    const k=1+3*(rows*(w%3)+j);
    return {x:d[k]/128,y:d[k+1]/128,phase:d[k+2]/10000};
  };
  for(let w=Math.max(0,Math.floor(f/80)-5);80*w<=f;w++){
    const h=f-first-w*80,base=origin(w,0);
    fall(ink,150,20000+w*200,h,base.x,base.y,bends[no-11][w%3],2.26,84);
    for(let j=0;j<rows;j++){
      const age=h-j*step;
      if(age<=0)continue;
      const p=origin(w,j);
      const stop=Math.max(0,age-15),t=Math.max(0,age-(L?50:77));
      const open=1.65*Math.min(15,age)+.825*(1+clip(1-stop/10))*Math.min(10,stop);
      const span=L?30:27;
      const r=open+(L?2.5:1)*(Math.min(t,span)**2/(2*span)+Math.max(0,t-span));
      if(r>276)continue;
      const speed=1.65*clip((25-age)/10)+(L?2.5:1)*clip(t/span);
      const count=10*(no-10)+w;
      for(let i=0;i<count;i++){
        const a=(tau*i+p.phase)/count,c=Math.cos(a),s=Math.sin(a);
        dot(ink,202,1+w*300+j*55+i,p.x+c*r,p.y+s*r,c*Math.max(.01,speed),s*Math.max(.01,speed),clip(age/6));
      }
    }
  }
  const w=Math.max(0,Math.floor((f-first)/80)),age=f-first-w*80;
  const row=Math.min(rows-1,Math.max(-1,Math.floor(age/step)));
  const p=row<0?bankiAt(no,f,d):origin(w,row),next=row===rows-1;
  const q=next?origin(w+1,0):origin(w,row+1);
  const t=row<0?ease(f/first):next?ease((age-row*step)/(80-row*step)):ease(age/step-row);
  const u=q.x-p.x,v=q.y-p.y,b=next?Math.sin(Math.PI*t)*.17:0;
  dot(ink,270,30000,p.x+u*t-v*b,p.y+v*t+u*b,0,0,1);
}

function pursuit(no:number,f:number,ink:Ink,d:Uint16Array){
  const rank=no-15,ways=[8,16,20,24][rank],speed=[3.1,3.1,3.5,5][rank];
  const start=[28,22,27,26][rank],length=[48,48,80,112][rank];
  for(let w=0;w*50.5+start<f;w++){
    const age=f-start-w*50.5,head=age*speed;
    const rear=Math.max(0,head-length-12),front=Math.max(0,head-2);
    if(rear>210)continue;
    for(let j=0;j<ways;j++){
      const a=w*74.25*rad+j*tau/ways,c=Math.cos(a),s=Math.sin(a);
      const key=w*60+2*j+1;
      if(front>rear)beam(ink,140,key,96+c*rear,72+s*rear,a,front-rear,clip((front-rear)/18));
      dot(ink,272,key+1,96+c*head,72+s*head,speed*c,speed*s,clip(age/4));
    }
  }
  const n=d[0],end=(n-1)*15,period=end+70;
  const xs=Array.from(d.subarray(1,n+1)),ys=Array.from(d.subarray(n+1,2*n+1));
  const position=(t:number)=>{
    const phase=t%period;
    if(phase<=end)return {x:spline(xs,phase/15),y:spline(ys,phase/15)};
    const q=ease((phase-end)/70),bend=Math.sin(q*Math.PI);
    return {x:xs[n-1]*(1-q)+q*xs[0]+(no===16?41:-36)*bend,y:ys[n-1]*(1-q)+ys[0]*q};
  };
  for(let i=0;i*3<f;i++){
    const age=i*3,from=Math.max(age,f-98),to=Math.min(age+3,f);
    if(to<=from)continue;
    const p=position(from),q=position(to);
    ink(150,p.x,p.y,q.x-p.x,q.y-p.y,clip((to-from)/3),5000+i);
  }
  const h=position(f);
  dot(ink,270,8000,h.x,h.y,0,0,1);
}

// 红针瞄准的位置，由各个头射出的方向交汇反推。
const marks=[
  [[98,188],[97,194],[97,194],[96,194]],[[27,192],[90,209],[159,179],[66,196]],
  [[98,215],[65,217],[97,217],[133,215]],[[71,204],[121,210],[79,210],[118,217]],
];
const nightMarks=[[92,139,103,105,113,92,68,93,102],[85,62,50,79,91,74,60,85,108],
  [96,92,70,96,101,72,45,60,90],[90,86,76,97,110,86,76,66,89]];
export function bankiSight(no:number,f:number,d:Uint16Array){
  const knight=no>=23;
  const t=knight?(f-d[0]/100-(no<25?39:28))/60:(f-d[0])/50.5;
  const i=Math.floor(t),q=ease((t-i-.35)/.5);
  const at=(j:number)=>knight?[nightMarks[no-23][(j+9)%9],208]:marks[no-19][(j+4)%4];
  const a=at(i),b=at(i+1);
  return {x:a[0]+(b[0]-a[0])*q,y:a[1]+(b[1]-a[1])*q};
}
function twin(ink:Ink,key:number,x:number,y:number,a:number,t:number,length=57,speed=3){
  if(t<=0||t*speed>length+315)return;
  const c=Math.cos(a),s=Math.sin(a),distance=t*speed,back=Math.max(0,distance-length);
  for(const sign of [-1,1]){
    const X=x-sign*4*s,Y=y+sign*4*c,k=key+(sign+1);
    beam(ink,140,k,X+c*back,Y+s*back,a,distance-back,clip(t/4));
    dot(ink,272,k+1,X+c*distance,Y+s*distance,c*speed,s*speed,clip(t/4));
  }
}

function clones(no:number,f:number,ink:Ink,d:Uint16Array){
  const start=d[0],step=50.5,n=3+2*(no-19),rise=ease((f-6)/(start-6));
  for(let i=0;i<n;i++){
    const k=1+66*i,x=d[k],y=d[k+1];
    dot(ink,270,5000+i,96+(x-96)*rise,52+(y-52)*rise,0,0,i===0?1:clip(f/6));
    for(let w=0;w*step+start-3<f;w++)
      twin(ink,1+w*40+i*4,x,y,d[k+2+w%4]/10000,f-w*step-start+.7);
    // 小弹每 177 帧洒一次，和红针不同拍：先朝上慢慢散开，再转头落下。
    const extra=[0,3,6,7][no-19];
    for(let w=0;w*177+start+9<f;w++){
      const t=f-w*177-start-9;
      if(t>480)continue;
      const b0=Math.min(t,60)**2/120+Math.max(0,t-60),a=t-b0,r=clip(t/60);
      for(let j=0;j<15+extra;j++){
        // 录像里叠在一起数不清的几颗，取两颗已测弹的中间值。
        const l=k+6+4*(j%15),q=k+6+4*((j+4)%15),mix=j<15?0:.5;
        const at=(n:number)=>(d[l+n]*(1-mix)+d[q+n]*mix)/10000-2;
        const pace=.7+.55*random(i*31+j*7+w),b=b0*pace,u=at(0),v=at(1),m=at(2),h=at(3);
        dot(ink,206,8000+w*250+i*25+j,x+a*u+b*m,y+a*v+b*h,u+r*(m*pace-u),v+r*(h*pace-v),clip(t/4)*clip((480-t)/10));
      }
    }
  }
}

function triangle(t:number){
  // Round the changes of direction into the pauses at the corners.
  function leg(start:number){
    const v=clip((t-start)/60),a=Math.min(v,1-v),b=.065;
    const w=(a<b?a*a/(2*b):a-b/2)/(1-b);
    return v<.5?w:1-w;
  }
  const l=leg(14),r=leg(104),top=leg(194);
  return {x:96-80*l+160*r-80*top,y:48+80*(l-top)};
}
function knight(no:number,f:number,ink:Ink,d:Uint16Array){
  const start=d[1]/100,step=d[2]/100,count=d[3],speed=no<25?1:no===25?1.5:2;
  const rank=no-23,h=f-d[0]/100;
  const pos=triangle(Math.max(0,h)%270);
  dot(ink,270,80000,pos.x,pos.y,0,0,1);
  for(let i=0;i*60<h;i++){
    const birth=(no<25?39:28)+60*i;
    const X=nightMarks[rank][i%9];
    for(let m=0;m<(no===23?1:3);m++){
      const t=birth+m*12.5,age=h-t;
      if(age<0||age>100)continue;
      const p=triangle(t%270),angle=Math.atan2(208-p.y,X-p.x),key=90000+60*i+16*m;
      if(no<25)twin(ink,key,p.x,p.y,angle,age);
      else for(let s=-1;s<=1;s++){
        const a=angle+s*.144,c=Math.cos(a),v=Math.sin(a),head=3.45*age,back=Math.max(0,head-61);
        beam(ink,140,key+2*s+2,p.x+c*back,p.y+v*back,a,head-back,clip(age/4));
        dot(ink,272,key+2*s+3,p.x+c*head,p.y+v*head,c*3.45,v*3.45,clip(age/4));
      }
    }
  }
  for(let j=Math.max(0,Math.floor((f-start-300)/step));start+j*step<f;j++){
    const k=12+(j%count)*22,age=f-start-j*step;
    const a=(22.5*(j%count)-3.6)*rad,c=Math.cos(a),s=Math.sin(a);
    const x=d[k]/128,y=d[k+1]/128;
    const leading=age*speed,trailing=Math.max(0,leading-60);
    if(trailing>=228)continue;
    // 实机的光线弯得很匀，只取已测偏移的总量，按抛物线弯过去。
    const swing=Math.max(-34,Math.min(34,d[k+11]/10-80))/12100;
    const lateral=(r:number)=>swing*r*r;
    const key=1+j*64;
    for(let i=Math.floor(trailing/6);6*i<Math.min(228,leading);i++){
      const l=Math.max(trailing,i*6),r=Math.min(leading,(i+1)*6);
      if(r<=l)continue;
      const b=lateral(l),e=lateral(r)-b;
      ink(151,x+(16+l)*c-s*b,y+(16+l)*s+c*b,(r-l)*c-s*e,(r-l)*s+c*e,clip((r-l)/(speed*3)),key+i);
    }
    const tip=(r:number,id:number,m:number,alpha:number)=>{
      const b=lateral(r);
      dot(ink,id,key+m,x+(16+r)*c-s*b,y+(16+r)*s+c*b,c*speed,s*speed,alpha);
    };
    if(leading<228)tip(leading,271,40,clip(age/4));
    if(trailing>0)tip(trailing,273,41,clip((leading-60)/6));
  }
}

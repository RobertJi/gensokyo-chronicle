import {type Ink,beam,clip,dot,ease,rad,random,ray,tau} from './field.ts';

const charges=[
  [0,96,31],[68,96,31],[103,175,34],[205,175,34],[239,175,111],
  [350,175,111],[391,161,202],[465,161,202],[501,43,206],
  [561,43,206],[612,28,51],[699,28,51],[745,174,33],[798,174,33],[841,173,135]
];
const origins=[[96.3,95.7],[86.4,97.2],[94.3,99.7],[103.3,96.3],[94.3,91.7],[84.4,91.6],[76,92],[85,96],[95,96]];
export function nueAt(n:number,f:number){
  if(n===108){
    const i=Math.floor(f/110),p=ease((f-i*110-69)/34);
    const [x,y]=origins[i],[tx,ty]=origins[i+1]??origins[i];
    return {x:x+p*(tx-x),y:y+p*(ty-y)};
  }
  if(n===110){
    let i=1;
    while(i<charges.length-1&&charges[i][0]<f)i++;
    const [s,x,y]=charges[i-1],[t,tx,ty]=charges[i];
    const p=ease((f-s)/(t-s));
    return {x:x+p*(tx-x),y:y+p*(ty-y)};
  }
  if(n===109||n===111||n===113){
    const interval=n===109?190:n===111?120:156;
    const xs=n===109?[96,47,95,56,100,59]:n===111?[96,56,124,85,39,75,136,101]:[96,96,96,96,96,96,96];
    const j=Math.floor(f/interval)%xs.length,s=ease((f/interval%1-.68)/.3);
    return {x:xs[j]+((xs[j+1]??96)-xs[j])*s,y:n===113?54:61};
  }
  if(n===104)return {x:96,y:64};
  return {x:96,y:96};
}
export function fog(n:number,f:number){
  if(n===104){
    const t=f%119;
    const onset=t<61?t+25:t-94;
    return {x:96,y:64,r:81*ease(onset/44)*(t<61?ease((61-t)/18):1)};
  }
  const p=nueAt(n,f);
  let r=0;
  for(let i=0;i<charges.length-1;i+=2){
    const t=f-charges[i][0]+(i===0?0:9);
    const end=charges[i+1][0]+32;
    r=Math.max(r,80*ease(t/29)*ease((end-f)/38));
  }
  return {...p,r};
}

function cloud(f:number,ink:Ink){
  for(let i=0;i<7;i++){
    const t=f-i*119;
    if(t<0||t>229)continue;
    for(let j=0;j<16;j++){
      const q=j*tau/16+.11*Math.sin(i*3.9);
      const x=96+63*Math.cos(q),y=64+63*Math.sin(q);
      for(let l=-1;l<=1;l++){
        const age=t-38-(j%3)*1.8;
        const a=Math.PI*.5+l*.76+.038*Math.cos(q+i);
        const head=3.55*Math.max(0,age),tail=Math.max(0,head-69);
        const alpha=clip(age/4)*clip((120-age)/12);
        beam(ink,143,50002+i*500+j*3+l,x+Math.cos(a)*tail,y+Math.sin(a)*tail,a,head-tail,alpha);
      }
    }
    for(let j=0;j<96;j++){
      const k=55001+i*100+j;
      const age=t-48-29*random(k);
      if(age<0)continue;
      const a=j*tau/96+i*.38,dx=Math.cos(a),dy=Math.sin(a);
      const r=71+age*.61;
      dot(ink,18,k,96+r*dx,64+r*dy+.0102*age*age,.61*dx,.61*dy+.0204*age,
        clip(age/6)*clip((229-t)/12));
    }
  }
}

function invasion(f:number,ink:Ink){
  for(let w=0;w<5;w++){
    const t=f-200*w;
    if(t<0||t>236)continue;
    for(let j=0;j<8;j++){
      const a=(j+.5)*tau/8+w*.21;
      const u=Math.cos(a),v=Math.sin(a),r=10+t*1.26;
      const life=[95,109,81,115,128,91,119,124][(w+j)%8];
      const k=50001+w*1100+j*110;
      dot(ink,205,k,96+r*u,96+r*v,u,v,clip(t/9)*clip((life-t)/10));
      for(let i=0;i<14;i++){
        const birth=12+i*6.3;
        if(birth>life)break;
        const x=96+(10+birth*1.26)*u,y=96+(10+birth*1.26)*v;
        const a=Math.atan2(203-y,96-x+42*Math.sin(w+birth*.037))+(random(k+i*3)-.5)*.34;
        const age=t-birth;
        if(age<=0)continue;
        if(i%2){
          // Every other one only drifts away from where it was dropped.
          const h=(j+.5)*tau/8+w*.21+(random(k+i)-.5)*1.1,s=.62*(age-18*(1-Math.exp(-age/18)));
          dot(ink,5,k+i+1,x+Math.cos(h)*s,y+Math.sin(h)*s,Math.cos(h),Math.sin(h),clip(age/6)*clip((236-t)/14));
          continue;
        }
        const flight=.5*(age-23+Math.hypot(age-23,6)),pause=age-flight;
        const r=1.87*flight+.004*flight*flight;
        const x0=x+v*pause*.57,y0=y-u*pause*.57;
        dot(ink,5,k+i+1,x0+Math.cos(a)*r,y0+Math.sin(a)*r,Math.cos(a),Math.sin(a),
          clip(age/6)*clip((202-t)/8));
      }
    }
  }
}

// Each green pair shares a bearing until one blade folds back inwards.
export function curl(u:number,v:number,back:boolean,p:number){
  const bend=back?.9:1;
  const x=(p-.5)*28,y=bend*4.6*Math.sin((p-.5)*Math.PI*1.55);
  return [x*u-y*v,x*v+y*u];
}
function serpent(f:number,ink:Ink){
  for(let w=0;w<10;w++){
    const t=f-w*94;
    if(t<0||t>157)continue;
    for(let j=0;j<64;j++){
      const back=!!(j%2);
      const a=(j*tau/64+.06*w)*(w%2?-1:1);
      const h=t-48;
      const soft=(s:number)=>(s+Math.hypot(s,4))*.5;
      const r=2.15*(t-7)-(back?4.3*(soft(h)-soft(h-20)):0);
      const q=a+(w%2?-1:1)*(.42*ease(t/47)+.22*ease(h/26));
      const u=Math.cos(q),v=Math.sin(q),alpha=clip((t-6)/6)*clip((157-t)/10);
      if(alpha>0)ink(back?166:165,96+r*u,96+r*v,u,v,alpha,50001+w*100+j);
    }
  }
}

const orbits=[[1.02,.8,.8,-75],[1.03,4,.8,-31],[.98,8,.79,12],[.92,9,.81,51],[.9,8,.99,85],[.93,4,1.01,128],[.99,-1,1.03,-185],[1.03,-2,.88,-128],[.96,6,-.58,122],[1.05,0,-.82,175],[1.06,-3,-.86,-136],[.98,-1,-.96,-80],[.95,1,-1.02,-28],[.93,5,-1.02,18],[.95,7,-.93,56],[.83,10,-.9,94]];
function azure(f:number,ink:Ink,data:Uint16Array){
  for(let w=0;w<2;w++){
    const phase=f-480*w;
    for(let j=0;j<orbits.length;j++){
      const age=phase-30*j+9;
      if(age<0||age>=146)continue;
      const [speed,r0,turn,off]=orbits[j],r=speed*age+r0;
      const angle=rad*(off+turn*age);
      const u=Math.cos(angle),v=Math.sin(angle);
      dot(ink,206,50001+32*w+j,96+r*u,96+r*v,u,v,clip(age/9)*clip((146-age)/13));
    }
    for(let i=0;i<data.length;i+=4){
      if(data[i]>=480)break;
      const age=phase-data[i]+9;
      if(age<0)break;
      if(age>=98)continue;
      const x=(data[i+1]-12000)/64,y=(data[i+2]-12000)/64;
      const a=data[i+3]*rad/128,head=3.25*age+12,tail=Math.max(0,head-63);
      beam(ink,149,53001+w*4000+i,x+Math.cos(a)*tail,y+Math.sin(a)*tail,a,
        head-tail,clip(age/5)*clip((98-age)/8));
    }
  }
}

function chimera(f:number,ink:Ink){
  // A pulse advances one annulus per cycle, keeping its launch centre.
  // Adjacent rows follow opposite chords across three half-gaps.
  const w=Math.floor(f/110),p=f-w*110;
  const progress=clip((p-15.5)/90);
  const h=progress<.5?2*progress**2:1-2*(1-progress)**2;
  const beads=clip((p-(w?13:9))/6)*clip((110-p)/5);
  for(let band=0;band<=Math.min(w,2);band++){
    const [x,y]=origins[w-band];
    const start=band===0?1:band===1?9:19,end=band===0?8:band===1?18:25;
    for(let j=0;j<16;j++){
      const base=j*tau/16+(band===1?0:Math.PI/16);
      const u=Math.cos(base),v=Math.sin(base);
      if(beads>0)for(let i=start;i<=end;i++){
        const k=51001+w*800+40*j+i;
        const a=base+3*Math.PI/16*(i%2===band%2?1:-1);
        const du=Math.cos(a)-u,dv=Math.sin(a)-v,r=i*6.89;
        dot(ink,0,k,x+r*(u+h*du),y+r*(v+h*dv),du,dv,beads);
      }
    }
  }
  for(let pass=w;pass<=w+1;pass++){
    const age=f-pass*110;
    if(age< -5||age>20)continue;
    const a=clip((age+5)/6)*clip((20-age)/6);
    for(let band=0;band<=Math.min(pass,3);band++){
      const [x,y]=origins[pass-band];
      const tail=Math.max(0,62*band-62+(age+1)*3.55),head=62*band+(age+1)*3.55;
      if(head<=tail)continue;
      for(let j=0;j<16;j++){
        const angle=j*tau/16+(band%2?0:Math.PI/16);
        beam(ink,149,64001+pass*100+band*20+j,x+tail*Math.cos(angle),y+tail*Math.sin(angle),
          angle,head-tail,a*clip((head-tail)/15));
      }
    }
  }
}
function green(f:number,ink:Ink){
  for(let w=0;w<5;w++){
    const t=f-w*190;
    if(t<0||t>266)continue;
    for(let j=0;j<7;j++){
      const k=51001+w*1000+j*100,x=6+j*30;
      const gone=[5,2,3,1,4][w]===j;
      const life=gone?99:140;
      const alpha=clip(t/7)*clip((life-t)/8);
      dot(ink,207,k,96+(x-96)*ease(t/21),23,0,0,alpha);
      const warn=.22*ease((t-17)/6);
      const bright=ease((t-52)/11);
      beam(ink,152,k+1,x,23,Math.PI*.5,218,Math.max(warn,bright)*clip((life-t)/12));
      for(let i=0;i<4;i++){
        const age=t-58-16*i;
        if(age<0||age>74||t>158)continue;
        const y=23+age*3.73;
        inkLoop(ink,k+2+i,x,y,age,t);
      }
      for(let i=0;i<22;i++){
        const age=t-13-i*6;
        if(age<0)continue;
        const a=rad*(90+Math.sin(j*.92+w+i*.32)*(i>15?65:42));
        ray(ink,12,k+21+i,x,24,a,2.41,age);
      }
    }
  }
}
function inkLoop(ink:Ink,k:number,x:number,y:number,age:number,t:number){
  const a=clip(Math.min(age/6,(74-age)/8,(158-t)/10));
  if(a)ink(167,x,y,9,16,a,k);
}
function darkness(f:number,ink:Ink){
  for(let j=0;j<charges.length;j+=2){
    const [s,x,y]=charges[j];
    const t=f-s;
    if(t<0||t>241)continue;
    for(let i=0;i<150;i++){
      const k=50001+j*200+i;
      const a=random(k)*tau,age=t-40-39*random(k+222);
      if(age<0)continue;
      const v=1.62+1.43*random(k+555);
      dot(ink,0,k,x+Math.cos(a)*age*v,y+Math.sin(a)*age*v,Math.cos(a)*v,Math.sin(a)*v,
        clip(age/12)*clip((240-t)/12));
    }
  }
}
const drops=[[61,27,130],[55,158,164],[58,42,121],[137,130,39],[70,51,139],[105,34,144]];
function rainbow(f:number,ink:Ink){
  for(let w=0;w<8;w++)for(let j=0;j<3;j++){
    const x=drops[w%drops.length][j],age=f-w*114+20-13*j;
    if(age<0||age>290)continue;
    const key=51001+w*1200+j*370;
    const fall=(t:number)=>12+t*1.57+2.46*.5*(t-41+Math.hypot(t-41,6));
    dot(ink,205+(w+j)%3,key,x,fall(age),0,1,clip(age/8));
    for(let i=0;i<41;i++){
      const t=i*1.85,s=age-t;
      if(s<0)break;
      // The two streams cross behind each descending saucer, remain
      // together for a moment, then break outward into the previous row.
      const a=t*.106-.54;
      const distance=Math.max(0,s-22);
      const r=1.2*(distance<10?distance*distance/20:distance-5);
      for(let l=0;l<2;l++){
        const sign=l?1:-1;
        const u=sign*Math.sin(a),v=Math.cos(a);
        const life=230;
        dot(ink,13,key+1+2*i+l,x+sign*15*Math.cos(a)+u*r,fall(t)-16+v*r,
          u,v,clip(s/6)*clip((life-s)/16)*clip((290-age)/14));
      }
    }
  }
}

function nightmare(f:number,ink:Ink){
  // Keep the first two complete divisions, then show horizontal
  // divisions and the grid without waiting for the full survival timer.
  const w=Math.floor(f/130),p=f-w*130;
  const light=1-ease((p-27)/9)+ease((p-110)/12);
  const beads=clip((p-20)/10)*clip((122-p)/10);
  const offset=19*(ease((p-37)/36)-ease((p-73)/36));
  for(let axis=0;axis<2;axis++){
    if(w<4&&axis!==(w<2?0:1))continue;
    const count=axis?7:6;
    for(let j=0;j<count;j++){
      const q=1+38*j;
      const k=50001+w*2400+axis*1050+j*140;
      const shift=axis===0&&w===1?ease((130-p)/8):1;
      const appear=(axis===1&&w===2||axis===0&&w===4)?ease(p/8):1;
      beam(ink,155,89001+axis*10+j,axis?0:q,axis?q:0,axis?0:Math.PI*.5,224,light*shift*appear);
      for(let i=0;i<35;i++){
        const u=q+(i%2?1:-1)*offset,v=2+i*6.5+3*Math.sin(p*.074+j);
        dot(ink,5,k+1+i,axis?v:u,axis?u:v,0,0,beads);
      }
    }
  }
  if(w>=1&&w<4){
    for(let i=0;i<(w===3?3:2);i++){
      const age=p-9-i*52;
      const y=-67+age*5.16;
      const x=[132,60,98][(w+i+2)%3];
      const a=clip(age/6)*clip((129-p)/7);
      // The rounded tips extend 41.5 grid units past the centre.
      if(a>0)ink(208,w===1?x:y,w===1?y:x,w===1?0:1,w===1?1:0,a,87001+w*5+i);
    }
  }
}

// Launches and phase clears in the reference's 30 Hz clock. Later fans
// start while the previous rain is still falling.
const finalHit=1291;
const bowFans=[
  [-4,354,2.8],[156,354,2.8],
  [368,685,2.8],[528,685,2.8],
  [701,1061,2.6],[826,1061,2.6],[951,1061,2.6],
  [1071,finalHit,2],[1162,finalHit,2],[1253,finalHit,2]
];
function bow(frame:number,ink:Ink,data:Uint16Array){
  // Ease into half speed over four frames at the final hit.
  const elapsed=frame-finalHit,slow=clip((elapsed+2)/4);
  const f=frame-slow*slow-Math.max(0,elapsed-2)*.5;
  // The last cancellation spreads from the centre, reaching the
  // corners later. Use the unscaled clock for this expanding front.
  const clear=(x:number,y:number)=>elapsed<=0?1:
    Math.min(clip((Math.hypot(x-96,y-54)+22-3.2*elapsed)/22),clip((1348-frame)/8));
  for(let w=0;w<bowFans.length;w++){
    const [start,stop,step]=bowFans[w],t=f-start;
    if(t<0||t>step*27+49||f>=stop+6)continue;
    for(let j=0;j<28;j++){
      const age=t-step*j;
      if(age<0||age>=49||start+step*j>=stop)continue;
      for(let l=0;l<2;l++){
        const a=rad*(-90+(l?1:-1)*(7+3.45*j));
        const u=Math.cos(a),v=Math.sin(a),head=age*5.3,tail=Math.max(0,head-65);
        beam(ink,146,50001+w*56+2*j+l,96+(24+tail)*u,54+(24+tail)*v,a,head-tail,
          clip(Math.min(age/4,(49-age)/9,(stop+6-f)/6)));
      }
    }
  }
  // One record per descending ray (scripts/th12/bow.py). The same split
  // instant ends the ray and releases all its white drops along its axis.
  for(let p=0;p<data.length;){
    const key=p+1,turn=data[p]/2,stop=data[p+1],x=data[p+2]/2,a=data[p+3]*rad,n=data[p+4];
    const velocity=p+5,age=f-turn;
    p=velocity+2*n;
    const fade=stop===finalHit?1:clip((stop+6-f)/6);
    if(age< -38||!fade)continue;
    const u=Math.cos(a),v=Math.sin(a);
    const split=turn<stop;
    if(age<1||!split){
      const dt=Math.min(0,age);
      const head=(n===6?141:104)+6*(split?dt:age)+(n===6?.05:.085)*dt*dt;
      const tail=Math.max(0,head-(n===6?80:45));
      const mid=(head+tail)/2;
      if(head*v>16)beam(ink,146,key,x+tail*u,-16+tail*v,a,head-tail,
        Math.min(fade,clear(x+mid*u,-16+mid*v),split?clip((1-age)/3):1));
    }
    if(age<=-1.5||!split)continue;
    for(let j=0;j<n;j++){
      const d=40+j*(n===3?30:20);
      const vx=(data[velocity+2*j]-32768)/4096,vy=(data[velocity+2*j+1]-32768)/4096;
      const px=x+d*u+vx*age,py=-16+d*v+vy*age;
      dot(ink,18,key+1+j,px,py,vx,vy,Math.min(fade,clear(px,py),(age+1.5)/3));
    }
  }
}

export function extra(n:number,f:number,ink:Ink,data:Uint16Array){
  switch(n){
    case 104:return cloud(f,ink);
    case 105:return invasion(f,ink);
    case 106:return serpent(f,ink);
    case 107:return azure(f,ink,data);
    case 108:return chimera(f,ink);
    case 109:return green(f,ink);
    case 110:return darkness(f,ink);
    case 111:return rainbow(f,ink);
    case 112:return nightmare(f,ink);
    case 113:return bow(f,ink,data);
  }
  throw Error('Unknown Extra card '+n);
}

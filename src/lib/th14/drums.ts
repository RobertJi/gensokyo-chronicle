import {surge,cloud} from './thunder.ts';
import {type Ink,clip,dot,ease,rad,tau} from '../th12/field.ts';

export function raikoAt(no:number,f:number,d:Uint16Array){
  if(no===115||no===118)return cloud(no,f);
  if(no===114){
    const p=(Math.max(f-5,0)/45)%7,i=Math.floor(p),j=(i+1)%7,t=ease(p-i);
    return {x:(d[143*i]*(1-t)+d[143*j]*t)/100,y:(d[143*i+1]*(1-t)+d[143*j+1]*t)/100};
  }
  if(no===116){
    let x=96;
    for(let i=0;i<runs.length;i++){
      const u=f-runs[i];
      if(u<0)break;
      const sign=i%2?-1:1;
      x+=(96+94*sign-x)*ease(u/26);
      x-=sign*66*ease((u-26)/32);
    }
    return {x,y:86+26*ease(f/23)};
  }
  if(no===117)return {x:92.5+3.5*Math.cos(Math.PI*f/150),y:70};
  if(no===120){
    let i=0;
    while(i+1<d.length/14&&downbeat(i+1)<=f)i++;
    const j=Math.min(i+1,d.length/14-1);
    const q=ease((f-downbeat(j)+20)/20);
    return {x:(d[14*i]*(1-q)+d[14*j]*q)/100,y:(d[14*i+1]*(1-q)+d[14*j+1]*q)/100};
  }
  return {x:96,y:64};
}
export function raiko(no:number,f:number,ink:Ink,d:Uint16Array){
  if(no===111)return drums(f,ink,d);
  if(no===112)return haunt(f,ink,d);
  if(no===113)return triple(f,ink,d);
  if(no===114)return percussion(f,ink,d);
  if(no===115||no===118)return surge(no,f,ink,d);
  if(no===116)return sticks(f,ink,d);
  if(no===117)return rockets(f,ink,d);
  if(no===119)return lady(f,ink,d);
  if(no===120)return pristine(f,ink,d);
  throw Error('Unknown rhythm '+no);
}

// Each spoke separates into five nested arrowheads. The two sides
// trail the tip, with increasing separation along the spoke.
function burst(f:number,ink:Ink,key:number,h:number,x:number,y:number,theta:number){
  const t=f-h;
  if(t<=0||t>308)return;
  const spread=.004*Math.max(0,t-27)**2;
  for(let layer=0;layer<5;layer++){
    const r=t+spread*layer;
    if(r>314)break;
    for(let k=-2;k<=2;k++){
      const radius=r-9.15*Math.abs(k)*ease(t/56);
      for(let i=0;i<11;i++){
        const a=theta+tau*i/11+k*2*rad,c=Math.cos(a),s=Math.sin(a);
        const v=1+.008*Math.max(0,t-27)*layer;
        dot(ink,255,key+60*layer+11*(k+2)+i,x+radius*c,y+radius*s,v*c,v*s,clip(t/5));
      }
    }
  }
}

function drums(f:number,ink:Ink,d:Uint16Array){
  for(let i=0;i<12;i++){
    const phase=i%2,bar=Math.floor(i/2)*155,origin=17+bar+phase*61.7;
    const skull=[4,6,6,2,5,3,2,4][i%8];
    if(f-origin< -45)break;
    if(f-origin>382)continue;
    const center=i<2?d[1+4*i]/100:96+2.7*Math.sin(i*3.93);
    for(let j=0;j<=8;j++){
      const key=1+4000*i+j*320;
      const x=center+(j-4)*24;
      const start=origin+2.5*(j-4)*(1-2*phase);
      const age=f-start;
      const hit=j===(i<2?4:[3,5,5,3][i%4])||i===2&&j===4;
      let h=start+(hit?62:89),bx=x,by=hit?118:201;
      let angle=(10+5*i+j*1.73)*rad;
      if(i<2&&(j===skull||hit)){
        const k=j===4?4*i:8;
        h=d[k]/100;bx=d[k+1]/100;by=d[k+2]/100;
        angle=(d[k+3]/100-30)*rad;
      }
      if((hit||j===skull)&&age>0)burst(f,ink,key+1,h,bx,by,angle);
      const y=age<0?age:age<60?age*(1+age/60):120+3*(age-60);
      const alpha=clip((age+26)/5)*((hit||j===skull)?clip((h-f)/4):1);
      dot(ink,j===skull?254:253,key,x,y,0,1+2*clip(age/60),alpha);
    }
  }
}

function haunt(f:number,ink:Ink,d:Uint16Array){
  for(let w=0;w<3;w++){
    const now=f-w*342;
    if(now<=0)break;
    for(let i=0;i<d.length;i+=4){
      const edge=d[i],start=d[i+3],hit=d[i+1]/100,q=d[i+2]/100;
      const key=1+w*2000+i*10,age=now-hit;
      if(now<start||age>338)continue;
      const x=[q,192,192-q,0][edge],y=[0,q,224,224-q][edge];
      const u=[0,-1,0,1][edge],v=[1,0,-1,0][edge];
      const h=clip((now-start)/(hit-start));
      dot(ink,256,key,96+(x-96)*h,64+(y-64)*h,(x-96)/(hit-start),(y-64)/(hit-start),
        clip(Math.min(now-start,hit-now)/4));
      if(age<=0)continue;
      for(const side of [-1,1]){
        const dx=(u+v*side)*Math.SQRT1_2,dy=(v-u*side)*Math.SQRT1_2;
        dot(ink,257,key+2+side,x+dx*age,y+dy*age,dx,dy,clip(age/4));
      }
      for(let layer=0;layer<5;layer++){
        const g=Math.max(0,age-1.28);
        const cap=layer===4?50.8:60;
        const extra=Math.max(0,g-cap);
        const dist=age+layer*(g*g-extra*extra)/60;
        if(dist>267)continue;
        const rate=1+layer*Math.min(g,cap)/30;
        for(let k=-2;k<=2;k++){
          const r=dist-4.58*Math.abs(k);
          const a=k*rad,dx=u*Math.cos(a)+v*Math.sin(a),dy=v*Math.cos(a)-u*Math.sin(a);
          dot(ink,255,key+8+5*layer+k,x+r*dx,y+r*dy,dx*rate,dy*rate,clip(age/4));
        }
      }
    }
  }
}

function triple(f:number,ink:Ink,d:Uint16Array){
  const elapsed=f-61.8;
  const beatTime=elapsed>3?elapsed:Math.max(0,elapsed+3)**2/12;
  const swing=Math.sin(beatTime*rad);
  const arrival=1-(1-clip(f/57))**2;
  const theta=(60-.75*beatTime)*rad;
  for(let k=0;k<3;k++){
    const a=[theta,Math.PI/2,Math.PI-theta][k];
    const x=96+(k-1)*89.4*arrival-(k===1?80:8)*swing;
    dot(ink,259,1+k,x,64+(k===1?32:64)*arrival,Math.cos(a),Math.sin(a),clip(f/5));
  }
  for(let j=0;j<d.length;j+=3){
    const k=d[j]%3,beat=Math.floor(d[j]/3);
    // Side axes coincide every six beats. Keep the travelling drum
    // on its separate 360 tick cycle when extending the observation.
    for(let i=beat;i<=20;i+=6){
      if(i!==beat&&i<10)continue;
      if(beat<4&&i!==beat)break;
      const age=elapsed-40*i;
      if(age<=0)break;
      if(age>320)continue;
      const x=96+(k-1)*89.4-(k===1?80:8)*Math.sin(i*40*rad);
      const u=d[j+1]/5000-5,v=d[j+2]/5000-5;
      dot(ink,258,10+3000*i+j,x+age*u,(k===1?96:128)+age*v,u,v,clip(age/4));
    }
  }
}

function percussion(f:number,ink:Ink,d:Uint16Array){
  for(let i=0;i<19;i++){
    const j=i%7,p=143*j;
    const age=f-5.24-45*i;
    if(age<=0)break;
    if(age>415)continue;
    const delta=f-(89.5+120*Math.floor((5+45*i+30)/120));
    const x=d[p]/100,y=d[p+1]/100;
    const extra=delta>1?delta:Math.max(0,delta+1)**2/4;
    for(let b=0;b<140;b++){
      const a=(d[p+2]/1000-3)*rad+b*tau/140;
      const gain=d[p+3+b]/1000-1,r=age+gain*extra;
      const c=Math.cos(a),s=Math.sin(a),v=1+clip((delta+1)/2)*gain;
      dot(ink,260,1+i*140+b,x+c*r,y+s*r,c*v,s*v,clip(age/7));
    }
  }
}

const runs=[0,140,280,410,536,654,768];
function sticks(f:number,ink:Ink,d:Uint16Array){
  for(let i=0;i<runs.length;i++){
    const phase=i%2,edge=phase?0:192,side=phase?1:-1;
    const clock=f-runs[i]+phase*140;
    for(let k=0;k<31;k++){
      const j=10*(k+31*phase),age=clock-d[j]/10;
      if(age< -6||age>455)continue;
      const key=1+i*200+k*4;
      const y=(k+1)*7;
      if(age>0){
        const dist=d[j+1]-50,g=d[j+2]/1e5,stop=d[j+3];
        const h=clip(1-age/stop),u=Math.max(age-stop,0);
        const r=dist*(1-h*h)+g*u*u;
        dot(ink,261,key,edge+side*r,y,side*(dist*2*h/stop+2*g*u),0,clip(age/4));
      }
      for(let s=0;s<2;s++){
        const p=j+4+s*3;
        if(!d[p+2])continue;
        const u=age-d[p+1]+6;
        if(u<=0)continue;
        const a=d[p]/1000-2,b=side*Math.cos(a),c=Math.sin(a);
        const r=.00625*u*u,v=.0125*u;
        dot(ink,262,key+1+s,edge+b*r,y+c*r,b*v,c*v,clip(u/5));
      }
    }
  }
}

function drop(t:number,ramp:number){
  return t>=ramp?t:Math.max(0,t+ramp)**2/(4*ramp);
}
function rockets(f:number,ink:Ink,d:Uint16Array){
  for(let w=0;w<6;w++){
    const phase=w%2,clock=f-w*150;
    const center=phase?89:96;
    const key=1+4000*w;
    if(clock< -15)continue;
    if(clock<192){
      for(let j=0;j<10;j++){
        const theta=(phase?-1:1)*(j*20-90)*rad;
        const x=center+90*Math.sin(theta);
        const y=72-90*Math.cos(theta);
        const h=[78,86,89.3,94,99,103.6,108.4,113.5,118,124][j];
        const t=clock-h,age=clock-j*6;
        if(age<=0||t>78)continue;
        const u=ease(age/47),q=drop(t,5);
        const px=center+(x-center)*u,py=72+(y-72)*u+7.93*q;
        const length=Math.min(259,7.93*q);
        if(length>0&&py-length<244)ink(153,px,py,0,-length,clip(q/4),key+100+j);
        dot(ink,259,key+j,px,py,Math.sin(theta*(1-ease((t+27)/21))),Math.cos(theta*(1-ease((t+27)/21))),clip(age/5));
      }
    }
    for(let b=0;b<2;b++){
      const p=b?5+d[4]*4:0;
      const k=key+200+b*1500;
      const now=clock-b*30;
      if(now<109)continue;
      const x0=b?34:146,sign=phase?-1:1,mirror=(x:number)=>center+sign*(x-96);
      const x=mirror(d[p+1]/100),y=d[p+2]/100;
      const h=d[p]/100,age=clock-h;
      const t=now-190;
      const takeoff=ease((now-111)/42);
      const fall=(drop(t,4)-drop(t-23,4))/23;
      const left=center+(mirror(x0)-center)*takeoff;
      const baseY=65-23*takeoff;
      const px=left+(x-left)*fall,py=baseY+(y-baseY)*fall;
      if(age<0){
        const a=clip((now-111)/6)*clip(-age/5);
        const flame=clip((t+1)/6)*clip((36-t)/7);
        if(flame>0)ink(154,px,py,(left-px)*1.22,(baseY-py)*1.22,flame,k+1);
        dot(ink,254,k,px,py,0,1,a);
      }
      burst(f,ink,k+2,w*150+h,x,y,(d[p+3]/100-30)*rad*sign);
      const u=clock-(224+b*30);
      if(u<=-15)continue;
      const speed=Math.min(180,Math.max(0,u)),r=speed*(2*u-speed);
      for(let j=0;j<d[p+4];j++){
        const index=p+5+4*j;
        const dx=(d[index+2]-30000)/2e6*sign,dy=(d[index+3]-30000)/2e6;
        if(u<6)dot(ink,263,k+650+j,mirror(d[index]/100-30),d[index+1]/100-30,0,1,clip((u+15)/6)*clip((6-u)/7));
        dot(ink,257,k+400+j,mirror(d[index]/100-30)+r*dx,d[index+1]/100-30+r*dy,2*speed*dx,2*speed*dy,clip(u/6));
      }
    }
  }
}

function lady(f:number,ink:Ink,d:Uint16Array){
  // Short study: the four entries of the opening canon, then excerpts
  // of each faster movement. Notes already in flight keep their speed.
  for(let part=0;part<3;part++){
    const now=f-[0,354,556][part];
    if(now<0)break;
    const speed=[2,2.5,2.3][part];
    for(let voice=0;voice<4;voice++){
      const right=voice%2,offset=part?[0,11.5,109,97.5][voice]:d[voice*2]/100;
      const theta=part?[0,3,28.6,25.6][voice]:d[voice*2+1]/100-45;
      for(let j=0;j<17;j++){
        const h=offset+j*23;
        if(h>[351,201,274][part])break;
        const t=now-h;
        if(t<=0||t>166)continue;
        for(let corner=0;corner<2;corner++){
          const x=4+right*184,y=corner*224;
          const q=(theta+j*(part?6:-4))%45;
          for(let k=-1;k<=3;k++){
            const a=(q+45*k+90*right-90*corner+180*right*corner)*rad;
            const dx=Math.cos(a)*speed,dy=Math.sin(a)*speed;
            if(dx*(1-2*right)<-.5||dy*(1-2*corner)<-.3)continue;
            const key=1+part*6000+voice*1000+j*20+corner*8+k+1;
            dot(ink,[215,214,213,213][voice],key,x+dx*t,y+dy*t,dx,dy,clip(t/3));
          }
        }
      }
    }
  }
  const angles=[14.3,1.8,.6,8.5,5.5,10.7,15.6,2.3,11.6,2.7];
  for(let i=0;i<angles.length;i++){
    for(let layer=0;layer<2;layer++){
      const age=f-654-23*i-layer*3;
      if(age<=0)continue;
      for(let j=0;j<20;j++){
        const a=angles[i]*rad+j*tau/20,c=Math.cos(a)*1.2,s=Math.sin(a)*1.2;
        dot(ink,222,24000+50*i+layer*20+j,96+c*age,64+s*age,c,s,clip(age/6));
      }
    }
  }
}

const accents=[
  [[0,0],[-16,0],[16,0],[0,16]],
  [[0,0],[-16,0],[16,0],[0,-16],[0,16]],
  [[0,0],[16,0],[-16,0],[32,-16],[-32,-16],[0,16]],
  [[0,0],[32,0],[-32,0],[16,-16],[-16,-16],[0,16]],
];
function downbeat(i:number){
  return 9.3+Math.min(4,i)*90+Math.max(i-4,0)*45;
}

function pristine(f:number,ink:Ink,d:Uint16Array){
  for(let i=0;i<d.length/14;i++){
    const now=f-downbeat(i);
    if(now<0)break;
    if(now>201)continue;
    const part=i<2?0:i<4?1:i<8?2:3;
    const origin=14*i,key=1+600*i;
    for(let j=0;j<accents[part].length;j++){
      if(j===0&&part>=2&&i%2)continue;
      const p=origin+j*2+2;
      const t=now-d[p]/100;
      if(t<=0)continue;
      const [dx,dy]=accents[part][j];
      const x=d[origin]/100+dx,y=d[origin+1]/100+dy;
      const n=j===0?52:part===3?25:32;
      for(let b=0;b<n;b++){
        const a=d[p+1]/100*rad+b*tau/n;
        const c=Math.cos(a),s=Math.sin(a),k=key+j*80+b;
        if(!j){
          dot(ink,264,k,x+4.5*t*c,y+4.5*t*s,4.5*c,4.5*s,clip(t/4));
          continue;
        }
        for(let layer=0;layer<2;layer++){
          const v=2-layer*.125;
          dot(ink,265+part,k+32*layer,x+v*t*c,y+v*t*s,v*c,v*s,clip(t/4));
        }
      }
    }
    if(i>=12){
      const t=now-23;
      if(t>0)for(let j=0;j<32;j++){
        const a=(90+(i-13)*3)*rad+j*tau/32,u=1.42*Math.cos(a),v=1.42*Math.sin(a);
        dot(ink,214,key+510+j,d[origin]/100+t*u,d[origin+1]/100+t*v,u,v,clip(t/5));
      }
    }
  }
}

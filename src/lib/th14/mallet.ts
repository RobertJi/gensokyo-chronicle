import {seven} from './seven.ts';
import {wall} from './wall.ts';
import {type Ink,dot,clip,ease,rad,tau} from '../th12/field.ts';

export function shinmyoumaruAt(no:number,f:number,d:Uint16Array){
  if(no>=89&&no<=92)return malletAt(d,f);
  return {x:96,y:no>=97?64:72};
}

export function shinmyoumaru(no:number,f:number,ink:Ink,d:Uint16Array){
  if(no<=88)return littleRoad(no,f,ink,d);
  if(no<=92)return growing(no,f,ink,d);
  if(no<=96)return blades(no,f,ink,d);
  if(no<=100)return giant(no,f,ink,d);
  if(no<=104)return wall(no,f,ink,d);
  if(no<=108)return seven(no,f,ink,d);
  throw Error('Missing mallet '+no);
}

// Integrate a short acceleration ramp, including the green bead's
// arrival and departure from its resting point.
function ramp(x:number,half:number){
  return x<=-half?0:x>=half?x:(x+half)**2/(4*half);
}
function littleRoad(no:number,f:number,ink:Ink,d:Uint16Array){
  const speed=d[0]/1e4,count=d[1],gap=d[2],cadence=d[3]/100;
  const last=(d.length-4)/2;
  for(let i=0;i<last+37;i++){
    const h=i<last?d[4+2*i]/50:d[d.length-2]/50+cadence*(i-last+1);
    const t=f-h,age=t+90/speed;
    if(age<=0)break;
    if(t>156)continue;
    const key=i*256+1;
    const a=i<last?d[5+2*i]/30000-1:d[d.length-1]/30000-1+.081*Math.sin(.39*(1+i-last));
    const raw=speed*age;
    // A shrinking blue point opens into a fast, short expansion. By
    // radius 35 the beads have settled to a common radial speed.
    const r=3.2*ramp(raw-21,3.65)-2.2*ramp(raw-21*3.2/2.2,3.65);
    const vr=speed*(3.2*clip((raw-17.35)/7.3)-2.2*clip((raw-21*3.2/2.2+3.65)/7.3));
    const flash=clip((raw-9)/5)*clip((26-raw)/5);
    dot(ink,276,key+198,96,72,clip((23-raw)/11),0,flash);
    const stop=no===88?102:96,rest=(stop-90)/speed;
    const land=t-rest,leave=land-49;
    const greenR=r-speed*ramp(land,2)+ramp(leave,2);
    const v=vr*(1-clip((land+2)/4))+clip((leave+2)/4);
    const fade=clip((raw-17)/5);
    if(r<195){
      for(let j=gap;j<count;j++){
        const q=a+tau*(j-(gap-1)*.5)/count;
        const x=-Math.sin(q),y=Math.cos(q);
        dot(ink,232,key+j,96+x*r,72+y*r,x*vr,y*vr,fade);
      }
    }
    dot(ink,233,key,96-Math.sin(a)*greenR,72+Math.cos(a)*greenR,-Math.sin(a)*v,Math.cos(a)*v,fade);
  }
}

function source(d:Uint16Array,i:number){
  const count=d[3],k=4+3*Math.min(i,count-1),extra=Math.max(0,i-count+1);
  const x=d[k+1]/100,y=d[k+2]/100;
  return {x:x+9*Math.sin(extra*.23),y:y+4*Math.sin(extra*.34),h:d[k]/100+10*extra};
}

function malletAt(d:Uint16Array,f:number){
  // The reference time is the passage through radius 39. The emission
  // itself precedes this by about 54 ticks.
  const i=Math.max(0,Math.floor((f+54-d[4]/100)/10));
  const p=source(d,i),q=source(d,i+1);
  const u=ease((f+54-p.h)/(q.h-p.h));
  return {x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u};
}

export function core(no:number,id:number,speed:number){
  if(id===236)return (no>=91?11.3:9.2)*(.54+.46*clip((speed-.74)/1.26));
  const hard=no>=91;
  return (hard?7.65:7.55)+(speed-(hard?1.68:1.58))*(hard?3.82:3.65);
}

function growing(no:number,f:number,ink:Ink,d:Uint16Array){
  const ways=d[0],base=d[1]/10000,acc=d[2]/100000;
  // Travel and expansion have a common onset. The speed is continuous
  // from the tight curl near the mallet to the far edge.
  const change=(.6-base)/acc,initial=39+change*(base+.6)/2;
  for(let j=Math.max(0,Math.floor((f-170)/10));;j++){
    const {x,y,h}=source(d,j);
    const t=f-h;
    if(t< -60)break;
    const tail=Math.max(0,t-change);
    const r=initial+.6*(t-change)+.5*acc*tail*tail;
    if(r<0||r>239)continue;
    const v=.6+acc*tail;
    for(let side=0;side<=(j>=12?1:0);side++){
      const angle=side?(j-12)*20:180-j*20;
      for(let k=0;k<ways;k++){
        const a=(angle+(k-(ways-1)/2)*30)*rad,u=Math.cos(a),w=Math.sin(a);
        // The rim can remain visible after the center has crossed the border.
        const px=x+u*r,py=y+w*r;
        if(px< -55||px>247||py< -55||py>279||r===0)continue;
        ink(234+side,px,py,u*v,w*v,clip(r/4),1+8*j+4*side+k);
      }
    }
  }
  const start=4+3*d[3],count=(d.length-start)/2;
  for(let j=0;j<count+18;j++){
    const k=start+2*(j%count);
    const h=j<count?d[k]/100:d[d.length-2]/100+30*(1+j-count);
    const dt=f-h;
    if(dt<=-24||dt>120)continue;
    const {x,y}=malletAt(d,h-24);
    const r=.75*(dt+24)+1.25*ramp(dt-14.4,13);
    const v=.75+1.25*clip((dt-1.4)/26);
    const width=no===89?0:1;
    for(let m=-width;m<=width;m++){
      const a=(90+d[k+1]/400-60+m*11.5)*rad,u=Math.cos(a),w=Math.sin(a);
      dot(ink,236,1400+j*3+m,x+r*u,y+r*w,u*v,w*v,clip((dt+24)/4));
    }
  }
}

function blades(no:number,f:number,ink:Ink,d:Uint16Array){
  const ways=d[0],speed=d[1]/10000,step=d[2]/100,observed=d[3];
  const at=4+2*observed;
  const blade=d[at]/1000,separation=d[at+1]/100,pause=d[at+2]/100;
  const first=at+3,pairs=(d.length-first)/3;
  let next=d[d.length-3]/100,group=no===93?8:no===94?12:no===95?13:16,left=0;
  for(let j=0;j<pairs+170;j++){
    const k=first+3*(j%pairs);
    if(j>=pairs){
      if(!left){next+=pause;left=group++}
      next+=separation;left--;
    }
    const age=f-(j<pairs?d[k]/100:next);
    if(age<0)break;
    if(age>60)continue;
    for(let i=0;i<2;i++){
      const a=(90+d[k+i+1]/400-75)*rad;
      const u=blade*Math.cos(a),v=blade*Math.sin(a);
      dot(ink,238,12000+2*j+i,72+i*48+u*age,72+v*age,u,v,clip(age/3));
    }
  }
  for(let j=0;j<150;j++){
    const k=4+j%observed*2;
    const h=j<observed?d[k]/100:d[at-2]/100+step*(j-observed+1);
    const age=f-h;
    if(age<0)break;
    if(age>82)continue;
    const angle=((-180*j/(no===93?9:18))+d[k+1]/100-15)*rad;
    for(let i=0;i<ways;i++){
      const theta=tau*(i+.5)/ways;
      const v=speed*(5-2.5*Math.abs(Math.sin(theta)));
      const dx=v*Math.cos(angle+theta),dy=v*Math.sin(angle+theta);
      dot(ink,237,1+64*j+i,96+dx*age,72+dy*age,dx,dy,clip(age/3));
    }
  }
}

export function magnification(f:number){
  return 1+3.3*ease(f/25);
}

function giant(no:number,f:number,ink:Ink,d:Uint16Array){
  const width=no===97?0:1;
  const observed=d[1],last=d[2+6*(observed-1)]/50;
  for(let j=0;j<observed+68;j++){
    const extra=j-observed;
    const k=2+(extra<0?j:observed-11+extra%11)*6;
    const age=f-(extra<0?d[k]/50:last+35+5*(extra%11)+85*Math.floor(extra/11));
    if(age<0)continue;
    if(age>64)continue;
    const v=d[k+1]/5000,aim=d[k+2]/300-90,base=(d[k+3]/300-90)*rad;
    const c=Math.cos(base),s=Math.sin(base);
    for(let side=0;side<2;side++){
      const sign=side*2-1;
      for(let m=-width;m<=width;m++){
        const a=(aim+90+sign*15+32.5*m)*rad;
        const u=v*Math.cos(a),w=v*Math.sin(a);
        const x=96+sign*(41*c-6.5*m*s);
        const y=64+sign*(41*s+6.5*m*c);
        dot(ink,238,2+j*6+side*3+m,x+age*u,y+age*w,u,w,clip(age/3));
      }
    }
  }
  for(let k=2+6*d[1];k<d.length+30;k+=2){
    const age=f-(k<d.length?d[k]/50:d[d.length-2]/50+30*(1+(k-d.length)/2));
    if(age<0)break;
    if(age>202)continue;
    const angle=(k<d.length?d[k+1]/300:d[d.length-1]/300+10*(k-d.length+2))-180;
    for(let j=width?0:1;j<(width?16:15);j++){
      const a=(angle+360*(j-7.5)/17.5)*rad;
      const u=d[0]/10000*Math.cos(a),v=d[0]/10000*Math.sin(a);
      dot(ink,239,2000+16*k+j,96+age*u,64+age*v,u,v,clip(age/6));
    }
  }
}

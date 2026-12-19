import type { Ink } from './motion.ts';
import { clip,dot,deg,turn,between } from './four.ts';
import { streams } from './extra.ts';
import { braids } from './braids.ts';

const tau=2*Math.PI,X=96.4,Y=64.25;
const periods=[410,540,480,360,466,440,452,475,465,540,476,412,400,412,448,690];
const echoes=[[X,Y],[127,53],[103,45],[129,31]];

// The dark aperture follows the crane in replay. Reconstruct a full
// field for observation, including the sectors hidden on the recording.
function blind(f:number,ink:Ink){
  for(let i=0;i*12.5<f;i++){
    const age=f-i*12.5;
    if(age>230)continue;
    const x=[X,66,66,94][Math.floor((i+2)/8)%4];
    const phase=Math.sin(i*.31)*.12;
    for(let j=0;j<13;j++)for(let k=0;k<2;k++){
      const t=age-k*1.5;
      if(t<=0)continue;
      const a=(13*j+12)*deg+phase,speed=[.96,1.36][k];
      const u=Math.cos(a)*speed,v=Math.sin(a)*speed;
      dot(ink,[0,2][k],13001+64*i+3*j+k,x+u*t,Y+v*t,u,v,clip(t/6));
    }
  }
}

function sunrise(f:number,ink:Ink){
  for(let w=0;w*180<f+3;w++){
    const t=f-180*w;
    if(t>314)continue;
    const key=15001+w*2300;
    for(let j=0;j<60;j++){
      const a=(j*6+4)*deg;
      const u=Math.cos(a),v=Math.sin(a);
      // One after the other, the blue and red sweeps turn on around
      // the entire circle, then decay behind the leading edge.
      for(let k=0;k<2;k++){
        const phase=t-j*.56-42*k;
        const warn=.22*clip((phase+2)/9)*clip((101-phase)/9);
        const solid=.78*clip((phase-90)/6)*clip((135-phase)/9);
        const alpha=warn+solid;
        const h=a-k*3*deg;
        if(alpha>0)ink(k?145:140,X,Y,215*Math.cos(h),215*Math.sin(h),alpha,key+60*k+j);
      }
    }
    // Three arms open into opposing triplets during the next sweep.
    for(let j=0;j<6;j++){
      const a=(90+j*60)*deg,u=Math.cos(a),v=Math.sin(a);
      for(let k=0;k<11;k++)for(let m=-1;m<=1;m++){
        const age=t-136-(j%2)*41-k*4;
        if(age<=0)continue;
        const d=1.55*age,b=m*(6+.065*d);
        dot(ink,m===0&&k%2?65:60,key+141+40*j+3*k+m,
          X+d*u-b*v,Y+d*v+b*u,u,v,clip(age/8));
      }
    }
  }
}

function eyes(f:number,ink:Ink){
  // Every wave carries a single clock through flight, arrest and release.
  // The rings pass through one another, so a peak at an intersection
  // must never become another projectile.
  for(let repeat=0;repeat<2;repeat++){
    // Blue discs stay in front while the red rings cross behind them.
    for(const k of [1,3,0,2]){
      const local=f-repeat*480;
      const [x,y]=echoes[k],red=k%2===1;
      const stop=[39,141,247,349][k];
      const age=local-stop;
      if(age< -44||age>360)continue;
      const radii=red?[17,37,57,77,84,91,123,143]:[18,38,58,78,98,118,138,158];
      for(let i=0;i<radii.length;i++){
        const start=radii[i]/4;
        if(age+start<=0)continue;
        const r=4*(turn(age+start,3.2)-turn(age,3.2))+1.6*turn(age-(red?70:201),5);
        const count=red&&i>=3?44:24;
        const phase=(red?1.2+i*1.17:i===0?-7.5:k===0?-1.3:2.9)*deg;
        for(let j=0;j<count;j++){
          const a=tau*j/count+phase,u=Math.cos(a),v=Math.sin(a);
          dot(ink,red?65:60,1+repeat*2000+450*k+50*i+j,x+r*u,y+r*v,u,v,clip((age+start)/5));
        }
      }
    }
  }
}

function web(f:number,data:Uint16Array,ink:Ink){
  const end=data[0]+1;
  streams(data.subarray(1,end),f,360,ink);
  for(let w=0;120*w<f;w++){
    const t=f-w*120;
    if(t>144)continue;
    const key=17001+w*500;
    for(let i=end;i<data.length;i+=5){
      if(data[i]!==w%3)continue;
      const a=data[i+1]/10000-.1,d=data[i+2]/128-170;
      const start=data[i+3]%120;
      const u=Math.cos(a),v=Math.sin(a);
      const alpha=.14*clip((t-start+33)/8)*clip((124-t)/12)+.86*clip((t-start+3)/11)*clip((122-t)/11);
      if(alpha)ink(140,X+v*d-u*159,112-u*d-v*159,318*u,318*v,alpha,key+(i-end)/5);
    }
    for(let i=0;i<6;i++)for(let j=1;j<=6;j++){
      const x=(i+.5)*32;
      const age=t-6*j;
      if(age<=0)continue;
      const y=19+(j-1)*34+(i%2)*15;
      const h=clip(age/40),p=h*h*(3-2*h);
      dot(ink,110,key+200+6*i+j,X+(x-X)*p,Y+(y-Y)*p,0,0,clip(age/7)*clip((132-t)/11));
    }
  }
}

function rebirth(f:number,ink:Ink){
  const volleys=[[11,X,Y,1.16],[91,66,46,1.36],[174,X,56,1.96],[236,X,56,1.07],[350,X,54,1.57]];
  for(let w=0;w<2;w++)for(let k=0;k<volleys.length;k++){
    const [start,x,y,a]=volleys[k],local=f-w*440-start;
    if(local<=0||local>153)continue;
    const key=12501+w*4200+k*720;
    for(let j=0;j<3;j++){
      const age=local-j*13;
      if(age<=0)break;
      const b=a+(j-1)*.047,u=Math.cos(b),v=Math.sin(b);
      dot(ink,135,key+j,x+age*3.47*u,y+age*3.47*v,u,v,clip(age/6));
      for(let side=0;side<2;side++)for(let m=0;m<10;m++){
        const t=age-6-m*1.26;
        if(t<=0)break;
        const h=b+(side?1:-1)*(.07+m*.059);
        dot(ink,65,key+10+j*22+side*10+m,x+3*t*Math.cos(h),y+3*t*Math.sin(h),Math.cos(h),Math.sin(h),clip(t/7));
      }
    }
    for(let i=0;i<3;i++)for(let j=0;j<40;j++){
      const age=local-5*i;
      if(age<=0)break;
      const h=j*tau/40+k+.055*i;
      const r=age*(1.35+.18*i);
      dot(ink,15,key+100+40*i+j,x+r*Math.cos(h),y+r*Math.sin(h),Math.cos(h),Math.sin(h),clip(age/6));
    }
  }
}

function trick(f:number,ink:Ink){
  for(let i=0;i*226<f;i++){
    const t=f-i*226;
    if(t>223)continue;
    const key=15701+800*i;
    const x=i%2?138:X,y=i%2?68:Y;
    const tilt=i%2?.34:0;
    const a=1.57*clip((t-20)/21)+tilt;
    const alpha=clip(t/9)*clip((220-t)/14);
    for(let k=0;k<2;k++){
      const sign=k?1:-1,px=x+sign*33;
      const h=sign===1?a:Math.PI-a;
      const gap=.26*(1-clip((t-12)/25));
      for(const d of [-1,1]){
        const angle=h+gap*d;
        const length=215;
        ink(155,px,y,length*Math.cos(angle),length*Math.sin(angle),alpha,key+4*k+(d===1?1:0));
      }
      const back=clip((t-29)/17)*alpha;
      if(back)ink(155,px,y,-125*Math.cos(h),-125*Math.sin(h),back,key+4*k+2);
    }
    // A pair of loops along the vertical lasers.
    for(let j=0;j<2;j++)for(let r=0;r<5;r++){
      const age=t-21-r*26;
      if(age<=0)continue;
      const sign=j?1:-1;
      for(let m=0;m<43;m++){
        const d=age-1.1*m;
        if(d<=0)break;
        const th=m*.148+r*Math.PI;
        const b=sign*(33+34*Math.sin(th));
        const hgt=-105+2.2*d+13*Math.cos(th);
        const px=x+b*Math.cos(tilt)-hgt*Math.sin(tilt);
        const py=y+b*Math.sin(tilt)+hgt*Math.cos(tilt);
        dot(ink,15,key+30+220*j+r*43+m,px,py,0,1,clip(d/5)*clip((221-t)/11));
      }
    }
  }
}

function portals(f:number,ink:Ink){
  for(let i=0;i*15+234<f;i++){
    const t=f-234-15*i;
    if(t>122)continue;
    for(let j=0;j<6;j++){
      const a=tau*j/6+i*.27,u=Math.cos(a),v=Math.sin(a);
      const r=1.97*t;
      dot(ink,137,15501+6*i+j,X+r*u,Y+r*v,u,v,clip(t/6)*clip((62-r)/16));
    }
  }
}


function dream(f:number,ink:Ink){
  for(let i=0;i*9<f+4;i++){
    const age=f-i*9+4;
    if(age>142)continue;
    const a=i*.528,dx=Math.cos(a),dy=Math.sin(a);
    const px=96+24*Math.sin(i*.29),py=96+8*Math.cos(i*.31);
    for(let j=0;j<20;j++){
      const t=age-j*1.75;
      if(t<=0)break;
      const r=turn(t-4,3)*2.15;
      const h=a+.017*turn(t-38,5);
      const u=Math.cos(h),v=Math.sin(h);
      dot(ink,[58,55,57][i%3],14001+i*21+j,px+r*u,py+r*v,u,v,clip(t/6));
    }
    dot(ink,117,17001+i,px+37*dx,py+37*dy,0,0,clip(age/8)*clip((54-age)/13));
  }
}

function blazing(f:number,ink:Ink){
  const targets=[[86,.245],[64,-.092],[107,.111],[75,-.075],[118,.087],[81,-.143]];
  for(let k=0;k*94+22<f;k++){
    const age=f-94.5*k-31;
    if(age>208)continue;
    const [x,slope]=targets[k%6],a=Math.PI/2-Math.atan(slope);
    const u=Math.cos(a),v=Math.sin(a),key=1+k*400;
    const alpha=clip(age/16)*clip((40-age)/8);
    const d=age*6.72;
    if(alpha)ink(169,x,-74,370*u,370*v,alpha,key);
    for(let j=0;j<12;j++){
      const t=age-13-j*1.42;
      if(t<=0)break;
      const z=50+j*14.7;
      for(let l=0;l<3;l++){
        const angle=2.71*j+l*tau/3+k*.31;
        const speed=l%2?1.24:1.66;
        const dx=speed*Math.cos(angle),dy=speed*Math.sin(angle);
        const offset=31*Math.sin(angle*1.74);
        dot(ink,(j+l)%2?70:75,key+1+4*j+l,x+z*u+t*dx+offset,z*v-74+t*dy,dx,dy,clip(t/7));
      }
    }
    // The paired red and blue lights are a four-lobed rosette across the
    // bright core. Each group continues through the lower boundary.
    for(let j=0;j<5;j++){
      const py=54+d-j*52;
      const fade=clip((age-6)/8);
      if(py>244||py< -26||!fade)continue;
      const px=x+(py+74)*u/v;
      for(let m=0;m<4;m++){
        const a=m*tau/4+j;
        const r=j<2?2.5:9.4;
        dot(ink,j%2?60:65,key+105+4*j+m,px+r*Math.cos(a),py+r*Math.sin(a),u,v,fade);
      }
    }
  }
}

const pauses=[[47,93,69,36],[196,237,33,38],[424,467,125,39]];
function deflation(f:number,ink:Ink){
  for(let repeat=0;repeat<2;repeat++)for(const [wave,[start,stop,x,y]] of pauses.entries()){
    const local=f-476*repeat,key=1+7500*repeat+2350*wave;
    if(local<start-53||local>stop+195)continue;
    // Knives in flight continue from their stopped positions. White
    // daggers materialize along the fan and a second offset comb.
    const elapsed=local-turn(local-start,3)+turn(local-stop,3);
    for(let k=0;k<4;k++){
      const age=elapsed-start+46-k*11;
      if(age<=0)break;
      for(let j=0;j<15;j++){
        const a=(15+10*j+k*1.7)*deg,u=Math.cos(a),v=Math.sin(a);
        dot(ink,k%2?73:70,key+k*16+j,x+2.45*age*u,y+2.45*age*v,u,v,clip(age/5));
      }
    }
    for(let i=0;i<16;i++){
      const age=local-start-i*1.08;
      if(age<=0)break;
      const a=(i*22.5+wave*13-5)*deg,u=Math.cos(a),v=Math.sin(a);
      const r=3.16*turn(local-stop,5);
      const x0=x+73*Math.cos(a+1.57),y0=y+67+73*Math.sin(a+1.57);
      for(let j=0;j<28;j++){
        const d=8.18*(j-14)+r;
        dot(ink,98,key+85+i*32+j,x0+u*d,y0+v*d,u,v,clip(age/6));
      }
    }
    for(let i=0;i<10;i++){
      const age=local-start-i*1.5;
      if(age<=0)break;
      for(let j=0;j<26;j++){
        const dx=(i-4.5)*.75;
        const px=x+dx*(6+.14*j)+2.9*Math.sin(i+j*.21),py=14+j*8.2+3.8*turn(local-stop,5);
        dot(ink,98,key+620+i*28+j,px,py,0,1,clip(age/8));
      }
    }
  }
}

function interlude(f:number,ink:Ink){
  for(let wave=0;wave<2;wave++)for(let j=0;j<14;j++){
    const t=f-wave*476-245-j*11;
    if(t<=0||t>135)continue;
    const x=57+30*Math.sin(j*.41),y=33;
    for(let m=0;m<17;m++){
      const a=(m*10+10+(j%3-1)*4)*deg;
      const u=Math.cos(a),v=Math.sin(a);
      dot(ink,j%3===1?93:90,17501+wave*400+j*20+m,x+t*2.18*u,y+t*2.18*v,u,v,clip(t/5));
    }
  }
}

const grids=[
  [[17.6,45.5,73.4,96.4,119.4,147.4,175.3],[11.5,7.7,3.7,13.5,3.7,7.7,11.5]],
  [[4.5,27.4,55.4,82.6,110.4,138.4,166.3],[9.7,14.5,2.8,6.7,10.3,13.4,1.7]],
  [[1.6,23.5,46.3,74.4,102.4,130.4,157.6,185.3],[2.3,13.1,3.3,7.1,10.7,13.8,1.5,5.9]]
];
function satellite(f:number,ink:Ink){
  // A new comb enters while the previous one splits. During the flash
  // the columns themselves keep their spacing, even in the whiteout.
  for(let k=0;k*137<f;k++){
    const t=f-137*k;
    if(t>283)continue;
    const key=1+3000*k;
    const [columns,offsets]=grids[k%3];
    const split=turn(t-141,5),drift=turn(53-t,6);
    const alpha=clip((t-13)/15)*clip((281-t)/27);
    if(!alpha)continue;
    for(const [i,x] of columns.entries()){
      const mix=clip((t-59)/7);
      for(let side=0;side<2;side++){
        const sign=side?1:-1;
        const a=alpha*(side?clip(split/12):1);
        if(!a)continue;
        const px=x+.047*sign*split;
        for(let j=0;j<36;j++){
          const y=(j-10)*15+offsets[i]+.68*sign*split+.23*drift;
          if(y< -12||y>236)continue;
          ink(18,px,y,.047*sign,sign,a,key+i*76+side*37+j,mix,57);
        }
      }
    }
  }
}

function puppets(f:number,ink:Ink){
  for(let i=0;i*200<f+6;i++){
    const t=f-i*200;
    const key=16001+i*540;
    for(let j=0;j<8;j++){
      const a=tau*j/8;
      const age=t+5-j*2.4;
      if(age<=0||age>132)continue;
      const r=42+8*Math.cos(age*.074);
      dot(ink,117,key+j,X+r*Math.cos(a),Y+r*Math.sin(a),0,0,clip(age/11)*clip((132-age)/15));
    }
    // Overlapping petals lose their individual peaks near the hub.
    for(let j=0;j<8;j++)for(let m=0;m<31;m++){
      const age=t-49-m*.85;
      if(age<=0||age>=99)continue;
      const h=m*tau/31,theta=tau*j/8+.004*age+.26*Math.sin(h);
      const radius=19+18*Math.cos(h)+18*Math.cos(.035*age);
      dot(ink,15,key+130+j*32+m,X+radius*Math.cos(theta),Y+radius*Math.sin(theta),
        -Math.sin(h+theta),Math.cos(h+theta),clip(age/9)*clip((99-age)/15));
    }
    for(let j=0;j<13;j++)for(let m=0;m<5;m++){
      const age=t-104-j*2;
      if(age<=0||age>150)continue;
      const x=49+7.85*j+16*Math.sin(i),y=127+8*m+age*.47;
      dot(ink,98,key+20+j*6+m,x,y,1,0,clip(age/10)*clip((148-age)/13));
    }
  }
}

function scarlet(f:number,ink:Ink){
  const centres=[[X,Y],[73,46],[99,41],[69,32],[96,48]];
  for(let i=0;i*91<f;i++){
    const [x,y]=centres[i%centres.length],t=f-91*i;
    if(t>213)continue;
    const key=16001+i*500;
    for(let k=0;k<3;k++)for(let j=0;j<8;j++){
      const age=t-27-k*6;
      if(age<=0)break;
      const a=(19+j*9.6+24*i+5*k)*deg;
      const r=(2.14-.16*k)*age;
      dot(ink,135,key+k*8+j,x+r*Math.cos(a),y+r*Math.sin(a),Math.cos(a),Math.sin(a),clip(age/8));
    }
    for(let k=0;k<4;k++){
      const age=t-18-6*k;
      if(age<=0)break;
      for(let j=0;j<28;j++){
        const a=j*tau/28+k*.12+i;
        const r=3.23*age;
        dot(ink,15,key+50+k*28+j,x+r*Math.cos(a),y+r*Math.sin(a),Math.cos(a),Math.sin(a),clip(age/7));
      }
    }
  }
}

function nirvana(f:number,ink:Ink){
  for(let i=0;i*207<f+20;i++){
    const t=f-207*i;
    const x=[96.4,92,85][i%3],y=[57,50,45][i%3];
    const key=16001+i*2200;
    if(t>339)continue;
    for(let j=0;j<(i%2?8:6);j++){
      const a=(i%2?22.5+45*j:60*j)*deg;
      const alpha=clip((t-41)/10)*clip((118-t)/10);
      if(alpha)ink(i%2?146:141,x,y,232*Math.cos(a),232*Math.sin(a),alpha,key+j);
    }
    for(let k=0;k<11;k++){
      const age=t-9-8.4*k;
      if(age<=0)break;
      const r=age*1.58;
      for(let j=0;j<40;j++){
        const a=j*tau/40+.033+i*.1;
        dot(ink,k<8?60:65,key+300+k*40+j,x+r*Math.cos(a),y+r*Math.sin(a),Math.cos(a),Math.sin(a),clip(age/6));
      }
    }
    for(let k=0;k<1;k++){
      const age=t-165-k*11;
      if(age<=0)break;
      for(let j=0;j<26;j++){
        const a=(j+.5)*tau/26+i*.23;
        const r=age*1.75;
        dot(ink,135,key+50+k*27+j,x+r*Math.cos(a),y+r*Math.sin(a),Math.cos(a),Math.sin(a),clip(age/8));
      }
    }
  }
}

function barrier(f:number,ink:Ink){
  for(let i=0;i*85+95<f;i++){
    const age=f-95-i*85;
    if(age>240)continue;
    for(let j=0;j<6;j++)for(let k=0;k<15;k++){
      const t=age-k*1.54;
      if(t<=0)break;
      const a=j*tau/6+(i%2?-1:1)*(.013*t+k*.032);
      const r=1.12*t;
      dot(ink,i%2?57:50,15001+i*100+j*16+k,X+r*Math.cos(a),96+r*Math.sin(a),
        Math.cos(a),Math.sin(a),clip(t/8));
    }
  }
}

export function wordField(no:number,f:number,data:Uint16Array,ink:Ink){
  const period=periods[no-207];
  if(no===209)return eyes(f,ink);
  if(no===210)return web(f,data,ink);
  if(data.length){
    if(no>=215)braids(data,f,period,ink);
    else streams(data,f,period,ink);
  }
  switch(no){
    case 207:return blind(f,ink);
    case 208:return sunrise(f,ink);
    case 212:return rebirth(f,ink);
    case 213:return trick(f,ink);
    case 214:return portals(f,ink);
    case 215:return dream(f,ink);
    case 216:return blazing(f,ink);
    case 217:interlude(f,ink);return deflation(f,ink);
    case 218:return satellite(f,ink);
    case 219:return puppets(f,ink);
    case 220:return scarlet(f,ink);
    case 221:return nirvana(f,ink);
    case 222:return barrier(f,ink);
  }
}

export function wordPosition(no:number,f:number,observed:(t:number)=>{x:number,y:number}){
  const period=periods[no-207];
  const t=f%period;
  if(no===207 || no===208)return {x:X,y:Y};
  if(no===209){
    const k=Math.floor(t/104)%4;
    return between(echoes[k],echoes[(k+1)%4],(t%104-43)/30);
  }
  if(no===213)return between([X,Y],[138,68],(t-185)/36);
  if(no===214||no===219)return {x:X,y:Y};
  if(no===222)return {x:X,y:96};
  const at=observed(Math.min(period-26,t)/30),home=observed(0);
  return between([at.x,at.y],[home.x,home.y],(t-period+26)/26);
}

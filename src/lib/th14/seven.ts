import {type Ink,clip,dot,rad,random,tau} from '../th12/field.ts';

export function entrances(d:Uint16Array){
  return [d[14]/100,d[16+3*d[13]]/100,546];
}

export function seven(no:number,f:number,ink:Ink,d:Uint16Array){
  const speed=d[0]/10000;
  const ways=[8,11,12,12][no-105];
  for(let j=0;j<18;j++){
    const h=j<11?d[1+j]/100:d[11]/100+50*(j-10)/speed;
    const age=(f-h)*speed;
    if(age<=0)break;
    if(age>196)continue;
    for(let i=0;i<7;i++){
      const color=243+(i+7*4-j)%7;
      for(let k=0;k<ways;k++){
        const a=(90-[.43,.2,0,.41][no-105]+(i-1.5)*360/7+(k-(ways-1)/2)*360/112)*rad;
        const x=Math.cos(a),y=Math.sin(a);
        dot(ink,color,j*128+1+i*16+k,96+age*x,64+age*y,speed*x,speed*y,clip(age/5));
      }
    }
  }
  let offset=12;
  for(let group=0;group<2;group++){
    const period=d[offset]/100,count=d[offset+1];
    const last=offset+2+3*(count-1);
    const acc=group ? .02075 : .01225,base=group ? .37 : .69;
    for(let j=0;j<30;j++){
      const k=offset+2+3*(j%count);
      const h=j<count?d[k]/100:d[last]/100+(j-count+1)*period;
      const age=(f-h)*speed;
      if(age<=0)break;
      const r=(group?7:6.6)+age*(base+acc*age);
      if(r>244)continue;
      const vel=(base+2*age*acc)*speed;
      for(let side=0;side<2;side++){
        const x=96+(side*2-1)*(group?64:32);
        const y=80+group*8;
        const a0=j<count||group?d[k+1+side]/1000-30:random(47*j+side)*360;
        for(let i=0;i<7;i++){
          const a=a0*rad+tau*i/7,c=Math.cos(a),s=Math.sin(a);
          dot(ink,250+group,3000+group*1000+j*16+side*8+i,x+r*c,y+r*s,vel*c,vel*s,clip(age/5));
        }
      }
    }
    offset=last+3;
  }
  const shots=[1,3,4,5][no-105];
  const vel=[1.5,1.45,1.80,2.20][no-105];
  // Move the last pair forward into the extended part of the diagram.
  for(let j=0;j<4;j++){
    for(let k=0;k<shots;k++){
      const age=f-546-(90*j+10*k)/speed;
      if(age<=0||age>162)continue;
      for(let i=0;i<7;i++){
        const a=(6.43-5*(j*shots+k))*rad+tau*i/7;
        const u=vel*Math.cos(a),v=vel*Math.sin(a);
        for(let side=0;side<2;side++){
          dot(ink,252,6000+j*128+k*16+i*2+side,16+160*side+age*u,96+age*v,u,v,clip(age/5));
        }
      }
    }
  }
}

import {cs,sn,tau,clip,sample,ring,type Ink} from './field.ts';

export function lights(no:number,rows:number[][],f:number,ink:Ink){
  if(no>=78&&no<=81){
    for(const [first,...data] of rows){
      const j=(f-first)/3;
      if(j<0||j>=data.length-1)continue;
      const x=sample(data,j)/10,w=clip((data.length-1-j)/2)*clip(j/2);
      for(const u of [x,192-x])ink(145,u,0,0,224,w,2.04*w);
    }
  }else if(no>=66&&no<=69){
    const i=Math.min(rows.length-2,Math.floor(f/4)),a=rows[i],b=rows[i+1],dt=clip(f/4-i);
    const gate=clip((f-47)/16);
    for(let j=0;j<112;j++){
      const y=j*2;
      for(let side=0;side<2;side++){
        const k=28*side+Math.min(27,y/8);
        const width=(sample(a,k)*(1-dt)+sample(b,k)*dt)*gate;
        if(width<3)continue;
        const sign=side?-1:1;
        // Separate the long teeth from the dense luminous base.
        const tip=j%2?2:9;
        ink(143,side?193:-1,y,sign*(width+tip),0,clip(width/14),j%2?.6:.72);
      }
    }
  }else if(no>=62&&no<=65){
    for(let side=0;side<2;side++){
      const row=rows[side];
      for(let j=1;j<row.length;j++){
        const t=f-row[0]-2*(j-1);
        if(t< -14||t>130)continue;
        const angle=row[j]*tau/720;
        const lo=Math.max(0,2*t-31),hi=2*t+30;
        const w=clip((t+14)/7),u=cs(angle),v=sn(angle),x=side?159.5:31.5;
        ink(143,x+lo*u,63.5+lo*v,(hi-lo)*u,(hi-lo)*v,w,.86);
      }
    }
    if(no===63){
      for(let j=0;j<12;j++){
        const t=f-(42+43*j);
        if(t>0&&t<160)ring(ink,11,36,96,64,t*1.32,j*.19,clip(t/8));
      }
    }
  }else if(no>=51&&no<=53){
    for(const [start,end,angle,d] of rows){
      const a=angle*.001,u=cs(a),v=sn(a);
      const w=clip((f-start+4)/5)*clip((end+4-f)/5);
      if(w>0)ink(145,96-130*u-v*d*.1,96-130*v+u*d*.1,260*u,260*v,w,1.14*w);
    }
  }else if(no===9||no===10){
    for(const [start,angle,offset] of rows){
      const t=f-start;
      if(t< -22||t>44)continue;
      const u=cs(angle/1000),v=sn(angle/1000);
      const a=clip((t+22)/8)*clip((44-t)/6);
      const width=.105+clip(t/6)*clip((44-t)/8);
      ink(142,95.5-v*offset,63.5+u*offset,u*215,v*215,a,width);
    }
  }else if(no<=8||no<=41&&no>=39){
    for(const [frame,offset,angle,d,speed,length] of rows){
      const t=f-frame;
      if(Math.abs(t)>29)continue;
      const opacity=clip((28-Math.abs(t))/10)*clip((f-54)/12);
      const span=no===41?Math.min(142,length*1.92):no>=39?Math.min(84,length*1.24):length;
      const a=angle*.001,u=cs(a),v=sn(a),r=offset*.1+t*speed/100-span/2;
      ink(no<=10?142:141,96+r*u-v*d*.1,96+r*v+u*d*.1,u*span,v*span,opacity,no<=10?.79:.71);
    }
  }else if(no===100){
    for(const [start,x] of [[57,95.5],[168,188],[280,164.5],[390,124.5]]){
      const age=f-start;
      if(age<0||age>129)continue;
      for(let i=0;i<=100;i++){
        const y=24+i*2;
        const strength=clip((age-i*.32)/5)*clip((66+i*.45-age)/13);
        if(!strength)continue;
        ink(11,x,y,0,1,strength,1.23);
        const a=(y-51)*.0524;
        ink(16,x-13*sn(a),y,-.681*cs(a),1,strength,.92);
      }
    }
  }else if(no===101||no===102){
    if(f<30)return;
    for(let arm=0;arm<rows.length;arm++){
      const s=arm<rows.length/2?-1:1;
      const a=sample(rows[arm],f/2);
      if(no===101&&arm%2&&Math.abs(a-sample(rows[arm-1],f/2))<.14)continue;
      for(let j=-2;j<=2;j++){
        const b=a+j*.041,u=cs(b)*s,v=sn(b);
        const length=Math.min(295,96/Math.abs(u)),opacity=clip((f-30)/15);
        const mid=64+length*v;
        ink(s<0?145:141,96,64,u*length,v*length,opacity,.65);
        if(no===102&&mid<224)ink(s<0?145:141,96+96*s,mid,-u*215,v*215,opacity,.64);
      }
    }
  }else if(no===106){
    const a=sample(rows[0],f*.5),b=sample(rows[1],f*.5);
    if(b-a<6)return;
    for(let j=0;j<7;j++)ink(j%2?141:142,12+j*28,a,0,b-a,clip((b-a)/25),.62);
  }
}

import {clip,ease,ray,spline,dot,rad,tau,type Ink} from '../th12/field.ts';

export function sunAt(no:number,_f:number,_data:Uint16Array){
  return {x:96,y:no<151?64:no<159?48:112};
}

// A moving rim and a separate inner exclusion radius. Keep drawing the
// outer glow until it too has crossed the edge of the observation field.
function star(ink:Ink,key:number,x:number,y:number,r:number,core:number,a:number){
  const glow=r*1.36;
  if(a>0&&x>=-glow&&x<=192+glow&&y>=-glow&&y<=224+glow)ink(209,x,y,r,core,a,key);
}

function fusion(f:number,ink:Ink,data:Uint16Array){
  const end=1+3*data[0];
  for(let cycle=0;cycle<=f;cycle+=750){
    const t=f-cycle,key=cycle*1000;
    for(let i=1;i<end;i+=3){
      const age=t-data[i],a=rad*data[i+1]/100,r=age*data[i+2]/1000;
      if(age>0)star(ink,key+i,96+r*Math.cos(a),64+r*Math.sin(a),46.5,29,clip(age/8));
    }
    for(let i=end;i<data.length;i+=3){
      const age=t-data[i]/16;
      if(age>0&&age<225)ray(ink,0,key+i,96,64,rad*data[i+1]/100,data[i+2]/4096,age);
    }
  }
}

function flares(no:number,f:number,ink:Ink,data:Uint16Array){
  const ways=[12,16,17,19][no-147];
  for(let cycle=0;cycle<=f;cycle+=690){
    for(let i=0;i<data.length;i+=4){
      const age=f-cycle-data[i];
      if(age<=0||age>181)continue;
      const key=cycle*1000+32*i+1,x=data[i+1]/64-32,b=data[i+2]/16-2000;
      const y=b+2.496*(f-cycle);
      const r=Math.max(2,no===147?Math.min(34,49.6-.168*y):Math.min(46,60-.212*y));
      star(ink,key,x,y,r,r*.88,clip((age-2)/7));
      for(let j=0;j<ways;j++){
        const a=tau*(j+data[i+3]/24)/ways;
        ray(ink,119,key+j+1,x,b+2.496*data[i]+7,a,no===147?1.795:1.996,age);
      }
    }
  }
}

function fixed(no:number,f:number,ink:Ink,data:Uint16Array){
  const index=no-151,count=[3,4,4,5][index],ways=[10,16,16,20][index];
  for(let i=0;i<2;i++){
    const start=(i?[-37.44,-23.21,6.81,-1.8]:[22.48,21.84,-18.97,-19.97])[index];
    const phase=rad*(start+f*(i||no<153?.9:-1.2));
    const radius=spline(i?[0,30,72,102,134,151,160,160]:[0,17,32,46,57,66,68.5,68.5],Math.min(7,f/20));
    for(let j=0;j<count;j++){
      const a=phase+j*tau/count;
      star(ink,i*10+j+1,96+radius*Math.cos(a),64+radius*Math.sin(a),46.25,37,clip((f-11)/10));
    }
  }
  const speed=no===153?1.8:1.5,turn=rad*.36*(no<153?-1:1);
  for(let i=0;i<98;i++){
    const age=f-111-[.86,1.24,.99,.77][index]-i*7.5;
    if(age<=0)break;
    if(age>193)continue;
    const distance=speed*Math.sin(turn*age)/turn;
    const phase=data[i%data.length]*rad/100+turn*age;
    for(let j=0;j<ways;j++){
      const a=phase+tau*j/ways;
      ray(ink,no===154?7:3,100+i*ways+j,96,48,a,distance/age,age);
    }
  }
}

export function sun(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=146)return fusion(f,ink,data);
  if(no<=150)return flares(no,f,ink,data);
  if(no<=154)return fixed(no,f,ink,data);
  if(no<=158)return melt(no,f,ink,data);
  return gravity(no,f,ink,data);
}

function melt(no:number,f:number,ink:Ink,data:Uint16Array){
  const index=no-155,d=[0,0,49,59][index],ways=no===155?24:48;
  for(let j=0;j<2;j++){
    const y=224*j;
    const size=14+86*ease((f-20)/70);
    star(ink,j+1,96,y,size,.92*size,clip(f/12));
    for(let i=0;i<28;i++){
      const start=[22,22,136,142][index]-j*15+Math.min(i,3)*[22,22,38,34][index]+Math.max(0,i-3)*(no===158?26:30);
      const age=f-start+.36;
      if(age<(d?-37:23)||age>187)continue;
      // The rotating band is already visible inside the solar rim.
      // Join its tangent smoothly to free motion outside the rim.
      const exit=d===49?62:56,dt=Math.min(0,age-exit);
      const slope=d/(exit*exit+d*d);
      const bend=dt*slope,dist=Math.hypot(exit,d);
      const r=dt<0&&d?dist+exit/dist*12*(Math.exp(dt/12)-1):Math.hypot(age,d);
      const phase=dt<0&&d?Math.atan2(-d,exit)+bend:Math.atan2(-d,age);
      const alpha=(d?clip((age+36)/19)*clip((f-65)/18):clip((r-49)/15))*clip((186-age)/15);
      if(alpha<=0)continue;
      for(let k=0;k<ways;k++){
        const a=rad*data[(2*i+j)%data.length]/100+tau*k/ways;
        const u=Math.cos(a),v=Math.sin(a);
        dot(ink,114,100+(2*i+j)*ways+k,96+r*Math.cos(a+phase),y+r*Math.sin(a+phase),u,v,alpha);
      }
    }
  }
}

function gravity(no:number,f:number,ink:Ink,data:Uint16Array){
  const idx=no-159,ways=[8,16,18,20][idx];
  const shift=f-166.7+[0,-.2,.38,.22][idx]/.48;
  const change=f-[740,741,739,747][idx];
  const pull=.48*Math.max(0,shift)+.004*Math.max(0,30-Math.abs(shift))**2
    +.24*Math.max(0,change)+.004*Math.max(0,15-Math.abs(change))**2;
  const size=11+12*ease((f-111)/71)+8*ease((change+18)/46)+12*ease((f-1002)/201);
  star(ink,1,96,112,size,size*.93,1);
  for(let i=2;i<152;i++){
    const target=i<20?8*i:i===20?162.4:168.4+7.2*(i-21);
    const r=target-pull;
    const alpha=clip((r-size+6)/7)*clip((f-4*i+10)/5);
    if(r>161||alpha<=0)continue;
    for(let j=0;j<ways;j++){
      const a=rad*(data[i]??(data[data.length-1]+1781.8*(i-data.length+1)))/100+tau*j/ways,u=Math.cos(a),v=Math.sin(a);
      dot(ink,5,100+i*ways+j,96+r*u,112+r*v,-u,-v,alpha);
    }
  }
  // Opposing pinpoints travel out through the incoming rings.
  const speed=no===162?.9:.5,period=[3,2.5,2.5,2][idx],rate=[2.4,8/3,8/3,4][idx];
  for(let i=0;i<520;i++){
    const born=(no===162?344:315)+i*period;
    const r=(f-born)*speed;
    if(r<0)break;
    if(r>165)continue;
    const a=rad*([-81,-71,-71,34][idx]+rate*(born-523+83/speed));
    for(let j=0;j<2;j++){
      const u=Math.cos(a+j*Math.PI),v=Math.sin(a+j*Math.PI);
      dot(ink,98,3000+2*i+j,96+r*u,112+r*v,u,v,clip((r-size+4)/7));
    }
  }
}

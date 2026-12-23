import {type Ink,random,dot,clip,ease,rad,spline,tau} from '../th12/field.ts';

export function seijaAt(no:number,f:number,d:Uint16Array){
  if(no<=68){
    const k=7+2*d[3],period=(d[k]-d[4])/100;
    const row=Math.max(0,(f-d[4]/100)/period),i=Math.floor(row);
    const a=i%2===0?4:k,b=i%2===0?k:4;
    const t=ease(((row-i)*period-97)/(period-97));
    return {x:(d[a+1]+(d[b+1]-d[a+1])*t)/100,y:(d[a+2]+(d[b+2]-d[a+2])*t)/100};
  }
  return {x:96,y:no>=81?96:70};
}

export function seija(no:number,f:number,ink:Ink,d:Uint16Array){
  if(no<=68)return falseNeedles(no,f,ink,d);
  if(no<=72)return mirrorRain(f,ink,d);
  if(no<=76)return overturn(no,f,ink,d);
  if(no<=80)return rainbowBow(f,ink,d);
  if(no<=84)return hierarchy(no,f,ink,d);
  throw Error('Missing inversion '+no);
}

function falseNeedles(no:number,f:number,ink:Ink,d:Uint16Array){
  const speed=d[0]/10000,step=d[1]/1000,wraps=d[2],count=d[3];
  const stride=3+count*2,period=(d[4+stride]-d[4])/100;
  for(let w=0;w*period+d[4]/100<f;w++){
    const k=4+(w%2)*stride;
    const sx=d[k+1]/100,sy=d[k+2]/100;
    function note(j:number,birth:number,deg:number){
      const age=f-w*period-d[4]/100-birth;
      if(age<=0)return;
      const u=speed*Math.sin(deg*rad),v=-speed*Math.cos(deg*rad);
      const x=sx+u*age,y=sy+v*age;
      // Eight units beyond each edge, wrap to the other side. Only
      // the offscreen segment changes identity, never a visible note.
      const horizontal=Math.floor((x+8)/208),vertical=-Math.floor((y+8)/240);
      const crossings=Math.abs(horizontal)+vertical;
      if(crossings>wraps)return;
      dot(ink,223,1+w*1024+j*8+crossings,x-208*horizontal,y+240*vertical,u,v,clip(age/4));
    }
    for(let i=0;i<22;i++){
      const a=30*Math.min(1,(20-i)/7);
      note(2*i,i*step,a);note(2*i+1,i*step,-a);
    }
    for(let j=0;j<count;j++)note(44+j,d[k+3+2*j]/100,(d[k+4+2*j]/1000-32)*(w%4<2?1:-1));
    // 重叠处漏数的散弹，在同一段时间、同一张角里随机补上。
    for(let j=0;j<[4,16,18,22][no-65];j++)note(44+count+j,69+28*random(j*3+w),59*random(j*5+w*7+1)-29.5);
  }
}

// Keep collision and tangent calculations in the unflipped plane.
export function view(no:number,f:number){
  let x=1,y=1,angle=0;
  const squash=(span:number)=>Math.cos(Math.PI*clip(.5+(f-27.5)/span));
  if(no>=69&&no<=72)x=squash(30);
  if(no>=73&&no<=76)y=squash(26);
  if(no>=81&&no<=84){
    const [first,gap,cycle]=[[127.3,155,340],[126.6,155.5,341.3],[125,156,342],[127,155,340]][no-81];
    for(let start=first;start<f+15;start+=cycle){
      for(const h of [start,start+gap]){
        const u=2*clip(.5+(f-h)/30)-1;
        angle+=Math.PI/2*(1+u*(2-Math.abs(u)));
      }
    }
  }
  return {x,y,angle};
}

function mirrorRain(f:number,ink:Ink,d:Uint16Array){
  for(let i=1;i<d.length;i+=5){
    const x=d[i+1]/200,y=d[i+2]/200,u=d[i+3]/10000-2,v=d[i+4]/10000;
    for(let w=0;w*d[0]<f;w++){
      const age=f-w*d[0]-d[i]/100;
      if(age< -10||age>252)continue;
      const flip=w%2!==0;
      const px=x+age*u,py=y+age*v;
      dot(ink,224,i+4096*w,flip?192-px:px,py,flip?-u:u,v,clip((age+10)/4));
    }
  }
}

function overturn(no:number,f:number,ink:Ink,d:Uint16Array){
  const step=d[1]/100,start=d[0]/100;
  for(let i=0;start+i*step<f+6;i++){
    const age=f-start-i*step;
    if(age>257)continue;
    const j=3+(i%d[2])*(no<75?6:no===75?8:9);
    const x=d[j]/200-30,y=d[j+1]/200-30,a=d[j+2]/400-75;
    const key=6*i+1;
    dot(ink,273,key,x,y,0,0,clip((age+6)/3)*clip((4-age)/5));
    if(age< -3)continue;
    const alpha=clip((age+3)/3);
    // The upward spray AND the answering columns change course once.
    // Integrate a short linear velocity ramp through the measured corner.
    const delta=age-[75,74.5,75,73.5][no-73];
    const mix=clip((delta+1)/2),tail=delta>=1?delta:mix*mix;
    function bend(k:number,px:number,py:number,angle:number,shift:number){
      const r=angle*rad,b=r+(shift/100-30)*rad;
      const u=1.396*Math.cos(r),v=1.396*Math.sin(r);
      const du=1.396*Math.cos(b)-u,dv=1.396*Math.sin(b)-v;
      dot(ink,224,key+k,px+u*age+du*tail,py+v*age+dv*tail,u+mix*du,v+mix*dv,alpha);
    }
    for(let k=0;k<3;k++)bend(k+1,x,y,90-a-30*(k-1),d[j+3+k]);
    if(no<75)continue;
    for(let k=0;k<no-74;k++)bend(4+k,d[j+6]/200-30,224,no===75?-90:k?-80:-100,d[j+7+k]);
  }
}

function rainbowBow(f:number,ink:Ink,d:Uint16Array){
  const w=d[0],h=d[1],period=d[2];
  for(let i=10;i<d.length;i+=3){
    const first=d[i+1]/100;
    const second=first>period;
    // When the source ends within a volley, use the first sweep only
    // to supply the unobserved tail of the following one.
    const repeat=!second&&first+period>d[9]/100;
    for(let pass=0;pass<=(repeat?1:0);pass++){
      let age=f-first-pass*period;
      let x=d[i]/250-10,y=90;
      const a=d[i+2]/65535-.5;
      const u=Math.sin(a),v=-Math.cos(a);
      if(age< -2)continue;
      const alpha=clip((age+2)/4);
      for(let j=0;j<6;j++){
        const speed=d[3+j]/10000;
        const top=(-8-y)/v,side=u===0?Infinity:(u>0?w-8-x:-8-x)/u;
        const length=Math.min(top,side);
        if(age*speed<length){
          dot(ink,225+j,8*i+j+pass*65536,x+u*age*speed,y+v*age*speed,u*speed,v*speed,alpha);
          break;
        }
        x+=u*length;y+=v*length;
        age-=length/speed;
        if(side<top)x-=Math.sign(u)*w;
        else y+=h;
      }
    }
  }
}

// Radial flight, sampled at 5-tick intervals, accelerates after the
// first tight coil. Extend the endpoints to keep the tangent continuous.
const flight=[-7,0,7,14,21,28,34.8,42.25,52.3,64.7,78,92.8,107.2,122,136.8,151.6,166.4,181.2,196];
function hierarchy(no:number,f:number,ink:Ink,d:Uint16Array){
  const ways=d[1];
  for(let w=0;w*120+d[0]/100<f;w++){
    const phase=f-w*120-d[0]/100;
    if(phase>=136)continue;
    const at=3+2*(w%d[2]);
    const direction=d[at]?1:-1;
    for(let j=0;j<60;j++){
      const age=phase-j;
      if(age<=0||age>=76)continue;
      const a=(d[at+1]/1000-30+direction*j)*rad;
      const r=spline(flight,1+age/5),speed=(spline(flight,1+(age+.1)/5)-r)*10;
      for(let k=0;k<ways;k++){
        const theta=a+tau*k/ways,u=Math.cos(theta),v=Math.sin(theta);
        dot(ink,231,1+w*1024+k*64+j,96+u*r,96+v*r,u*speed,v*speed,clip(age/3));
      }
    }
  }
  if(no===81)return;
  const start=3+2*d[2],rows=(d.length-start)/2;
  const gap=no===82?108:no===83?60:35;
  for(let i=0;i<rows+21;i++){
    const j=start+(i%rows)*2;
    const birth=i<rows?d[j]/100:d[d.length-6]/100+gap*(1+Math.floor((i-rows)/3))+10*((i-rows)%3);
    const age=f-birth;
    if(age<=0||age>72)continue;
    for(let k=82-no;k<=no-82;k++){
      const a=(90+d[j+1]/600-50+45*k)*rad;
      const u=2.5*Math.cos(a),v=2.5*Math.sin(a);
      dot(ink,209,13000+i*6+k,96+u*age,96+v*age,u,v,clip(age/4));
    }
  }
}

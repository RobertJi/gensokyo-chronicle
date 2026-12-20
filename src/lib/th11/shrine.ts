import {beam,clip,dot,ease,rad,ray,tau,type Ink} from '../th12/field.ts';

export function shrineAt(no:number,f:number,data:Uint16Array){
  if(no!==164)return {x:93,y:64};
  const i=Math.floor(f/80)%4,j=(i+1)%4,t=ease((f%80-42)/34);
  return {x:(data[11*i]*(1-t)+data[11*j]*t)/64,y:(data[11*i+1]*(1-t)+data[11*j+1]*t)/64};
}

function weave(f:number,ink:Ink,data:Uint16Array){
  for(let loop=0;loop<=f;loop+=420){
    const base=loop*1000+1,t=f-loop;
    for(let wave=0;wave<2;wave++){
      const age=t-wave*210;
      if(age<0||age>155)continue;
      for(let i=0;i<15;i++){
        const tail=6*(age-9-4*i)-144;
        beam(ink,150,base+wave*40+i,wave?192-tail:tail,16*i,wave*Math.PI,144,1);
        if(i<12)beam(ink,150,base+wave*40+i+20,wave?180-16*i:4+16*i,tail-30,Math.PI/2,144,1);
      }
    }
    let p=0;
    for(let w=0;w<4;w++){
      const x=[94.65,94.8,93.55,94.5][w],y=[64.55,63.8,66.1,64.5][w];
      for(let i=5;i<(w<2?33:37);i++,p+=5){
        const r=data[p]/128,a=data[p+1]*rad/100;
        const age=t-data[p+2]/32,turn=data[p+3]*rad/100,width=data[p+4]/32;
        const alpha=clip((t-20-210*(w>>1)-74*(w%2)-r*.92)/5);
        if(alpha<=0||age>213)continue;
        const step=1.5*(Math.max(0,age)+Math.max(0,width/2-Math.abs(age))**2/(2*width));
        for(let j=0;j<7;j++){
          const q=a+tau*j/7,u=Math.cos(q+turn),v=Math.sin(q+turn);
          dot(ink,w%2?12:10,base+100+p*10+j,x+r*Math.cos(q)+step*u,y+r*Math.sin(q)+step*v,u,v,alpha);
        }
      }
    }
  }
}

function fruits(f:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<=f/80;i++){
    const j=i%4*11,t=f-i*80;
    if(t>184)continue;
    for(let o=0;o<8;o++){
      const angle=rad*(data[j+2]/100-30)+o*tau/8;
      const x=data[j]/64+64*Math.cos(angle),y=data[j+1]/64+64*Math.sin(angle);
      const phase=data[j+3+o]*rad/100;
      for(let k=0;k<32;k++){
        const a=phase+k*tau/32;
        for(let h=0;h<6;h++){
          const age=t-23.26-2.5*h;
          if(age>0)ray(ink,95,1+i*2000+o*200+k*6+h,x,y,a,2,age);
        }
      }
    }
  }
}

function rice(f:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<80;i++){
    const age=f+20.55-11*i;
    if(age<0)break;
    if(age>64)continue;
    for(let j=0;j<5;j++){
      const a=data[1+i%data[0]]*rad/100+j*tau/5;
      for(let k=0;k<5;k++)ray(ink,95,1+i*25+j*5+k,93,64,a,4,age-k*1.5);
    }
  }
  for(let cycle=0;cycle<900&&cycle<=f+40;cycle+=451){
    for(let i=1+data[0];i<data.length;i+=8){
      const age=f-cycle-data[i]/32,alpha=clip((age+data[i+6]/32)/6)*clip((data[i+7]/32-age)/6);
      if(alpha<=0)continue;
      const u=data[i+3]/4096-4,v=data[i+4]/4096,g=data[i+5]/1000000;
      dot(ink,data[i+1]<96*128?11:13,3000+cycle*100+i,data[i+1]/128+age*u,
        data[i+2]/128+age*(v+g*age),u,v+2*g*age,alpha);
    }
  }
}

export function shrine(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no===163)return weave(f,ink,data);
  if(no===164)return fruits(f,ink,data);
  return rice(f,ink,data);
}

export function fruitGlow(ctx:CanvasRenderingContext2D,f:number,data:Uint16Array){
  const i=Math.floor(f/80),j=i%4*11,t=f-i*80;
  if(t<7||t>=47)return;
  ctx.save();ctx.globalCompositeOperation='screen';
  ctx.globalAlpha*=clip((t-7)/12)*clip((47-t)/19);
  for(let o=0;o<8;o++){
    const angle=rad*(data[j+2]/100-30)+o*tau/8;
    const x=data[j]/32+128*Math.cos(angle),y=data[j+1]/32+128*Math.sin(angle);
    const size=25+32*ease((t-9)/24);
    const g=ctx.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,'#fff8d8');g.addColorStop(.15,'#ff7267a5');
    g.addColorStop(.4,'#ff282945');g.addColorStop(.56,'#ffadacb9');g.addColorStop(1,'#ff453600');
    ctx.fillStyle=g;ctx.fillRect(x-size,y-size,2*size,2*size);
  }
  ctx.restore();
}

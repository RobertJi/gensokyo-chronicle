import {beam,ease,random,clip,dot,rad,type Ink} from '../th12/field.ts';

export function lateAt(no:number,f:number,data:Uint16Array){
  if(no===170)return {x:93,y:112};
  if(no===171){
    const t=Math.max(0,(f-9)/125),j=Math.min(3,Math.floor(t)),r=ease((t-j-.25)/.65);
    return {x:(data[2*j]*(1-r)+data[2*j+2]*r)/128,y:(data[2*j+1]*(1-r)+data[2*j+3]*r)/128};
  }
  if(no===172){
    const i=Math.min(6,Math.floor(f/100)),r=ease((f-i*100-41)/51);
    const q=(n:number,j:number)=>data[n*6+j]/256;
    const x=(n:number)=>(q(n,0)+q(n,3))/2;
    return {x:x(i)+(x(i+1)-x(i))*r,y:q(i,1)+(q(i+1,1)-q(i,1))*r+5};
  }
  if(no===173)return track(data,f+74);
  return {x:93,y:64};
}

const spin=(f:number)=>19.325-.20763*f-.00022833*f*f;
function graph(f:number,ink:Ink,data:Uint16Array){
  const phase=spin(f);
  for(let j=0;j<8;j++)beam(ink,j%2?156:155,1+j,93,112,(phase+j*45)*rad,162,1);
  for(let i=Math.max(0,Math.floor((f-230)/4));i*4<f;i++){
    const birth=i*4+1;
    if(birth>f)break;
    const a=spin(birth),gap=a-phase;
    if(gap>=45)continue;
    const opacity=clip((f-birth)/4)*clip((45-gap)/2.5);
    const j=i*2%data.length;
    const distance=Math.hypot(data[j]/128-93,data[j+1]/128-112);
    for(let j=0;j<8;j++){
      const angle=(a+45*j)*rad,u=Math.cos(angle),v=Math.sin(angle);
      dot(ink,j%2?10:15,20+i*8+j,93+distance*u,112+distance*v,v,-u,opacity);
    }
  }
}

function track(data:Uint16Array,k:number){
  const v=(k-50)/5;
  function at(j:number){
    const q=(i:number)=>data[4+2*Math.max(0,Math.min(data.length/2-3,i))+j]/128-64;
    const i=Math.floor(v),u=v-i;
    const x=q(i),y=q(i+1),a=(y-q(i-1))*.5,b=(q(i+2)-x)*.5;
    return x+u*(a+u*(3*(y-x)-2*a-b+u*(2*(x-y)+a+b)));
  }
  return {x:at(0),y:at(1)};
}

function gene(f:number,ink:Ink,data:Uint16Array){
  // Two opposed pens on one moving arm. Both stop on the figure,
  // then accelerate independently along their release directions.
  for(let k=Math.max(53,Math.floor(f-185));k<f+74;k++){
    const p=track(data,k),a=9*k*rad,r=clip((k-50)/53);
    const c=r*Math.cos(a),s=r*Math.sin(a);
    const dx=(data[0]/128-64)*c+(data[2]/128-64)*s;
    const dy=(data[1]/128-64)*c+(data[3]/128-64)*s;
    const t=Math.max(0,f-k),d=t<60?.025*t*t:t*3-90;
    for(let j=0;j<2;j++){
      const theta=(j?-52.875-7.875*k:118.125+10.125*k)*rad;
      const u=Math.cos(theta),v=Math.sin(theta);
      const gleam=1+clip(1-(f+74-k)/10);
      dot(ink,j?2:0,k*2+j,p.x+(j?-dx:dx)+u*d,p.y+dy+v*d,u*gleam,v*gleam,clip((f+74-k)/6));
    }
  }
}

function inkblot(f:number,ink:Ink,data:Uint16Array){
  for(let layer=0;layer<7;layer++){
    const j=layer%3,start=8.75+125*layer;
    if(f<start||f>start+590)continue;
    const k=layer<5?layer:layer-3;
    const x=data[2*k]/128,y=data[2*k+1]/128;
    for(let i=Math.max(0,Math.floor(f-start-325));i<260&&start+i<f;i++){
      const a=((j===0?-90:j===1?90:0)-6*(i+.5))*rad;
      const c=Math.cos(a),s=Math.sin(a),r=clip((i+.5)/60);
      const age=f-start-i,t=age-100;
      const d=1.8*(t< -1?0:t<1?(t+1)**2/4:t);
      const gleam=1+clip(1-age/10);
      for(const side of [-1,1]){
        const dx=j===0?-39*c+21*s:j===1?-53*c+17*s:side===1?-60*c:-6*c;
        const dy=j===0?21*c-39*s:j===1?17*c-19*s:side===1?-6*s:-60*s;
        dot(ink,j===0?0:j===1?2:6,layer*600+2*i+(side+3)/2,
          x+side*(r*dx+d*c),y+r*dy+d*s,side*c*gleam,s*gleam,clip(age/5));
      }
    }
  }
}

// Round off only the immediate vicinity of a wall so that the
// reflected heading can turn without a single-frame flip.
function reflect(x:number,lo:number,width:number){
  const q=(x-lo)%(2*width),d=width-Math.abs((q<0?q+2*width:q)-width);
  const smooth=(r:number)=>r+Math.max(0,3.2-r)**2/6.4;
  return lo+(d<width/2?smooth(d):width-smooth(width-d));
}
function embers(f:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<16;i++){
    const a=data[i*3+2]/256*rad;
    const x=data[i*3]/256,y=data[i*3+1]/256;
    const px=(t:number)=>reflect(x+2*Math.cos(a)*t,-3.5,192);
    const py=(t:number)=>reflect(y+2*Math.sin(a)*t,0,224);
    const age=f-Math.floor(i/2)*100;
    // The tip reflects first. Fading sparks retain the direction they
    // had when shed and keep fanning out after the tip has turned.
    for(let j=Math.max(0,Math.floor(age-37));j<age;j++){
      const t=age-j,key=100+i*1000+j;
      const s=(random(key*31)-.5)*.66;
      const u=(px(j+.5)-px(j-.5))*.5,v=(py(j+.5)-py(j-.5))*.5;
      dot(ink,215,key,px(j)+s*t*v,py(j)-s*t*u,u,v,clip((t-6)/5)*clip((36-t)/6));
    }
    for(let j=1;j>=0;j--){
      const t=age-j*6;
      if(t< -3)continue;
      dot(ink,213,i*2+j+1,px(t),py(t),px(t+.8)-px(t-.8),py(t+.8)-py(t-.8),clip((t+3)/5));
    }
  }
}

export function late(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no===170)return graph(f,ink,data);
  if(no===171)return inkblot(f,ink,data);
  if(no===172)return embers(f,ink,data);
  if(no===173)return gene(f,ink,data);
  throw Error('Missing study '+no);
}

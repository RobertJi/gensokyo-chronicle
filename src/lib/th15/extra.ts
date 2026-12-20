import {type Ink,clip,ease,dot,ray,tau,rad} from '../th12/field.ts';
const orbit=[
  [0,96,72],[56,122,80],[121,122,80],[178,96,64],[236,96,64],[303,74,79],
  [359,74,79],[420,44,79],[474,44,79]
];
const crawl=[
  [0,96,72],[110,96,72],[148,84,80],[226,84,80],[262,96,72],[353,96,72],
  [388,111,67],[462,111,67],[498,124,60],[550,124,60],[603,96,72]
];
export function travel(points:number[][],f:number){
  for(let i=1;i<points.length;i++){
    const [t,x,y]=points[i];
    if(f>t)continue;
    const [t0,u,v]=points[i-1],s=ease((f-t0)/(t-t0));
    return {x:u+(x-u)*s,y:v+(y-v)*s};
  }
  return {x:points.at(-1)![1],y:points.at(-1)![2]};
}
export function dreamAt(no:number,f:number,data:Uint16Array){
  if(no===107){
    const p=travel(orbit,f%474);
    const join=ease((f-474)/55);
    return f<474?p:{x:44+(p.x-44)*join,y:79+(p.y-79)*join};
  }
  if(no===109)return travel(crawl,f%603);
  const t=f<540?f:390+(f-540)%150;
  for(let j=4;j<data.length;j+=4){
    if(data[j]<t)continue;
    const a=ease((t-data[j-4])/(data[j]-data[j-4]));
    const x0=f>=540&&data[j-4]===390?data.length-3:j-3;
    return {x:(data[x0]*(1-a)+data[j+1]*a)/100,y:(data[x0+1]*(1-a)+data[j+2]*a)/100};
  }
  return {x:65.5,y:59};
}
export function dream(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no===107){
    for(let j=0;j<2;j++)for(let i=0;i<data.length;i+=4){
      const age=f-data[i]-j*474;
      if(age>0&&age<=145)ray(ink,35,1+10000*j+i,(data[i+1]-4000)/100,(data[i+2]-4000)/100,data[i+3]*rad/100,2.2,age);
    }
  }else if(no===108)express(f,ink,data);
  else{
    for(let j=Math.max(0,Math.floor(f)-559);j<=f;j++){
      const a=(j-91.5)*2*rad,x=96.1+64*Math.cos(a),y=160.25+64*Math.sin(a);
      const age=f-j-1;
      for(let k=0;k<3;k++)ray(ink,14,4*j+k+1,x,y,data[j%540]*rad/100+tau*k/3,.5,age);
    }
    const a=(f-91.5)*2*rad;
    dot(ink,114,5000,96.1+64*Math.cos(a),160.25+64*Math.sin(a),0,0,1);
  }
}
// The nine columns stay parallel. Project their measured V-shaped
// offsets on the normal to the direction of travel, then accelerate.
const trains=[[96,72,13.7],[84.7,80,-27.2],[70,80,-.73],[84,76,-18.76],
  [69.6,73,1.85],[55,69,-25.8],[66,58,11.25],[77,67,-19.35],[66,58,-1.1]];
function express(f:number,ink:Ink,data:Uint16Array){
  for(let j=0;j<48;j++){
    const i=j*4;
    const group=i<data.length?i:4*(19+(j-19)%10);
    const age=f-(i<data.length?data[i]:data[data.length-4]+15*(j-data.length/4+1));
    if(age<0||age>53)continue;
    const a=(data[group+3]/100+.069*Math.max(0,16-age)**2)*rad;
    const r=4.12*(age-.66);
    for(let k=0;k<32;k++){
      const theta=a+tau*k/32,u=Math.cos(theta),v=Math.sin(theta);
      dot(ink,68,1+j*32+k,data[group+1]/100+r*u,data[group+2]/100+r*v,4.12*u,4.12*v,clip(age/6));
    }
  }
  for(let j=0;j<13;j++){
    const [x,y,angle]=trains[j<9?j:6+j%3],u=Math.cos(angle*rad),v=Math.sin(angle*rad);
    const start=1.35+64*j;
    for(let l=0;l<12;l++){
      const h=f-start-3*l;
      if(h<=0||h>52)continue;
      const r=1.05*h+.1*(h*h-Math.max(0,h-34)**2),speed=Math.min(7.85,1.05+.2*h);
      for(let k=-4;k<=4;k++){
        const d=r-6.25*Math.abs(k);
        dot(ink,80+k+4,5000+150*j+10*l+k+4,x+8*k*u-d*v,y+8*k*v+d*u,-v*speed,u*speed,clip(h/6)*clip((52-h)/5));
      }
    }
  }
}

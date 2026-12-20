import {clip,ray,rad,tau,type Ink} from '../th12/field.ts';

export function sunAt(no:number,_f:number,_data:Uint16Array){
  return {x:96,y:no<155?64:112};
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

export function sun(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=146)return fusion(f,ink,data);
  if(no<=150)return flares(no,f,ink,data);
  throw Error('Missing solar pattern '+no);
}

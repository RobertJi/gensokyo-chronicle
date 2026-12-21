import {type Ink,clip,rad,dot} from '../th12/field.ts';

export function sister(no:number,side:number){
  return {x:96+(2*side-1)*(no===109?16:64),y:no===109?64:80};
}
export function duoAt(no:number,_f:number,_d:Uint16Array){
  return sister(no,no===109?0:1);
}

function rounding(x:number){
  const r=Math.abs(x);
  return r<6?r*r/12+3:r;
}

function reflect(x:number){
  return 192-rounding(192-rounding((x+2112)%384-192));
}

// A blue note on the right and an amber one on the left keep their
// colours when they exchange the fast spiral and the banked shots.
export function duo(no:number,f:number,ink:Ink,d:Uint16Array){
  const first=no===109?15:14;
  const dt=no===109?1:1.5;
  const count=no===109?324:200;
  for(let side=0;side<2;side++){
    const {x,y}=sister(no,side);
    const id=side?214:219;
    const base=side*10000+1;
    for(let cycle=0;cycle<3;cycle++){
      const start=first+(no===109?0:325*(1-side))+cycle*(no===109?324:650);
      for(let i=0;i<count;i++){
        const t=f-start-i*dt;
        if(t<=0)break;
        if(t>121)continue;
        const k=(side*count+i)*2;
        const angle=d[k]/100,omega=d[k+1]/10000-2;
        const a=(angle+omega*(t-27)+27*.745*(1-2*side))*rad;
        const r=no===109?t*(1.329+t*(.0158-.000059*t))-.35:.47+.61*side+t*(1.347+t*(.01315-.000059*t));
        const v=no===109?1.329+t*(.0316-.000177*t):1.347+t*(.0263-.000177*t);
        const c=Math.cos(a),s=Math.sin(a),rot=r*omega*rad;
        dot(ink,id,base+i+cycle*1000,x+r*c,y+r*s,v*c-rot*s,v*s+rot*c,clip(Math.min(t,121-t)/4));
      }
      if(no===109)continue;
      const part=first+325*side+cycle*650;
      // After the initial acceleration the reflected notes travel at
      // constant speed. Only the lateral walls and ceiling reflect.
      for(let i=0;i<300;i++){
        const t=f-part-i;
        if(t<=0)break;
        if(t>165)continue;
        const a=(side?110.05+7.91*i:216.55-8.05*i)*rad;
        const c=Math.cos(a),s=Math.sin(a);
        const h=Math.min(t,60);
        const r=h*(1.466+.0092*h)+2.62*(t-h);
        const v=t<60?1.466+.0184*t:2.62;
        const px=x+r*c,py=y+r*s;
        const rx=reflect(px),ry=rounding(py);
        dot(ink,id,base+3500+cycle*1000+i,rx,ry,
          10*(reflect(px+.1*c*v)-rx),10*(rounding(py+.1*s*v)-ry),clip(Math.min(t,165-t)/4));
      }
    }
  }
}

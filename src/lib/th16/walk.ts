import {type Ink,rad,clip,dot,spline} from '../th12/field.ts';

const changes=[
  [19,40,64,92],
  [12,25,40,58,78,105,138],
  [12,25,40,58,78,105,138],
  [28,62,104,160],
];
export function walk(no:number,d:Uint16Array){
  const x:number[]=[],y:number[]=[];
  for(let j=0;j<d.length;j+=2){x.push(d[j]/16);y.push(d[j+1]/16)}
  for(let j=x.length-2;j>=0;j--){x.push(x[j]);y.push(y[j])}
  function sight(t:number){
    const j=Math.max(0,10*t)%(x.length-1);
    return {x:spline(x,j),y:spline(y,j)};
  }
  const k=no-23,n=Math.min(4,k+2),end=32+n*30;
  const shots=[];
  for(let i=0,s=[3.15,2.9,3.45,3.44][k];s<910;i++){
    const a=rad*(90-137.5*i),u=Math.cos(a),v=Math.sin(a);
    const p=[96.25+u*30],q=[64.25+v*30],dir=[a];
    for(let h=0;h<=n;h++){
      const len=h&&k===3?33.4:27.5;
      const xx=p[h]+len*Math.cos(dir[h]),yy=q[h]+len*Math.sin(dir[h]);
      const dest=sight((s+32+h*30+[4,0,0,-1][k])/30);
      p.push(xx);q.push(yy);
      dir.push(h===n?a:Math.atan2(dest.y-yy,dest.x-xx));
    }
    shots.push({s,p,q,dir});
    s+=(k===3?3:4.5)-.5*changes[k].filter(j=>i>=j).length;
  }
  function visit(t:number,ink:Ink){
    const f=t*30;
    for(let i=0;i<shots.length;i++){
      const {s,p,q,dir}=shots[i],age=f-s;
      if(age<=0)break;
      if(age>end+220)continue;
      const j=Math.min(n+1,Math.max(0,Math.floor((age-2)/30)));
      const r=age-(j?2+j*30:0);
      const h=r<2?r*r/4:r-1;
      let dist=0;
      if(j<=n){
        const g=clip(h/29);
        dist=(j&&k===3?33.4:27.5)*g*(2-g);
      }else{
        const z=Math.max(0,r+[-5,3,3,7][k]);
        dist=(z<50?.02*z*z:2*z-50)-(k===3?.98:k===0?0:.18);
        if(r<2&&k)dist*=r*(1-r/4);
      }
      // Rotate through the short arc during each pause. Tangent magnitude
      // carries the continuous colour transition to the brush.
      const next=dir[j+1]??dir[j],delta=next-dir[j];
      const phase=dir[j]+Math.atan2(Math.sin(delta),Math.cos(delta))*clip((r-(j?26:28))/4);
      const tone=1+clip((age-end+1)/5);
      dot(ink,13,i+1,p[j]+dist*Math.cos(dir[j]),q[j]+dist*Math.sin(dir[j]),tone*Math.cos(phase),tone*Math.sin(phase),clip(age/5));
    }
  }
  return {no,emitter:()=>({x:96,y:64}),visit,sight};
}

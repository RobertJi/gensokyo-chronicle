import {type Ink,clip,dot,ease,rad} from '../th12/field.ts';

export function autumn(no:number,d:Uint16Array){
  const period=[312,220,200,90][no-79];
  let at=0;
  const series=[];
  while(at<d.length){
    const length=d[at++];
    const shots=Array.from({length},()=>{
      const x=d[at++]/100-10,s=d[at++]/100-10,w=d[at++]/20000-1;
      const v=d[at++]/20000,b=d[at++]/10000,m=d[at++]/500,g=d[at++]/1500000;
      const end=d[at++]/100,angle=(d[at++]/100-180)*rad,acc=d[at++]/10000;
      const bx=x+w*end,by=224.25-(v+b)*m*.5-b*(end-m)+.5*g*(end-m)**2;
      const leaves=bx< -7||bx>199;
      return {x,s,w,v,b,m,g,end,by,acc,u:leaves?w:Math.cos(angle),r:leaves?1:Math.sin(angle)};
    });
    series.push(shots);
  }
  function visit(t:number,ink:Ink){
    const f=30*t-(no===79?11*ease((30*t-296)/68):0);
    for(let wave=Math.max(0,Math.floor((f-485)/period));wave*period<=f+6;wave++){
      for(let i=0;i<series.length;i++){
        const row=series[i],p=row[wave%row.length],flip=Math.floor(wave/row.length)%2;
        const {x,s,w,v,b,m,g,end,by,acc,u,r}=p;
        const h=f-wave*period-s,q=h-end;
        if(h<=-4||q>116)continue;
        // Ease out of the descending arc as the core turns red.
        const lift=h-(q<=-3?0:q>=3?q:(q+3)**2/12);
        const a=Math.min(lift,m),dt=Math.max(0,q),speed=Math.min(59,dt);
        const dist=acc*speed*(dt-.5*speed);
        const left=x+w*lift+u*dist;
        const y=lift===end?by+r*dist:224.25-v*a-(b-v)*a*a/(2*m)-b*(lift-a)+g*.5*(lift-a)**2+r*dist;
        const heat=ease((q+5)/10);
        const phi=Math.atan2(-v-(b-v)*a/m+g*(lift-a),w);
        const turn=Math.atan2(r,u);
        const angle=phi+heat*Math.atan2(Math.sin(turn-phi),Math.cos(turn-phi));
        const dx=(1+heat)*Math.cos(angle),dy=(1+heat)*Math.sin(angle);
        dot(ink,32,1+wave*1000+i,flip?192-left:left,y,flip?-dx:dx,dy,clip((h+4)/7));
      }
    }
  }
  return {no,visit,sight:()=>null,emitter:(t:number)=>({x:96+10*Math.sin(.7*t)*clip(t-4),y:64+2*Math.sin(t)})};
}

import {type Ink,clip,dot,spline} from '../th12/field.ts';

export function starField(data:Uint16Array,period:number,id=25){
  const stars=[] as Array<{s:number,x:number[],y:number[]}>;
  for(let i=0;i<data.length;){
    const s=data[i++]-256,n=data[i++];
    const x=[],y=[];
    for(let j=0;j<n;j++){x.push(data[i++]/64-256);y.push(data[i++]/64-256)}
    stars.push({s,x,y});
  }
  return (f:number,ink:Ink)=>{
    for(let r=Math.max(0,Math.floor((f-580)/period));r*period<=f+65;r++){
      for(let i=0;i<stars.length;i++){
        const p=stars[i],phase=(f-r*period-p.s)/6;
        if(phase<0||phase>=p.x.length-1)continue;
        const x=spline(p.x,phase),y=spline(p.y,phase);
        const u=spline(p.x,phase+.08)-spline(p.x,phase-.08);
        const v=spline(p.y,phase+.08)-spline(p.y,phase-.08);
        const opacity=clip((y+10)/8)*clip((235-y)/9);
        dot(ink,id,4000000+1000*r+i,r%2?192-x:x,y,r%2?-u:u,v,opacity);
      }
    }
  };
}

export function tanabata(no:number,data:Uint16Array){
  const stars=starField(data,[252,226,226,158][no-55]);
  const emitter=(t:number)=>({x:96+Math.sin(.76*t)*9*clip(t-6),y:64+3*Math.sin(1.6*t)});
  return {no,emitter,sight:()=>null,visit(t:number,ink:Ink){stars(30*t,ink)}};
}

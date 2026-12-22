import {clip, type Ink} from '../th12/field.ts';

// Paired white cores. Separate lighting from the spreading small rounds so
// the halo never becomes a second collision surface.
const cores=[
  [42.62,44.43,41,86],[44.65,46.37,100,191],[46.21,48.33,5,153],
  [49.11,51.39,100,68],[50.75,53.1,98,200],[51.97,54.24,5,163],
  [53.1,55.07,5,50],[55,56.89,100,36],[55.98,57.94,100,155],
  [56.72,58.26,100,95],[61.1,63.52,87,21],[62.53,64.52,100,58],
  [63.5,65.42,100,119],[64.53,66.34,100,175],[65.37,67.31,81,189]
];
export function flare(t:number,ink:Ink){
  for(const [i,[start,end,left,y]] of cores.entries()){
    const h=t-end;
    if(t<start||h>3.9)continue;
    for(let j=0;j<2;j++){
      const x=left+87*j,key=14000+i*200+j*100;
      const light=clip((t-start)*7)*clip((.24-h)*5);
      if(light)ink(138,x,y,0,0,light,key);
      if(h<-.08)continue;
      for(let k=0;k<24;k++){
        const a=Math.PI*k/12+.42*i,u=Math.cos(a),v=Math.sin(a);
        const d=9+(h+.08)*(25+7*(k%2));
        ink(5,x+d*u,y+d*v,u,v,clip((h+.08)*8)*clip((3.9-h)*2),key+1+k);
      }
    }
  }
}

// P74 is 30000/1001 Hz. Evaluate a row from its two fitted endpoints.
// During partial occlusions the unfitted tip can still follow its own spline.
export function seals(t:number,ink:Ink,rows:Uint16Array,loose:(f:number,ink:Ink)=>void){
  const f=t*30000/1001+30;
  const lines=[];
  for(let i=0;i<rows.length;){
    const from=rows[i],to=rows[i+1],id=rows[i+2],n=rows[i+3],base=i+4;
    i=base+4*n;
    if(from>f)break;
    if(f>=to)continue;
    const s=(f-from)/3,j=Math.floor(s),k=base+4*j;
    const at=(axis:number)=>((rows[k+axis]*(1-s+j)+rows[k+axis+4]*(s-j))/128-64);
    const x=at(0),y=at(1),u=at(2)-x,v=at(3)-y,length=Math.hypot(u,v);
    if(length<12)continue;
    const a=clip((f-from)/5)*clip((to-f)/5);
    lines.push({x,y,u,v,length});
    for(let p=0;p<16;p++){
      const d=4.37*p;
      if(d>=length)break;
      ink(id,x+u*d/length,y+v*d/length,u/length,v/length,a*clip((length-d)/4),20000+4*base+p);
    }
  }
  loose(t*30,(id,x,y,u,v,a,key)=>{
    for(const line of lines){
      const dx=x-line.x,dy=y-line.y;
      const w=clip((dx*line.u+dy*line.v)/line.length**2);
      if((dx-w*line.u)**2+(dy-w*line.v)**2<52)return;
    }
    ink(id,x,y,u,v,a,key!);
  });
}

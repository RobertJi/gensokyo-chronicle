import {clip,ease,type Ink} from '../th12/field.ts';

const edges:number[][]=[];
for(const side of [-1,1])for(const row of [0,55])for(let j=0;j<4;j++)
  edges.push([j*48,112+side*(row+j%2*27),48,side*(1-2*(j%2))*27]);
for(const [x,y]of [[48,85],[48,139],[144,85],[144,139],[96,57],[96,167]])
  edges.push([96,112,x-96,y-112]);
for(const x of [0,192])for(const y of [57,167])edges.push([x,y,0,112-y]);

export function lattice(t:number,ink:Ink,samples:Uint16Array){
  const n=edges.length,i=Math.floor(t*10),k=i*n,q=t*10-i;
  for(let j=0;j<n;j++){
    const [x,y,u,v]=edges[j];
    const a=clip(((1-q)*samples[k+j]+q*samples[k+n+j]-200)/760);
    if(a<.02)continue;
    ink(140,x,y,u,v,a,50001+j);
    ink(110,x+u,y+v,0,0,a,50051+j);
  }
}

const pulses=[[1.77,3.33],[5.73,7.6],[9.77,11.6],[13.53,15.2],[16.93,18.47],
  [20,21.57],[23.93,25.57],[27.67,29.13],[31.03,32.47],[34.37,35.9],[37.7,39.23],
  [41.03,42.27],[43.53,44.6],[48.3,49.37],[52.97,54.03],[57.6,59.13],[61.8,63.9],[66.37,68.67]];
export function divisions(t:number,ink:Ink,capsules:Uint16Array){
  const j=pulses.findLastIndex(([s])=>t>=s-.24);
  if(j<0)return;
  const [from,to]=pulses[j],next=pulses[j+1]?.[0]??71;
  const light=ease((t-from+.24)/.33)*ease((to+.11-t)/.29);
  const a=ease((t-to+.21)/.31)*ease((next+.03-t)/.29);
  const age=clip((t-to)/(next-to)),spread=19*Math.sin(age*Math.PI)**2;
  for(let axis=0;axis<2;axis++){
    if(j<5&&axis||j>5&&j<12&&!axis)continue;
    for(let k=0;k<(axis?7:6);k++){
      const p=1+38*k,key=40000+axis*2000+k*100;
      if(light>.01)ink(155,axis?0:p,axis?p:0,axis?224:0,axis?0:224,light,key);
      if(a<.01)continue;
      for(let i=0;i<35;i++){
        const offset=i%2?spread:-spread;
        const travel=i*6.5+3*Math.sin(age*6+j)+(j<12?0:spread*Math.sin((i%4)*Math.PI/2));
        ink(5,axis?travel:p+offset,axis?p+offset:travel,0,0,a,key+i+1);
      }
    }
  }
  for(let i=0;i<capsules.length;i+=4){
    const s=t-capsules[i]/1000,p=capsules[i+1]/100,vel=capsules[i+2]/100-300;
    const y=112+s*vel,vertical=capsules[i+3];
    if(y< -45||y>269)continue;
    ink(208,vertical?p:y,vertical?y:p,vertical?0:1,vertical?1:0,1,48001+i);
  }
}

import {cs,sn,tau,clip,sample,ring,type Ink} from './field.ts';

const radii=[0,19,37,54,70,81,90,96,99,102,106,110,114,120,125,131,137,143,149,155,161,167,173,179,185,191];
// The radial envelope is shared, the phase and launch stamp are per wave.
export function annual(rows:number[][],f:number,ink:Ink){
  for(const row of rows){
    const age=f-row[0];
    if(age<0||age>=242)continue;
    const r=sample(radii,age/10);
    ring(ink,23,60,95.5,63.5,r,sample(row,1+age/4)*.001,clip(age/6),.96,age*.014);
  }
}
export function iron(f:number,ink:Ink){
  for(let j=0;j<6;j++){
    const r=6.52*(j+1),t=f-6*j;
    if(t>0)ring(ink,20,48,96,112,r*clip(t/15),.02*f,clip(t/9)*.94,.89,.5);
  }
}

// Five interlaced circles alternate with the pinwheel. Individual seals
// leaving the figure continue on their own paths in the outer field.
export function faith(rows:number[][],f:number,ink:Ink){
  const i=Math.min(rows.length-2,Math.floor(f/6)),s=clip(f/6-i);
  const layer=(j:number)=>rows[i][j]*(1-s)+rows[i+1][j]*s;
  const green=layer(3)>layer(0);
  for(const j of green?[2,1,0,5,4,3]:[5,4,3,2,1,0]){
    const alpha=clip((layer(j)-.16)/.84);
    if(alpha<.06)continue;
    const count=j<3?5:7;
    const size=[24,27,33,20,28,33][j],d=[24,42,59,21,39,58][j];
    const id=[40,44,41,43,43,42][j];
    const width=j===0?42:35;
    for(let k=0;k<count;k++){
      const a=k*tau/count+(j%2===0?-1:1)*tau/4+(j>=3?.35:0);
      const x=95.5+d*cs(a),y=79.5+d*sn(a);
      for(let h=0;h<width;h++){
        const position=h/width;
        const sweep=clip((alpha-position+.16)*5);
        if(!sweep)continue;
        const b=a+(position-.5)*(j===0?tau:j<3?4.6:3.35)+(j>=3?1:0);
        const px=x+size*cs(b),py=y+size*sn(b);
        if(px< -7||px>199||py< -8)continue;
        ink(id,px,py,cs(b),sn(b),sweep*alpha,.94);
      }
    }
  }
}

export function harvest(no:number,beats:number[][],f:number,ink:Ink){
  for(const [cross,phase] of beats){
    for(const side of [-1,1,0]){
      if(!side&&no!==85)continue;
      const t=f-cross-(side?0:12);
      if(t< -11||t>26)continue;
      const r=t<=0?50+4.55*t:50+t*(4.61-.061*t);
      const x=95.5+side*16,y=side?83.5:71.5;
      const color=side===0?11:side>0?10:no>=84?13:14;
      ring(ink,color,no===82?35:50,x,y,r,phase,clip((t+11)/3)*clip((26-t)/7),1.36);
    }
  }
}

export function vortex(rows:number[][],f:number,ink:Ink){
  const i=Math.min(rows.length-2,Math.floor(f/3)),s=clip(f/3-i);
  const a=rows[i],b=rows[i+1],open=clip((f-42)/10);
  for(let j=0;j<a.length;j+=2){
    const x=a[j]+s*(b[j]-a[j]),y=a[j+1]+s*(b[j+1]-a[j+1]);
    const strength=clip((Math.hypot(x,y)-24)/36)*open;
    if(!strength)continue;
    const r=6+j*2,theta=-Math.atan2(y,x)/5;
    ring(ink,30,5,95.5,59.5,r,theta,strength,.92,.84);
    if(r>24)ring(ink,30,5,95.5,59.5,r,theta+.095,strength*.85,.91,.84);
  }
}

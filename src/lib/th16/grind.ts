import {type Ink,clip,ease,random,tau,dot} from '../th12/field.ts';

export function grind(no:number,d:Uint16Array){
  const span=no===13?60:112,tiers=Math.max(2,no-12);
  const rate=[1,.99,.986,1][no-13];
  const target=no===13?32:61;
  const rows=[];
  for(let j=0,p=1;j<d[0];j++){
    const count=d[p+4],sign=d[p+3]?1:-1;
    const row={t:d[p]/32,x:d[p+1],y:d[p+2]/16,sign,
      particles:[] as {x:number,release:number,a:number,s:number}[]};
    p+=5;
    for(let k=0;k<count;k++,p+=4){
      row.particles.push({x:d[p]/64-5,release:d[p+1]/64,a:d[p+2]/4096-4,s:d[p+3]/4096});
    }
    // Populate the remaining gaps along each row in order of size.
    while(row.particles.length<target){
      const xs=[0,...row.particles.map(r=>r.x),span].sort((a,b)=>a-b);
      let x=0,g=-1;
      for(let i=1;i<xs.length;i++)if(xs[i]-xs[i-1]>g){
        g=xs[i]-xs[i-1];x=xs[i]-.5*g;
      }
      const id=107*j+row.particles.length;
      row.particles.push({x,release:(no<15?30:27)+random(310+id)*47,
        a:tau*random(id+833)+(no<15?.34:0)*Math.cos(tau*random(id+833)),s:1.2*rate});
    }
    rows.push(row);
  }
  const period=[315,374,266,294][no-13];
  const groups=rows.filter((_,i)=>i%tiers===0);
  function emitter(t:number){
    const f=(30*t)%period;
    let i=0;
    while(i+1<groups.length&&f>=groups[i+1].t)i++;
    const l=groups[i],r=groups[(i+1)%groups.length];
    const k=ease(1-(r.t+(i===groups.length-1?period:0)-f)/31);
    return {x:l.x+32+(r.x-l.x)*k,y:l.y+(r.y-l.y)*k};
  }
  function visit(t:number,ink:Ink){
    for(let j=0;j*period<=30*t;j++)for(let i=0;i<rows.length;i++){
      const row=rows[i],f=30*t-j*period-row.t;
      if(f< -1||f>570)continue;
      for(let k=0;k<row.particles.length;k++){
        const a=row.particles[k],h=f-a.x/9/rate;
        if(h<=0)continue;
        const age=h-a.release/rate;
        const s=age< -1?0:age>1?age:(age+1)**2/4;
        const u=a.s*Math.cos(a.a),v=a.s*Math.sin(a.a),r=clip((age+1)/2);
        const x=row.x+row.sign*a.x+s*u,y=row.y+.6*rate*h+s*v;
        dot(ink,6,1+10000*j+200*i+k,x,y,u*r,.6*rate+v*r,clip(h/4)*clip((545-h)/15));
      }
    }
  }
  return {no,emitter,visit,sight:()=>null};
}

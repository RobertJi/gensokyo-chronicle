import {type Ink,random,clip,dot,ease,rad} from '../th12/field.ts';

// Correct encoder stalls by spreading the missing time over the nearby slow interval.
function phase(n:number,f:number){
  if(n===87)return f-.2-.5*ease((f-18)/19)-2*ease((f-82)/18)-.5*ease((f-124)/20);
  if(n===89)return f-.25-ease((f-65)/10)-ease((f-96)/10)-ease((f-161)/10)-ease((f-186)/14)
    -6*ease((f-212)/33)-3*ease((f-249)/32)-24*ease((f-268)/63);
  return f-(n===88?.75:.25);
}
export function april(no:number,d:Uint16Array){
  const period=[405,365,311,315][no-87],share=[0,0,.15,.34][no-87];
  function visit(t:number,ink:Ink){
    const f=phase(no,t*30);
    for(let wave=0;wave*period<=f+29;wave++){
      const age=f-period*wave,flip=wave%2?-1:1;
      for(let j=0;j<d[0];j++){
        const h=age-j*4;
        if(h<0||h>31)continue;
        for(let k=-5;k<=5;k++){
          const a=rad*(d[j+1]/1000-32+16*k);
          const u=flip*Math.sin(a),v=-Math.cos(a);
          dot(ink,35,1+wave*5000+j*12+k+5,96+u*5*h,96+v*5*h,u,v,clip(h/4));
        }
      }
      for(let i=1+d[0];i<d.length;i+=4){
        // 实机的花瓣成片落下，叠在一起的会漏数，按差额在旁边补上。
        for(let c=0;c<(random(i+.3)<share?2:1);c++){
          const q=age-d[i]/100-(c?14*random(i)-7:0);
          if(q< -110||q>335)continue;
          const side=c?(random(i+.6)<.5?-1:1)*(12+20*random(i+.8)):0;
          const x=d[i+1]/100-30+side,v=d[i+2]/50000-.5-side*.0035,g=d[i+3]/2000000;
          // Round the turning point over five ticks without breaking shot identity.
          const down=Math.min(q+32,0),up=Math.max(0,q);
          const y=224+3*q+.016*down*down+g*up*up-5.96*(q< -2.5?0:q>2.5?q:(q+2.5)**2/10);
          const a=Math.atan2(3+.032*down,flip*v),color=1+ease((q+4)/7);
          dot(ink,35,1000+wave*5000+i+c*2000,96+flip*(x+q*v-96),y,Math.cos(a)*color,Math.sin(a)*color,1);
        }
      }
    }
  }
  return {no,visit,sight:()=>null,emitter:()=>({x:96,y:96})};
}

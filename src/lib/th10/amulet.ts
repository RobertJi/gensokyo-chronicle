import {clip,cs,sample,sn,tau,type Ink} from './field.ts';

// Each branch lays down successive five-way bursts. Only the launch
// position and phase move between waves. Distances are in the 192×224
// measuring field and time is in 30 Hz reference frames.
const turns=[1,-1,-1,1,0,1,-1,-1,1,0,1];
const launch=[0,0,7.1,12.8,17.4,21.3,24.9,27.45,29];
const flash=[.18,.23,.93,.58,.36,.34,.12];
const period=180;
const visible=(x:number,y:number)=>x>=-8&&x<=200&&y>=-8&&y<=232;

export function amulet(no:number,profiles:number[][],horizon:number){
  // Six, eight, ten and twelve branches from Easy up to Lunatic
  const [branches,speed,reach,first]=[[6,1,56.4,70],[8,1,56.4,69],[10,1,56.55,70],[12,1.1,60.08,72]][no-15];
  const bend=35.55;
  // Join the measured launch to the constant-speed flight at frame 8.
  const correction=reach+(8-bend)*speed-launch[8];
  const waves=Array.from({length:Math.ceil(horizon*30/period)},(_,i)=>{
    // Beyond the footage, revisit the measured positions with a new
    // phase, fixed for seeking and for the separate route solver.
    const [x,y,start]=profiles[i%profiles.length];
    const phase=start+Math.floor(i/profiles.length)*tau*.381966;
    const arms=Array.from({length:branches},(_,j)=>{
      const a=phase+j*tau/branches;
      const rays=Array.from({length:5},(_,k)=>[cs(a+k*tau/5),sn(a+k*tau/5)]);
      return {dx:cs(a),dy:sn(a),rays};
    });
    return {x,y,arms};
  });
  function emitter(t:number){
    const f=Math.max(0,t*30),i=Math.min(waves.length-1,Math.floor(f/period));
    const p=waves[i],q=waves[i+1]??p;
    const u=clip((f-i*period-155)/25),s=u*(2-u);
    return {x:p.x+(q.x-p.x)*s,y:p.y+(q.y-p.y)*s};
  }
  function visit(t:number,draw:Ink){
    const f=t*30;
    for(let i=Math.max(0,Math.floor((f-160)/period)-1);i<waves.length;i++){
      const time=f-i*period-first;
      if(time< -5)break;
      const {x,y,arms}=waves[i];
      // The violet trails and the red launch flashes carry no hitbox.
      if(time<69){
        for(let j=0;j<turns.length;j++){
          const a=time-5*j;
          if(a< -5||a>=19)continue;
          const r=5.5+5*j;
          const opacity=clip((a+5)/3)*clip((19-a)/10);
          for(const {dx,dy} of arms)draw(81,x+dx*r,y+dy*r,0,0,opacity,1);
        }
      }
      for(let j=0;j<turns.length;j++){
        const a=time-5*j;
        if(a< -4)break;
        const r=5.5+5*j,turn=turns[j];
        const distance=a<8?sample(launch,a)+correction*clip((a-1)/6)
          :reach+(a-bend)*speed;
        const forward=turn?Math.min(distance,reach):distance;
        const lateral=turn*Math.max(0,distance-reach);
        const tilt=turn*clip(a-bend+.5)*tau/4,co=cs(tilt),si=sn(tilt);
        const alpha=clip((a-.6)*1.4);
        for(const {dx,dy,rays} of arms){
          const ox=x+dx*r,oy=y+dy*r;
          if(a<2)draw(82,ox,oy,0,0,clip(a+4)*clip(2-a),sample(flash,a+4));
          if(!alpha)continue;
          for(const [u,v] of rays){
            // A rice grain that left the field before the right-angle
            // turn must not slip back in through an edge afterwards.
            const cx=ox+forward*u,cy=oy+forward*v;
            if(!visible(cx,cy))continue;
            const px=cx-lateral*v,py=cy+lateral*u;
            if(visible(px,py))draw(18,px,py,u*co-v*si,u*si+v*co,alpha,1);
          }
        }
      }
    }
  }
  return {visit,emitter};
}

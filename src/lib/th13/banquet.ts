import {type Ink,clip,dot,ease,rad,tau} from '../th12/field.ts';

const rank=(n:number)=>n===125?4:n-75;
const scale=(n:number)=>n===76?1.195/1.2:n===77?.995:1;
const omega=[1.2,1.2,-1.8,-2.1,-1.8];
const intercept=[5.23,4.27,107.88,55.42,70.33];
export function banquetAt(n:number,f:number){
  const h=ease((f*scale(n)-53)/109);
  return {x:96,y:152-h*118};
}

// A strand is indexed by the instant a grain passes closest to the
// centre. Across the mature fan every grain travels along its own
// tangent, so changing the spin changes both the size and the winding.
function wheel(n:number,t:number,ink:Ink){
  const k=rank(n),count=k===4?5:3;
  const x=n===76?96:96.25,y=152.25;
  const first=k<2,fast=k===3,off=k===4?6:0;
  const d=t<43?0:t>59?t-51:(t-43)**2/32;
  const yaw=first?-17+.124*d+.00047*d*d:(fast?65:72)+off-(fast?.29:.247)*d-.00104*d*d;
  const pitch=first?.30+.000004*d*d:(fast?-.568:-.48)+.000006*d*d;
  const e=t-60;
  const ret=first?37+.44*e-.00043*e*e:(fast?26:27)+5*off-(fast?.595:.547)*e+.00047*e*e;
  for(let j=Math.floor(t-191);j<=t+199;j++){
    if(k>=3&&j>=748)break;
    const u=j-t,delay=Math.max(0,u-81);
    const q=u*1.1-.00505*delay*delay;
    if(u< -190)continue;
    const w=ease((j-226)/52)*ease((t-62)/43);
    const phase=(intercept[k]+omega[k]*(j-400))*rad;
    const f=Math.cos(phase),g=Math.sin(phase);
    let dx=4.55*f-q*g,dy=4.55*g+q*f;

    let a=clip((t-1-q*.21)/5)*clip((199-u)/8)*clip((190+u)/8);
    if(w<1){
      const r=Math.sqrt(q*q+4);
      const slope=first?-.349:fast?.536:.452;
      const join=q>7?q:q< -7?0:(q+7)**2/28;
      const rise=ease((t-37)/62),bend=ease((t-112)/101);
      const slow=first?1-4.2*rise:(-.7+5.8*rise-9.7*bend+ (fast?5.1+2*rise:0)-off*(1-.54*bend));
      const front=slow+(first?0:-.062*Math.max(0,71-r)*rise)-.05*Math.max(0,r-105);
      const back=first?-4.7+.04*Math.abs(r-52)+.034*Math.max(0,t-223):
        -3-.096*(r-60)+5.5*Math.max(0,1-r/41)-.060*Math.max(0,t-230)-(fast?3.6:off*.42);
      // Match arm indices before blending. Equal angles modulo a petal are
      // distinct grains, and mixing neighbours folds the strand back on itself.
      const a1=(yaw+pitch*r+front+(first?-120:n===125?72:120))*rad;
      const b1=(ret+slope*r+back-(n===125?72:0))*rad;
      dx=dx*w+(1-w)*(join*Math.cos(a1)+(join-q)*Math.cos(b1));
      dy=dy*w+(1-w)*(join*Math.sin(a1)+(join-q)*Math.sin(b1));
      const head=clip((t-58+Math.min(0,q)*.68)/6);
      a*=w+(1-w)*(head+(1-head)*ease((q+10)/10));
    }
    const yellow=n===125&&j<290;
    if(yellow)a*=clip((107+j*.31-t)/7);
    if(a<=0)continue;
    for(let i=0;i<count;i++){
      const theta=i*tau/count,c=Math.cos(theta),s=Math.sin(theta);
      const id=10000+(j+220)*6+i;
      dot(ink,yellow?223:225,id,x+c*dx-s*dy,y+s*dx+c*dy,g*c+f*s,g*s-f*c,a);
    }
  }
}
export function banquet(n:number,f:number,ink:Ink,data:Uint16Array){
  const t=f*scale(n);
  wheel(n,t,ink);
  offerings(n,t,ink,data);
}

function offerings(n:number,t:number,ink:Ink,data:Uint16Array){
  const d=rank(n),m=n===125?5:3;
  const last=1+data[0]*3;
  if(d>=3){
    // At low health the outer stream consists entirely of talismans.
    // Existing strands leave by their original trajectories.
    for(let j=748;j<t+199;j++){
      const u=j-t,delay=Math.max(0,u-81);
      const h=81-u,b=h<=-2?0:h>=2?h:(h+2)**2/8;
      const l=h-b,r=89.1-1.1*l-.00505*l*l-.13*Math.min(b,11);
      const w=Math.max(0,b-11),a=Math.min(w,36),v=.7*a*(w-a*.5)/36;
      for(let i=0;i<m;i++){
        const p=(intercept[d]+omega[d]*(j-400))*rad+tau*i/m;
        const c=Math.cos(p),s=Math.sin(p);
        // The exit azimuth advances by roughly -137.5 degrees per card.
        const theta=p+rad*(87+242-137.5*(j-748));
        dot(ink,220,20000+j*6+i,96.25+4.55*c-r*s+v*Math.cos(theta),152.25+4.55*s+r*c+v*Math.sin(theta),
          s,-c,clip((199-u)/8));
      }
    }
  }
  const span=[300,300,266.667,285.714,240][d];
  const cutoff=[720,735,725,660,630][d];
  for(let g=0;g*span<t;g++)for(let j=1;j<last;j+=3){
    const b=data[j]/64,h=t-b-g*span;
    if(d>=3&&b+g*span>665)continue;
    if(g>0&&b<cutoff-span||h< -121||h>486)continue;
    // A single tangent for the arrival and a second for the exit.
    // Smooth the reversal without forcing a visible blink at the stop.
    const l=h<=-1?h:h>=1?0:-((1-h)**2)/4;
    const r=90-1.065*l-.005*l*l-.145*Math.min(h-l,12);
    const w=Math.max(h-11,0),a=Math.min(w,36),v=.7*a*(w-a*.5)/36;
    for(let i=0;i<m;i++){
      const u=rad*data[j+1]/128+i*tau/m,p=rad*data[j+2]/128+i*tau/m;
      const angle=u+Math.PI+(Math.atan2(Math.sin(p-u-Math.PI),Math.cos(p-u-Math.PI)))*ease((h+5)/32);
      dot(ink,220,g*1600+1+j*6+i,96.25+r*Math.cos(u)+v*Math.cos(p),152.25+r*Math.sin(u)+v*Math.sin(p),
        Math.cos(angle),Math.sin(angle),clip((h+121)/7)*clip((486-h)/5));
    }
  }
  for(let j=last;j<data.length;j+=4){
    const h=t-data[j],u=Math.cos(data[j+3]*rad/128),v=Math.sin(data[j+3]*rad/128);
    if(h<=0||h>=510)continue;
    const q=Math.min(46,Math.max(0,h-72)),r=.098*h+.40*q*(h-72-q*.5)/46;
    dot(ink,221,8000+j,data[j+1]/192-64+r*u,data[j+2]/192-64+r*v,u,v,clip(h/4)*clip((510-h)/9));
  }
}

/** The boat Futo rides on her banquet card */
export function vessel(ctx:CanvasRenderingContext2D){
  ctx.save();ctx.scale(-1,1);ctx.translate(0,36);ctx.rotate(.14);
  const body=new Path2D('M-77 -25 Q-16 5 56 -5 L83 -15 Q69 24 24 25 L-47 19 Q-70 10 -77 -25Z');
  const g=ctx.createLinearGradient(0,-22,0,25);
  g.addColorStop(0,'#837941');g.addColorStop(.62,'#302d19');g.addColorStop(1,'#655532');
  ctx.lineWidth=2.7;ctx.strokeStyle='#39242b';ctx.fillStyle=g;ctx.fill(body);ctx.stroke(body);
  ctx.strokeStyle='#f4cd82';ctx.lineWidth=2;
  ctx.stroke(new Path2D('M-73 -20 Q-16 7 56 -2 L79 -11 M-57 10 Q2 24 63 11 M-40 -8 L-31 15 M-13 -4 L-10 17 M24 0 L21 17 M52 -2 L45 13'));
  ctx.restore();
}

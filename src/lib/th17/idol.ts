import {cs,sn,clip,ease,tau,type Field} from './field.ts';

// Walk the perimeter once. Sharing the endpoints would draw the corners twice.
function square(n:number,phase:number,point:(u:number,v:number,side:number,k:number)=>void){
  for(let side=0;side<4;side++){
    const a=phase+side*tau/4;
    for(let k=0;k<n;k++){
      const q=2*k/n-1;
      point(cs(a)-q*sn(a),sn(a)+q*cs(a),side,k);
    }
  }
}
// The first two outlines and the twenty rotating rows have independent
// counts. The second volley starts at the new boss point and winds back.
const origins=[
  [[95.5,63.5],[109,70],[123,76]],
  [[95.5,63.5],[81.14,59.8],[69.6,69.23]],
  [[95.5,63.5],[82,54],[97,59]],
  [[95.5,63.5],[110.5,62.53],[96,64]],
];
export function sculptor(d:number,t:number){
  const at=origins[d];
  const gap=d<2?10:8;
  const i=Math.min(1,Math.max(0,Math.floor((t-1.25)/gap)));
  const u=ease((t-(i+1)*gap-.05)/1.17);
  return {x:at[i][0]+(at[i+1][0]-at[i][0])*u,y:at[i][1]+(at[i+1][1]-at[i][1])*u};
}
export function squareTime(t:number){
  // Variable playback speed in the Hard run, from the measured apothems.
  const knots=[[0,0],[1.6,1.57],[4.2,3.37],[6.82,4.63],[7.78,5.28],[8.95,6.1],
    [10.45,6.77],[11.2,7.27],[14.3,9.46],[18.24,11.91],[24.5,15.53],[28,18.31]];
  let i=1;
  while(i<knots.length-1&&knots[i][0]<t)i++;
  const [s,a]=knots[i-1],[end,b]=knots[i];
  return a+(b-a)*(t-s)/(end-s);
}
function outlines(m:Field){
  const {rank:d,add,run}=m;
  const first=[1.55,1.63,1.57,1.57][d],gap=d<2?10:8;
  const lead=[[4.6,-3,6],[0,1.6,-7.35],[50,5,10],[1.45,13.1,-4]][d];
  const spin=[[.73,0,-3],[0,0,-2],[1.7,1,0],[0,-4,2]][d];
  run(first,gap,(t,i)=>{
    const p=sculptor(d,t),k=i%3;
    const row=(time:number,deg:number,n:number)=>{
      square(n,deg*tau/360,(u,v)=>{
        add(time,3.36,(s,ink)=>{
          ink(d<2?60:62,p.x+60*s*u,p.y+60*s*v,u,v,clip(9*s),.92);
        });
      });
    };
    const count=[10,16,24,28][d];
    row(t,lead[k],count);
    row(t+(d<2?1:2/3),lead[k]+45,count);
    for(let j=0;j<20;j++){
      row(t+(d<2?3:7/3)+j*(d<2?.25:11/60),spin[k]+(i%2?-8:8)*j,[6,14,16,16][d]);
    }
  });
}
export function mould(m:Field,mesh:number[][]=[]){
  const {rank:d,centre,add,run,no}=m;
  if(no<=64)return outlines(m);
  const interval=[4.5,4.53,5.56,3.67][d];
  run([1.65,1.89,1.95,1.56][d],interval,(birth,i)=>{
    const phase=.12*sn(2.14*i+.06*d);
    const count=Math.min([6,10,14,16][d]+2*i,[10,14,18,21][d]);
    const p=centre(birth);
    const cols=[62,62,61,61];
    function reflect(ox:number,oy:number,dx:number,dy:number,on:number,off:number){
      const len=Math.min(dx===0?Infinity:(dx<0?-ox:192-ox)/dx,
                         dy===0?Infinity:(dy<0?-oy:224-oy)/dy);
      const life=off-on+1.17;
      add(on-1,life,(s,ink)=>{
        const a=ease((s-.91)/.17)*ease((life-s)/.25);
        ink(cols[d],ox,oy,dx,dy,clip(s*12)*clip((life-s)*7),.82+.76*a);
        ink(d<2?142:143,ox,oy,dx*len,dy*len,clip(s*9)*clip((life-s)*6)*(.46+.54*a),.14+.58*a);
      });
    }
    // Wall intercepts persist over a volley, even behind a shot or a
    // crossing. Where a clear obscures the wall, trace the square instead.
    const measured=[false,false,false,false];
    for(let wall=0;wall<4;wall++){
      const rays=mesh.filter(([j,k])=>j===i&&wall===k);
      if(rays.length<count*[.42,.42,.44,.23][wall])continue;
      measured[wall]=true;
      for(const [,,coord,on,off]of rays){
        const x=wall===0?0:wall===1?192:coord;
        const y=wall===2?0:wall===3?224:coord;
        const dx=x-p.x,dy=y-p.y;
        add(birth,Math.max(.1,on-1-birth),(s,ink)=>{
          const q=clip(s/(on-1-birth));
          ink(cols[d],p.x+dx*q,p.y+dy*q,dx,dy,clip(13*s),.91);
        });
        reflect(x,y,wall<2?-dx:dx,wall>=2?-dy:dy,on,off);
      }
    }
    const bank=(time:number,axis:number,speed:number,delay=.2)=>{
      square(count,axis,(u,v)=>{
        const x=u===0?Infinity:(u<0?-p.x:192-p.x)/u;
        const y=v===0?Infinity:(v<0?-p.y:224-p.y)/v;
        const hit=Math.min(x,y),end=(hit-15)/speed+delay;
        if(measured[x<y?(u<0?0:1):(v<0?2:3)])return;
        add(time,end,(s,ink)=>{
          const r=15*ease(s/delay)+Math.max(0,s-delay)*speed;
          ink(cols[d],p.x+r*u,p.y+r*v,u,v,clip(13*s),.91);
        });
        const ox=p.x+hit*u,oy=p.y+hit*v;
        // Mirror the normal component at the wall. At a corner both reverse.
        const dx=x<=y?-u:u,dy=y<=x?-v:v;
        const on=time+end+1;
        reflect(ox,oy,dx,dy,on,on+[1.53,1.57,1.94,1.56][d]);
      });
    };
    bank(birth,phase+.31*i,[74,72,67,82][d],.51);
  });
}

export function creatures(m:Field){
  const {no,rank:d,add,centre,run}=m;
  if(no<=80){
    const n=[6,16,16,20][d];
    run(2.55,2.45,(t,i)=>{
      const p=centre(t);
      square(n,.42*sn(i*2),(u,v)=>{
        add(t,5.45,(s,ink)=>{
          const a=1.55+sn(i*3.36)*.62;
          const r=21*ease(s/.44),dist=60*Math.max(0,s-.51);
          ink(60,p.x+u*r+cs(a)*dist,p.y+v*r+sn(a)*dist,u,v,clip(s*10),1);
        });
      });
    });
    return;
  }
  // Each bank folds to a smaller square before the next one takes its
  // place. The outgoing rows separate in flight, with the corners leading.
  const starts=[
    [2.25,5.53,10.47,13.76,16.83,20.52],
    [2.38,5.64,8.43,11.61,13.75,16.82,19.1,22.19,24.54,27.15,29.64],
    [2.84,6.48,11.0,15.68,18.19,22.49,25.24,28.83,32.19,35.75],
    [2.19,5.42,8.86,11.27,13.95,16.36,18.96,21.38,23.9],
  ][d];
  starts.slice(0,-1).forEach((t,i)=>{
    const gap=starts[i+1]-t;
    const p=centre(t),red=d>1&&i%2===1,sign=i%2?-1:1;
    const rows=[10,11,13,14][d],side=[5,7,8,9][d];
    for(let j=0;j<rows;j++){
      const f=j/(rows-1);
      square(side,.04,(x,y,_k,l)=>{
        const theta=Math.atan2(y,x),corner=Math.hypot(x,y);
        const delay=(1-f)*.47+l/side*.06;
        const release=gap-.08+.69*(1-f);
        add(t+delay,release+3.5,(s,ink)=>{
          const clock=s+delay,free=Math.max(0,clock-release);
          const expand=ease(s/1.24),twist=ease((clock-.82)/1.3);
          const fold=ease((clock-gap+.81)/.77);
          const a=theta+sign*(twist*(1-f)*1.98+.36*fold+.49*(1-Math.exp(-free*2.2))+.12*clock);
          const r=(7+f*(d<2?47:52))*expand*(1-.42*fold)*(corner+(1-corner)*twist*.33)
            +free*([69,74,72,79][d]+9*cs(4*theta)+11*f);
          ink(d<2?60:red?63:62,p.x+cs(a)*r,p.y+sn(a)*r,cs(a),sn(a),clip(9*s),.85);
        });
      });
    }
  });
}

// The HP gates differ in all four takes. Do not squeeze the final quarter
// into a fixed, short tail when playing the Lunatic take.
export function idola(m:Field){
  const {rank:d,run,add,ring}=m;
  const phases=[[1.91,12.9,23.2,31.5],[2,13.5,24.7,34.3],[2.02,17.8,30.9,46.2],[2.04,29.85,55.62,71.8]][d];
  phases.forEach((start,k)=>{
    const a=k*tau/4;
    const dt=[.14,.12,.105,.097][d];
    run(start,dt,(birth,j)=>{
      const orbit=1.83*(birth-start)+k*1.42;
      const p={x:96+45*cs(a)+14*cs(orbit),y:64+45*sn(a)+14*sn(orbit)};
      const phase=(j*.233+.49*sn(j*.076)+k)*([1,-1,1,-1][k]);
      const count=[3,4,5,6][d];
      ring(count,phase,(b,i)=>{
        const speed=33+9.6*sn(j*.23+i*.4)+k*1.72;

        add(birth,7.8,(s,ink)=>{
          const r=6+speed*s,theta=b+.56*(1-Math.exp(-s*1.9));
          ink(70+k,p.x+r*cs(theta),p.y+r*sn(theta),cs(theta),sn(theta),clip(s*13),1);
        });
      });
    });
  });
}

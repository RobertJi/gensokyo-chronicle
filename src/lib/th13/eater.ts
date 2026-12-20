import {type Ink,clip,dot,tau,rad,ease,spline} from '../th12/field.ts';

const shifts=[[113.75,70.25],[80.25,80.25],[76.5,80.25],[77.5,80.25]];
const angles=[[-1.45,.1],[-7.65,6.35],[9.94,4.9],[-.33,-1.7]];
const clock=[1,1.19/1.2,.995,1];
function period(n:number){return n===44?200:220}
function center(n:number,g:number){
  const [x,y]=shifts[n-41];
  switch(g%4){
    case 0:return {x:96.25,y:80.25};
    case 1:return {x,y};
    case 2:return {x:96.25,y};
    default:return {x:192.5-x,y:80.25};
  }
}
export function desireAt(n:number,f:number){
  const dt=period(n),t=f*clock[n-41],g=Math.floor(t/dt);
  const p=center(n,g),b=center(n,g+1),u=ease((t%dt-dt+19)/19);
  return {x:p.x+u*(b.x-p.x),y:p.y+u*(b.y-p.y)};
}

// Distances of the luminous front, sampled every four ticks. The tail
// follows the very same curve about a second later.
const front=[0,14,25,34,40,44,46,47.5,49,50.5,52,54,55.5,58,62,69,75,82,90,99,108,119,129,140,152,165,179,194,210,226,242];
const bend=[5.625,5.625,5.39,4.38,3.35,2.22,1.17,0,-1.37,-2.68,-4.01,-5.47,-6.98,-8.51,-10.03,-11.52];
function twist(r:number){
  if(r<=53)return bend[0];
  if(r>=98)return -11.52-(r-98)*.535;
  return spline(bend,(r-53)/3);
}
const travel=(h:number)=>h<=0?0:h>=110?202:spline(front,h/4);

export function petals(n:number,f:number,line:(x:number,y:number,dx:number,dy:number,key:number,a:number,first:boolean)=>void){
  const d=n-41,t=f*clock[d],dt=period(n);
  for(let g=Math.max(0,Math.floor(t/dt)-1);g*dt<=t;g++){
    const h=t-g*dt-[110,109,112.5,90][d];
    if(h<=0||h>=146)continue;
    const {x,y}=center(n,g),count=(n===41?8:16)+g;
    const curved=n>42,num=curved?2*count:count,parts=curved?18:1;
    const inner=travel(h-29.5),r=travel(h),a=clip(h/5)*clip((146-h)/8);
    const arc=[];
    for(let j=0;j<=parts;j++){
      const radius=inner+(r-inner)*j/parts;
      arc.push({radius,theta:curved?twist(radius)*rad:0});
    }
    for(let i=0;i<num;i++){
      const base=angles[d][g%2]*rad+tau*(curved?i>>1:i)/count,sign=i%2?-1:1;
      let px=x,py=y;
      for(let j=0;j<=parts;j++){
        const {radius,theta}=arc[j],angle=base+sign*theta;
        const xx=x+radius*Math.cos(angle),yy=y+radius*Math.sin(angle);
        if(j)line(px,py,xx-px,yy-py,20000+2000*g+32*i+j,a,j===1);
        px=xx;py=yy;
      }
    }
  }
}

export function desire(n:number,f:number,ink:Ink,data:Uint16Array){
  const d=n-41,t=f*clock[d]-[.8,0,.1,.3][d],dt=period(n);
  for(let g=0;g*dt<t;g++){
    const age=t-dt*g;
    if(age>208)continue;
    const boss=center(n,g);
    for(let j=0;j<9;j++){
      const h=age-5*j;
      if(h<=0)break;
      const offset=4*(9*(g%2)+j),theta=data[offset]*rad/128;
      const x=boss.x+16*Math.cos(theta),y=boss.y+16*Math.sin(theta);
      const phi=data[offset+1]*rad/128,slow=data[offset+3]/8192;
      const opening=clip(h/10),kick=Math.max(0,h-40),s=Math.min(kick,65);
      const r=data[offset+2]/512*opening*(2-opening)+slow*h+s*(kick-.5*s)/30;
      const count=[4,10,10,14][d]+(n===41?j:2*j);
      // Hard pairs the ring with a faster outward burst. Lunatic
      // splits into two close sets, with one accelerating five ticks later.
      for(let layer=0;layer<(d>1?2:1);layer++){
        const q=layer===0?r:n===43?r+.4*h:r-2.65*opening*(2-opening)-Math.max(0,kick-2.5)/6;
        const base=phi+(layer===0?0:n===43?6:-6)*rad;
        for(let i=0;i<count;i++){
          const angle=base+tau*i/count,u=Math.cos(angle),v=Math.sin(angle);
          dot(ink,95,1+g*1000+100*j+layer*40+i,x+u*q,y+v*q,u,v,clip(h/5));
        }
      }
    }
  }
  petals(n,f,(x,y,dx,dy,key,a)=>ink(147,x,y,dx,dy,a,key));
}

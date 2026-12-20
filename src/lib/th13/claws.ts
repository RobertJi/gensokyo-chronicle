import {type Ink,dot,clip,rad,ease} from '../th12/field.ts';

// Origins and bearings of the two observed sets of scratches. The angles
// are measured modulo 180° once both sides of each claw start firing.
const scratch=[
  [[96.25,72.25,66,111,60,-139.55],[63.2,74.65,51,89,44,-147.2]],
  [[96.25,72.25,69,114,63,-153,120,147.8],[63.25,67,70,121,65,-150.2,126,149.5]],
  [[96.25,72.25,67,116,59,-152.45,126,147.3,125,56,135,155,48,-158],
   [68.25,54.5,72,114,68,-148.9,118,148.45,122,62,127,152.85,59,-144.4]],
  [[96.25,72.25,55,128,58,-150,125,154.5,142,51,135,150.4,50,-148.3],
   [127.25,80.25,63,113,57,-141,123,154.2,124,55,132,140,45,-141.2]],
  [[96.65,72.25,67,113,63,-144.75,120,143.15,123,59,130,156.55,54,-150.85],
   [68.25,55,78,117,73,-151.9,123,142.5,126,67,132,146.85,64,-157]]
];
const onset=[.75,8.25,15.75,23.25,4,11.5,19,19,8,15.5];
function curve(i:number,j:number){
  const x=i<4?32.06+j*(.789+j*(.31434-j*.00639)):191.98+j*(-1.63+j*(-.49566+j*.01104));
  const y=i<4?52.25+j*(5.981+j*(-.19143+j*.00157)):
    i<6?70.21+j*(4.865+j*(-.42908+j*.00775)):
    i<8?104.594+j*(3.7633+j*(-.60618+j*.012158)):69.95+j*(6.8793+j*(-.086124-j*.001158));
  return {x:(i%2?192.5-x:x)-96.25,y:y+(i<4?18*i:-18*(i%2))-72.25};
}
function strokes(d:number,pose:number[]){
  const paths=[];
  const [x,y,l,r,p,a,q,b,s,t,v,c,w,e]=pose;
  const arcs=[[l,-111.24],[r,111.24],[p,a],[q,b],[s,111.24],[t,-111.24],[v,c],[w,e],[s,111.24],[t,-111.24]];
  for(let i=0;i<[3,4,8,8,10][d];i++){
    const [phi,step]=arcs[i];
    for(let j=0;j<28;j++){
      const u=curve(i,j),angle=rad*(phi+j*step);
      for(let k=0;k<(d<2?1:d===2||j%2?2:4);k++){
        // The slower pair occurs on alternate knots only.
        const side=k%2?-1:1;
        paths.push({x:x+u.x,y:y+u.y,id:i<4?97:i<8?90:95,start:onset[i]+j*.5,
          dx:side*Math.cos(angle),dy:side*Math.sin(angle),speed:k>=2?.1:.3});
      }
    }
  }
  return paths;
}
const strikes=scratch.map((sets,d)=>sets.map(s=>strokes(d,s)));
const rates=[1,.988,.996,1,1];
function index(n:number){return n===122?4:n-37}
export function clawBoss(n:number,f:number){
  const d=index(n),h=f*rates[d],i=Math.floor(h/153.5)%2;
  const [x,y]=scratch[d][i],[u,v]=scratch[d][1-i],a=ease((h%153.5-70)/48);
  return {x:x+a*(u-x),y:y+a*(v-y)};
}
export function claws(n:number,f:number,ink:Ink){
  const d=index(n),t=f*rates[d]-(d===1?7.1:7);
  for(let j=Math.max(0,Math.floor(t/153.5)-2);153.5*j<t+7;j++){
    const shots=strikes[d][j%2],age=t-153.5*j;
    for(let i=0;i<shots.length;i++){
      const p=shots[i],h=age-p.start;
      if(h< -7||h>378)continue;
      const a=Math.min(30,Math.max(0,h-60)),r=(h+7)*p.speed+(p.speed===.1?.96:0)+a*(h-60-.5*a)/30;
      dot(ink,p.id,j*2000+i+1,p.x+r*p.dx,p.y+r*p.dy,p.dx,p.dy,clip((h+7)/4));
    }
  }
}
export function flashTime(n:number,t:number,key:number){
  const d=index(n),k=key-1;
  return t*30*rates[d]-(d===1?7.1:7)-153.5*Math.floor(k/2000)-strikes[d][Math.floor(k/2000)%2][k%2000].start;
}

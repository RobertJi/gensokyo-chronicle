import {clip,cs,sn,tau,type Ink} from '../../th17/field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Card,type Step} from '../../th10/shots.ts';
import type {Sprites} from '../art.ts';
import type {Table} from '../engine.ts';

type Pen=CanvasRenderingContext2D;
const glare=(r:number,stops:(readonly [number,string])[])=>(g:Pen)=>{
  const s=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,c] of stops)s.addColorStop(at,c);
  g.fillStyle=s;g.beginPath();g.arc(0,0,r,0,tau);g.fill();
};
export const sprites:Sprites={
  // 220: leaf bud, a white kernel with a pale green edge
  220:{radius:1.4,half:5,draw:g=>{
    const bud=new Path2D('M2.7 0L.3 -1.75Q-1.5 -1.6 -2.5 0Q-1.5 1.6 .3 1.75Z');
    g.lineWidth=1.2;g.strokeStyle='#0b3a2460';g.stroke(bud);g.lineWidth=.6;g.strokeStyle='#8fe6b4';g.stroke(bud);
    g.fillStyle='#f6fff6';g.fill(bud);
  }},
  // 222: pale green card with a hollow heart
  222:{radius:2.3,half:7,draw:g=>{
    g.fillStyle='#0b3a2460';g.fillRect(-3.5,-3.5,7,7);
    g.fillStyle='#a6ecc0';g.fillRect(-3.1,-3.1,6.2,6.2);
    g.fillStyle='#f4fff4';g.fillRect(-2.4,-2.4,4.8,4.8);
    g.fillStyle='#2f7a52';g.beginPath();g.moveTo(1,0);g.lineTo(0,1);g.lineTo(-1,0);g.lineTo(0,-1);g.fill();
  }},
  // 223: white ball with a pale green rim
  223:{radius:4.6,half:9,turn:'none',draw:g=>{
    const s=g.createRadialGradient(0,0,0,0,0,6.7);
    for(const [at,c] of [[0,'#fff'],[.7,'#fff'],[.8,'#e4f8e4'],[.9,'#9fd8ae'],[1,'#3a7a5400']] as const)s.addColorStop(at,c);
    g.fillStyle=s;g.beginPath();g.arc(0,0,6.7,0,tau);g.fill();
  }},
  // 221: green light round her while she shoots
  221:{radius:0,turn:'none',draw:glare(15,[[0,'#f0ffe8d0'],[.45,'#d4f8ccc8'],[.75,'#a8e8b080'],[1,'#90e0a000']])},
};

const over=(b:Barrage,light:Barrage)=>(f:number,ink:Ink)=>{b.visit(f,ink);light.visit(f,ink)};

// One swing of the arm, measured level by level from the footage. A bar has its heading,
// the beat of its shot, the frames its leaves fly straight before they turn, and the
// beat at which the first of them comes out of the light round her. law is the speed at
// the start, the gain per frame and the turn in degrees per frame.
type Swing={beads:number,lag:number,slip:number,shift:number,law:number[],bars:number[][]};
const hideData:{first:number,pair:number,T:number,beat:number,cut:number,stops:number[][],phases:Swing[]}[]=[
  {first:52.4,pair:29.2,T:67.64,beat:3.36,cut:593,stops:[[0,95,64],[133,119,70],[200,107,48],[267,125,61],[335,101,67],[402,121,80],[469,96,77],[536,120,76],[603,97,66],[671,117,80],[738,95,68],[805,113,50]],phases:[
    {beads:3,lag:2.61,slip:1.3,shift:0,law:[1.22,.0242,1.965],bars:[[274,-6.4,24,-3.6],[258,-5.9,32,-2.6],[242,-4.9,27,-2.2],[225,-3.9,25,-1.5],[208,-2.9,25,-1.1],[192,-1.45,25,0.2],[173,-0.45,24,0.3],[153,0.7,22,1.6],[129.5,1.85,19,3.2],[108.5,2.6,18,4.2],[78,3.4,11,4.5],[38,3.95,1,6],[13.5,4.4,0,6.1],[-9,4.7,0,6.5],[-32,4.45,0,6.9],[-50.5,5.45,0,6.4]]},
    {beads:4,lag:2.01,slip:-0.3,shift:1.5,law:[1.37,0.0185,1.81],bars:[[267,-6.4,23.2,-4.1],[251,-5.9,34.2,-1.6],[235,-4.2,20.2,-2.2],[218,-3.9,21.2,-2.2],[206.2,-2.4,26.5,-1.1],[188.5,-1.45,25.8,-1.1],[171.2,-0.15,25.5,2.3],[151.2,1.3,25,2.6],[127.8,1.95,20.5,3.2],[108.5,2.9,20.2,4.2],[78,3.4,13.2,4],[38,3.35,3.2,6],[13.5,4.4,0,5.1],[-9,4.1,0,5.5],[-32,4.35,0,6.4],[-54,4.45,0,4.4]]}]},
  {first:49.7,pair:14.4,T:52.58,beat:3.49,cut:417,stops:[[0,96,64],[122,73,53],[175,88,73],[227,66,60],[280,91,65],[333,67,74],[386,85,56],[438,66,61],[491,79,80],[544,104,76],[596,126,65],[649,102,73],[702,126,69],[754,101,68],[807,120,80]],phases:[
    {beads:3,lag:2.33,slip:-2.9,shift:0,law:[1.22,.0242,1.965],bars:[[275,-5.3,22,-3.8],[261.5,-4.9,22,-2.2],[241.5,-3.6,21,0],[222,-2.6,24,1],[203,-1.3,24,1.4],[183.5,0,26,2.1],[158,1,22,2.5],[134,1.8,20,2.9],[108,2.9,17,3.6],[75,3.55,12,3.4],[33,3.85,3,5.6],[2.5,4.35,0,5.7],[-22,4.85,0,7],[-47,5.05,0,8]]},
    {beads:4,lag:2.25,slip:-2.9,shift:-2.2,law:[1.22,0.0229,1.87],bars:[[282,-5.8,20.6,-2.8],[261.5,-4.7,26.6,-2.2],[234.5,-3.4,22.6,0.5],[220.2,-2.5,31.6,1],[196,-0.7,26.4,2.4],[176.5,-0.4,24.6,2.6],[154.5,0.8,23.6,3],[132.2,1.6,23.9,4.2],[108,2.7,21.6,4.3],[75,3.95,16.6,5.4],[33,4.05,7.6,5.6],[-4.5,4.55,0,6.7],[-29,4.95,0,8],[-54,5.25,0,10]]}]},
  {first:45.5,pair:14.35,T:45.02,beat:2.62,cut:585,stops:[[0,95,64],[112,115,48],[157,101,69],[202,125,73],[247,104,60],[292,125,52],[337,102,61],[382,125,55],[427,105,70],[472,84,58],[517,103,73],[562,125,62],[607,102,72],[652,81,58],[697,66,58],[742,78,79],[787,95,61],[832,120,59]],phases:[
    {beads:5,lag:2.12,slip:-2,shift:0,law:[1.22,.0242,1.965],bars:[[266,-5.3,17,-3.8],[252.5,-5.2,24,-3.4],[241.5,-4.2,24,0],[222,-2.3,24,1],[203,-1.75,24,1.4],[183.5,-0.3,24,1.8],[158,0.7,22,2.5],[134,1.8,20,3.2],[108,3.05,17,3.6],[75,3.55,12,4.6],[33,3.85,3,5.6],[2.5,4.35,0,5.7],[-22,4.7,0,7],[-47,4.9,0,8]]},
    {beads:6,lag:2.12,slip:-2,shift:-5.4,law:[1.22,0.0222,1.83],bars:[[280,-5.9,21.4,-3.8],[259.5,-5.6,28.4,-2.4],[238,-3.8,31.4,0],[222,-2.5,29.9,1],[201.2,-1.25,27.6,1.4],[176.5,-0.1,23.1,2.8],[158,0.6,23.4,2.5],[134,1.8,21.4,2.7],[108,2.65,18.4,4.1],[75,3.75,14.1,5.3],[33,4.05,3.6,5.6],[2.5,4.75,0,6.5],[-22,4.9,0,7.5],[-47,4.9,0,9]]}]},
  {first:42.9,pair:14.6,T:37.56,beat:2.64,cut:568,stops:[[0,96,64],[110,117,75],[148,93,72],[185,73,80],[223,98,79],[260,122,77],[298,105,58],[335,123,76],[373,103,60],[410,125,70],[448,101,66],[486,79,53],[523,103,57],[561,83,48],[598,108,48],[636,83,48],[673,66,48],[711,83,66],[748,102,80],[786,78,70],[823,102,76]],phases:[
    {beads:5,lag:1.63,slip:-2,shift:0,law:[1.22,.0242,1.965],bars:[[284,-5,27,-3.8],[259,-4,21,2],[241.5,-3.6,24,2.1],[231,-2,19,-1.4],[212,-0.55,24,-0.4],[181,0,24,4.8],[158,0.85,22,5.2],[134,1.8,20,5.6],[108,2.75,17,6],[75,3.1,12,6.4],[33,3.1,3,6.8],[2.5,3.45,0,7.5],[-22,3.65,0,7.9],[-47,3.55,0,8.6]]},
    {beads:6,lag:1.55,slip:-2.6,shift:-1.9,law:[1.23,0.0219,1.82],bars:[[282.2,-4.7,31.2,-1.8],[255.5,-3.6,28.2,2.2],[236.2,-3.2,24.5,2.9],[218.8,-2.5,23.2,2.9],[198,-0.55,26,4.6],[177.5,0.5,26,5.5],[152.8,1.55,23.2,5.5],[134,2.4,24.2,5.6],[108,3.15,21.2,6.2],[75,3.6,14.8,7.2],[38.2,3.6,8,7],[0.8,3.85,0,7.8],[-22,3.35,0,7.9],[-47,3.35,0,8.3]]}]},
];
// 森符「木隠れの技術」. Takane's aim swings once round her, then once the other way.
// Every beat it drops a short bar of leaves flying nose to tail. The leaves keep
// bending against the swing while they gather speed, so the wheel closes behind them.
// Later in the card every bar gets one leaf more and the leaves bend a little less.
function hide(no:number,end:number):Card{
  const b=new Barrage(end),light=new Barrage(end),{first,pair,T,beat,cut,stops,phases}=hideData[no-9];
  const boss=route(roam(no,stops,T,end),27);
  for(let c=0;first+T*c-7*beat<end;c++)for(const half of [0,1]){
    const base=first+T*c+pair*half,{beads,lag,slip,shift,law:[v0,a,turn],bars}=phases[base>cut?1:0],ref=base+shift,side=(c+half)%2?-1:1;
    for(const [deg,at,wait,shown] of bars){
      for(let k=0;k<beads;k++){
        const seen=ref+shown*beat+k*lag,t=ref+at*beat+k*lag,p=boss(seen);
        if(seen<36||seen>end)continue;
        const h=(side>0?deg+slip*k:180-deg-slip*k)*rad,steps:Step[]=[];
        if(wait)steps.push({v:v0,a,d:wait});
        for(let i=0,s=wait;i<22;i++,s+=4)steps.push({v:v0+a*s,a,turn:side*(i?4:2)*turn*rad,d:4});
        steps.push({v:v0+a*(wait+88)});
        b.fire(t,p.x,p.y,h,220,steps,1,1).show=seen;
      }
      const seen=ref+shown*beat,h=(side>0?deg:180-deg)*rad;
      if(seen>36)light.span(seen-2,seen+9,(age,ink)=>{const p=boss(seen-2+age);ink(221,p.x+8*cs(h),p.y+8*sn(h),0,0,.55*clip(age/3)*clip((11-age)/5),.85)});
    }
  }
  return {visit:over(b,light),boss};
}

const domainData=[
  {rings:3,gap:7.5,phase:14.5,stops:[[0,95,64],[156,71,57],[274,51,52],[391,67,67],[509,50,77],[627,57,54],[744,80,63],[862,104,55]]},
  {rings:7,gap:7.5,phase:15.5,stops:[[0,96,64],[187,74,52],[335,52,63],[482,76,70],[630,51,74],[777,73,62]]},
  {rings:12,gap:5.07,phase:6.2,stops:[[0,95,64],[195,70,65],[351,90,76],[507,115,73],[663,135,58],[819,119,76]]},
  {rings:16,gap:4,phase:9,stops:[[0,96,64],[199,71,66],[358,92,53],[517,69,52],[676,92,59],[835,116,67]]},
];
// 森符「最奥の森域」. Rings of thirty leaves, half of them bending right and half
// left, all on arcs of the same width. They pile up along one circle, the edge of
// the forest. After three and a half seconds they break away along the tangent,
// each half ring at a moment and speed of its own. From the eighth ring on they
// are square cards.
function domain(no:number,end:number):Card{
  const b=new Barrage(end,60),light=new Barrage(end),r=dice(no*127),{rings,gap,phase,stops}=domainData[no-13],T=95+rings*gap;
  const boss=route(roam(no,stops,T,end),22),at=(s:number)=>(1.902*s-.00115*s*s)*rad;
  for(let c=0,t0=39.5;t0<end;t0=39.5+T*++c){
    const p=boss(t0),y=p.y-5.5,from=c?r.span(0,24):phase;
    for(let k=0;k<rings;k++)for(const side of [1,-1]){
      const u=r(),flight=100+16*u,steps:Step[]=[];
      for(let s=0;s<flight;s+=4)steps.push({v:1.5135+.00474*s,a:.00474,turn:side*(at(s+2)-(s?at(s-2):0)),d:Math.min(4,flight-s)});
      steps.push({v:1.23+.13*u});
      for(let j=0;j<15;j++)b.fire(t0+k*gap,p.x,y,(24*j+(side>0?from-5.3*k:10.2))*rad,k>6?222:220,steps,1,4);
    }
    light.span(t0-5,t0+rings*gap+3,(age,ink)=>ink(221,p.x,y,0,0,clip(age/4)*clip((rings*gap+8-age)/6),1.75+.07*sn(age*.8)));
  }
  return {visit:over(b,light),boss};
}

const spiralData=[
  {arms:3,beat:20,stops:[[0,96,72],[246,81,73],[406,66,71],[566,77,61],[726,91,65]]},
  {arms:3,beat:10,stops:[[0,96,72],[162,111,71],[242,96,75],[322,84,65],[402,98,60],[482,84,56],[562,98,56],[642,87,65],[722,72,63],[802,86,66]]},
  {arms:4,beat:10,stops:[[0,96,72],[162,82,65],[242,68,70],[322,80,61],[402,94,61],[482,108,66],[562,120,74],[642,109,63],[722,120,73],[802,108,64]]},
  {arms:5,beat:10,stops:[[0,96,72],[162,110,71],[242,121,81],[322,107,76],[402,118,66],[482,107,76],[562,93,80],[642,108,79],[722,95,70],[802,81,71]]},
];
// 葉技「グリーンスパイラル」. Eight white balls leave one after another, the first
// towards the player and each an eighth of a turn on. Three to five strings of seven
// leaves run ahead of every ball at its own pace while they circle once in 45 frames,
// so the swarm opens and closes round the ball. One ball's leaves circle to the
// right, the next one's to the left, and every volley steps the other way round.
function spiral(no:number,end:number):Card{
  const b=new Barrage(end,16),light=new Barrage(end),{arms,beat,stops}=spiralData[no-17],T=8*beat;
  const boss=route(roam(no,stops,T,end),20),turn=8*rad;
  // Velocity of a leaf at age s: the ball's drift and a circle of its own
  const speed=(s:number,go:number,a:number,sense:number)=>{
    const d=.56+.43*clip(s/16),u=2.5+.5*clip(s/8),h=a+sense*turn*s;
    return [d*cs(go)+u*cs(h),d*sn(go)+u*sn(h)];
  };
  for(let c=0;60+T*c<end;c++){
    const start=84+T*c,aim=toward(boss(start),lane(start));
    for(let k=0;k<8;k++){
      const at=start+beat*k,go=aim+(c%2?-1:1)*k*tau/8,sense=k%2?-1:1,p=boss(at);
      b.fire(at,p.x,p.y,go,223,[{v:.6,a:.013,d:30},{v:.99}],1,4);
      for(let j=0;j<7;j++)for(let i=0;i<arms;i++){
        const t=at-20.4+2.5*j,q=boss(t),a=go+(sense>0?75:105)*rad+(i-(arms-1)/2)*31*rad,steps:Step[]=[];
        let life=20;
        for(;life<330;life+=8){const x=q.x+cs(go)*(life-3),y=q.y+sn(go)*(life-3);if(x< -26||x>218||y< -26||y>250)break}
        let [vx,vy]=speed(0,go,a,sense);
        const v=Math.hypot(vx,vy),h=Math.atan2(vy,vx);
        for(let s=0;s<life;s+=4){
          const [nx,ny]=speed(s+4,go,a,sense),g:[number,number]=[(nx-vx)/4,(ny-vy)/4];
          steps.push(s?{v:0,keep:true,g,d:4}:{v,g,d:4});vx=nx;vy=ny;
        }
        steps.push({v:0,keep:true});
        b.fire(t,q.x,q.y,h,220,steps,1,3,life);
      }
      light.span(at-23,at+4,(age,ink)=>{const p=boss(at-23+age);ink(221,p.x,p.y,0,0,.8*clip(age/5)*clip((27-age)/6),1)});
    }
  }
  return {visit:over(b,light),boss};
}

export const table:Table=[[9,12,hide],[13,16,domain],[17,20,spiral]];

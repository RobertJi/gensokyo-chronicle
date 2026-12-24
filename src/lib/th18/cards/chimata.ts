import type {Sprite,Sprites} from '../art.ts';
import type {Make,Table} from '../engine.ts';
import {Barrage,dice,rad,toward,type Point,type Step} from '../../th10/shots.ts';

type Pen=CanvasRenderingContext2D;
const tau=Math.PI*2,{cos,sin,min,max}=Math;
const clip=(x:number)=>max(0,min(1,x));

function bloom(g:Pen,r:number,stops:[number,string][]){
  const f=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,c]of stops)f.addColorStop(at,c);
  g.fillStyle=f;g.beginPath();g.arc(0,0,r,0,tau);g.fill();
}
/** Card seen from above: pale paper, a small mark in the middle */
const card=(paper:string,edge:string,mark:string):Sprite=>({radius:1.7,half:6,draw:g=>{
  g.fillStyle='#6b602c48';g.fillRect(-4,-3.2,8,6.4);
  g.fillStyle=edge;g.fillRect(-3.8,-3.2,7.6,6.4);
  g.fillStyle=paper;g.globalAlpha=.75;g.fillRect(-2.7,-2.3,5.4,4.6);g.globalAlpha=1;
  bloom(g,1.6,[[0,mark+'c0'],[.45,mark+'88'],[1,mark+'00']]);
}});
/** Points of light out of which the cards take shape */
const mote=(tint:string):Sprite=>({radius:0,half:5,turn:'none',draw:g=>bloom(g,3.4,[[0,'#fff'],[.35,tint],[.66,tint+'c8'],[1,tint+'00']])});
/** Seed with a white core */
const seed=(tint:string,paper:string):Sprite=>({radius:1.5,half:6,draw:g=>{
  g.save();g.scale(1,.5);
  bloom(g,4.3,[[0,tint],[.72,tint+'d0'],[1,tint+'00']]);
  bloom(g,3.3,[[0,'#fff'],[.55,'#fff'],[.8,paper],[1,paper+'00']]);
  g.restore();
}});
/** Ragged burst of light that swallows the last rows, open to the left */
const burst=(tint:string):Sprite=>({radius:0,half:40,draw:g=>{
  const r=dice(310);
  g.beginPath();
  for(let k=0,q=30;k<=220;k++){
    const a=-2.5+5*k/220;
    q+=.35*(30-q)+r.span(-2.2,2.2);g.lineTo(q*cos(a),q*sin(a));
  }
  g.quadraticCurveTo(-6,0,30*cos(-2.5),30*sin(-2.5));g.closePath();
  const f=g.createRadialGradient(0,0,0,0,0,34);
  f.addColorStop(0,'#fff');f.addColorStop(.12,tint);f.addColorStop(1,tint);
  g.fillStyle=f;g.fill();
  for(let k=0;k<260;k++){const a=r.span(-2.6,2.6),q=r.span(27,37),w=r.span(.25,.9);g.globalAlpha=r.span(.4,1);g.fillStyle=tint;g.fillRect(q*cos(a),q*sin(a),w,w*r.span(1,2.4))}
}});
// Purple, blue, green, yellow, red: the order of the waves
const paper=['#dca8ef','#aeb2ff','#b4f3bd','#f7f3a4','#ffb0ab'];
const rim=['#f7e2fc','#e4e4ff','#e0ffe0','#fffdd6','#ffdcd6'];
const edge=['#eecdf7','#cdd0ff','#d3f9d5','#faf7c2','#ffcfc9'];
const ink=['#7c1fa0','#3a30c0','#2c8a48','#77702a','#c03a3a'];
export const sprites:Sprites={
  ...Object.fromEntries(paper.map((p,i)=>[300+i,card(p,edge[i],ink[i])])),
  ...Object.fromEntries(rim.map((p,i)=>[305+i,mote(p)])),
  ...Object.fromEntries(['#ff4cff','#8f92ff','#3dff48','#ffff38','#ff4038'].map((p,i)=>[310+i,burst(p)])),
  ...Object.fromEntries(['#e0408c','#6a48e8','#4c9a70','#b39a48','#e0485c'].map((p,i)=>[315+i,seed(p,rim[i])])),
};

/** Both cards start their bullets at a crawl, wait and then speed up */
const crawl=(v:number):Step[]=>[{v:.2,d:38},{v:.2,a:(v-.2)/60,d:60},{v}];

/** Where each wave closed in on the player of the footage and which way its
 * opening faced, in degrees */
const stood=[
  [[5,214,-68],[11,189,-76],[83.5,215.5,-89.5],[84,190,-91],[4,221,-77],[10,183.5,-74],[84,216,-89.5],[82.5,196.5,-88.5],[4,216,-80]],
  [[5,214,-66],[14.5,198,-67],[89,218,-88.5],[85.5,192,-89.5],[15,216,-84],[17.5,191,-85],[90,214,-91.5],[90,187,-87],[9.5,214,-87],[8.5,175.5,-71]],
  [[6,214,-52],[12,201,-65.5],[88,217,-85.5],[87.5,180,-88],[4.5,204,-77],[13.5,193,-79],[92,206,-90],[94.5,177.5,-90],[3,211,-76],[12,187.5,-86]],
  [[6,214,-53],[10,199,-67.5],[84,213,-83.5],[88.5,178.5,-85.5],[3,204.5,-81.5],[8.5,175,-71.5],[83,213,-92.5],[84.5,190,-88],[7,213,-77],[9.5,183.5,-77.5]],
];

// 「無主への供物」. Chimata is away for ten waves. Five rows of cards take shape
// round the player with only the way up left open and close in, creeping first
// and rushing at the end. The front row has half as many cards; it flies
// through the middle and on as an open ring. The other rows vanish in a burst.
const offering:Make=(no,end)=>{
  const b=new Barrage(end),light=new Barrage(end),d=no-61,every=[100,90,85,80][d],r=dice(no*151);
  const n=[12,23,25,27][d],gap=360/[20,34,34,34][d];
  const focus=(k:number):number[]=>stood[d][k]??[k%4<2?r.span(4,14):r.span(82,94),r.span(180,212),-85];
  // From the sixth wave on they follow one another a little faster
  const at=(k:number)=>43+every*k-5*max(0,k-5);
  const places:number[][]=[];
  for(let k=0;at(k)<end+every;k++)places.push(focus(k));
  // Up through the opening, over the closing arc and on to the next place
  const stops:number[][]=[[0,places[0][0],places[0][1]]];
  places.forEach(([x,y],k)=>{
    const t=at(k),next=places[k+1]??[x,y];
    stops.push([t,x,y],[t+10,x,y],[t+42,x+(next[0]-x)*.12,max(120,y-56)],[t+every*.72,x+(next[0]-x)*.55,max(118,min(y,next[1])-62)]);
  });
  const aim=(f:number):Point=>{
    let i=1;while(i<stops.length-1&&stops[i][0]<f)i++;
    const [s,x,y]=stops[i-1],[e,u,v]=stops[i],q=clip((f-s)/(e-s)),w=q*q*(3-2*q);
    return {x:x+(u-x)*w,y:y+(v-y)*w};
  };
  // Older waves lie on top of the newer ones
  for(let k=places.length-1;k>=0;k--){
    const t=at(k),[x,y,open]=places[k],tone=k%5,u=-cos(open*rad),v=-sin(open*rad);
    for(let i=0;i<5;i++){
      const m=i?2*n:n,step=i?gap/2:gap,q=36.35+8*i;
      // From both ends towards the middle card, which lies on top
      for(let e=0;e<m;e++){
        const j=e%2?m-1-(e-1)/2:e/2,a=(open+180+(j-(m-1)/2)*step)*rad,px=x+q*cos(a),py=y+q*sin(a);
                b.fire(t,px,py,a,305+tone,0,1.1,3,10);
        b.fire(t,px,py,a+Math.PI,300+tone,crawl(1),1,0,i?100:1e9).show=t+9;
      }
    }
    light.span(t+99,t+113,(age,draw)=>draw(310+tone,x,y,u,v,clip((age+1)/3)*clip((14-age)/3),.86+.018*age));
  }
  const back=at(10)+25;
  return {visit:(f,draw)=>{b.visit(f,draw);light.visit(f,draw)},aim,boss:f=>({x:96,y:f<back?-40:64-104*(1-clip((f-back)/60))**2})};
};

// 「弾幕狂蒐家の妄執」. A ring of cards comes together on Chimata and passes through
// to the other side. After that seeds stream in from a point far outside that
// circles the field, four fifths or a full turn in three hundred frames, and
// from there they spread towards and past the middle. Across from it others
// drift out of the corners. Every ninety frames the colour changes.
const collector:Make=(no,end)=>{
  const b=new Barrage(end,60),d=no-65,r=dice(no*157),x=96,y=99;
  const n=[20,50,55,70][d],from=toward({x,y},{x:98,y:210});
  for(let j=0;j<n;j++){
    const a=from+tau*j/n;
    b.fire(43,x+139*cos(a),y+139*sin(a),a+Math.PI,304,[{v:.5,d:41},{v:.5,a:.0275,d:109},{v:3.5}],1,8);
  }
  const turn=[.9,1.2,1.2,1.2][d],start=[120,108,132,139][d],every=[8,2.5,2.4,1.9][d],fast=d===3?1.5:1;
  for(let t=174;t<end;t+=every)for(const side of [0,180]){
    const mid=start+side-turn*(t-174),a=(mid+r.span(-23,23))*rad,q=r.span(116,140);
    const h=mid*rad+Math.PI+r.span(-50,50)*rad+(side?Math.PI:0)+(a-mid*rad);
    const px=96+q*cos(a),py=112+q*sin(a);
    if(side&&(px<-4||px>196||py<-4||py>228))continue;
    b.fire(t+r()*every,px,py,h,315+Math.floor((t-174)/90)%5,crawl(fast),1,6);
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:111})};
};

export const table:Table=[[61,64,offering],[65,68,collector]];

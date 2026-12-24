import {Barrage,dice,lane,rad,toward,type Step} from '../../../th10/shots.ts';
import {clip,cs,sn} from '../../../th08/rule/field.ts';
import type {Scene,Table} from './index.ts';

// The footage of Normal and Hard runs a trifle slow. The cards keep the game's own clock
// and are read through this pace.
const pace=[1,.991,.9955,1,1,1];

/** The light in Kyouko's hands from which a volley bursts */
const flash=(b:Barrage,t:number,x:number,y:number,id:number,size:number)=>
  b.span(t-1,t+5,(age,ink)=>ink(id,x,y,1,0,.95*clip((age+.6)/1.2)*clip((6-age)/3.5),size));

// 響符「マウンテンエコー」 and 「マウンテンエコースクランブル」. Growing fans of scales rise from
// Kyouko. Well outside the field, 160 to either side and 120 or 160 above her, they bounce
// like light from a mirror and come back quicker, as long grains. Each fan leans a little to
// one side, up to two degrees.
//         ways of the fans, step, frames between fans, between rounds, ceiling, return speed
const hills:[number[],number,number,number,number,number][]=[
  [[27,38],6,45,260,120,1.6],[[16,27,38],6,45,260,120,1.6],
  [[20,35,50,65],4,30,230,160,2.2],[[16,31,46,61,76],4,20,190,160,2.2]];
const lean=[[-.7,1.7,.3,-.5,-1.5,-1.4,.5,1.3],[-1.3,1.3,.1,-1.1,-.2],[.2,.2,-1.2,.6,-.8,-1.2,-1.4,-.6],[.4,.5,-.9,1.4,.5,-1.3,-1.6]];
function mountain(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10,20),r=dice(no*11+4),[ways,step,gap,round,top,back]=hills[d],x=96.25,y=72.25,v=1.4;
  for(let k=0;;k++){
    const j=k%ways.length,n=ways[j],s=round*Math.floor(k/ways.length)+gap*j-[.8,.8,1.2,.3][d];
    if(s>end)break;
    const tilt=lean[d][k]??r.span(-2,2);
    flash(b,s,x,y,310,.8);
    for(let i=0;i<n;i++){
      const a=(270+tilt+(i-(n-1)/2)*step)*rad,u=cs(a),w=sn(a);
      // Whatever meets the ceiling first usually still finds a side wall behind it
      const side=160/Math.abs(u),up=w<0?-top/w:Infinity,first=Math.min(side,up),next=Math.max(side,up),way=first/v;
      const out=side<up?Math.atan2(w,-u):Math.atan2(-w,u),id=d<2?300:305;
      b.fire(s,x,y,a,130,[{v,d:way}],1,4,way);
      b.fire(s+way,x+first*u,y+first*w,out,id,next<500?[{v:back,d:(next-first)/back},{v:back,face:Math.atan2(up<Infinity?-w:w,-u)}]:back,1,0);
    }
  }
  return {visit:(f,ink)=>b.visit(f*pace[d],ink),boss:()=>({x,y})};
}

// 響符「パワーレゾナンス」. Every 200 frames a blue box closes round a handful of fans, each quicker
// than the one before. Its walls move inwards all the while and throw back whatever is inside.
// After 162 frames it is gone, the scales burst and turn into grains that slowly pick up speed
// along the course they had. The pull keeps that direction for good: grains still about when the
// next box appears are caught in it too, and a bounce makes the pull slow them down.
//               fans, ways, speed of the grains less that of the scales, shift of the footage
const boxes=[[2,10,-1,-.1],[2,14,-1,-.5],[5,18,-.4,-.25],[7,18,.08,.4]];
const slants=[[[-2.6,-2.9],[2.7,-1.1],[.6,-.4],[-2.3,-2.7]],[[-.9,.3],[1.8,-.3],[.8,.9]],
  [[2.9,-1.3,1.8,-1,-.1],[1.8,1.7,.1,-1,-1],[.8,-2,1.5,-.3,0],[-.4,-1.4,2.6,3,-.7]],
  [[-.8,-2.6,-2.8,1.4,-1.7,0,.2],[1.3,0,.6,-2.5,.6,3,-2.8]]];
const BOX=162,BURST=165,PULL=60.5;
function resonance(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10,20),r=dice(no*13+1),[fans,ways,gain,shift]=boxes[d];
  /** Fly one bullet from (x, y), as a scale until its box bursts and as a grain from then on */
  function fly(s:number,x:number,y:number,a:number,v:number,burst:number){
    let t=s,vx=v*cs(a),vy=v*sn(a),ax=0,ay=0,scale=true,inside=true,since=s,legs:Step[]=[];
    let sx=x,sy=y,svx=vx,svy=vy;
    const leg=(d?:number)=>legs.push({v:Math.hypot(svx,svy),face:Math.atan2(svy,svx),g:[ax,ay],d});
    const turn=()=>{leg(t-since);since=t;svx=vx;svy=vy};
    while(t<end+10&&x>-20&&x<212&&y>-20&&y<244){
      if(scale&&t>=burst){
        const q=Math.hypot(vx,vy),u=vx/q,w=vy/q;
        turn();b.fire(s,sx,sy,a,130,legs,1,4,burst-s);
        scale=inside=false;legs=[];s=since=burst;sx=x;sy=y;
        svx=vx=(q+gain)*u;svy=vy=(q+gain)*w;ax=u/30;ay=w/30;
      }else if(!scale&&ax&&t>=burst+PULL){turn();ax=ay=0}
      x+=vx*.5+ax*.125;y+=vy*.5+ay*.125;vx+=ax*.5;vy+=ay*.5;t+=.5;
      const h=t%200,w=60-.1725*h,k=50.95-.1345*h,p=x-96.25,q=y-111.75;
      if(h<2||h>BOX){inside=false;continue}
      let hit=false;
      if((inside||scale)&&Math.abs(p)>w&&p*vx>0){vx=-vx;hit=true}
      if((inside||scale&&q>0)&&Math.abs(q)>k&&q*vy>0){vy=-vy;hit=true}
      if(hit)turn();
      inside=inside&&Math.abs(p)<w+4&&Math.abs(q)<k+4||Math.abs(p)<=w&&Math.abs(q)<=k;
    }
    leg();
    if(scale){b.fire(s,sx,sy,a,130,legs,1,4);return}
    b.fire(s,sx,sy,0,300,legs,1,0).show=s+7;
    // A puff of light shrinks into the grain
    const first=legs[0],u=first.v*cs(first.face!),w=first.v*sn(first.face!);
    b.span(burst-1,burst+9,(age,ink)=>ink(310,sx+u*(age-1),sy+w*(age-1),1,0,clip((age+.5)/2)*(.55+.4*clip(age/7))*clip((10-age)/2),2.6-1.9*clip(age/8)));
  }
  for(let g=0;200*g<end;g++)for(let j=0;j<fans;j++){
    const tilt=slants[d][g]?.[j]??r.span(-3,3),s=200*g+15*j+8.9;
    flash(b,s,96.25,72.25,310,.8);
    for(let i=0;i<ways;i++)fly(s,96.25,72.25,(90+tilt+(i-(ways-1)/2)*10)*rad,1.2+.3*j,200*g+BURST);
  }
  const at=(f:number)=>f*pace[d]+shift;
  return {visit:(f,ink)=>b.visit(at(f),ink),boss:()=>({x:96.25,y:72.25}),back:(ctx,f)=>box(ctx,at(f)%200)};
}
function box(ctx:CanvasRenderingContext2D,h:number){
  if(h<2||h>=BOX)return;
  const w=64-.175*h,k=56-.1375*h,a=clip((h-2)/16),far=clip((h-10)/70);
  const g=ctx.createLinearGradient(96-w,0,96+w,0);
  g.addColorStop(0,'#7a80ff');g.addColorStop(.16,'#6a70f0c0');g.addColorStop(.42,'#5a5ce080');
  const right=(x:number)=>Math.round(x*far*255).toString(16).padStart(2,'0');
  g.addColorStop(.7,'#5a5ce0'+right(.42));g.addColorStop(1,'#7076f4'+right(.85));
  ctx.save();ctx.globalAlpha=.54*a;ctx.fillStyle=g;ctx.fillRect(96-w,112-k,2*w,2*k);ctx.restore();
}

// 山彦「ロングレンジエコー」, 「アンプリファイエコー」 and 「ヤマビコの本領発揮エコー」. Three fans of scales,
// 30 frames apart, race out of sight and come back amplified. This time the walls stand 160
// beyond the sides and 144 above the field, in OverDrive also 144 below it, and each bullet is
// thrown back once only. Meanwhile Kyouko moves twice and shouts anew from where she stops.
//            ways, step, what each fan returns as
const calls:[number,number,number[]][]=[[24,11.25,[0,320,70]],[36,7,[0,320,70]],[72,3.5,[324,324,70]],[72,3.5,[70,70,70]],[72,5,[70,70,70]],[72,5,[70,70,70]]];
// Every 211 frames: the place of the shout, the stop between two shouts, tilt of the fans
const tour:Record<number,number[][]>={
  0:[[95.8,55.5,125,53,2.2,-2.3,5.5],[89.1,34.7,120,67,-4.5,-3.7,5.2],[147.9,62.5,120,59,-4.1,4.3,-4.7],[94.8,62.2,69,56,-5.7,2,.6]],
  1:[[96,55.7,128,73,4.3,-.6,5.6],[157,45.5,125,52,-1.5,5.3,-3.9],[151,29,117,42,-1,2,1],[95,46,70,58]],
  2:[[96,55.5,127,70,-3.5,3.1,-1.8],[97,44,64,56,-3.7,-2.9,1.8],[34.6,32,67,50,4.2,-.8,-5.3],[92,40,122,60]],
  3:[[95.8,55.5,77,73,-1.5,2.9,5],[95.6,54.1,125,49,5.2,.8,-3.4],[143,31,121,47],[97,50,70,62]],
  5:[[96,56,72,62,-1.4,-4,-1.8],[33.8,32.4,65,57,-4.1,.3,3.9],[33,34,68,63,-3.6,-4.1],[94,48,120,60]]};
const clocks=[[1,0],[.9873,-.5],[.9955,.3],[1,.1],[1,0],[1,.1]];
function distance(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10,20),r=dice(no*19+6),[ways,step,echo]=calls[d],stops=tour[d],[rate,shift]=clocks[d];
  const span=Math.min(5.6,step/2+2),v=2.8,back=1.8;
  for(let g=0;211*g<end;g++)for(let j=0;j<3;j++){
    const row=stops[g%stops.length],[x,y]=row,tilt=row[4+j]??r.span(-span,span),s=211*g+30*j-.45;
    flash(b,s,x,y,310,.8);
    for(let i=0;i<ways;i++){
      const a=(270+tilt+(i-(ways-1)/2)*step)*rad,u=cs(a),w=sn(a);
      const side=(u>0?352-x:x+160)/Math.abs(u),up=w<0?(y+144)/-w:d===5?(368-y)/w:Infinity,way=Math.min(side,up);
      b.fire(s,x,y,a,130,[{v,d:way/v}],1,4,way/v);
      b.fire(s+way/v,x+way*u,y+way*w,side<up?Math.atan2(w,-u):Math.atan2(-w,u),echo[j],back,1,0);
    }
  }
  // Both moves start briskly and slow down towards their end
  const glide=(h:number)=>1-(1-clip(h))**2,at=(f:number)=>f*rate+shift;
  const boss=(f:number)=>{
    const t=Math.max(0,at(f)),g=Math.floor(t/211),h=t-211*g,[x,y,p,q]=stops[g%stops.length],[m,n]=stops[(g+1)%stops.length];
    const e=glide((h-103)/45),k=glide((h-152)/42);
    return {x:x+(p-x)*e+(m-p)*k,y:y+16.5+(q-y-16.5)*e+(n+16.5-q)*k};
  };
  return {visit:(f,ink)=>b.visit(at(f),ink),boss};
}

// 大声「チャージドクライ」 and 「チャージドヤッホー」. Every 200 frames a blue disc opens round Kyouko.
// It shrinks steadily and drifts 64 towards the player, and whatever hits its rim from inside
// is thrown back like from a round mirror. A scale that the rim has overtaken slips away. All
// the while she shouts: one scale in any direction every nine frames, on Normal three of them,
// on Hard a ring every thirty frames, on Lunatic a quick and a slow ring every fifteen.
//            frames between shouts, scales, their step, speeds, colour
const shouts:[number,number,number,number[],number][]=[[9,1,0,[1.8],130],[9,3,15,[1.8],130],[30,32,11.25,[2.3],337],[15,16,22.5,[2.68,1.95],337]];
// Kyouko's stops, with the bearing of the player when the disc sets off
const stands=[
  [[95.8,79.8,86.5],[76.2,79.5,56.5],[95.5,78,86.5],[114,77,66],[95.8,79.5]],
  [[95.8,79.8,66],[75.8,79.5,110],[95.6,75.5,64.5],[78,80,108],[96,75]],
  [[95.8,79.8,89.5],[114.3,74,129],[97.5,63.5,57],[79,69.5,111],[92.8,79.8]],
  [[95.8,79.8,305.5],[76.7,75.2,111.5],[95.8,73,62],[110.5,60,131],[96,75]]];
// How each ring is turned, rings after the last one at random
const turns=[[],[],
  [5.75,6,.25,2.75,4.75,7,3.75,8,8.25,5,5.25,9.25,4,2.5,5.5,.75,4.5,7.75,8.75,4.75,1.5,.25,7,5.25,1.75,7,2.5,0],
  [4,2.25,7,21.5,20.5,16.5,22,6.25,6.75,21.5,15.75,1,5.5,3.75,12,10.25,19.25,13.25,12.5,.5,2,4,7.25,20.5,5.75,20.5,7.25,.25,
    15.75,16.5,0,20.75,21.75,17.5,19.25,7.5,12.5,1.25,21.25,.75,9,14.25,19,10.5,1.25,9.25]];
// The Normal recording falls behind the game bit by bit: frame, frames lost so far
const lost=[[0,-.5],[35,.4],[110,2.5],[150,3.7],[190,5.5],[250,8.4],[325,11],[400,11.2],[560,13.1],[600,14],[640,17],[725,18],[900,21]];
function late(f:number){
  let i=1;
  while(i<lost.length-1&&f>lost[i][0])i++;
  const [a,p]=lost[i-1],[c,q]=lost[i];
  return f-p-(q-p)*(f-a)/(c-a);
}
const RIM=4.25;
function cry(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10,40),r=dice(no*23+9),[every,ways,step,speeds,id]=shouts[d],stops=stands[d];
  const at=d===1?late:d===2?(f:number)=>.9948*f+.4:(f:number)=>f;
  const spot=(t:number)=>{
    const g=Math.floor(Math.max(0,t)/200),k=1-(1-clip((t-200*g-159)/30))**3,[x,y]=stops[g%stops.length],[p,q]=stops[(g+1)%stops.length];
    return {x:x+(p-x)*k,y:y+(q-y)*k};
  };
  /** The disc at the game's frame t, h counted from its opening */
  const disc=(t:number)=>{
    const g=Math.floor((t+1)/200),h=t+1-200*g;
    if(t<0||h<2||h>160)return;
    const [x,y,way]=stops[g%stops.length],a=way===undefined||200*g>end?toward({x,y},lane(200*g)):way*rad;
    const u=h/160,e=64*(u<.5?2*u*u:1-2*(1-u)**2);
    return {x:x+e*cs(a),y:y+e*sn(a),r:131.2-.65*h,h};
  };
  const rims=Array.from({length:2*end+30},(_,i)=>disc(i/2));
  function fly(s:number,x:number,y:number,a:number,v:number){
    let t=s,p=x,q=y,vx=v*cs(a),vy=v*sn(a),since=s,face=a,inside=false;
    const legs:Step[]=[];
    while(t<end+10&&p>-40&&p<232&&q>-40&&q<264){
      const next=(Math.floor(2*t+1e-6)+1)/2,c=rims[2*next];
      p+=vx*(next-t);q+=vy*(next-t);t=next;
      if(!c){inside=false;continue}
      const m=p-c.x,n=q-c.y,far=Math.hypot(m,n),dot=vx*m+vy*n;
      if(far<=c.r-RIM){inside=true;continue}
      if(inside&&dot>0){
        legs.push({v,face,d:t-since});
        vx-=2*dot*m/far**2;vy-=2*dot*n/far**2;since=t;face=Math.atan2(vy,vx);
      }
      inside=false;
    }
    legs.push({v,face});
    b.fire(s,x,y,a,id,legs,1,4);
  }
  for(let j=0;every*j-.5<end;j++){
    const s=every*j-.5,{x,y}=spot(s),turn=turns[d][j]??r.span(0,360);
    flash(b,s,x,y,d>1?317:310,d>1?1.9:.45);
    speeds.forEach((v,k)=>{for(let i=0;i<ways;i++)fly(s,x,y,(turn-7.5*k+i*step)*rad,v)});
  }
  return {visit:(f,ink)=>b.visit(at(f),ink),boss:f=>spot(at(f)),back:(ctx,f)=>dome(ctx,disc(at(f)))};
}
function dome(ctx:CanvasRenderingContext2D,c?:{x:number,y:number,r:number,h:number}){
  if(!c)return;
  const g=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,c.r),deep=clip((c.h-50)/90);
  const tone=(a:number)=>'#6c72f0'+Math.round(255*a).toString(16).padStart(2,'0');
  g.addColorStop(0,tone(.12+.42*deep));g.addColorStop(.4,tone(.16+.42*deep));g.addColorStop(.75,tone(.42+.22*deep));g.addColorStop(1,tone(.8));
  ctx.save();ctx.globalAlpha=.8*clip((c.h-1)/15);ctx.fillStyle=g;ctx.beginPath();ctx.arc(c.x,c.y,c.r,0,6.2832);ctx.fill();ctx.restore();
}

export const kyouko:Table=[[[15,16,17,18],mountain],[[19,20,21,22],resonance],[[23,24,25,26,121],distance],[[27,28,29,30],cry]];

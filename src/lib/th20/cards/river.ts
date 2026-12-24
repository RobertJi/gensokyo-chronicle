import type {Scene,Table} from './index.ts';
import {Barrage,dice,lane,rad,route,toward,type Point} from '../../th10/shots.ts';
import {clip,cs,sn,tau,type Ink} from '../../th08/rule/field.ts';

type Pen=CanvasRenderingContext2D;

// 「チョコレートリバー」. One grain a frame comes in over an edge of the field, within 45° of straight
// on, and falls towards the other side. The edge is the top for 25 seconds, then the right, the left
// and the bottom for ten seconds each, and at last any of the four. Rivers of chocolate 64 wide drift
// across, a new one every 280 frames. In a river time runs at 35 %, so the grains collect at the
// upstream bank and all set off together when it dries up. The seventh river is a frame of four
// arms that turns round Nina until the end.
type Strip={u:number,v:number,at:number,half:number};      // normal, distance along it, half width
const slow=.35,fall=.02,entry=1.163,every=280,source=-13;
// Angle of the normal, middle at the start, drift per frame
const rivers=[[90,96,32,0,.512],[112.5,96,32,0,.512],[67.5,96,32,0,.512],[168.75,178.35,103.5,-.6587,0],[11.25,13.65,103.5,.6587,0],[90,96,192,0,-.512]];
const swell=(u:number)=>1-(1-clip(u))**2;
function strips(f:number):Strip[]{
  const out:Strip[]=[],k=Math.floor((f-source)/every),frame=source+6*every;
  if(k<0)return out;
  if(k<6){
    const [deg,x,y,p,q]=rivers[k],s=f-source-k*every,u=cs(deg*rad),v=sn(deg*rad);
    out.push({u,v,at:(x+p*s)*u+(y+q*s)*v,half:32*swell(s/30)*(1-clip((s-249)/30))**2});
  }else{
    const turn=-.4*(f-frame)*rad;
    for(let j=0;j<4;j++){
      const u=cs(turn+j*tau/4),v=sn(turn+j*tau/4);
      out.push({u,v,at:96*u+112*v+70,half:16*swell((f-frame)/30)});
    }
  }
  return out.filter(s=>s.half>0);
}
const inward=[[0,1],[-1,0],[1,0],[0,-1]];                  // from the top, right, left and bottom
type Grain={s:number,e:number,x:number,y:number,vx:number,vy:number,ax:number,ay:number,top:number,beats:number[][]};
/** Where a grain is after t frames of its own time. It may stop gaining speed after top frames. */
function drop(g:Grain,t:number){
  const a=Math.min(t,g.top),vx=g.vx+g.ax*a,vy=g.vy+g.ay*a;
  return {x:g.x+(g.vx+vx)/2*a+vx*(t-a),y:g.y+(g.vy+vy)/2*a+vy*(t-a),vx,vy};
}
function chocolate(no:number,_d:number,end:number):Scene{
  const roll=dice(no*97),grains:Grain[]=[],beds:Strip[][]=[];
  for(let i=0;i<=(end+1)*2;i++)beds.push(strips(i/2));
  for(let k=2;k<end;k+=k<1690?1:.75){
    const s=k+roll(),side=s<790?0:s<1090?1:s<1390?2:s<1690?3:Math.floor(roll()*4),[u,v]=inward[side];
    const last=s>=1690,off=roll.span(-1,1)*(last?5:45)*rad,h=Math.atan2(v,u)+off,go=last?0:entry;
    const across=roll()*(u?224:192),x=u?(u<0?192:0):across,y=v?(v<0?224:0):across;
    // On the last stretch they start from rest and keep to a pace of 1.2
    const g:Grain={s,e:end,x,y,vx:go*cs(h),vy:go*sn(h),ax:last?fall*cs(h):fall*u,ay:last?fall*sn(h):fall*v,top:last?60:1e9,beats:[]};
    let own=0,wet=false,f=s;
    g.beats.push([s,0,1]);
    for(;f<end;f+=.5){
      const p=drop(g,own);
      if(p.x< -8||p.x>200||p.y< -8||p.y>232)break;
      const now=beds[Math.round(f*2)].some(q=>Math.abs(p.x*q.u+p.y*q.v-q.at)<q.half+2);
      if(now!==wet){wet=now;g.beats.push([f,own,now?slow:1])}
      own+=now?slow*.5:.5;
    }
    g.e=f;grains.push(g);
  }
  const center={x:96,y:112};
  return {
    visit(f,ink){
      for(const g of grains){
        if(g.s>f)break;
        if(f>=g.e)continue;
        let i=g.beats.length-1;
        while(i&&g.beats[i][0]>f)i--;
        const [from,own,pace]=g.beats[i],p=drop(g,own+(f-from)*pace);
        ink(pace<1?870:860,p.x,p.y,p.vx,p.vy,1,1);
      }
    },
    boss:()=>center,
    // Nina floats half faded in the middle and cannot be hurt
    hidden:()=>true,
    cast:()=>[{who:'nina',...center,alpha:.45}],
    back(ctx,f){
      ctx.save();ctx.fillStyle='#b87602f0';
      for(const q of strips(f)){
        ctx.save();ctx.translate(q.u*q.at,q.v*q.at);ctx.transform(q.u,q.v,-q.v,q.u,0,0);
        ctx.fillRect(-q.half,-400,2*q.half,800);ctx.restore();
      }
      ctx.restore();
    },
    aim:bank,
  };
}
/** Beside the edge the grains come from, where they are still slow, and inside the turning frame */
const bank=route([[-60,100,40],[120,98,40],[260,150,42],[1000,150,46],[1090,60,62],[1400,60,100],[1560,60,150],[1660,85,160],[1720,96,140]],60);

// 「アンゴルモアの大王」. Giant stars come down from the top edge in a set order, one group every one
// and a half seconds: two, one, two, two close together, then five at the player, one a second. From
// the second round on a fan of three goes first. Each gathers way at .05 a frame. From its
// thirty-first frame it sheds small stars anywhere within itself, which hang for a moment and then
// drift off within 30° of its course. At three points of Nina's health the small ones are wiped
// away, and from then on every giant sheds more of them.
const weight=.05,wide=37,round=465;
const wipes=[563,916,1179];
/** Frames between two small stars, for a giant launched at t */
const thrift=(t:number)=>t<520?16:t<860?5:t<1130?3:1.5;
type Giant={t:number,x:number,y:number,dir:number};
const sunk=(g:Giant,age:number):Point=>{const d=weight*age*age/2;return {x:g.x+d*cs(g.dir),y:g.y+d*sn(g.dir)}};
const stops=[[-60,96,63.5],[172,103.7,70.2],[322,94.7,64.5],[472,105,65],[622,95.1,61.6],[772,84.7,61.8],[922,73.8,62.8],[1072,65.3,57],[1222,72.3,63.8],[1372,63,59.5]];
function terror(no:number,_d:number,end:number):Scene{
  const b=new Barrage(end,12),roll=dice(no*89),giants:Giant[]=[],nina=route(stops,32);
  const send=(t:number,x:number,deg=90)=>giants.push({t,x,y:0,dir:deg*rad});
  for(let r=0;r*round-90<end;r++){
    const t=r*round-13.3;
    if(r){send(t-45,48,110);send(t-45,96);send(t-45,144,70)}
    send(t,32);send(t,160);send(t+45,96);send(t+90,32);send(t+90,160);send(t+135,72);send(t+135,120);
    for(let j=0;j<5;j++){const s=t+225+30*j;send(s,96,toward({x:96,y:0},lane(s))/rad)}
  }
  for(const g of giants){
    b.span(g.t+16,g.t+110,(age,ink)=>{const p=sunk(g,age+16);ink(890,p.x,p.y,1,0,1,bloom(age+16))});
    for(let age=30.8;age<97;age+=thrift(g.t)){
      const t=g.t+age,p=sunk(g,age),q=roll()*tau,r=roll()*36,h=g.dir+roll.span(-30,30)*rad;
      const x=p.x+r*cs(q),y=p.y+r*sn(q),wipe=wipes.find(w=>w>t)??1e9,life=wipe+roll()*4-t;
      const shot=b.fire(t,x,y,h,886,[{v:0,d:6.5},{v:0,a:1/60,d:60},{v:1}],1,5,life);
      if(t+life<end&&shot.e>=t+life-.01){
        const last=shot.legs,k=life<6.5?0:life<66.5?1:2,l=last[k],s=t+life-l.t,X=l.x+l.vx*s+l.ax*s*s/2,Y=l.y+l.vy*s+l.ay*s*s/2;
        b.span(t+life,t+life+11,(f,ink)=>ink(900,X,Y,cs(f*.12+q),sn(f*.12+q),clip(1.4-f/8.5),.7+.06*f));
      }
    }
  }
  return {visit:(f,ink)=>b.visit(f,ink),boss:nina,back(ctx,f){
    for(const g of giants){
      const age=f-g.t;
      if(age>0&&age<115)giant(ctx,sunk(g,age),age);
    }
  }};
}
/** Giants open while they leave the edge, full after 39 frames */
const bloom=(age:number)=>Math.min(1,(age/39)**2);
function giant(ctx:Pen,p:Point,age:number){
  const r=wide*bloom(age),far=r+27*Math.min(1,age/16),a=clip(age/12);
  if(p.y>224+far)return;
  const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,far),edge=r/far,out=1-edge,soft=.012+.12*(1-r/wide);
  g.addColorStop(0,'#e0e5ff');g.addColorStop(edge*.6,'#d0d9ff');g.addColorStop(Math.max(0,edge-soft),'#bec9ff');
  g.addColorStop(Math.min(1,edge+soft),'#6e7cf8');g.addColorStop(edge+out*.3,'#5967ffd4');g.addColorStop(edge+out*.52,'#3b62ff9c');
  g.addColorStop(edge+out*.76,'#2759ff5c');g.addColorStop(1,'#143cff00');
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=a;ctx.fillStyle=g;
  ctx.beginPath();ctx.arc(p.x,p.y,far,0,tau);ctx.fill();ctx.restore();
}
export const river:Table=[[[112],chocolate],[[113],terror]];

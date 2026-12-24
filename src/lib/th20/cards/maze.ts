import {Barrage,dice,ease,rad,roam,route,toward,type Point} from '../../th10/shots.ts';
import {clip,cs,sn,type Ink} from '../../th08/rule/field.ts';
import type {Scene,Table} from './index.ts';

const PUFF=430;
/** The light a volley is born from: it shrinks onto its place and is gone as the bullets show */
const puff=(b:Barrage,t:number,x:number,y:number,size=1,rest=1)=>
  b.span(t-6,t+rest,(age,ink)=>ink(PUFF+5,x,y,1,0,clip((age+1)/4)*clip((6+rest-age)/rest),size*(1.25-(rest>1?.3:.8)*clip(age/6))));

/** Where the player of the footage went, and from the last stop on an easy sway about (96, y) */
function walk(stops:number[][],y:number){
  const early=route(stops,9),[e]=stops[stops.length-1];
  return (f:number):Point=>{
    const p=early(f),k=ease((f-e)/60);
    return {x:p.x+(96+24*sn(f*.0173)-p.x)*k,y:p.y+(y+7*sn(f*.0127+1)-p.y)*k};
  };
}

// 謎符「ピラミダルラビリンス」 and 「ヘキサゴナルラビリンス」. Four or six lights stand 64 away
// from the player and send lines of grains out to all their neighbours and beyond, which walls
// the player in. The lights kindle ten frames apart, right and left in turn from the top down.
// When the last one burns, the lines begin to turn, and the cage drifts after the player.
//             lights, frames from burst to burst, volleys in a burst, speed
const cages=[[4,45,3,1.4],[4,60,10,2],[6,45,5,1.7],[6,57.7,8,2.1]];
const cells=[
  [[0,102.4,132.3],[72,92,133],[95,89,133],[130,104,133],[222,104,120],[235,111,116],[280,102,113],[300,102,131]],
  [[0,104.6,114.3],[58,104.6,124],[88,112,124],[104,112,133],[120,113,127],[130,118,126],[152,118,120],[170,125,122],[182,124,146],[192,122,158],
    [205,117,158],[222,118,165],[232,117,175],[242,118,178],[251,95,168],[262,91,167],[272,83,167],[290,76,158],[300,86,148]],
  [[0,102.4,119],[60,103,122],[72,107,131],[92,110,122],[105,106,122],[150,113,126],[160,119,143],[170,118,154],[190,107,156],[210,114,160],
    [220,96,157],[240,90,161],[252,82,155],[262,76,145],[280,80,143],[296,86,132]],
  [[0,102.6,116.3],[62,102,125],[72,93,134],[92,89,124],[122,96,124],[150,102,124],[160,109,120],[170,116,135],[180,116,154],[190,104,159],
    [210,95,154],[232,87,161],[242,80,146],[262,68,139],[290,82,135],[302,96,126]]];
const paces=[
  [[84,74],[99,72],[114,70],[100,69]],[[107,72],[120,64],[108,74],[98,65]],
  [[108,72],[93,69],[104,78],[89,77]],[[83,71],[96,64],[110,62],[101,50]]];
function labyrinth(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),[n,every,volleys,v]=cages[d],aim=walk(cells[d],160),T=24.4,turned=T+10*(n-1);
  const at:Point[]=[aim(0)];
  for(let f=1;f<=end+20;f++){
    const p=at[f-1],q=aim(f),k=f>turned?.0058:0;
    at.push({x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k});
  }
  for(let k=0;k<n;k++){
    const side=(k%2?1:-1)*Math.ceil(k/2)*360/n-90;
    for(let s=T+10*k;s<end;s+=every)for(let j=0;j<volleys;j++){
      const t=s+5*j,c=at[Math.round(t)];
      if(!c)break;
      const x=c.x+64*cs(side*rad),y=c.y+64*sn(side*rad);
      puff(b,t,x,y);
      b.ring(t,x,y,n,((n-4?0:45)+.3*Math.max(0,t-turned))*rad,425,v);
    }
  }
  const boss=route(roam(no*7+3,[[0,96,64],...paces[d].map(([x,y],g)=>[78+60*g,x,y])],60,end,[72,120,52,78],22),28);
  return {visit:(f,ink)=>b.visit(f,ink),boss,aim};
}

// 塞符「ロジカルウォール」 and 「ロジカルグレートウォール」. Every 220 frames or so a wall is laid across
// the way from Nareko to the player, from half-way between them out to both edges, a step of 3
// at a time. The grains creep for 60 frames, then gather speed for 50. Along the wall their
// headings turn by 10° a step, so that strands wind into loops: away from the player in odd
// waves, towards the player in even ones. Normal adds blue strands to the yellow, Hard purple ones
// and Lunatic a red one. These last mirror each other in the two halves of the wall.
//          speed, first frame, frames from wall to wall
const walls=[[1.2,15.4,222.3],[1.2,15.4,221],[1.7,14.9,222],[1.8,14.9,220.3]];
// How far the first walls are out of square, the later ones at random
const skew=[[3.6,3.7],[19.1,-16],[12.1,-11.6],[10.8,-21.7]];
const posts=[[85,74],[110,66],[110,64],[82,68]];
// The player at the first two walls and in between
const dodges=[
  [[0,104.8,86.2],[48,104.8,86.2],[72,104,101],[96,104,122],[128,104,153],[150,104,172],[190,102,171],[208,91,171],[224,91,150],[235,90.8,112]],
  [[0,104.8,86.8],[64,104.8,86.8],[88,104,106],[112,104,137],[136,104,176],[152,104,193],[176,102,204],[192,90,210],[222,87,198],[235,102.6,141.8]],
  [[0,102,87],[64,102,87],[90,102,108],[112,102,134],[136,103,172],[152,104,195],[190,112,186],[206,113,152],[220,113,102],[235,115.2,95.4]],
  [[0,102,86],[64,102,92],[90,102,106],[112,102,131],[136,102,166],[152,105,200],[190,112,200],[206,92,164],[222,84,120],[235,85.2,96.8]]];
function wall(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),r=dice(no*13+2),[v,BEGIN,every]=walls[d];
  const boss=route(roam(no*11+5,[[0,96,64],[205,...posts[d]]],every,end,[78,114,60,76],24),30);
  // Later on the player keeps coming back up before each wall, as in the footage
  const stops=dodges[d].slice();
  for(let g=1;every*g<end;g++){
    const s=every*g+BEGIN,p=boss(s+every),x=p.x+r.span(-8,8);
    const [,px,py]=stops[stops.length-1];
    stops.push([s+45,px,py],[s+75,px,140],[s+105,px,172],[s+130,px,190],[s+170,(px+x)/2,190],[s+195,x,165],[s+220,x,p.y+r.span(38,60)]);
  }
  const aim=route(stops,24);
  for(let g=0;every*g<end;g++){
    const s=BEGIN+every*g,p=boss(s),q=aim(s),a=toward(p,q)+(skew[d][g]??r.span(-18,18))*rad,u=sn(a),w=-cs(a),way=g%2?10:-10;
    for(let i=-64;i<=64;i++){
      const n=Math.abs(i),x=(p.x+q.x)/2+3*i*u,y=(p.y+q.y)/2+3*i*w,t=s+n/2;
      if(x< -10.5||x>204)continue;
      puff(b,t,x,y,.9);
      const lay=(phase:number,id:number)=>b.fire(t,x,y,phase*rad,id,[{v:.2,d:60},{v:.2,a:(v-.2)/50,d:50},{v}]);
      for(const k of [45,135])lay(k+way*i,425);
      if(d)for(const k of [225,315])lay(k+way*i,422);
      if(d>1)for(const k of i<0?[105,195]:[345,75])lay(k+way*n,424);
      if(d>2)lay((i<0?30:150)+way*n,420);
    }
  }
  return {visit:(f,ink)=>b.visit(f,ink),boss,aim};
}

// 謎符「エンシャントトラップ」. Every 210 frames a lattice of sixteen lights is laid over all but the
// bottom of the field, rows of five and three, 48 apart and in quincunx. It is hung up at the top
// centre, a little lower or higher and more or less askew each time. The lights kindle 5 frames
// apart, along the first row, back along the second and so on, and each bursts five times into six
// short chains of grains, which run along the lines of the lattice. From the ninth shot on a light
// turns by 1° a shot, those of the rows laid backwards the other way. Easy fires chains of two, the
// others of five. On Hard Nareko adds a fan of five balls at the player every 60 frames, on Lunatic
// one of nine every 30.
//             height and slant of the first two lattices, the next ones at random
const lattices=[[[11,-6.3],[11.2,5.9]],[[2.4,5.7],[12.1,-6.4]],[[3.3,-.1],[27.7,-8.6]],[[10.9,7.7],[27.9,-8.8]]];
const perches=[[106,70],[86,68],[104,67],[106,72]];
const baits=[
  [[0,102,204],[132,102,196],[180,102,184],[264,102,169],[290,102,157],[336,102,162]],
  [[0,104,210],[170,104,210],[180,104,189],[194,95,177],[228,90,169],[290,90,178],[336,90,190]],
  [[0,102,210],[126,102,210],[132,93,210],[208,93,210],[216,104,210],[304,104,210],[312,95,208],[336,91,193]],
  [[0,102,210],[126,102,210],[150,94,200],[180,88,194],[228,99,190],[264,95,186],[300,105,205],[336,113,197]]];
function trap(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),r=dice(no*19+4),aim=walk(baits[d],195),BEGIN=34.2;
  const boss=route(roam(no*5+2,[[0,96,72],[213,...perches[d]]],210,end,[82,110,64,76],20),30);
  // The balls come first, for the grains pass over them
  const every=d>2?30:60,ways=d>2?9:5;
  if(d>1)for(let t=63.7;t<end;t+=every){
    const o=boss(t),a=toward(o,aim(t));
    b.span(t-7,t+2,(age,ink)=>ink(PUFF+4,o.x,o.y,1,0,clip((age+1)/3),.45+.5*clip(age/8)));
    for(let i=0;i<ways;i++)b.fire(t,o.x,o.y,a+(i-(ways-1)/2)*10*rad,451,2,1,4);
  }
  for(let g=0;210*g<end;g++){
    const [y0,slant]=lattices[d][g]??[r.span(2,31),r.span(-9,9)],c=cs(slant*rad),w=sn(slant*rad);
    for(let row=0;row<4;row++)for(let j=row%2;j<5-row%2;j++){
      const odd=row%2,p=48*j-(odd?72:96),q=y0+24*Math.sqrt(3)*row;
      const x=96+p*c-q*w,y=p*w+q*c,s=BEGIN+210*g+5*(9*(row>>1)+(odd?9-j:j));
      for(let k=4;k>=0;k--){
        const t=s+42.5*k;
        if(t>end)continue;
        puff(b,t,x,y,1.1,8);
        for(let i=d?4:1;i>=0;i--)b.ring(t+2.5*i,x,y,6,(slant+(odd?-1:1)*Math.max(0,5*k+i-8))*rad,445,1);
      }
    }
  }
  return {visit:(f,ink)=>b.visit(f,ink),boss,aim};
}

// 金符「弾幕の金字塔」. Two spinning fountains above Nareko, one whose stones all bear right and one
// whose stones bear left. An arm is fifteen stones on the same curve, 2.5 frames apart. The next
// arm starts a quarter turn further back, while the whole figure comes round by 5° an arm, in steps
// of 6.56°. From Normal on blue balls appear within 60 of Nareko and drift off at random. After
// seven seconds Hard and Lunatic send an arm every 2 frames instead of every 3. After nearly twelve the
// fountains run dry, and two seconds later the whole starts anew.
//            frames between arms; right and left fountain: first frame, angle, phase of the steps,
//            first arm, last one at the slower pace; balls in 2.5 frames, their speeds, first frame
const springs:[number,number[],number[],number,number,number,number][]=[
  [5.01,[41.8,159.3,.65,0,999],[49.5,202.8,.6,-1,999],0,0,0,0],
  [5.01,[46.8,173.2,.65,-1,999],[54.6,216.7,.6,-2,999],1,1,1.9,108],
  [3.007,[41.9,195.9,.9,0,67],[46.3,239.3,.7,-1,68],2,1,2.1,108],
  [3.007,[47.85,143.1,.85,-2,65],[49.5,270,.9,-2,67],3,1.4,3,98]];
const LAST=394;
/** A stone's place and heading after u frames, seen from its fountain and first heading */
function curve(u:number,bend:number){
  const k=2.015*rad*bend,c=cs(k*u),s=sn(k*u),v=.88,a=.06;
  return {x:v*s/k+a*(u*s/k+(c-1)/(k*k)),y:v*(1-c)/k+a*(s/(k*k)-u*c/k),c,s};
}
function pyramid(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),r=dice(no*17+1),[gap,right,left,balls,slow,fast,late]=springs[d],X=96.1,Y=50.1;
  for(let g=0;420*g<end;g++){
    const stop=420*g+LAST,turn=g?r.span(0,360):0;
    for(const [bend,[s,first,phase,from,slow]] of [[1,right],[-1,left]] as const){
      // Older arms and the stones ahead lie on top
      const start=(n:number)=>420*g+s+gap*Math.min(n,slow)+2.005*Math.max(0,n-slow);
      let last=from;
      while(start(last+1)<Math.min(end,stop))last++;
      for(let n=last;n>=from;n--){
        const t=start(n),a=(first+turn-90*n+6.557*Math.floor(.764*n+phase))*rad,c=cs(a),w=sn(a);
        const place=(u:number)=>{const p=curve(u,bend);return {x:X+p.x*c-p.y*w,y:Y+p.x*w+p.y*c,u:p.c*c-p.s*w,v:p.c*w+p.s*c}};
        let life=10;
        for(let p=place(life);p.x> -10&&p.x<202&&p.y> -10&&p.y<234;p=place(++life));
        if(n<4)puff(b,t,X,Y,1.3);
        b.span(t,t+35+life,(age,ink)=>{
          for(let i=14;i>=0;i--){
            const u=age-2.5*i;
            if(u<0||u>life)continue;
            const p=place(u);
            ink(465,p.x,p.y,p.u,p.v,clip((u+1)/3),1);
          }
        });
      }
    }
    for(let t=420*g+late;balls&&t<Math.min(end,stop+20);t+=2.5)for(let i=0;i<balls;i++){
      const way=r.span(0,360),far=r.span(4,60),s=t+r.span(0,2.5),x=96+far*cs(way*rad),y=72+far*sn(way*rad);
      puff(b,s,x,y,.7);
      b.fire(s,x,y,(way+r.span(-35,35))*rad,471,r.span(slow,fast));
    }
  }
  return {visit:(f,ink)=>b.visit(f,ink),boss:()=>({x:96,y:72})};
}

export const maze:Table=[[[25,26,27,28],labyrinth],[[29,30,31,32],wall],[[33,34,35,36],trap],[[37,38,39,40],pyramid]];

import {clip,cs,sn,tau} from '../../th10/field.ts';
import {Barrage,dice,lane,rad,route,toward,type Point,type Step} from '../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

// Stones are 66x, balls of light 675, gathering lights 68x, remains of stones 69x, small balls 70x, the white ball 716.
const STONE=660,LIGHT=675,GLOW=680,REST=690,BALL=700,WHITE=716,down=Math.PI/2;
/** From a tenth of the speed to all of it */
const gather=(v:number,d:number):Step[]=>[{v:.1*v,a:.9*v/d,d},{v}];

// 「弾幕の化石」. Rows of stones fill the field like a snake from the top, alternately to the right and
// to the left, and then never move again. Balls of light are carried to where the player is, on
// Hard also to one spot on either side and on Lunatic to four. Each takes 60 frames, waits 20
// and bursts into a ring. The next volley follows after 130 frames, then 125, 120 and so on.
//               row, step, frames per row, first volley, balls in a ring
const beds=[[22,21,5.15,91,10],[16,14.5,3.55,87.5,18],[16,14.5,3.55,87.5,18],[16,14.5,3.55,87.5,18]];
// How far every row is shifted
const shifts=[[20.2,5.2,7.4,20.7,13.6,18.2,.6,17,18.3,4.2,13.5],
  [14.1,9.2,6.4,10,8.7,10.7,8.6,3.4,5.5,12,11.1,2.7,14.3,.6,1.1],
  [4.5,5.8,9.6,2.1,2.4,10.3,7.1,2.7,2.5,6,7.7,10.2,2.9,6.3,5.3],
  [7.5,10.3,10.3,8.3,14.2,3.2,9.2,.2,1.7,2.6,.8,2.2,12.3,10.3,8.6]];
// Where the player of the recording stood, and the spots at the sides
const stood=[[[107,217],[27,208]],[[187,215],[16,207],[187,212]],[[186,215],[97,211],[11,195]],[[106,215],[24,211],[96,212]]];
const spots:Record<number,number[][][]>={
  2:[[[6,119],[166,124]],[[11,130],[169,116]],[[22,126],[173,125]]],
  3:[[[10,40],[188,34],[19,133],[185,137]],[[16,44],[181,51],[11,116],[187,136]],[[26,38],[176,64],[17,143],[177,143]]]};
function fossil(no:number,d:number,end:number):Scene{
  const bed=new Barrage(end+10),light=new Barrage(end+10,20),r=dice(no*31+7),[row,step,pace,first,ways]=beds[d],boss={x:96,y:72};
  shifts[d].forEach((shift,k)=>{
    for(let x=shift-step;x<202;x+=step){
      const u=clip(x/192),s=1.3+pace*(k+(k%2?1-u:u)-.5);
      bed.fire(s,x,row*k,down,STONE+5,0,1,8);
    }
  });
  const stops:number[][]=[[0,96,195]];
  for(let k=0,t=first;t<end+60;t+=130-5*k++){
    const [x,y]=stood[d][k]??[k%2?r.span(28,70):r.span(122,164),r.span(188,208)];
    stops.push([t,x,y]);
    const side=spots[d]?.[k]??(d<2?[]:d<3?[[r.span(6,24),r.span(114,132)],[r.span(166,184),r.span(114,132)]]
      :[[r.span(8,26),r.span(34,62)],[r.span(166,188),r.span(34,62)],[r.span(8,26),r.span(116,143)],[r.span(166,188),r.span(116,143)]]);
    for(const [p,q] of [[x,y],...side]){
      const far=Math.hypot(p-boss.x,q-boss.y),a=far/900,burst=t+80;
      light.fire(t,boss.x,boss.y,toward(boss,{x:p,y:q}),LIGHT,[{v:0,a,d:30},{v:30*a,a:-a,d:30},{v:0}],1,4,80).grow=age=>1+.7*clip(1-age/6);
      const turn=r()*tau;
      for(let j=0;j<ways;j++)
        light.fire(burst,p,q,turn+j*tau/ways,LIGHT,[{v:.15,d:6},{v:1}],1,1).grow=age=>1+.8*clip((2.5-age)/1.5);
    }
  }
  const aim=route(stops,60);
  return {visit(f,ink){light.visit(f,ink);bed.visit(f,ink)},boss:()=>boss,aim};
}

// 地符「幻想のリリクウィー」. Along the top edge five sources on Easy and nine above throw six white stones
// each, 20 degrees apart and symmetric about straight down, so that every volley sinks as three
// level rows which cross each other. The side walls throw every stone back, as often as it
// takes, so the rows stay complete. The volleys follow ever closer and ever quicker.
//            sources, start of the volleys and their speeds, then what each further one adds
const showers=[
  {n:5,at:[6.2,96.5,184.4,271.7],pace:[1.5,1.55,1.58,1.6],sooner:1,quicker:.02},
  {n:9,at:[6.2,96.3,183.8,269.2],pace:[1.5,1.55,1.6,1.65],sooner:2.5,quicker:.05}];
const lead=[[3,6.3,3.9,.5],[.6,.2,3.7,6.4],[4.7,8.4,5.5,4.2],[2.4,3.2,6.1,4.5]];
function lily(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),r=dice(no*37+5),{n,at,pace,sooner,quicker}=showers[d?1:0];
  for(let k=0,t=at[0],gap=0,v=pace[0];t<end;k++){
    const x=lead[d][k]??r.span(0,10);
    for(let i=0;i<n;i++)for(let j=0;j<6;j++){
      const a=(40+20*j)*rad,w=v*Math.abs(cs(a)),from=x+i*180/(n-1),legs:Step[]=[{v,d:(cs(a)>0?192-from:from)/w}];
      for(let h=1,far=legs[0].d!;far<232/(v*sn(a));h++,far+=192/w)legs.push({v,face:h%2?Math.PI-a:a,d:192/w});
      delete legs[legs.length-1].d;
      b.fire(t,from,0,a,STONE+6,legs,1,5);
    }
    gap=k<3?at[k+1]-at[k]:gap-sooner;t+=gap;v=pace[k+1]??v+quicker;
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:72})};
}

// 月符「錦の上のイマジナリー」. Sources below the bottom edge, four on Easy and seven above, open fans of seven
// small balls, 25 degrees apart round straight up. They gather speed for 60 frames, and
// whichever reaches the top edge comes back 8 frames later as a white ball that sets out
// roughly for the player.
// The volleys are yellow, green, blue and red in turn.
//            sources, speed, first volley, frames between volleys, speed of the white balls
const tides=[[4,1.5,33,70,2],[7,1.5,33,70,3],[7,2,34.7,60.1,4],[7,2.5,36,40.07,5]];
const bays=[[3.7,4,6.6,4,6.6],[6.1,2.3,9.4,7,8.8],[4,2,8.9,2.9,6.9,3],[4.9,5,9.5,9.5,5,2,.6]];
const paths=[[[125,120,58],[226,96,74],[327,72,58]],[[125,119,56],[226,98,73],[327,120,60]],
  [[128,69,60],[226,94,72],[327,121,68]],[[128,74,88],[226,100,80],[327,122,66]]];
function moon(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),r=dice(no*41+3),[n,v,first,every,fall]=tides[d],top=226.4;
  const boss=route(wander(no,[[0,96,72],...paths[d]],101,end+130,[64,124,56,88]),24);
  for(let k=0,t=first;t<end;k++,t+=every){
    const x=bays[d][k]??r.span(0,10);
    for(let i=0;i<n;i++)for(let j=-3;j<=3;j++){
      const a=j*25*rad,s=top/cs(a),p=x+i*180/(n-1)+s*sn(a),way=60+(s-33*v)/v,id=BALL+[5,3,1,0][k%4];
      b.fire(t,x+i*180/(n-1),top,a-down,id,gather(v,60),1,4);
      const s0=t+way+8,q={x:p,y:5};
      if(p>0&&p<192&&s0<end)b.fire(s0,p,5,toward(q,lane(s0))+r.span(-30,30)*rad,WHITE,[{v:.2*fall,a:fall/40,d:32},{v:fall}],1,5);
    }
  }
  return {visit:b.visit.bind(b),boss};
}
/** Carry on from measured stops with short hops to and fro inside a box */
function wander(seed:number,stops:number[][],every:number,end:number,box:number[]){
  const r=dice(seed*53+1),out=stops.map(s=>s.slice()),mid=(box[0]+box[1])/2;
  for(let [f,x]=out[out.length-1];(f+=every)<end;){
    const away=Math.abs(x-mid)>12;
    x=away?mid+r.span(-6,6):mid+(r()<.5?-1:1)*r.span(18,mid-box[0]);
    out.push([f,x,r.span(box[2],box[3])]);
  }
  return out;
}

// 「ストーンゴッデス」 and 「不生不滅の石の女神」. Lights gather at random within 60 of the boss and let go of stones. First
// come yellow fans pointing down, soon slow, which cross the lower or upper edge once and
// return at the opposite one. Whenever the boss has lost another part of her strength all stones vanish and
// a colour joins in: slow blue rings, then quick green stones that go anywhere in threes, and
// at last single red ones that fall towards the player.
const goddess=[
  {breaks:[357,656,954],ways:3,step:45,fan:[1.5,.5],ring:[60,12,1.75,.79,43],green:[12.5,1.2],red:[12.5,1.95]},
  {breaks:[383,702,1044],ways:7,step:25,fan:[1.5,.5],ring:[60,32,1.75,.79,43],green:[6.5,1.2],red:[6.5,2.05]},
  {breaks:[361,662,984],ways:9,step:21,fan:[2,.8],ring:[35,32,1.6,.98,50],green:[3.5,1.7],red:[6.5,2.7]},
  {breaks:[374,685,1036],ways:11,step:16,fan:[2.5,1.05],ring:[20,32,1.63,1.19,48],green:[3,2.4],red:[6.5,3.4]}];
const beats=[10,12,14,14];
// Her first stops in each part of the card
const halts=[[[[108,68],[121,73],[110,81]],[[97,74],[108,64]],[[120,56],[109,65]]],[[[108,66]]],
  [[[108,66],[96,74],[110,74]]],[[[108,76],[123,74],[116,63]],[[104,72],[90,70]]]];
// Where the first fans open and how they lean, and where the rings of each part open as far as they can be told
const opening=[
  [[98,77,-10],[89,56,-10],[83,95,4],[116,89,8],[98,74,-10],[104,44,-2],[95,74,-8],[92,47,0]],
  [[98,116,4],[56,74,4],[95,71,-8],[101,35,0],[83,98,0],[122,26,-6],[95,83,-2],[71,53,2]],
  [[110,116,-4],[107,68,-12],[155,56,-8],[110,53,2],[101,62,-8],[116,59,2],[98,29,-10],[155,89,-4]],
  [[131,122,-12],[38,86,-2],[41,62,0],[98,86,-12],[95,89,-6],[101,11,6],[80,41,4],[92,50,-6]]];
const rings:Record<number,number[]>[][]=[
  [{0:[122,90],1:[101,27],3:[126,66]}],[{},{0:[42,103]}],
  [{0:[109,79],1:[136,66],2:[78,58],3:[114,66],4:[114,94],5:[98,78]},{0:[94,38],2:[126,34]},{0:[54,30]}],
  [{0:[79,78],1:[65,44],2:[144,117],3:[102,114],5:[126,66],6:[98,62],7:[102,114],8:[82,94]},{2:[102,78]}]];
function idol(no:number,d:number,end:number):Scene{
  const r=dice(no*43+11),g=goddess[d],from=[0,...g.breaks],till=[...g.breaks,end+10];
  // She moves every 100 frames, and each part starts the count anew
  const stops:number[][]=[[0,96,72]];
  from.forEach((s,k)=>{
    for(let j=0,t=s+124;t-22<till[k];j++,t+=100){
      const [,x]=stops[stops.length-1],h=halts[d][k]?.[j]??[Math.abs(x-100)>10?100+r.span(-5,5):100+(r()<.5?-1:1)*r.span(12,24),r.span(58,80)];
      stops.push([t,h[0],h[1]]);
    }
  });
  const boss=route(stops,22);
  const parts=from.map((s,k)=>{
    const b=new Barrage(till[k]),start=k?s+4.5:5.7;
    const place=(t:number,colour:number,at?:number[]):Point=>{
      const p=boss(t-8),q=60*r(),a=r()*tau,c=at?{x:at[0],y:at[1]}:{x:p.x+q*cs(a),y:p.y+q*sn(a)};
      // The light shrinks quickly and turns into the volley
      b.span(t-8,t+1.5,(age,ink)=>ink(GLOW+colour,c.x,c.y,1,0,.25+.7*clip(age/5),1.15-.8*clip(age/8)));
      return c;
    };
    const slow=(v:number,w:number,n:number):Step[]=>[{v,a:(w-v)/n,d:n},{v:w}];
    for(let j=0,t=start;t<till[k];j++,t+=beats[k]){
      const known=k?undefined:opening[d][j],c=place(t,5,known),tilt=known?.[2]??r.span(-10,10);
      for(let j=0;j<g.ways;j++)wrap(b,t,c,(90+tilt+(j-(g.ways-1)/2)*g.step)*rad,g.fan[0],g.fan[1]);
    }
    if(k)for(let j=0,t=start,[every,n,v,w,l]=g.ring;t<till[k];j++,t+=every){
      const c=place(t,1,rings[d][k-1]?.[j]);
      b.ring(t,c.x,c.y,n,r()*tau,STONE+1,slow(v,w,l));
    }
    if(k>1)for(let t=start,[every,w]=g.green;t<till[k];t+=every){
      const c=place(t,3);
      for(let j=0;j<3;j++)b.fire(t,c.x,c.y,r()*tau,STONE+3,slow(3.75,w,30));
    }
    if(k>2)for(let t=start,[every,w]=g.red;t<till[k];t+=every){
      const c=place(t,0);
      b.fire(t,c.x,c.y,toward(boss(t),lane(t))+r.span(-7,7)*rad,STONE,slow(4,w,30));
    }
    return b;
  });
  return {visit(f,ink){
    parts.forEach((b,k)=>{
      const s=from[k],e=till[k];
      if(f>=s-8&&f<e)b.visit(f,ink);
      // Cancelled stones flare up and scatter
      else if(f>=e&&f<e+12&&k<3){
        const u=(f-e)/12;
        b.visit(e-.01,(id,x,y,a,v,o)=>{if(id<GLOW)ink(REST+id-STONE,x,y+3*u,a,v,o*(1-u)*.9,.75+.5*u)});
      }
    });
  },boss};
}
/** A fan stone that leaves through the lower or upper edge and comes back once at the other */
function wrap(b:Barrage,t:number,c:Point,a:number,v:number,w:number){
  const D=60,k=(w-v)/D,edge=sn(a)>0?229:-5,far=(edge-c.y)/sn(a),bend=(v+w)/2*D;
  const age=far<bend?(-v+Math.sqrt(Math.max(0,v*v+2*k*far)))/k:D+(far-bend)/w;
  b.fire(t,c.x,c.y,a,STONE+5,[{v,a:k,d:D},{v:w}],1,3,age);
  const x=c.x+far*cs(a),now=v+k*Math.min(D,age),rest=D-age;
  if(x>-5&&x<197)b.fire(t+age,x,edge>0?-5:229,a,STONE+5,rest>0?[{v:now,a:k,d:rest},{v:w}]:w,1,0);
}

export const stone:Table=[[[85,86,87,88],fossil],[[89,90,91,92],lily],[[93,94,95,96],moon],[[97,98,99,100],idol]];

import {clip,cs,sn,tau,type Ink} from '../field.ts';
import {Barrage,dice,lane,rad,route,toward,type Point} from '../../th10/shots.ts';
import type {Table} from './index.ts';

// Patchouli drifts while a volley leaves and takes a new place between volleys.
// stops are [frame, x, y, glide]: the glide ends on its frame and slows down.
const glide=(stops:number[][])=>(f:number):Point=>{
  let i=0;
  while(i<stops.length-1&&f>=stops[i+1][0])i++;
  const [t,x,y]=stops[i],n=stops[i+1];
  if(!n)return {x,y};
  const span=Math.min(n[3]??30,n[0]-t),u=clip((f-n[0]+span)/span),s=1-(1-u)**2;
  return {x:x+(n[1]-x)*s,y:y+(n[2]-y)*s};
};
/** Measured rounds of [x, y, x after the drift, y after the drift], then rounds in the usual box */
function rounds(seed:number,seen:number[][],period:number,from:number,to:number,end:number,box=[66,126,32,70]){
  const r=dice(seed),out=[[0,seen[0][0],seen[0][1],1]];
  for(let k=0;k*period<end;k++){
    const near=(x:number,y:number)=>{
      const side=x>(box[0]+box[1])/2+10?-1:x<(box[0]+box[1])/2-10?1:r()<.5?-1:1;
      return [Math.max(box[0],Math.min(box[1],x+side*r.span(10,32))),Math.max(box[2],Math.min(box[3],y+r.span(-22,22)))];
    };
    const last=out[out.length-1],q=seen[k]??[...near(last[1],last[2])],[x,y]=q,[u,v]=q.length>2?q.slice(2):near(x,y);
    if(k)out.push([k*period+4,x,y,24]);
    out.push([k*period+to+2,u,v,to-from+2]);
  }
  return glide(out);
}

// 水符「プリンセスウンディネ」 and 「ベリーインレイク」. Twelve volleys of light close in on the
// player, a degree and a half at a time. Easy and Normal throw three lines, Hard and
// Lunatic hold two beams. Rings in two speeds follow, then eight fans of ten bubbles.
function undine(no:number,d:number,end:number){
  const b=new Barrage(end,20),small=new Barrage(end,20),k=d;
  const [period,light,gap]=[[125,2.5,5],[124.9,11,5],[125,8,5],[120,7,4.8]][k];
  const [n,rings,ring,every,slow,fast,skew]=[[18,5,16.8,10.5,2.43,3.61,0],[18,6,23.8,9,2.7,3.97,0],[24,6,20.2,9.05,2.82,3.53,5],[30,6,19,8.7,2.87,3.62,-3.5]][k];
  const [bubble,beat,speed,step,id]=[[62,5.13,2.61,12.9,51],[70.4,5.05,2.97,12.9,51],[67.6,5,4,22.5,71],[65.2,4.85,4.45,18,71]][k];
  const boss=rounds(no*31+d,[
    [[96,40,97,73],[117,44,136,71],[126,38,141,67],[120,41,115,73],[132,42,120,66]],
    [[96,40,123,58],[152,38,128,56],[110,36,78,52],[102,30,130,48],[117,24,100,52]],
    [[96,39,112,66],[144,57,114,46],[103,71,133,60],[102,58,76,44]],
    [[96,40,120,64],[113,33,84,36],[103,64,72,64],[68,26,96,42]]][k],period,bubble-2,bubble+38,end);
  for(let t0=0;t0<end;t0+=period){
    for(let j=0;j<12;j++){
      const t=t0+light+j*gap,p=boss(t),aim=toward(p,lane(t)),side=(22.4-1.48*j)*rad;
      for(const s of d<2?[-1,0,1]:[-1,1]){
        const u=cs(aim+s*side),v=sn(aim+s*side);
        if(d<2)b.span(t+4,t+80,(age,ink)=>{
          // A line 46 units long, let out from the rim of the light
          const head=16+4*age,tail=Math.max(16,head-46);
          ink(141,p.x+tail*u,p.y+tail*v,(head-tail)*u,(head-tail)*v,1,.55);
        });
        else b.span(t,t+37,(age,ink)=>ink(141,p.x+15*u,p.y+15*v,260*u,260*v,1,age<6?.14+.02*age:.62*Math.min(1,(age-3)/8,(37-age)/6)));
      }
    }
    b.span(t0+light,t0+bubble+4,(age,ink)=>{
      const p=boss(t0+light+age);
      ink(81,p.x,p.y,0,0,.85*clip(age/6)*clip((bubble+4-light-age)/6),1.02+.05*sn(age*.7));
    });
    for(let j=0;j<rings;j++){
      const t=t0+ring+j*every,p=boss(t),a=toward(p,lane(t))+(d<2?10*rad:0);
      small.ring(t,p.x,p.y,n,a,1,fast);
      small.ring(t,p.x,p.y,n,a+skew*rad,1,slow);
    }
    for(let j=0;j<8;j++){
      const t=t0+bubble+j*beat,p=boss(t),a=toward(p,lane(t));
      for(let i=0;i<10;i++)b.fire(t,p.x,p.y,a+(i-4.5)*step*rad,id,speed);
    }
  }
  return {visit(f:number,ink:Ink){b.visit(f,ink);small.visit(f,ink)},boss};
}
/** Measured places, then new ones a hop away inside the box: [frame, x, y, glide] */
function places(seed:number,seen:number[][],first:number,period:number,glide:number,end:number,box=[48,142,32,70],hop=36){
  const r=dice(seed),out=[[-999,96,40,1]];
  for(let k=0;k===0||out[out.length-1][0]<end;k++){
    const [,x,y]=out[out.length-1],mid=(box[0]+box[1])/2,side=x>mid+12?-1:x<mid-12?1:r()<.5?-1:1;
    const q=seen[k]??[Math.max(box[0],Math.min(box[1],x+side*r.span(.3,1)*hop)),Math.max(box[2],Math.min(box[3],y+r.span(-.8,.8)*hop))];
    out.push([first+k*period,q[0],q[1],glide]);
  }
  return out;
}
/** The light bullets show as before they take shape: a white ball in a coloured rim */
const flare=(b:Barrage,color:number,s:number,e:number,at:(f:number)=>Point,size:number)=>b.span(s,e,(age,ink)=>{
  const p=at(s+age),a=clip((age+1)/3)*clip((e-s-age)/2+.2),w=size*(1+.2*clip(1-age/4));
  ink(80+color,p.x,p.y,0,0,.6*a,1.1*w);
  ink(50+color,p.x,p.y,0,0,a,2.1*w);
});

/** Layers are drawn in order: large bullets, small ones, then the lights */
const stack=(boss:(f:number)=>Point,...layers:Barrage[])=>({visit(f:number,ink:Ink){for(const b of layers)b.visit(f,ink)},boss});

// 金符「メタルファティーグ」. Eight balls roll out, stop 62 units away and each breaks
// into eight more. The eight breaks of a volley share one angle.
function fatigue(no:number,d:number,end:number){
  const b=new Barrage(end,20),top=new Barrage(end),r=dice(no*10+d),boss=()=>({x:96,y:40}),R=62,T=29.4,v=2*R/T;
  for(let t=8.8;t<end;t+=20){
    const start=r()*tau,twist=r()*tau;
    flare(top,5,t-4,t+2,boss,.7);
    for(let j=0;j<8;j++){
      const a=start+j*tau/8,x=96+R*cs(a),y=40+R*sn(a);
      b.fire(t,96,40,a,55,[{v,a:-v/T,d:T},{v:0}],1,4,T);
      b.ring(t+T,x,y,8,twist,55,2,1,1.5);
    }
  }
  return stack(boss,b,top);
}

// 金符「シルバードラゴン」. Three rings at once stop 41, 70 and 100 units out. The whole
// wave then falls towards the player with one heading and one speed, both drawn anew.
function silver(no:number,d:number,end:number){
  const b=new Barrage(end,60),top=new Barrage(end),r=dice(no*10+d),h=d-2,boss=()=>({x:96,y:40});
  const [first,period,n,T]=[[23.8,25.05,8,30.3],[16.2,24.1,10,28.8]][h];
  const angles=[[2.5,0,16,17.5,38.5,0,0,41.5,13,40.7,20,0,0,19.3,1,30.8,4,38.5,23.5],[4.7,10.3,23.3,28.5,10,19,31.5,3,11.5,26,8.2,15,28,25.5,29.5]][h];
  const speeds=[[2.34,1.16,2.64,3.07],[2.87]][h];
  // Both recordings open with earlier waves already out.
  for(let k=h?-2:-4,t=first+k*period;t<end;t+=period,k++){
    const start=(angles[k]??r()*360)*rad,face=r.span(76,104)*rad,go=speeds[k]??r.span(1.15,3.3);
    flare(top,6,t-4,t+2,boss,.7);
    for(const R of [41,70,100]){
      const v=2*R/T;
      b.ring(t,96,40,n,start,6,[{v,a:-v/T,d:T},{face,v:go}]);
    }
  }
  return stack(boss,b,top);
}

// 火＆土符「ラーヴァクロムレク」. Eight double rings of fire leave a gliding Patchouli four
// frames apart. Yellow stones follow: they float out, come to rest after two seconds
// and drop off in a new direction.
function lava(no:number,d:number,end:number){
  const b=new Barrage(end,30),small=new Barrage(end,30),top=new Barrage(end),r=dice(no*10+d);
  const [t0,period,beat,n,fast,slow,stones]=[[-5,75,3.9,8,2.45,1.53,18],[13.9,77,4,12,2.53,1.62,32],[-2.9,74.8,3.9,16,2.86,1.86,48],[10.5,73.9,3.9,20,3.13,2.1,64]][d];
  const boss=glide(places(no*31+d,[
    [[96,40],[72,63],[90,34],[118,43]],
    [[96,40],[62,43],[84,69],[71,38],[49,63],[62,32]],
    [[96,40],[110,71],[120,38],[149,55],[122,36],[93,54],[75,51]],
    [[96,40],[126,55],[93,43],[118,67],[112,34],[98,64],[99,32]]][d],t0+31,period,45,end));
  for(let t=t0;t<end;t+=period){
    flare(top,0,t-4,t+beat*7+2,boss,.7);
    for(let j=0;j<8;j++){
      const s=t+j*beat,p=boss(s),a=r()*tau;
      b.ring(s,p.x,p.y,n,a,60,fast,1,4);
      b.ring(s,p.x,p.y,n,a+7.5*rad,60,slow,1,4);
    }
    flare(top,5,t+58,t+77,boss,.75);
    for(let j=0;j<stones;j++){
      const s=t+61.5+16*j/stones,p=boss(s),v=r.span(.8,2.1);
      small.fire(s,p.x,p.y,r.span(0,180)*rad,5,[{v,a:-v/60,d:60},{face:(r()<.1?r.span(-30,210):r.span(20,150))*rad,v:r.span(1.3,1.6)}]).show=s+3;
    }
  }
  return stack(boss,b,small,top);
}

// 木＆火符「フォレストブレイズ」. Fire bursts out of Patchouli, brakes hard and is carried
// off down and to the left. Leaves blow in from the right and from the top on the same wind.
function forest(no:number,d:number,end:number){
  const b=new Barrage(end,20),top=new Barrage(end),r=dice(no*10+d),boss=()=>({x:96,y:40});
  const [first,period,flames,leaves,every,lo,hi]=[[22,21.95,14,2,9.5,.8,1.7],[24.5,22,16,2,8,.7,1.35],[76,21.15,22,2,8,.8,1.8],[17.5,21.2,18,3,6.75,1,2.2]][d];
  for(let t=first;t<end;t+=period){
    flare(top,0,t-13,t+1,boss,1.3);
    for(let j=0;j<flames;j++){
      const v=r.span(1.6,5),T=r.span(14,18);
      b.fire(t-5,96,40,r()*tau,60,[{v,a:-.58*v/T,d:T},{v:.42*v,g:[-.02,.021]}]).show=t;
    }
  }
  for(let t=[28,2,60,12][d];t<end;t+=every){
    // Leaves arrive two or three from one place, along the right edge or the top.
    const side=r()*300<190,x=side?r.span(184,190):r.span(20,186),y=side?r.span(10,200):r.span(10,18);
    for(let j=0;j<leaves;j++){
      const v=r.span(lo,hi);
      b.fire(t+j*1.5,x+r.span(-3,3),y+r.span(-3,3),r.span(126,142)*rad,10,[{v:.45,a:(v-.45)/40,d:40},{v}]);
    }
  }
  return stack(boss,b,top);
}

// 水＆木符「ウォーターエルフ」. Patchouli never stands still. Every cycle holds a cyan
// ring, two or three green rings and slow bubbles in fans of ten, all aimed. Rings come in two
// speeds, the slow one turned by a few degrees.
function elf(no:number,d:number,end:number){
  const b=new Barrage(end,20),small=new Barrage(end,20),top=new Barrage(end);
  const [c0,period,id,speed,m,slow,fast,skew]=[[25.6,34.95,51,1.95,18,2.1,2.94,0],[24.9,35.2,51,2.3,24,2.38,3.3,5],[6.9,33.8,75,2.42,30,2.47,3.44,-4],[13.4,33.9,75,2.42,32,2.46,3.44,-2.3]][d];
  const [n,lean]=[[16,-2.2],[20,2],[20,2],[24,5]][d],green=[[19.7,29.1],[17.6,25.6,33.5],[17,24.5],[17.2,24.6]][d],fans=[[0],[-4.9,2.4],[-3.3,5],[-3.3,5]][d];
  const boss=route(places(no*31+d,[
    [[114,62],[113,36],[81,37],[53,46],[49,73],[72,52],[57,30],[60,50],[86,55],[88,40],[82,50],[106,58],[126,42],[119,38],[108,44]],
    [[103,66],[101,44],[80,56],[52,47],[72,57],[77,31],[101,37],[123,60],[135,38],[110,37],[126,55],[105,49],[79,63],[97,52],[76,40],[97,47]],
    [[100,66],[74,71],[84,48],[60,49],[78,41],[58,52],[60,36],[81,45],[66,42]],
    [[96,39],[123,40],[101,42],[116,59],[92,62],[107,42],[138,44],[118,57]]][d],c0+2.5,period,period,end));
  const volley=(t:number,color:number,k:number,v:number,w:number,turn:number)=>{
    const p=boss(t),a=toward(p,lane(t));
    small.ring(t,p.x,p.y,k,a,color,w);
    small.ring(t,p.x,p.y,k,a+turn*rad,color,v);
    flare(top,color,t-5,t+3,boss,1);
  };
  for(let t=c0-(d<3?period:0);t<end;t+=period){
    volley(t,2,m,slow,fast,skew);
    for(const s of green)volley(t+s,3,n,[2.1,2.36,2.5,2.46][d],[2.93,3.29,3.4,3.44][d],lean);
    for(const s of fans){
      const p=boss(t+s),a=toward(p,lane(t+s));
      for(let i=0;i<10;i++)b.fire(t+s,p.x,p.y,a+(i-4.5)*20*rad,id,speed,1,6);
    }
  }
  return stack(boss,b,small,top);
}

// 金＆水符「マーキュリポイズン」. Sixteen double rings, pale gold and cyan in turn. They
// leave with a burst of speed, then gold bends to the right and cyan to the left by 1.4
// degrees a frame until frame 48. Patchouli moves only between the sets.
function mercury(no:number,d:number,end:number){
  const b=new Barrage(end,20),top=new Barrage(end),k=d-1;
  const [first,beat,cycle,n,fast,slow,skew]=[[7,10,184,15,1.47,1.11,-4.6],[-4.8,10.05,185,20,2.13,1.6,2],[7.6,9.6,177.5,28,2.18,1.67,-5.8]][k];
  const boss=glide(places(no*31+d,[[[96,40],[124.5,51],[114,25]],[[96,39.5],[106,72],[77,58]],[[96,40],[127,53.5],[125,26]]][k],first+18,cycle,50,end,[62,130,26,72]));
  const path=(v:number,s:number)=>{
    const legs=[{v:v+5,a:-.625,d:8},{v,d:2.5}] as {v:number,a?:number,d?:number,turn?:number}[];
    // A turn drawn as short straight legs
    for(let j=0;j<15;j++)legs.push({v,turn:s*3.515*rad,d:2.5});
    delete legs[legs.length-1].d;
    return legs;
  };
  for(let t0=first;t0<end;t0+=cycle)for(let j=0;j<16;j++){
    const t=t0+j*beat,p=boss(t),s=j%2?-1:1,a=toward(p,lane(t)),id=j%2?2:7;
    flare(top,j%2?1:5,t-5.5,t+3.5,boss,1);
    for(let i=0;i<2*n;i++)b.fire(t,p.x,p.y,a+(i%2*s*skew+(i>>1)*360/n)*rad,id,path(i%2?slow:fast,s)).show=t+3;
  }
  return stack(boss,b,top);
}

// 土＆金符「エメラルドメガリス」. Three times a second a place near Patchouli lights up. One
// great ball drops from it, on Lunatic three 30 degrees apart, and small balls scatter all round.
function emerald(no:number,d:number,end:number){
  const b=new Barrage(end,24),small=new Barrage(end,24),r=dice(no*10+d);
  const [first,every,grains,lo,hi,low,high]=[[48,10,5,1.1,1.9,1.85,3.7],[.8,9.93,12,.95,1.65,1.5,3.35],[-.7,9.6,13,1.3,2.5,2.2,4.2],[11.4,9.6,18,1.3,2.5,2.2,3.8]][d];
  const origins=[
    [[77,44],[104,40],[98,31],[60,53],[35,43],[105,56],[92,50],[100,56],[139,72],[124,60],[62,35],[80,45],[150,38]],
    [[55,24],[27,69],[131,62],[163,27],[125,67],[84,34],[60,43],[38,44],[51,40],[144,46]],
    [[49,38],[52,34],[82,32],[52,45]],
    [[155,28],[113,54],[156,47],[105,54],[58,40],[44,70],[156,42],[86,30],[56,61],[128,61],[95,65],[66,79],[20,63]]][d];
  const boss=glide([
    [[-99,96,40],[155,113,67,38],[330,101,42,34],[515,90,69,34]],
    [[-99,96,40],[82,79,66,42],[264,98,43,40],[430,92,72,35],[606,79,58,42]],
    [[-99,97,36],[62,131,40,40],[242,116,70,40]],
    [[-99,96,39],[108,65,52,46],[285,61,31,46]]][d].concat(places(no*31+d,[],[690,780,420,460][d],180,40,end,[62,130,32,70]).slice(1)));
  for(let k=[0,-1,-5,0][d];first+k*every<end;k++){
    const t=first+k*every,p=boss(t),[x,y]=origins[k]??[Math.max(18,Math.min(174,p.x+r.span(-62,62))),Math.max(22,p.y+r.span(-24,26))],v=r.span(low,high);
    for(const turn of d===3?[-30,0,30]:[0])b.fire(t,x,y,(90+turn)*rad,73,[{v:v*.5,d:8},{v}],1,9).grow=age=>1+.35*clip(1-age/9);
    b.span(t+1,t+8,(age,ink)=>ink(9,x,y,0,0,clip(age/2)*clip((7-age)/2+.4),2.9-.12*age));
    for(let j=0;j<grains;j++)small.fire(t+3,x,y,r()*tau,9,r.span(lo,hi)).show=t+6;
  }
  return stack(boss,b,small);
}
export const alloys:Table=[[[16,24],undine],[[19],fatigue],[[27],silver],[[28],lava],[[29],forest],[[30],elf],[[31],mercury],[[32],emerald]];

import {clip,cs,sn,tau} from '../../../th08/rule/field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Point,type Step} from '../../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

type Pen=CanvasRenderingContext2D;
/** One stretch of flight that slows from full speed to a halt over n frames */
const brake=(length:number,n:number,turn=0):Step=>({v:2*length/n,a:-2*length/n/n,d:n,turn:turn*rad});
/** The flash of a volley, wide and thin first and then small and dense */
function flash(ctx:Pen,x:number,y:number,age:number,color:string,life=3.5){
  const q=clip(age/life),r=36-21*q,g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color+'b0');g.addColorStop(.7,color+'90');g.addColorStop(1,color+'00');
  ctx.globalAlpha=.3+.45*q;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1;
}

// 雷矢「ガゴウジサイクロン」, 「ガゴウジトルネード」, 怨霊「入鹿の雷」. Every 105 frames twenty rings
// of arrows, 3.5 frames apart, all on the same bearing. Each arrow brakes to a halt and
// starts again at a right angle, right and left by turns. Tojiko glides to her next place while
// she shoots. A ring of 16 balls leaves her every 30 frames. Lunatic adds ten rings of red arrows
// that turn by 45° and back by 60°. In OverDrive the bearing shifts by 1° from ring to ring.
const thunder:Record<number,{clock:number,start:number,ways:number,ball:number,red?:number[],lean?:number,stops:number[][],bearing:number[]}>={
  60:{clock:.9967,start:2.7,ways:16,ball:1,stops:[[95.6,71.7],[112.6,62.2],[131.6,57.8],[113.4,65.9],[132.5,67.8],[120,56]],
    bearing:[16.8,4.6,18.2,8.2,5.5]},
  61:{clock:.9955,start:1.4,ways:20,ball:1.4,stops:[[95.7,71.6],[80.4,71.6],[98.6,64.5],[79,60.4],[59.6,65.6],[76.6,71.6],[58.4,62.8],[70.3,71.6],[53.6,60.4],[70,65.8]],
    bearing:[15.6,6.5,4.8,1.3,6.8,14.1,2.3,8.5,5.2]},
  62:{clock:1,start:2.05,ways:20,ball:2,red:[20.1,5.1,13.2,14.7],stops:[[95.8,71.6],[79.8,71.6],[96.4,61.2],[115.8,60.1],[99.4,69.9]],
    bearing:[9.1,9.8,14.4,12.1]},
  124:{clock:1,start:2.05,ways:20,ball:2,red:[20.5,9.4,18.3,17.6],lean:1,stops:[[96,71.6],[77.8,71.6],[96.1,64.9],[76.5,60],[94,67.3]],
    bearing:[-.2,2,15.3,16.1]},
};
/** Where an arrow on bearing 0 stands after each frame, corners included */
function trace(steps:Step[]){
  const b=new Barrage(400,1e4),out:number[][]=[];
  b.fire(0,0,0,0,0,steps);
  for(let h=0;h<250;h+=.5)b.visit(h,(_i,x,y)=>out.push([x,y]));
  return out;
}
const crook=[brake(47.5,17.5),...Array.from({length:13},(_,i)=>brake(38.75,15,i%2?-90:90)),{v:5}];
const barb=[brake(28.5,17.5),...Array.from({length:15},(_,i)=>brake(23.25,15,i%2?-60:45)),{v:3}];
const trails=[crook,barb].map(trace);
/** Each arrow draws a line behind it, long at speed and gone when it halts */
function tails(ctx:Pen,trail:number[][],age:number,x:number,y:number,a:number,ways:number,reach:number){
  const h=Math.round(age*2),from=Math.max(0,h-reach);
  if(h<1||h>=trail.length)return;
  for(let i=0;i<ways;i++){
    const c=cs(a+i*tau/ways),s=sn(a+i*tau/ways);
    for(let k=from;k<=h;k++){const [p,q]=trail[k];ctx[k===from?'moveTo':'lineTo'](x+c*p-s*q,y+s*p+c*q)}
  }
}
function arrows(no:number,end:number):Scene{
  const {clock,start,ways,ball,red,lean=0,stops,bearing}=thunder[no],limit=end*clock+1;
  const b=new Barrage(limit),roll=dice(no*131),every=105,rows:number[][]=[];
  const spots=roam(no*17,stops.map(([x,y],g)=>[g*every,x,y]),every,limit+every,[58,134,56,72],19);
  const boss=(t:number):Point=>{
    const g=Math.max(0,Math.min(spots.length-2,Math.floor((t-start)/every))),q=clip((t-start-g*every-14.2)/42),s=q*(2-q);
    const [,x,y]=spots[g],[,p,w]=spots[g+1];
    return {x:x+(p-x)*s,y:y+(w-y)*s};
  };
  for(let j=0,t=start+.75;t<limit;t=start+.75+30*++j){const p=boss(t);b.ring(t,p.x,p.y,16,roll()*tau,615,ball)}
  for(let g=0;start+g*every<limit;g++){
    const first=start+g*every,a=bearing[g]??roll.span(0,360/ways),side=g%2?1:-1;
    for(let j=0;j<20;j++){
      const t=first+3.5*j,p=boss(t);
      b.ring(t,p.x,p.y-14.8,ways,(a+side*lean*j)*rad,605,crook);rows.push([t,p.x,p.y-14.8,0,(a+side*lean*j)*rad,ways]);
    }
    if(red){
      const c=red[g]??roll.span(0,22.5);
      for(let j=0;j<10;j++){
        const t=first+55+3.5*j,p=boss(t);
        b.ring(t,p.x,p.y-14.8,16,c*rad,600,barb);rows.push([t,p.x,p.y-14.8,1,c*rad,16]);
      }
    }
  }
  return {visit:(f,ink)=>b.visit(f*clock,ink),boss:f=>boss(f*clock),back(ctx,f){
    ctx.lineWidth=.8;ctx.lineJoin='round';
    for(const [kind,color] of [[0,'#e6e08a78'],[1,'#f08c8c88']] as const)for(const reach of [7,4]){
      ctx.strokeStyle=color;ctx.beginPath();
      for(const [t,x,y,k,a,n] of rows)if(k===kind)tails(ctx,trails[k],f*clock-t,x,y,a,n,reach);
      ctx.stroke();
    }
    for(const [t,x,y,k] of rows){const age=f*clock-t;if(age>=0&&age<3.5)flash(ctx,x,y,age,k?'#f0a08c':'#fbf6c0')}
  }};
}

// 天符「雨の磐舟」, 「天の磐舟よ天へ昇れ」. Futo sails off to the left and then from side to side,
// 120 frames each way, half of it speeding up and half slowing down. The light at the bow
// strews grains that start slowly in any direction. A push of 1/30 for 60 frames bends white
// ones down and back along the wake, cyan ones anywhere. Twice on each crossing after the first she
// sends out rings of 18 arrows.
type Voyage={clock:number,white:number,cyan:number,rings:number,speed:number,heights:number[],bearing:number[]};
const voyage:Record<number,Voyage>={
  63:{clock:1,white:.85,cyan:0,rings:2,speed:2.2,heights:[64,43,16.5,16,78,43,67.5,50,103],bearing:[2.4,11.2,13.1,18.8,10.5,2.4,5.1,19.4,10.1,15.6,16.4,11.1]},
  64:{clock:.9967,white:2.15,cyan:0,rings:3,speed:3.2,heights:[64,71,32,45.5,91,70.5,30],bearing:[7.4,14.5,10,15.9,17.6,13.8,18.9,13.2]},
  65:{clock:.9955,white:2,cyan:2,rings:3,speed:3.2,heights:[64,79.5,16,16,43,36.5,64,45],bearing:[.2,4.2,16.3,9.8,0,18.1,14.1,15.5,13.6,9.9]},
  66:{clock:1,white:2,cyan:4,rings:3,speed:3.2,heights:[64,15.5,16,16,95],bearing:[.4,6.5,11.2,13.6]},
};
/** The rock boat, bow to the left, origin at Futo */
function boat(ctx:Pen){
  const hull=new Path2D('M-45 11Q-24 22 4 20Q26 19 42 13Q40 24 24 30Q4 37 -14 34.5Q-34 31 -45 11Z'),
    deck=new Path2D('M-34 17Q-14 22 4 21Q24 20 38 14L31 7Q12 7 -6 13Z'),tone=ctx.createLinearGradient(0,10,0,35);
  tone.addColorStop(0,'#3a4419');tone.addColorStop(.55,'#232b0e');tone.addColorStop(1,'#3f431c');
  ctx.lineJoin='round';
  ctx.fillStyle=tone;ctx.fill(hull);ctx.strokeStyle='#66703f';ctx.lineWidth=.8;ctx.stroke(hull);
  ctx.fillStyle='#58623a';ctx.fill(deck);
  ctx.strokeStyle='#39401f';ctx.lineWidth=.7;
  ctx.stroke(new Path2D('M-18 15.5L-10 21.6M-9 13.6L-1 21.4M0 11.4L8 21M9 9.4L17 20M18 8L26 18.2M26 7.2L33 16'));
  ctx.strokeStyle='#8c7a58';ctx.lineWidth=2.4;ctx.stroke(new Path2D('M20 10L34 19.6'));
  ctx.strokeStyle='#5d5140';ctx.lineWidth=1.7;ctx.stroke(new Path2D('M26 9L27 -2L40 3.4L39 12M27 3L39.5 8'));
}
function sail(no:number,end:number):Scene{
  const {clock,white,cyan,rings,speed,heights,bearing}=voyage[no],limit=end*clock+1;
  const b=new Barrage(limit,16),roll=dice(no*173),ys=heights.slice();
  while(ys.length*120<limit+240)ys.push(Math.max(16,Math.min(95,ys[ys.length-1]+roll.span(18,46)*(ys[ys.length-1]>55?-1:1))));
  const leg=(t:number)=>Math.max(0,Math.floor((t+5)/120)),side=(t:number)=>leg(t)%2?1:-1;
  const boss=(t:number):Point=>{
    const g=leg(t),u=(t+5)/120-g,s=u<.5?2*u*u:1-2*(1-u)**2,to=g%2?224.4:-32.5,from=g?(g%2?-32.5:224.4):96;
    return {x:from+(to-from)*s,y:ys[g]+(ys[g+1]-ys[g])*s};
  };
  const strew=(rate:number,id:number,any:boolean)=>{
    for(let j=0;j/rate<limit;j++){
      const t=1.5+j/rate,p=boss(t),s=side(t),x=p.x+34.2*s;
      // Nothing is born beyond the edge
      if(x< -16||x>208)continue;
      const push=(any?roll.span(0,360):90+19*s+roll.span(-11,11))*rad;
      b.fire(t,x,p.y+32,roll()*tau,id,[{v:roll.span(.2,.65),g:[cs(push)/30,sn(push)/30],d:60},{v:0,keep:true}],1,3);
    }
  };
  strew(white,626,false);if(cyan)strew(cyan,622,true);
  const volleys:number[][]=[];
  for(let g=0;g*120<limit;g++)for(const [i,at] of [35,75].entries()){
    const t=120+g*120+at,k=2*g+i,a=(bearing[k]??roll.span(0,20))*rad;
    for(let j=0;j<rings;j++){const p=boss(t+5*j+.6);volleys.push([t+5*j,p.x,p.y]);b.ring(t+5*j+3.3,p.x,p.y,18,a,635,speed)}
  }
  return {visit:(f,ink)=>b.visit(f*clock,ink),boss:f=>boss(f*clock),back(ctx,f){
    const t=f*clock,p=boss(t),s=side(t);
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(-s,1);boat(ctx);ctx.restore();
    const x=p.x+34.2*s,y=p.y+32,r=9.5+.6*sn(t*.9),g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#fff');g.addColorStop(.52,'#fff');g.addColorStop(.72,'#f2dcffb0');g.addColorStop(1,'#d8a8ff00');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
    for(const [at,px,py] of volleys){const age=t-at;if(age>=0&&age<5)flash(ctx,px,py,age,'#fbf6c0',5)}
  }};
}

// 投皿「物部の八十平瓮」. Futo throws a string of plates, two a frame, each .2 faster than the one
// before and turned a little further, the sixth of them at the player. The string winds the
// other way with every throw and grows by two plates. A plate that meets the side or the top
// of the field breaks into six shards, which slow down for 60 frames and then fall.
const plates:Record<number,{clock:number,start:number,count:number,step:number,stops:number[][]}>={
  67:{clock:1,start:5.7,count:9,step:12,stops:[[96.4,47],[70.3,47.6],[94.2,65.6],[117.7,53.9],[98,65.8]]},
  68:{clock:.9967,start:7.5,count:19,step:11.9,stops:[[95.2,46.4],[118,40.5],[100.1,62.1],[71,65.2]]},
  69:{clock:.9955,start:6.1,count:25,step:9.45,stops:[[95.8,46.8],[71.3,39.3],[86.6,63],[107.8,44.5]]},
  70:{clock:1,start:5.8,count:31,step:7.74,stops:[[95.6,46.4],[119.8,48],[95.5,46.5]]},
};
/** A breaking plate, first a flash and then sparks */
function shatter(ctx:Pen,x:number,y:number,age:number,seed:number){
  if(age<4){
    const r=11-age,g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#fff');g.addColorStop(.5,'#e8e0ff');g.addColorStop(1,'#8a68ff00');
    ctx.globalAlpha=1-age*.15;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  const roll=dice(seed*733),u=clip(age/11),reach=6+11*u;
  ctx.globalAlpha=.75*(1-u);ctx.strokeStyle='#8d72ff';ctx.lineWidth=.9;ctx.beginPath();
  for(let i=0;i<11;i++){
    let a=roll()*tau,px=x,py=y;ctx.moveTo(px,py);
    for(let k=0;k<3;k++){a+=roll.span(-.8,.8);px+=reach/3*cs(a);py+=reach/3*sn(a);ctx.lineTo(px,py)}
  }
  ctx.stroke();ctx.globalAlpha=1;
}
const fall=(u:number,w:number,face:number):Step[]=>[{v:u,a:-u/60,d:60},{v:0,a:w/60,d:60,face},{v:w}];
function pottery(no:number,d:number,end:number):Scene{
  const {clock,start,count,step,stops}=plates[no],limit=end*clock+1;
  const b=new Barrage(limit,24),roll=dice(no*197),broken:number[][]=[],times:number[]=[];
  for(let g=0,t=start;t<limit+150;t+=120+count/2+g++)times.push(t);
  const places=roam(no*7,stops.map(([x,y],g)=>[g,x,y]),1,times.length,[64,130,40,66],34);
  const boss=route(places.map(([g,x,y])=>[g?times[g-1]+83:0,x,y]),43);
  times.forEach((t0,g)=>{
    const p=boss(t0),side=g%2?-1:1,n=count+2*g,aim=toward(p,lane(t0/clock));
    for(let j=0;j<n;j++){
      const t=t0+j/2,v=1+.2*j,a=aim+side*(j-(d?5:-5))*step*rad,c=cs(a),s=sn(a);
      // The first eight frames carry an extra push that dies away
      const far=Math.min(c<0?(p.x+4)/-c:1e9,c>0?(196-p.x)/c:1e9,s<0?(p.y+4)/-s:1e9),ahead=21.25-.4*(v-1);
      const falls=p.y+far*s>228,life=(far-ahead)/v;
      const x0=p.x+(ahead-20)*c,y0=p.y+(ahead-20)*s;
      b.fire(t,x0,y0,a,641,[{v:v+5,a:-.625,d:8},{v}],1,1,falls?1e9:life);
      if(falls||t+life>limit)continue;
      const x=p.x+far*c,y=p.y+far*s,inward=x<0?0:x>192?tau/2:tau/4;
      broken.push([t+life,x,y]);
      for(let i=0;i<6;i++)b.fire(t+life,x,y,inward+roll.span(-90,90)*rad,651,fall(roll.span(.5,2.4),roll.span(.95,1.65),roll.span(70,110)*rad),1,4);
    }
  });
  return {visit:(f,ink)=>b.visit(f*clock,ink),boss:f=>boss(f*clock),back(ctx,f){
    const t=f*clock;
    times.forEach((t0,g)=>{
      const age=t-t0+3,n=count/2+g;
      if(age<0||age>n+3)return;
      const p=boss(t0),r=17-3*(age/2%1),q=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
      q.addColorStop(0,'#eef0ffd0');q.addColorStop(.6,'#a8b0f490');q.addColorStop(1,'#8890e800');
      ctx.fillStyle=q;ctx.fillRect(p.x-r,p.y-r,2*r,2*r);
    });
  },front(ctx,f){
    broken.forEach(([at,x,y],i)=>{const age=f*clock-at;if(age>=0&&age<11)shatter(ctx,x,y,age,i+1)});
  }};
}

// 炎符「廃仏の炎風」, 「桜井寺炎上」. Every 180 frames the field catches fire from the top down, a row
// every four frames. A row spreads its flames evenly over 250 units and the next one has a flame
// less, down to a last number that stays. The rows sway by up to 45 units on a sine. A flame
// creeps for 30 frames, then it speeds up for 60 and flies straight on. Headings turn by the
// golden angle from flame to flame, eased by the distance between them. Those that stand over one
// of the last columns burn orange, except the last of a row in Lunatic.
type Blaze={clock:number,start:number,top:number,first:number,last:number,rows:number,sway:number[],heading:number[],stops:number[][]};
const blaze:Record<number,Blaze>={
  71:{clock:1,start:4.4,top:9.2,first:16,last:2,rows:22,sway:[-33.6,-22.3,-1.5,38.6,24],heading:[-35,-168,20,63,109],
    stops:[[96,112],[70,126],[41,119],[66.5,104],[36,105],[64,93]]},
  72:{clock:.9967,start:4.8,top:10.4,first:22,last:2,rows:28,sway:[-28.3,-42,-28.7],heading:[130,-56,-115],
    stops:[[96,112],[125,105],[151,94],[134,68]]},
  73:{clock:.9955,start:.5,top:6.6,first:24,last:4,rows:28,sway:[35.2,-1.3,23.3],heading:[-177,-85,-128],
    stops:[[96,112],[106,99],[96,101],[108,130]]},
  74:{clock:1,start:2.6,top:6.8,first:24,last:6,rows:28,sway:[-45,-45],heading:[-114,-169],
    stops:[[96,112],[122,98],[98,102]]},
};
function fires(no:number,_:number,end:number):Scene{
  const {clock,start,top,first,last,rows,sway,heading,stops}=blaze[no],limit=end*clock+1;
  const b=new Barrage(limit),roll=dice(no*223),every=180,lit:number[][]=[];
  const places=roam(no*5,stops.map(([x,y],g)=>[g,x,y]),1,Math.ceil(limit/every)+2,[45,147,92,126],34);
  const boss=route(places.map(([g,x,y])=>[g?(g-1)*every+100:0,x,y]),38);
  for(let g=0;start+g*every<limit;g++){
    const wide=sway[g]??roll.span(-45,45),from=heading[g]??roll.span(0,360);
    for(let r=0,count=0;r<rows;r++){
      const n=Math.max(last,first-r),gap=250/n,t=start+g*every+4*r,y=top+7.86*r,left=-29+wide*sn((4.6*r+7)*rad);
      if(t>=limit)break;
      for(let j=0;j<=n;j++){
        const x=left+j*gap,near=j*last/n,orange=Math.abs(near-Math.round(near))*n/last*gap<5&&!(last===6&&j===n);
        const a=(from-137.508*count-2.5*r+(143.25/n-143)*j)*rad,id=orange?668:660;
        b.fire(t+5,x,y,a,id,[{v:.1,d:31},{v:.1,a:1/60,d:60},{v:1.1}],1,0);
        if(x>-9&&x<201)lit.push([t,x,y,id]);
      }
      count+=n+1;
    }
  }
  return {visit:(f,ink)=>b.visit(f*clock,ink),boss:f=>boss(f*clock),back(ctx,f){
    // The light in which a flame appears
    for(const [t,x,y,id] of lit){
      const age=f*clock-t;
      if(age< -3||age>=6)continue;
      const tint=id===668?'#f7a01c':'#f0284c',r=17,g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,tint+'70');g.addColorStop(1,tint+'00');
      ctx.globalAlpha=clip((age+3)/3)*clip((6-age)/3);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
      if(age<0)continue;
      ctx.globalAlpha=.4+.1*age;ctx.fillStyle='#ffd4dc';ctx.beginPath();ctx.arc(x,y,7.2-.7*age,0,tau);ctx.fill();
    }
  }};
}

export const tao:Table=[[[60,61,62,124],(no,_,end)=>arrows(no,end)],[[63,64,65,66],(no,_,end)=>sail(no,end)],[[67,68,69,70],pottery],[[71,72,73,74],fires]];

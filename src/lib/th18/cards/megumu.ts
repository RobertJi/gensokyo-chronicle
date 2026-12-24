import type {Sprite,Sprites} from '../art.ts';
import type {Make,Table} from '../engine.ts';
import {Barrage,dice,lane,rad,toward,type Point} from '../../th10/shots.ts';

type Pen=CanvasRenderingContext2D;
const tau=Math.PI*2,{cos,sin,min,max}=Math;
const clip=(x:number)=>max(0,min(1,x));

function bloom(g:Pen,r:number,stops:[number,string][]){
  const f=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,c]of stops)f.addColorStop(at,c);
  g.fillStyle=f;g.beginPath();g.arc(0,0,r,0,tau);g.fill();
}
function points(g:Pen,n:number,r:number,inner:number,fill:string){
  g.beginPath();
  for(let k=0;k<2*n;k++){const a=-tau/4+tau*k/2/n,q=r*(k%2?inner:1);g.lineTo(q*cos(a),q*sin(a))}
  g.closePath();g.fillStyle=fill;g.fill();
}
/** Still bead of a comet's tail: white star swallowed by its own light */
const bead=(tint:string):Sprite=>({radius:1.7,half:6,turn:'none',draw:g=>{
  bloom(g,4.4,[[0,tint],[.5,tint+'c8'],[.7,tint+'50'],[1,tint+'00']]);
  bloom(g,2.45,[[0,'#fff'],[.62,'#fff'],[1,'#ffffff00']]);
}});
/** The same star once it has come loose */
const spark=(tint:string):Sprite=>({radius:1.7,half:7,turn:3.2,draw:g=>{
  bloom(g,4.6,[[0,tint],[.45,tint+'b0'],[.7,tint+'48'],[1,tint+'00']]);
  points(g,5,2.85,.62,'#fff');
}});
/** White ball in a wide coloured light */
const lamp=(tint:string,r:number,wide:number,radius:number):Sprite=>({radius,half:wide+1,turn:'none',light:true,draw:g=>{
  bloom(g,wide,[[0,tint],[r/wide,tint+'88'],[(r/wide+1)/2,tint+'30'],[1,tint+'00']]);
  bloom(g,r+.5,[[0,'#fff'],[.8,'#fff'],[1,'#ffffff00']]);
}});
/** Six-pointed star of the widening rings */
const gem=(body:string,edge:string):Sprite=>({radius:2.6,half:10,turn:2.6,draw:g=>{
  bloom(g,8.5,[[0,edge+'90'],[.55,edge+'50'],[1,edge+'00']]);
  points(g,6,5.8,.6,edge);points(g,6,5.2,.6,body);bloom(g,4,[[0,'#fff'],[.5,'#ffffffd0'],[1,'#ffffff00']]);
}});
// Rainbow in the order in which it runs round the boss, clockwise
const hues=['#ff3048','#d946ff','#4a4cff','#22dfe4','#30e08c'];
const pale=['#ffe4e2','#fbe6ff','#e8e9ff','#e4fdff','#f0ffe6'];
export const sprites:Sprites={
  280:bead('#ff7266'),281:bead('#c94fe0'),282:spark('#ff7a70'),283:spark('#cf5fe6'),
  284:lamp('#e8204a',3.15,10,2.9),285:lamp('#a010e0',3.15,10,2.9),286:lamp('#c9b0c4',4.9,8,4.6),
  ...Object.fromEntries(hues.map((h,i)=>[287+i,{radius:3.2,half:14,turn:'none',light:true,draw:(g:Pen)=>{
    bloom(g,13,[[0,pale[i]+'60'],[.45,pale[i]+'48'],[.75,pale[i]+'18'],[1,pale[i]+'00']]);
    bloom(g,7.5,[[0,h],[.45,h+'a0'],[.7,h+'38'],[1,h+'00']]);
    bloom(g,5.2,[[0,'#fff'],[.62,pale[i]],[.8,pale[i]+'c0'],[1,pale[i]+'00']]);
  }} satisfies Sprite])),
  292:gem('#fff6d2','#e6c98a'),293:gem('#e9fbdc','#a8cfa0'),294:gem('#e2f1ff','#90b6e0'),
  295:gem('#eee4ff','#ab96e6'),296:gem('#ffe2fa','#d890d0'),297:gem('#ffe0da','#e08a88'),
  ...Object.fromEntries(hues.map((h,i)=>[950+i,{radius:0,beam:h}])),
};

/** Moves of the boss, [first frame, x, y], each taking a second with a quick
 * start. After the footage she keeps wandering in the same box and rhythm. */
function moves(seed:number,stops:number[][],every:number,end:number){
  const r=dice(seed),out=stops.map(s=>s.slice());
  for(let [f,x,y]=out[out.length-1];(f+=every)<end;){
    const side=x>108?-1:x<84?1:r()<.5?-1:1;
    x=x+side*r.span(8,16);y=max(50,min(78,y+r.span(-8,8)));out.push([f,x,y]);
  }
  return (f:number):Point=>{
    let i=out.length-1;while(i&&out[i][0]>f)i--;
    const [t,x,y]=out[i];
    if(!i)return {x,y};
    const [,u,v]=out[i-1],q=1-clip((f-t)/30),s=1-q*q;
    return {x:u+(x-u)*s,y:v+(y-v)*s};
  };
}

// The path of a comet head: it keeps turning faster and faster, slowing down
// meanwhile, then swings over to the other side, and so on. One bead is left
// every fifth game frame. Computed once for a head that sets out to the right.
const trail:Point[]=(()=>{
  const out:Point[]=[],first=52.75,then=48.25;
  let h=-5.2*rad,x=-1.9,y=0;
  for(let i=0;i<300;i++){
    const t=i/2;
    if(i%4===0)out.push({x,y});
    let v,w;
    if(t<first){const u=t/first;v=3-2.06*u-.32*u*(1-u);w=.936+.084*t}
    else{
      const u=t-first,n=Math.floor(u/then),q=(u-n*then)/then;
      v=n%2?2.15-1.21*q:.94+1.21*q;w=(-.14+.132*q*then)*(n%2?1:-1);
    }
    x+=v*cos(h)/2;y+=v*sin(h)/2;h+=w*rad/2;
  }
  return out;
})();

// 禍星「星火燎原の舞」 and 「星火燎原乱舞」. Three or five comets wind their way out
// from Megumu, leaving a string of still beads. Four to six seconds later the
// beads catch one after another, come loose as stars and gather speed towards
// the player. Every other wave winds the other way.
const prairie:Make=(no,end)=>{
  const b=new Barrage(end),r=dice(no*131),d=no-45,hard=d>1;
  const boss=moves(no*7,[
    [[0,96,64],[344,107,70],[675,93,73],[1006,79,75],[1337,90,64]],
    [[0,96,64],[295,82,63],[575,89,52],[855,104,57],[1135,88,61],[1415,100,68]],
    [[0,96,64],[245,109,61],[525,100,51],[755,87,48],[1035,100,54],[1265,112,60]],
    [[0,96,64],[245,86,73],[475,93,62],[705,82,69],[935,94,64],[1165,81,60],[1395,92,65]],
  ][d],[331,280,255,230][d],end);
  const arms=d?5:3,wave=[331,280,0,230][d];
  for(let w=0,t0=48;t0<end;w++,t0+=wave||(w%2?230:280)){
    const c=boss(t0),turn=w%2?-1:1,tint=hard&&w%2?1:0;
    b.span(t0-9,t0+10,(age,ink)=>ink(80,c.x,c.y,0,0,.6*clip(age/7)*clip((19-age)/8),1.2));
    for(let a=0;a<arms;a++){
      const from=(-18+360/arms*a)*rad,u=cos(from),v=sin(from);
      const at=(i:number)=>{const q=trail[i],y=q.y,x=q.x;return {x:c.x+turn*(x*u-y*v)-.3,y:c.y+x*v+y*u-1}};
      for(let i=1;i<trail.length;i++){
        const p=at(i),t=t0+2.5*i;
        if(p.x<-6||p.x>198||p.y<-6||p.y>230)continue;
        const go=t0+2*i+r.span(111,169);
        b.fire(t,p.x,p.y,0,280+tint,0,1,5,go-t);
        if(go>=end)continue;
        const h=toward(p,lane(go))+r.span(-12,12)*rad,q=r.span(1,2);
        b.fire(go,p.x,p.y,h,282+tint,[{v:0,a:q/60,d:60},{v:q}],1,0);
      }
      // The light in front of the tail
      b.span(t0,t0+2.5*trail.length-5,(age,ink)=>{
        const i=min(trail.length-2,Math.floor(age/2.5)+1),p=at(i),q=at(i+1),s=(age/2.5)%1;
        ink(hard&&w%2?82:85,p.x+(q.x-p.x)*s,p.y+(q.y-p.y)*s,0,0,.34*clip(age/5),.42);
      });
    }
  }
  return {visit:b.visit.bind(b),boss};
};

type Fan={step:number,beat:number,warn:number,stay:number,count:number,reach:number,lead?:number};
/** Glowing stars set down on five arms, each one with its own beam: a thin
 * line first, then a wide beam for more than a second. */
function rays(b:Barrage,t0:number,c:Point,from:number,side:number,shade:number,s:Fan,place:(k:number)=>[number,number]){
  // All beams first, the stars shine through on top of them
  for(const star of [false,true])for(let k=0;k<s.count;k++)for(let a=0;a<5;a++){
    const t=t0+s.beat*k,h=(from+72*a+side*s.step*k)*rad,[r,off]=place(k),p=h+side*off*rad;
    const x=c.x+r*cos(p),y=c.y+r*sin(p),u=cos(h),v=sin(h),tone=(a+shade)%5;
    if(star){
      if(x>-9&&x<201&&y>-9&&y<233){
        const early=s.lead??0,life=s.stay+1+early;
        b.span(t-early,t-early+life,(age,ink)=>ink(287+tone,x,y,0,1,clip(age/6)*clip((life-age)/4),1.4-.4*clip(age/5)));
      }
    }else b.span(t+.5,t+s.stay,(age,ink)=>{
      const open=clip((age+.5-s.warn)/6),shut=clip((s.stay-.5-age)/4);
      ink(950+tone,x,y,260*u,260*v,open?min(1,.65+open):.6*clip(age/3),.27+.93*open*shut);
    });
  }
}

// 星風「虹彩陸離の舞」 and 「虹彩陸離乱舞」. Stars are set down along five spiral
// arms, one arm for each colour of the rainbow: outwards for two seconds, then
// round a circle of 64 units, then back in to her. A beam leaves every star at
// a right angle to the spoke, two degrees a frame further on. Every wave
// starts at another angle and turns the other way.
const iris:Make=(no,end)=>{
  const b=new Barrage(end),r=dice(no*137),d=no-49;
  const boss=moves(no*7,[
    [[0,96,64],[143,82,67],[273,90,55],[403,79,48],[533,86,59],[663,100,59],[793,87,58],[923,76,48],[1053,89,48],[1183,102,53],[1313,90,58]],
    [[0,96,64],[143,83,68],[273,95,66],[403,108,59],[533,94,61],[663,81,66],[793,94,66],[923,109,67],[1053,98,58],[1183,86,67],[1313,74,60]],
    [[0,96,64],[143,108,69],[273,95,71],[403,79,72],[533,92,67],[663,107,65],[793,94,62],[923,106,65],[1053,119,71],[1183,106,72],[1313,91,70]],
    [[0,96,64],[143,107,73],[273,119,72],[403,110,62],[533,100,51],[663,112,57],[793,99,59],[923,84,61],[1053,96,57],[1183,83,54],[1313,93,62]],
  ][d],130,end);
  const s=[
    {step:16,beat:8,warn:32,stay:75,count:19,reach:8.65},{step:9,beat:4.5,warn:32,stay:75,count:34,reach:4.87},
    {step:8,beat:4,warn:26,stay:70,count:38,reach:4.32},{step:8,beat:4,warn:21,stay:65,count:38,reach:4.32}][d];
  const base=[[3,7.5,33.5,20.5,66.5,17.5,10.5,3,19.5],[39,64.5,50.5,60,14.5,15.5,69,34.5,29],
    [20,6.5,44,.5,57.5,68,52.5,63.5,8],[45.7,28,71.5,17.5,35.5,28.5,48.5,60,39]][d];
  const shade=[[2,1,2,4,2,1,1,4,1],[4,2,2,0,0,2,2,1,2],[4,4,1,3,0,2,0,1,0],[0,0,1,3,2,0,2,1,2]][d];
  for(let w=0,t0=45;t0<end;t0+=130,w++)
    rays(b,t0,boss(t0),base[w]??r()*72,w%2?-1:1,shade[w]??Math.floor(r()*5),s,k=>[min(63.8,s.reach*k,s.reach*(149/s.beat-k)),-90]);
  return {visit:b.visit.bind(b),boss};
};

/** The player of the footage hovers high up in this card, because the great
 * balls aim there. The crane keeps to the same places. */
const haunts=[
  [[95,96,154],[260,70,154],[425,107,152],[590,125,153],[755,100,154],[920,132,151]],
  [[95,92,153],[260,64,170],[425,62,158],[590,87,158],[755,114,155],[920,74,149]],
  [[95,90,144],[260,99,144],[425,99,147],[590,96,151],[755,98,146],[920,105,151]],
  [[95,95,153],[240,119,155],[385,89,161],[530,116,161],[675,128,164],[820,140,151],[965,113,149]]];

// 光馬「天馬行空の舞」 and 「天馬行空乱舞」. Five great balls gallop off, brake and
// then charge at the player's place. On both legs they drop balls that keep
// drifting at a walking pace: one straight on in Easy, fans in the others.
const pegasus:Make=(no,end)=>{
  const b=new Barrage(end,60),r=dice(no*139),d=no-53,wave=d===3?145:165;
  const boss=moves(no*7,[
    [[0,96,64],[194,86,66],[359,95,68],[524,104,64],[689,111,69],[854,120,74],[1019,112,69],[1184,121,65]],
    [[0,96,64],[194,87,67],[359,77,69],[524,86,74],[689,95,72],[854,86,76],[1019,77,79],[1184,68,80]],
    [[0,96,63],[194,104,60],[359,95,61],[524,87,68],[689,97,65],[854,105,59],[1019,95,57],[1184,105,57]],
    [[0,96,64],[173,104,69],[318,113,70],[463,103,71],[608,113,71],[753,122,67],[898,116,59],[1043,125,56],[1188,120,65]],
  ][d],wave,end);
  const base=[[57,52,50,63,46,50,57,56],[57,45,59,62,54,61,53,51],[55,46,50,63,53,44,62,63],[44,54,51,57,57,60,62,45,58]][d];
  const out=[[0],[-45,0,45],[-67.5,-22.5,22.5,67.5],[-67.5,-22.5,22.5,67.5]][d];
  const stops=[[0,96,190],...haunts[d]];
  const aim=(f:number):Point=>{
    let i=1;while(i<stops.length-1&&stops[i][0]<f)i++;
    const [s,x,y]=stops[i-1],[e,p,q]=stops[i],n=clip((f-s)/(e-s)),k=n*n*(3-2*n);
    return {x:x+(p-x)*k,y:y+(q-y)*k};
  };
  const back=[[0],[-45,0,45],[-67.5,-22.5,22.5,67.5],[-90,-45,0,45,90]][d];
  for(let w=0,t0=58.5;t0<end;t0+=wave,w++){
    const c=boss(t0),from=base[w]??54+r.span(-10,10);
    b.span(t0-10,t0+12,(age,ink)=>ink(82,c.x,c.y,0,0,.75*clip(age/8)*clip((22-age)/9),1.6));
    for(let a=0;a<5;a++){
      const h=(from+72*a)*rad,u=cos(h),v=sin(h),turn=t0+36.8,x=c.x+114*u,y=c.y-.5+114*v,g=toward({x,y},aim(turn));
      b.fire(t0,c.x,c.y-.5,h,286,[{v:4,d:20},{v:4,a:-4/16.8,d:16.8},{v:3,face:g}],1,3);
      for(let j=0;j<6;j++)for(const f of out)b.fire(t0+3.5*j,c.x+14*j*u,c.y-.5+14*j*v,h+f*rad,284+j%2,.8,1,4);
      for(let j=0;j<8;j++)for(const f of back)b.fire(turn-.5+4*j,x+(12*j-1.5)*cos(g),y+(12*j-1.5)*sin(g),g+f*rad,284+j%2,.8,1,4);
    }
  }
  return {visit:b.visit.bind(b),boss,aim};
};

// 虹光「光風霽月」. The rainbow beams again, but the stars stand further out and
// the beams lean back across the field. Before each of the later waves a ring
// of coloured stars widens around her, with six stars more each time.
const moon:Make=(no,end)=>{
  const b=new Barrage(end),r=dice(no*149),d=no-57;
  const spots=[
    [[95.5,71.5],[80.5,72.5],[93,64.5],[79,60.5],[90,70],[101.5,60.5]],
    [[95.5,71.5],[84,61.5],[70.5,67],[79,55.5],[87,67.5],[101.5,69.5]],
    [[96,71.5],[81,74.5],[92,84],[105,78],[119.5,74.5]],
    [[95.5,72],[81.5,67.5],[94,59.5],[79,60.5],[93.5,64],[79,59]]][d];
  const boss=moves(no*7,spots.map(([x,y],i)=>[i?163+130*(i-1):0,x,y]),130,end);
  const s=[{step:16,beat:8,count:8,reach:17.46},{step:8,beat:4,count:16,reach:8.73},
    {step:7,beat:3.5,count:18,reach:7.64},{step:7,beat:3.5,count:18,reach:7.64}].map(q=>({...q,warn:32,stay:75,lead:8.5}))[d];
  const base=[[60,19.5,43.5,49.5,1,12.5],[50,14.5,39,46,53,62.5],[2,42,22.5,10,61],[41.5,21,43,62,4,50]][d];
  const shade=[[1,0,1,3,2,0],[3,2,3,0,0,0],[4,1,2,1,4],[3,1,0,0,4,2]][d];
  const lean=(k:number)=>153-(s.step-1.133*s.beat)*k;
  for(let w=0,t0=76;t0<end;t0+=130,w++){
    rays(b,t0,boss(t0),base[w]??r()*72,w%2?-1:1,shade[w]??Math.floor(r()*5),s,k=>[16.7+s.reach*k,lean(k)]);
    const t=t0+83,n=d?[0,18,30,48][d]+6*w:min(18,6*w+6),c=boss(t0),from=[[-5.7,7.9,7.2,-.5,-6.1],[-5.1,7.4,0,2.3,3.9],[5,-2,-3,2.4],[-2.1,-.5,0,-1.9]][d][w]??r()*60;
    for(let j=0;j<n;j++){const a=from*rad+tau*j/n;b.fire(t,c.x,c.y,a,292+j%6,[{v:.9,a:.0109,d:150}],1,6)}
  }
  return {visit:b.visit.bind(b),boss};
};

export const table:Table=[[45,48,prairie],[49,52,iris],[53,56,pegasus],[57,60,moon]];

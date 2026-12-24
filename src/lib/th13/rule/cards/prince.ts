import {clip,cs,sn,tau} from '../../../th08/rule/field.ts';
import {Barrage,dice,ease,lane,rad,route,toward,type Point} from '../../../th10/shots.ts';
import type {Figure,Scene,Table} from './index.ts';

type Pen=CanvasRenderingContext2D;
/** Miko gathers strength: a disc closes in on her until frame `hit`, petals fly in with it, then a flash */
function charge(ctx:Pen,f:number,hit:number,p:Point,color:string){
  const u=hit-f;
  if(u<-14||u>15.5)return;
  ctx.save();ctx.translate(p.x,p.y);
  if(u>0){
    ctx.globalAlpha=.34*clip((16-u)/2);ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,6.9*u,0,tau);ctx.fill();
    ctx.globalAlpha=.4*clip((16-u)/3);ctx.fillStyle='#ffdce8';
    for(let k=0;k<11;k++){
      const a=k*2.4+hit,r=(7+k%4)*(u+1.5);
      ctx.save();ctx.rotate(a);ctx.translate(r,0);ctx.rotate(.6+k);
      ctx.beginPath();ctx.ellipse(0,0,9+k%3*3,3.4+k%2*2,0,0,tau);ctx.fill();ctx.restore();
    }
  }else{
    const r=17+u*.4,g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,'#fff');g.addColorStop(.6,'#fff6ecd0');g.addColorStop(1,'#ffc8a000');
    ctx.globalAlpha=clip((14+u)/9);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fill();
  }
  ctx.restore();
}

// 名誉「十二階の色彩」「十二階の冠位」. White balls fall in a fan and come to rest at the foot of
// the field. A thin light climbs from each of them and sheds scales all the way up, which drift
// off in any direction. The height decides the rank: twelve bands of colour, faster towards the
// top. All scales live for the same time, so they melt away in the order they were born.
const fans=[[14.2,27.1],[11.7,19.5,27.1],[11.7,19.5,27.1],[9.9,16.1,22,27.1]];
const pace=[.5,.5,.6,.6,.7,.7,.8,.8,.9,.9,1,1.2];
function ranks(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*31),period=[220,222.8,220,220][d],staff={x:95.6,y:29},home={x:96,y:60};
  const floor=221,rise=7,band=18.45,life=166;
  for(let s=0;s<end;s+=period)for(const side of [-1,1])for(const q of fans[d]){
    const a=tau/4-side*q*rad,u=cs(a),v=sn(a),reach=Math.min((floor-staff.y)/v,95/Math.abs(u));
    const top=.825+.375*20.4,swing=.825*20.4+.375*20.4**2/2,x=staff.x+reach*u,y=staff.y+reach*v;
    b.fire(s-3,staff.x+4.9*u,staff.y+4.9*v,a,736,[{v:.825,a:.375,d:20.4},{v:top,d:(reach-4.9-swing)/top},{v:0}],1,3,71)
      .grow=age=>1+.35*clip((age-60)/3)*clip((71-age)/6);
    b.span(s+58,s+99,(age,ink)=>{
      const head=Math.max(-20,floor-rise*(age-2)),tail=Math.min(floor,head+46);
      if(tail>head)ink(146,x,head,0,tail-head,clip(age/3),.42);
    });
    // One scale for every tick of the climb
    for(let k=0;k<63;k++){
      const h=3.5*(k+r()),rank=Math.min(11,Math.floor(h/band)),t=s+60.5+h/rise,a=r()*tau,px=x+r.span(-5.5,5.5),py=floor-h;
      const tint=Math.floor(rank/2);
      b.fire(t,px,py,a,720+tint,0,1,2,8).grow=age=>1.05-.085*age;
      const shot=b.fire(t+2,px,py,a,740+Math.floor(rank/6)*10+rank%6,pace[rank],1,3,life);
      shot.show=t+6;
      const far=pace[rank]*life,mx=px+far*cs(a),my=py+far*sn(a);
      b.fire(t+2+life,mx,my,a,790+tint,.1,1,2,11).grow=age=>.45+.045*age;
    }
  }
  return {visit:b.visit.bind(b),boss:()=>home,
    back:(ctx,f)=>{for(let s=period;s<end+period;s+=period)charge(ctx,f,s-23.5,home,'#f048f0')}};
}

// 召喚「豪族乱舞」. Tojiko and Futo step in beside the boss. Three times each of them takes a step
// of fixed length towards the player and lets off eight fans of arrows from there, one arrow
// more per fan in every round. A step may lead out of the field, then that volley is left out.
type Clan={first:number,gap:number,period:number,count:number,steps:[number,number],glide:number,v:number,seats:number[][],aims:number[][]};
const clans:Clan[]=[
  {first:59.7,gap:75.5,period:309.75,count:2,steps:[35.6,60],glide:46,v:1,
    seats:[[0,96,47],[108,69,48],[146,95,49],[198,70,47],[417,45,53],[455,69,62],[507,44,62],[727,63,65],[768,92,54],[816,70,49]],
    aims:[[-4,92,213],[72,92,213],[147,136,210],[255,81,93],[305,69,111],[381,87,150],[457,112,212],[510,119,49],[615,97,104],[691,88,162],[767,161,170],[825,113,45]]},
  {first:61,gap:76,period:313.2,count:4,steps:[35.8,60],glide:46,v:.99,
    seats:[[0,96,47],[111,124,47],[156,96,49],[204,79,48],[424,102,54],[468,77,50],[516,57,49],[737,78,52],[781,104,50],[829,82,48]],
    aims:[[-3,190,109],[36,99,91],[73,103,87],[149,107,138],[222,85,190],[310,178,110],[348,98,95],[386,104,121],[462,86,183],[540,69,210],[623,54,186],[699,62,198],[775,96,190],[825,110,180]]},
  {first:50.5,gap:55.7,period:251.2,count:4,steps:[31.8,53],glide:32,v:.995,
    seats:[[0,96,47],[58,120,52],[108,137,44],[150,112,44],[306,130,57],[358,155,64],[400,130,57],[560,149,42],[604,133,50],[650,154,50],[812,129,50],[860,103,50]],
    aims:[[7,185,96],[62,121,98],[118,189,89],[156,118,164],[204,113,130],[258,181,99],[313,128,97],[369,183,97],[420,125,184],[480,129,104],[509,187,104],[564,147,89],[620,185,86],[672,146,206],[720,144,143],[760,188,105],[816,125,93],[850,187,99]]},
  {first:54.7,gap:45.4,period:224.4,count:6,steps:[28.4,45],glide:23,v:1,
    seats:[[0,96,48],[50,121,52],[92,96,49],[142,117,47],[272,134,51],[324,107,51],[356,89,52],[496,76,52],[546,100,50],[590,122,48],[720,104,50],[770,80,52],[815,98,48]],
    aims:[[22,94,89],[67,89,85],[112,133,79],[140,127,143],[210,111,109],[246,110,104],[290,89,112],[337,131,98],[392,89,201],[440,74,205],[470,78,165],[516,92,188],[561,124,180],[640,96,196],[695,84,160],[740,92,184],[786,120,186],[825,96,190]]},
];
type Pace={s:number,from:Point,to:Point};
function clan(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*17),{first,gap,period,count,steps,glide,v,seats,aims}=clans[d];
  const boss=route(seats,30),home=[{x:32,y:108},{x:160,y:108}],lead=gap-12,ends:number[]=[];
  const aim=(f:number):Point=>{
    let i=0;
    while(i<aims.length-2&&f>=aims[i+1][0])i++;
    const [s,x,y]=aims[i],[e,p,q]=aims[i+1],u=clip((f-s)/(e-s));
    return {x:x+(p-x)*u,y:y+(q-y)*u};
  };
  const walks:Pace[][][]=[];
  for(let c=0;c*period<end+60;c++){
    const start=c*period+first;
    ends.push(start+2*gap+(d<2?22:23.5));
    walks.push(home.map((seat,who)=>{
      let at=seat;
      const walk:Pace[]=[];
      for(let j=0;j<3;j++){
        const t=start+j*gap,a=toward(at,aim(t-lead)),to={x:at.x+steps[who]*cs(a),y:at.y+steps[who]*sn(a)};
        walk.push({s:t-gap/6.6-glide,from:at,to});at=to;
        const turn=r()*tau/8;
        if(at.x<-4||at.x>196)continue;
        // The arrow's head leaves the caster on frame t, out of a cloud that shrinks to nothing
        const {x,y}=to;
        b.span(t-5,t+5,(age,ink)=>ink(771,x,y,0,0,.96*clip((age+1.5)/2)*clip((10-age)/3),.62*Math.exp((5-age)/4.4)));
        for(let g=0;g<8;g++)for(let k=0;k<count+c;k++){
          const q=turn+g*tau/8+(k-(count+c-1)/2)*5*rad;
          b.fire(t+3,x-2*cs(q),y-2*sn(q),q,761,v,.86,2);
        }
      }
      return walk;
    }));
  }
  const cast=(f:number):Figure[]=>{
    // They leave soon after the third volley and are back at their seats twenty frames later
    let c=0;
    while(c<walks.length-1&&f>=ends[c]+30)c++;
    const born=c?ends[c-1]+30:-20,alpha=clip((f-born)/9)*clip((ends[c]+9-f)/14);
    if(alpha<=0)return [];
    return walks[c].map((walk,who)=>{
      let at=walk[0].from;
      for(const p of walk)if(f>=p.s){const u=ease((f-p.s)/glide);at={x:p.from.x+(p.to.x-p.from.x)*u,y:p.from.y+(p.to.y-p.from.y)*u}}
      return {...at,who:who?'futo':'tojiko',alpha};
    }).filter(p=>p.x>-16&&p.x<208);
  };
  return {visit:b.visit.bind(b),boss,cast,aim,back:(ctx,f)=>{for(const t of ends)charge(ctx,f,t,boss(t),'#58d8c8')}};
}

// 秘宝「斑鳩寺の天球儀」「聖徳太子のオーパーツ」 and「神霊大宇宙」. Stars appear one after another from
// the boss outwards, each on its own circle, a fixed distance beyond the last and at any bearing.
// They circle faint and harmless and gather speed until they turn twice as fast as at first,
// light up in full halfway through and all go out at once. The next sky turns the other way.
// Lunatic adds a slow ring of 32, OverDrive has every third star go slowly against the rest.
const skies=[
  {step:2.98,wave:6.09,birth:-6.5,turn:[.8,1.22],period:155,out:147},
  {step:2.757,wave:5.62,birth:-6.6,turn:[2.42,2.96],period:156,out:147.3},
  {step:2,wave:4.17,birth:-6,turn:[2.8,3.16],period:156,out:147.3},
  {step:1.475,wave:6.09,birth:-5.3,turn:[3.2,3.6],period:155,out:148.4},
  undefined,
  {step:1.435,wave:12.9,birth:-3.4,turn:[2.35,2.78],period:155,out:148.4},
];
function orrery(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),dial=dice(no*7),{step,wave,birth,turn,period,out}=skies[d]!,hub={x:96,y:100};
  for(let i=0;i*period<end;i++){
    const s=i*period,way=i%2?-1:1;
    for(let k=0,r=7;r<160;k++){
      const slow=d===5&&k%3===2,radius=r+dial.span(-.6,.6),a=dial()*tau,t=birth+r/wave;
      const w=(slow?-dial.span(.8,1.22):dial.span(turn[0],turn[1]))*way*rad;
      b.span(s+Math.max(-5,t),s+out,(age,ink)=>{
        const h=age+Math.max(-5,t),u=h-t,q=a+w*(u<101?.5*u+.25*u*u/101:.75*101+u-101);
        const x=hub.x+radius*cs(q),y=hub.y+radius*sn(q),lit=clip((h-84)/6);
        if(lit<1)ink(701,x,y,0,0,clip(u/6)*(1-lit),1+.7*lit);
        const left=clip((out-h)/3.8);
        if(lit>0)ink(711,x,y,0,0,lit*left,(.6+.4*lit)*(.5+.5*left));
      });
      r+=slow?2*step:step;
    }
    if(d===3)b.ring(s-1.1,hub.x,hub.y,32,toward(hub,lane(s))+tau/64,781,1,.86);
  }
  return {visit:b.visit.bind(b),boss:()=>hub,
    back:(ctx,f)=>{for(let s=0;s<end+20;s+=period)charge(ctx,f,s+72.2,hub,'#58d8c8')}};
}

export const prince:Table=[
  [[79,80,81,82],ranks],
  [[87,88,89,90],clan],
  [[91,92,93,94,126],orrery],
];

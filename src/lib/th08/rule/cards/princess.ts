import type {Scene,Table} from './index.ts';
import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,ease,lane,rad,route,toward,type Point} from '../../../th10/shots.ts';

// 薬符「壺中の大銀河」. Sixteen familiars leave Eirin one after another and close a ring
// of radius 40. At once it widens by one unit a frame and turns by .375 degrees,
// and every fourth frame each familiar fires pairs of rice outwards and to both
// sides, twenty times in all. Shots of three pellets of different speed enter the
// ring and take aim at the player. Only these depend on the difficulty.
const galaxyRings=[[147.6,147.6,136.5,147.6,129.3,146],[147.6,147.6,136.5,147.6,129.2,147.6],[147.6,147.6,133,147.6,128.1,147],[147.6,147.6,137.6,109.5,143.7,112.5]];
// Frame after the ring opens and place on it in degrees, shots off the field are never fired
const galaxyShots=[
  [[30,180.2],[36.2,238],[42,296.6],[57,274.1],[72.2,229.5],[78,287.7]],
  [[30,180.4],[33.2,153.5],[36.3,238.1],[39.2,211.4],[42,296.7],[42.5,184.7],[45,269.8],[48.4,243],[54,300.8],[57,273.6],[72.3,229.4],[78.2,287.8]],
  [[30,180.3],[36.8,196.6],[37,155],[36.3,238],[42.6,254.6],[42,296.6],[43.2,212.9],[49.1,229.4],[49.1,270.7],[48.2,313],[55.2,287.6],[61.1,303.5],[72.3,229.4],[78,287.8]],
  [...[0,1,2,3].map(j=>[30+2.5*j,180.4-7.55*j]),...[0,1,2,3,4].map(j=>[36.3+2.5*j,238.5-7.5*j]),...[0,1,2,3,4,5].map(j=>[42.1+2.5*j,296.6-7.45*j]),
    ...[0,1,2,3,4,5,6].map(j=>[48+2.5*j,355-7.5*j]),[72.3,229.4],[78.2,287.6],[80.7,280.3]],
];
const galaxyStops=[
  [[0,96,64],[120,125,58],[272,154,53],[424,124,53],[576,96,40],[728,120,27],[880,91,36]],
  [[0,96,64],[120,125,58],[272,154,53],[424,128,41],[576,100,48],[728,124,34],[880,94,45]],
  [[0,96,64],[120,125,58],[272,150,40],[424,124,56],[576,149,39],[728,121,35],[880,89,38]],
  [[0,96,64],[120,125,58],[272,154,53],[424,124,51],[576,153,40],[728,125,30],[880,151,44]],
];
const dust=(b:Barrage,s:number,p:Point,q:Point,vx:number,vy:number,span:number,last:number,id:number)=>
  // A light on a curve from p with velocity (vx, vy) that comes to rest at q
  b.span(s,s+last,(age,ink)=>{
    const at=(g:number)=>{
      const u=clip(g/span),h=u*u*(3-2*u),m=u*(1-u)*(1-u)*span;
      return {x:p.x+(q.x-p.x)*h+vx*m,y:p.y+(q.y-p.y)*h+vy*m};
    };
    if(age<span+7)for(let i=7;i>0;i--){const a=at(age-i*1.1);if(age>i*1.1&&age-i*1.1<span)ink(550+id,a.x,a.y,0,0,.75-.09*i,1.05-.1*i)}
    const a=at(age);ink(540+id,a.x,a.y,0,0,clip(age/3)*clip((last-age)/6),1+.6*clip((age-last+8)/8));
  });
function galaxy(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),boss=route(galaxyStops[d],28),cy=179.6;
  for(let w=0;w*152<end;w++){
    const t0=95.4+152*w,cx=galaxyRings[d][w%6],r=dice(148+w),base=boss(t0-60);
    for(let j=0;j<16;j++){
      // The ring fills up from the top, against the clock
      const a=(270-22.5*j)*rad,s=t0-90+2.1*j,h=r.span(0,tau);
      dust(b,s,base,{x:cx+40*cs(a),y:cy+40*sn(a)},5.5*cs(h),4*sn(h)+1.5,54,t0+5-s,3);
    }
    b.span(t0-3,t0+82,(age,ink)=>{
      const g=Math.max(0,age-3),k=clip(age/4)*clip((85-age)/6);
      for(let j=0;j<16;j++){const a=(22.5*j+.375*g)*rad;ink(547,cx+(40+g)*cs(a),cy+(40+g)*sn(a),0,0,k,.95)}
    });
    for(let n=0;n<20;n++)for(let j=0;j<16;j++){
      const g=4*n,a=(22.5*j+.375*g)*rad,x=cx+(40+g)*cs(a),y=cy+(40+g)*sn(a);
      if(x<-6||x>198||y<-6||y>230)continue;
      for(const side of [-90,0,90])for(const off of [-4,4])b.fire(t0+g,x,y,a+(side+off)*rad,567,3,.85);
    }
    for(const [g,a] of galaxyShots[d]){
      const x=cx+(40+g)*cs(a*rad),y=cy+(40+g)*sn(a*rad);
      if(x<0||x>192||y<0||y>224)continue;
      for(const v of [.73,.97,1.21])b.fire(t0+g,x,y,toward({x,y},lane(t0+g)),46,v);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

/** A short laser with tapered ends, id of the beam, tail at (x, y) */
function dart(ink:Parameters<Scene['visit']>[1],id:number,x:number,y:number,a:number,length:number,w=1,k=1){
  const u=cs(a),v=sn(a);
  for(const [from,to,wide] of [[0,1,.34],[.1,.86,.55],[.22,.7,.8]])
    ink(id,x+u*length*from,y+v*length*from,u*length*(to-from),v*length*(to-from),.85*k,wide*w);
}
// 難題「龍の頸の玉 -五色の弾丸-」 and 神宝「ブリリアントドラゴンバレッタ」. A point leaves
// Kaguya upwards, wheels round on a circle of radius 17 and flies straight on when it
// heads 45 degrees past the player, 75 on Hard and Lunatic. All along it opens five lasers, one from its centre
// and four from the corners round it, in the direction from Kaguya to the point. Every
// salvo also throws balls of one colour up, which gravity pulls down for 64 frames.
// Easy and Normal send the point to the right and to the left by turns, Hard and
// Lunatic to both sides at once.
const jewelStops=[
  [[0,96,62],[48,124,57],[110,147,35],[170,117,40],[230,142,54],[290,117,41],[350,144,49],[410,123,27],[470,145,48],[530,115,46],[590,136,27],[650,107,31],[710,134,47],[770,103,32],[830,136,32]],
  [[0,96,62],[48,119,49],[110,142,28],[170,120,46],[230,147,35],[290,121,49],[350,150,48],[410,125,29],[470,155,40],[530,127,34],[590,145,31],[610,161,34],[650,134,53],[710,155,34],[770,131,51],[830,105,42]],
  [[0,96,62],[70,147,42],[128,121,30],[165,145,44],[216,120,37],[258,142,38],[312,120,36],[345,143,39],[405,113,33],[440,143,38],[500,119,42],[530,140,36],[592,118,32],[618,141,35],[684,120,30],[708,139,30],[744,135,34],[795,142,36]],
  [[0,96,62],[72,148,44],[130,129,26],[158,100,29],[284,97,32],[316,112,40],[348,140,34],[384,147,32],[418,134,24],[440,150,26],[560,141,58],[612,142,50],[650,147,49],[684,119,42],[708,141,30],[800,142,42],[840,152,20],[864,122,24],[888,141,36]],
];
function jewels(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,20),boss=route(jewelStops[d],26),r=dice(no),both=d>1;
  const speed=both?2:1.5,gap=both?5:10,turning=speed/17.2;
  // Beam and ball colours. The front laser is the longest
  const beams:[number,number][]=[[140,50],[144,26],[142,34],[141,26],[145,26]],hues=[1,2,5,0,4];
  const arm=(t0:number,side:number,k:number)=>{
    const o=boss(t0),aim=toward(o,lane(t0))+side*(both?75:45)*rad;
    // Angle to wheel through, from straight up to the final course
    const full=((side*(aim+tau/4))%tau+tau)%tau,stop=full/turning;
    for(let n=0,t=Math.ceil((t0-1.5)/gap)*gap+5;n<40;n++,t+=gap){
      const age=t-t0,a=Math.min(age,stop)*turning,q=Math.max(0,age-stop)*speed;
      const c={x:o.x+side*17.2*(1-cs(a))+q*cs(aim),y:o.y-17.2*sn(a)+q*sn(aim)};
      if(c.x<-30||c.x>222||c.y>250)break;
      const h=toward(o,c);
      for(let j=0;j<5;j++){
        const id=beams[j][0],length=beams[j][1]*(both?1.4:1),e=h+(j<2?j:j===2?0:j-1)*tau/4,m=j===2?0:16,x=c.x+m*cs(e),y=c.y+m*sn(e);
        if(x<-16||x>208||y<-16||y>240)continue;
        b.span(t,t+140,(g,ink)=>{
          const out=(both?3:2.25)*g,tail=Math.max(0,out-length);
          if(g<13)ink(80+id-140,x,y,0,0,clip(g/2)*clip((13-g)/3),.52);
          dart(ink,id,x+tail*cs(h),y+tail*sn(h),h,Math.min(out,length));
        });
      }
      for(let j=0;j<[1,3,2,3][d];j++){
        const w=r.span(-172,-8)*rad,v=r.span(.6,1.15),vx=v*cs(w),vy=v*sn(w),m=r.span(0,14),e=r.span(0,tau);
        b.fire(t,c.x+m*cs(e),c.y+m*sn(e),w,hues[(n+k)%5],[{v,g:[0,.0375],d:64},{v:Math.hypot(vx,vy+2.4),face:Math.atan2(vy+2.4,vx)}]);
      }
    }
  };
  if(both)for(let w=0;w*90-6<end;w++){const s=w?90*w-6:-4;arm(s,1,w);arm(s,-1,w+2)}
  else{arm(-3,1,0);for(let w=1;w*60-9<end;w++)arm(60*w-9,w%2?-1:1,w*2)}
  return {visit:b.visit.bind(b),boss};
}

// 難題「仏の御石の鉢 -砕けぬ意思-」 and 神宝「ブディストダイアモンド」. Jewels take their places
// on half circles of radius 30, 60 and 90 about Kaguya, nine, eleven and thirteen of them.
// Each fires a ray for 81 frames, at first straight out, then up to 20 degrees off.
// Points open at random above her height, and each sends out two stars of equal speed,
// one up and one down.
function bowl(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no),boss=()=>({x:96,y:64});
  const every=d===3?90:115,first=d===3?143:144,lit=81;
  const nodes:[number,number,number][]=[];
  for(const [radius,n] of d?[[30,9],[60,11],[90,13]]:[[30,9],[60,11]])for(let j=0;j<n;j++)nodes.push([radius,j*Math.PI/(n-1),n]);
  const salvos=[first-100];
  for(let t=first;t<end;t+=every)salvos.push(t);
  b.span(-1,end,(age,ink)=>{
    const f=age-1,out=1-(1-clip((f+10)/36))**2,near=salvos.findLast(s=>f>=s-22)??salvos[0];
    // Between two salvos the jewels go dark
    const on=f<34?1:Math.max(clip((f-near+22)/8)*clip((near+lit+14-f)/8),.0);
    for(const [radius,a] of nodes){
      const x=96+radius*out*cs(a),y=64+radius*out*sn(a);
      if(f>26)ink(558,x,y,cs(f*.05),sn(f*.05),.75*clip((f-26)/14),1);
      else for(let i=1;i<4;i++){const q=1-(1-clip((f+10-i*1.6)/36))**2;ink(557,96+radius*q*cs(a),64+radius*q*sn(a),0,0,.35,.9)}
      ink(f<30?547:86,x,y,0,0,on*(f<30?1:.95),f<30?.9:.42);
    }
  });
  salvos.forEach((s,k)=>{
    for(const [radius,a,n] of nodes){
      const h=a+(k?r.span(-20,20)*rad:0),x=96+radius*cs(a),y=64+radius*sn(a),w=n===11?.8:.55;
      b.span(s-14,s+lit+12,(g,ink)=>{
        const live=clip((g-12)/5)*clip((lit+17-g)/5);
        if(n!==11&&live>.1)ink(141,x,y,260*cs(h),260*sn(h),.5,w*live*1.5);
        ink(141,x,y,260*cs(h),260*sn(h),live>.1?1:.5,Math.max(.16,w*live));
      });
    }
  });
  // Easy opens two points in five frames, the others one a frame
  for(let t=90;t<end;t+=d?1:2.5){
    const x=r.span(3,189),y=r.span(16,64),v=r.span(d<2?.5:.4,1.6),tilt=d<2?6:11;
    for(const side of [-1,1])b.fire(t,x,y,(side*90+r.span(-tilt,tilt)+r.span(-tilt,tilt))*rad,d<2?173:170,v,.85,5);
  }
  return {visit:b.visit.bind(b),boss};
}

// 難題「火鼠の皮衣 -焦れぬ心-」 and 神宝「サラマンダーシールド」. Two fires run round Kaguya
// on a circle of radius 66, one each way, and drop great fireballs. Each dies down to
// a flame that creeps outwards and bursts: sparks fan out, and two more gather speed
// inwards and cross just past her.
// Four lights in the corners throw needles at the player from the third lap on.
const embers=[
  {lap:76,cross:12,first:10.7,gap:4,creep:.47,burst:78,fan:[-24,0,24],needles:62,pace:1.75},
  {lap:65.5,cross:9.5,first:9.5,gap:2,creep:.47,burst:76,fan:[-15,15],needles:30,pace:2.8},
  {lap:65.5,cross:9.5,first:9.5,gap:2,creep:.56,burst:77,fan:[-15,15],needles:15.5,pace:3.8},
  {lap:65.5,cross:9.5,first:9.5,gap:2,creep:.56,burst:77,fan:[-15,15],needles:15.5,pace:3.8},
];
function robe(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),{lap,cross,first,gap,creep,burst,fan,needles,pace}=embers[d],w=tau/lap,boss=()=>({x:96,y:64}),glow=15.5;
  for(let t=first-Math.floor(lap/4/gap)*gap;t<end;t+=gap)for(const side of [-1,1]){
    const a=tau/4+side*(cross-t)*w,u=cs(a),v=sn(a),at=(r:number)=>[96+r*u,64+r*v] as const;
    b.fire(t,...at(66),a,570,[{v:0}],1,6,glow).grow=g=>1+.55*clip(1-g/10);
    b.fire(t+glow,...at(66),a,561,creep,1.3,0,burst-glow);
    const r=66+creep*(burst-glow),s=t+burst;
    for(const f of fan)b.fire(s,...at(r),a+f*rad,560,[{v:creep,a:.0165,d:100},{v:creep+1.65}],1.15,0);
    for(const f of [-6,6])b.fire(s,...at(r-3),a+Math.PI+f*rad,560,[{v:0,a:.063,d:38},{v:2.4}],1.15,0);
  }
  const corners=[[13.5,30],[178,30],[13.5,98],[178,98]];
  b.span(0,end,(age,ink)=>{
    const f=age;
    for(const [x,y] of corners){
      const q=ease(.35+f/30),p=ease(.2+f/30);
      if(f<22)ink(551,96+(x-96)*p,64+(y-64)*p,0,0,.6,1.1);
      ink(541,96+(x-96)*q,64+(y-64)*q,0,0,clip(f/3)*.95,.8);
    }
  });
  for(let t=180;t<end;t+=needles)for(const [x,y] of corners)
    b.fire(t,x,y,toward({x,y},lane(t)),562,pace,1);
  // On Lunatic thin rays follow the needles
  if(d===3)for(let t=226;t<end;t+=62)for(const [x,y] of corners){
    const a=toward({x,y},lane(t-8));
    b.span(t-8,t+30,(g,ink)=>ink(140,x,y,280*cs(a),280*sn(a),g<8?.6:.95,g<8?.1:.42*clip((g-6)/4)*clip((38-g)/4)));
  }
  return {visit:b.visit.bind(b),boss};
}

// 難題「燕の子安貝 -永命線-」 and 神宝「ライフスプリングインフィニティ」. Every 70 frames Kaguya
// throws two necklaces of 82 beads, open at the bottom, and a light towards the player.
// It stops 60 units away, 115 on Hard and Lunatic, and becomes the hub of a wheel: 52 rays start on
// a circle of radius 33.5 and pass the hub at 12 units on either side. When they
// have been lit for a while the hub bursts into rings, which come to rest and then
// move on along their tangents, so that they open again slowly.
const springStops=[
  [[96,64],[124,55],[97,40],[124,26],[145,45],[117,41],[142,28],[113,36],[143,38],[121,55],[143,40],[117,32]],
  [[96,64],[123,55],[102,39],[129,40],[105,28],[132,26],[104,31],[134,36],[109,48],[131,26],[110,25],[136,35]],
  [[96,64],[119,43],[93,31],[65,44],[91,27],[116,42],[92,24],[63,35],[87,52],[62,37],[86,55],[57,47]],
  [[96,64],[122,46],[96,30],[121,46],[91,40],[69,56],[94,41],[71,28],[46,36],[72,49],[98,34],[120,53]],
];
// Radius at which the rings rest and the tangents they leave by
const springRings:[number,number[]][][]=[[[47,[-1,1]]],[[47,[-1,1]],[27.5,[-1]]],[[23.5,[-1]]],[[23.5,[-1]],[16,[-1]]]];
function spring(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,20),r=dice(no),throws=d<2?60:115;
  const boss=route(springStops[d].map(([x,y],w)=>[w?70*w-27:0,x,y]),28);
  for(let w=0;70*w<end;w++){
    const t=70*w,o=boss(t+14),aim=toward(o,lane(t+8)),x=o.x+throws*cs(aim),y=o.y+throws*sn(aim);
    b.span(t+2,t+17,(g,ink)=>ink(80,o.x,o.y,0,0,clip(g/8)*clip((15-g)/3),.45));
    for(const v of [3,2.25])for(let j=0;j<82;j++)b.fire(t+15,o.x,o.y,(142+3.2*j)*rad,0,v,.95,2);
    const flight=d<2?34:40,reach=(g:number)=>1-(1-clip(g/flight))**2;
    b.span(t+9,t+84,(g,ink)=>{
      const q=reach(g);
      if(g<flight)for(let i=1;i<9;i++){const p=reach(g-i*.8);ink(556,o.x+(x-o.x)*p,o.y+(y-o.y)*p,0,0,.5-.05*i,1.2-.06*i)}
      ink(86,o.x+(x-o.x)*q,o.y+(y-o.y)*q,0,0,clip(g/4),.4);ink(547,o.x+(x-o.x)*q,o.y+(y-o.y)*q,0,0,clip(g/4)*.8,.8);
    });
    const first=[r.span(0,tau),r.span(0,tau)],deflect=Math.asin(12/33.5);
    b.span(t+43,t+121,(g,ink)=>{
      const thin=clip(g/8)*clip((78-g)/8),lit=clip((g-27.5)/4)*clip((70.5-g)/4);
      for(const [k,side] of [-1,1].entries())for(let j=0;j<26;j++){
        const a=first[k]+j*tau/26,h=a+Math.PI+side*deflect,px=x+33.5*cs(a),py=y+33.5*sn(a),id=k?147:142;
        if(lit>.05)dart(ink,id,px,py,h,205,.72*lit);
        else ink(id,px,py,205*cs(h),205*sn(h),.45*thin,.15);
        ink(86,px,py,0,0,.9*thin,.36);
      }
    });
    b.span(t+80,t+92,(g,ink)=>ink(80,x,y,0,0,clip(g/3)*clip((12-g)/5),.5));
    for(const [radius,ways] of springRings[d]){
      const v=radius/16,start=r.span(0,tau);
      for(const way of ways)b.ring(t+84,x,y,d?32:8,start,d?0:180,[{v,a:-v/32,d:32},{v:1,turn:way*tau/4}],d?.9:.72);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 難題「蓬莱の弾の枝 -虹色の弾幕-」 and 神宝「蓬莱の玉の枝 -夢色の郷-」. Seven jewels settle on a bough
// under Kaguya and each opens one ring of rice. Whatever reaches the left, right or upper
// edge turns once and heads for the player at the speed it had. Afterwards the jewels
// throw grains to both sides, five in a row that turn by three degrees and gain speed,
// upwards and downwards by turns, and they obey the edge in the same way. Kaguya
// adds rings of sixteen in the seven colours. After a while these come twice as
// often and swing to either side of their first course by turns.
const bough=[[68,101],[76.5,96],[86,93],[96,92],[106,93],[115.5,96],[124,101]],rainbow=[0,4,1,2,3,5,8];
/** Fire a bullet that turns once at the edge of the field and heads for the player as rice */
function edge(b:Barrage,t:number,x:number,y:number,a:number,speed:number,id:number,closed=false,back=speed){
  const u=speed*cs(a),w=speed*sn(a),side=u>0?(196-x)/u:u<0?(-4-x)/u:1e9,level=w<0?(-3-y)/w:w>0?(227-y)/w:1e9,q=Math.min(side,level);
  if(!closed&&w>0&&level<side){b.fire(t,x,y,a,id,speed);return}
  b.fire(t,x,y,a,id,speed,1,3,q);
  const p={x:x+u*q,y:y+w*q};
  b.fire(t+q,p.x,p.y,toward(p,lane(t+q)),20+id%10,back,1,0);
}
const branches=[
  // rice in a ring, period and speed of the grains; first ring, its period, rings before
  // the change, period after it, speed
  {rice:8,period:173.8,pace:1.3,first:291.7,gap:20,calm:35,dense:10,v:1},
  {rice:32,period:124,pace:1.3,first:291.7,gap:10,calm:70,dense:5,v:1},
  {rice:48,period:54,pace:2.3,first:288,gap:8.55,calm:7,dense:4.005,v:1.36},
  {rice:48,period:39.1,pace:2.3,first:288.5,gap:8,calm:7,dense:4.005,v:1.36},
];
function branch(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),{rice,period,pace,first,gap,calm,dense,v}=branches[d];
  const boss=route([[0,96,64],[100,96,31]],100);
  bough.forEach(([x,y],i)=>{
    const hue=rainbow[i],from=-14+2*i,span=62-2*i,w=2.2+i*.9;
    const at=(f:number)=>{const u=ease((f-from)/span),o=Math.sin(u*Math.PI);return {x:96+(x-96)*u+58*o*cs(w+3.2*u),y:64+(y-64)*u+44*o*sn(w+3.2*u)}};
    b.span(-1,end,(age,ink)=>{
      const f=age-1,p=at(f);
      if(f<50)for(let n=6;n>0;n--){const q=at(f-1.3*n);ink(556,q.x,q.y,0,0,.5-.07*n,1.25-.1*n)}
      else{
        // The jewels show their own colour only while they throw
        const g=f<276?f-50:(f-276)%period,k=clip(1-(g-14)/14);
        ink(85,x,y,0,0,.3,.42);ink(546,x,y,0,0,.55*(1-k),.7);ink(540+hue,x,y,0,0,.85*k,.82);
      }
      if(f<50)ink(546,p.x,p.y,0,0,.9,.8);
    });
    const o={x,y},a=toward(o,lane(50.7));
    for(let j=0;j<rice;j++)edge(b,50.7,x,y,a+j*tau/rice,1.2,20+hue);
    for(let n=0;276+n*period<end;n++)for(let k=0;k<5;k++)for(const side of [0,Math.PI])
      edge(b,276+n*period+4*k,x,y,side+(n%2?-3:3)*k*rad,pace+.2*k,190+hue);
  });
  // The swing grows by a thirty-second of the gap of a ring, a sixteenth on Easy
  const swing=tau/16/(d?32:16);
  for(let n=0,t=first;t<end;n++){
    const k=n-calm;
    b.ring(t,96,31,16,tau/4+(k>0?(k%2?-1:1)*k*swing:0),rainbow[n%7],v,1);
    t+=k<0?gap:dense;
  }
  return {visit:b.visit.bind(b),boss};
}

// 「蓬莱の樹海」. The seven jewels gather on a circle of radius 17 below Kaguya and every
// fourth frame throw grains both ways while their course turns by 4.5 degrees. Here
// all four edges send them back at the player. Later Kaguya adds the swinging rings.
function sea(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),boss=()=>({x:96,y:31}),at=(i:number)=>{const a=tau*(i/7-.25);return {x:96+17*cs(a),y:144+17*sn(a)}};
  b.span(-1,end,(age,ink)=>{
    const f=age-1;
    for(let i=0;i<7;i++){
      const p=at(i),u=1-ease((f+22)/50),a=tau*(i/7-.25)+2.4*u,k=clip((f-24)/10);
      if(u>0)for(let n=0;n<4;n++)ink(81,96+(17+62*u)*cs(a+.05*n*u),144+(17+62*u)*sn(a+.05*n*u),0,0,(.5-.1*n)*(1-k),.5);
      ink(87,p.x,p.y,0,0,.3*k,.55);ink(546,p.x,p.y,0,0,.3*k,1);
    }
  });
  for(let k=0;41+4*k<end;k++)for(let i=0;i<7;i++){
    const p=at(i);
    for(const side of [0,Math.PI])edge(b,41+4*k,p.x,p.y,side+4.5*k*rad,2.1,190+rainbow[i],true,2.4);
  }
  for(let k=0;265+7.53*k<end;k++)b.ring(265+7.53*k,96,31,16,(k%2?-1:1)*k*tau/512,rainbow[k%7],2.25,1);
  return {visit:b.visit.bind(b),boss};
}

// No. 148–171、211
export const princess:Table=[[[148,149,150,151],galaxy],[[152,153,154,155],jewels],[[156,157,158,159],bowl],[[160,161,162,163],robe],[[164,165,166,167],spring],[[168,169,170,171],branch],[[211],sea]];

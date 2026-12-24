import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,rad,route,toward,type Card} from '../../th10/shots.ts';
import type {Sprites} from '../art.ts';
import type {Table} from '../engine.ts';
type Pen=CanvasRenderingContext2D;

const disc=(g:Pen,r:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,tau);g.fill()};
const bloom=(g:Pen,r:number,stops:[number,string][])=>{
  const c=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,shade] of stops)c.addColorStop(at,shade);
  disc(g,r,c);
};
/** The game's explosions break up into curls with jagged leaves */
const curls=(tint:string)=>(g:Pen)=>{
  g.fillStyle=g.strokeStyle=tint;g.lineCap='round';
  for(const [x,y,a,k] of [[-3,2,.4,1.25],[5,-4,3.3,1],[3,8,1.9,.8],[-8,-7,4.9,.75],[9,4,5.8,.6]]){
    g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);
    // A spiral stem, thick outside, with leaves standing off it
    for(let j=0;j<26;j++){
      const q=j*.29,z=.9+.3*j;
      g.beginPath();g.arc(z*cs(q),z*sn(q),.35+.045*j,0,tau);g.fill();
      if(j>9&&j%3===0){g.beginPath();g.moveTo(z*cs(q-.3),z*sn(q-.3));g.quadraticCurveTo((z+3)*cs(q-.3),(z+3)*sn(q-.3),(z+4.2)*cs(q+.2),(z+4.2)*sn(q+.2));g.quadraticCurveTo((z+1.4)*cs(q+.3),(z+1.4)*sn(q+.3),z*cs(q+.3),z*sn(q+.3));g.fill()}
    }
    g.beginPath();g.moveTo(5.5,5);g.quadraticCurveTo(11,5,12.5,-1);g.quadraticCurveTo(9,1.6,6.4,.6);g.fill();
    g.restore();
  }
};
const pearl=(r:number)=>(g:Pen)=>{disc(g,r+.45,'#40303c90');disc(g,r,'#fff6ea');disc(g,r*.7,'#fffdf8')};
const worm=(g:Pen,tint:string)=>bloom(g,8.3,[[0,tint],[.88,tint],[1,tint+'00']]);
/** Cream grain, pointed at both ends */
const seed=(g:Pen)=>{
  const leaf=(a:number,b:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.moveTo(a,0);g.quadraticCurveTo(0,-b,-a,0);g.quadraticCurveTo(0,b,a,0);g.fill()};
  leaf(3.9,4.3,'#30281870');leaf(3.5,3.8,'#fff3c4');leaf(2.7,2.9,'#fffef6');
};
/** Scale: a white seed held by a crescent whose tips trail behind */
const scale=(tint:string,pale:string)=>(g:Pen)=>{
  const hull=(k:number)=>{g.beginPath();g.moveTo(3.9*k,0);g.bezierCurveTo(3.4*k,-3.6*k,-.6*k,-4*k,-4.3*k,-3.3*k);g.lineTo(-2.4*k,0);g.lineTo(-4.3*k,3.3*k);g.bezierCurveTo(-.6*k,4*k,3.4*k,3.6*k,3.9*k,0)};
  hull(1);g.fillStyle=pale;g.fill();hull(.8);g.fillStyle=tint;g.fill();
  g.fillStyle=pale;g.beginPath();g.ellipse(.1,0,2.5,1.9,0,0,tau);g.fill();
  g.fillStyle='#fffaf2';g.beginPath();g.ellipse(-.3,0,1.75,1.05,0,0,tau);g.fill();
};

export const sprites:Sprites={
  380:{radius:2.3,half:5,turn:'none',draw:pearl(3.2)},
  381:{radius:1.5,half:4,turn:'none',draw:pearl(2.05)},
  382:{radius:0,half:46,turn:'none',light:true,draw:g=>bloom(g,46,[[0,'#ffff00'],[.8,'#ffff00'],[.9,'#ffff00a0'],[1,'#ffff0000']])},
  383:{radius:24,half:46,turn:'none',light:true,draw:g=>bloom(g,46,[[0,'#fff'],[.58,'#fff'],[.7,'#ffffe0b0'],[.8,'#ffff0000']])},
  384:{radius:0,half:20,draw:curls('#fffb12')},
  385:{radius:0,half:20,turn:'none',light:true,draw:g=>bloom(g,20,[[0,'#fff'],[.45,'#f4ffff'],[.68,'#7ff0ff90'],[1,'#30d8ff00']])},
  386:{radius:4.6,half:9,turn:'none',draw:g=>worm(g,'#e632fa')},
  387:{radius:4.6,half:9,turn:'none',draw:g=>worm(g,'#3cee3c')},
  388:{radius:4.6,half:9,turn:'none',draw:g=>worm(g,'#fdf632')},
  389:{radius:0,half:7,turn:'none',draw:g=>bloom(g,6.4,[[0,'#fff'],[.78,'#fff'],[1,'#ffffff00']])},
  390:{radius:1.3,half:5,draw:seed},
  391:{radius:1.9,half:6,draw:scale('#f5303f','#ff8a7e')},
  392:{radius:1.9,half:6,draw:scale('#c81fe6','#ee86ff')},
  393:{radius:0,half:12,turn:'none',light:true,draw:g=>bloom(g,12,[[0,'#ffd9cfb0'],[.5,'#ffb0a878'],[1,'#ff808000']])},
  394:{radius:1.9,half:6,draw:scale('#d8602a','#ffb26a')},
  395:{radius:1.5,half:5,draw:g=>{
    const egg=(a:number,b:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.ellipse(0,0,a,b,0,0,tau);g.fill()};
    egg(4.2,2.7,'#ffc4bb');egg(3.8,2.3,'#f97c84');egg(2.45,1.05,'#a40c1c');egg(1.6,.5,'#6a0412');
  }},
  396:{radius:7,half:9,turn:'none',draw:g=>{bloom(g,8.6,[[0,'#fff'],[.6,'#eeeaffd8'],[1,'#b8a8ff00']]);g.lineWidth=1.5;g.strokeStyle='#5a3f96';g.beginPath();g.arc(0,0,2.6,0,tau);g.stroke()}},
  397:{radius:0,half:20,draw:curls('#ff2cff')},
  398:{radius:0,half:32,turn:'none',draw:g=>bloom(g,32,[[0,'#c81ee0'],[.93,'#a512c8'],[1,'#a512c800']])},
  399:{radius:0,half:14,draw:g=>{g.fillStyle='#ece8f4d0';g.beginPath();g.moveTo(13,0);g.bezierCurveTo(5,-7,-5,-6,-12,-1);g.lineTo(-13,2);g.lineTo(-10,1);g.bezierCurveTo(-4,6,5,5,13,0);g.fill()}},
  990:{radius:0,beam:'#2cf4ff'},
};

// 採掘「妖怪達のシールドメソッド」. Five rays stand 72° apart about the boss and turn
// 0.8° a frame. Where they bore into the edge of the field the rock keeps bursting,
// and at shrinking intervals all five strike a great blast that throws out round
// stones of two sizes in every direction, each at its own steady pace.
function shield(no:number,end:number):Card{
  const b=new Barrage(end,8),r=dice(no*7+2),c={x:96,y:111.7},open=75;
  const boss=route([[0,96,46],[46,c.x,c.y]],44);
  const angle=(f:number)=>{const s=Math.max(0,Math.min(70,f-85));return 54+.4*s*s/70+.8*Math.max(0,f-155)};
  const wall=(f:number,j:number)=>{
    const a=(angle(f)+72*j)*rad,u=cs(a),v=sn(a),far=Math.min(96/Math.max(1e-6,Math.abs(u)),112/Math.max(1e-6,Math.abs(v)));
    return {x:c.x+u*far,y:c.y+v*far};
  };
  b.span(46,end+1,(age,ink)=>{
    const f=age+46,w=f<open?.3:.3+1.32*clip((f-open)/24);
    for(let j=0;j<5;j++){const a=(angle(f)+72*j)*rad;ink(990,c.x,c.y,150*cs(a),150*sn(a),f<open?.8*clip(age/3):1,w)}
    if(f>=open)ink(385,c.x,c.y,0,0,1,.85*clip((f-open)/12));
  });
  const burst=(t:number,j:number,size:number,torn:boolean)=>{
    const p=wall(t,j),old=24,a=r()*tau,q=wall(t-7,j);
    b.span(t,t+old+26,(age,ink)=>{
      const g=size*(age<5?.35+.65*age/5:1-.27*clip((age-5)/(old-5)));
      if(age<old)ink(383,p.x,p.y,0,0,clip((old-age)/7),g);
      if(age<old+5)ink(382,p.x,p.y,0,0,clip((old+5-age)/7),g);
      if(torn&&age>old-6)ink(384,(p.x+q.x)/2,(p.y+q.y)/2,cs(a),sn(a),clip((age-old+6)/4)*clip((old+26-age)/9),(1.05+.6*size)*(1.1-.35*clip((age-old+6)/32)));
    });
  };
  const great:number[]=[];
  for(let t=open,k=0;t<end;t+=[151.5,138,132,120,114.5,104.5,98.5][k++]??90)great.push(t);
  for(const t of great)for(let j=0;j<5;j++){
    burst(t,j,.95,true);
    const p=wall(t+(t>open?3:0),j);
    for(let i=0;i<12;i++)b.fire(t,p.x,p.y,(i*5+r())*tau/12,i<4?380:381,r.span(.32,1.1),1,24);
  }
  for(let t=open+5;t<end;t+=3)for(let j=0;j<5;j++)burst(t,j,.66,(t-open-5)%12===j%4*3);
  return {visit:b.visit.bind(b),boss};
}

// 大蜈蚣「スネークイーター」. From a point 160 units off the boss, outside the field,
// a ring of 64 grains opens and a centipede 375 units long crawls out after it. Its
// heading swings to and fro about the line to the player and every part follows the
// head. Five come at 30 frame steps, purple, green, yellow, purple, green, then a rest.
const swing=[[23.4,300],[34.5,117],[45,290]];
function snakes(no:number,end:number):Card{
  const b=new Barrage(end,90),r=dice(no*13),stops=[[0,96,46],[46,97,95],[79,97,95]];
  const measured=[[72,95],[64,95],[58,93],[57,93],[57,90],[85,85],[97,83],[102,83],[105,83],[107,85],[127,85],[142,88],[147,88],[147,88],[147,88]];
  for(let k=0,t=109;t<end+30;k++,t=79+200*Math.floor((k+1)/5)+30*((k+1)%5)){
    let p=measured[k];
    if(!p){const x=stops[stops.length-1][1],i=k%5,aim=[96,57,105,147][Math.floor(k/5)%4];p=[x+(aim-x)*[.45,.7,.85,1,.3][i],86+3*sn(k)]}
    stops.push([t,p[0],p[1]]);
  }
  const boss=(f:number)=>{let i=0;while(i<stops.length-2&&f>=stops[i+1][0])i++;const [a,x,y]=stops[i],[c,u,v]=stops[i+1],q=clip((f-a)/(c-a));return {x:x+(u-x)*q,y:y+(v-y)*q}};
  // Lured up one side of the field and down again, then across to the other
  const tour=[[70,96,168],[92,60,140],[100,37,117],[108,10,92],[128,5,94],[140,4,122],[148,4,152],[164,4,178],[176,5,184],[192,4,208],[204,8,215],[214,17,211],[222,42,212],[230,53,216],[256,62,216],[268,66,190],[284,65,161],[290,75,150],[304,122,102],[316,128,87],[332,154,88],[346,163,91],[364,176,129],[376,184,152],[394,184,180],[406,167,198],[416,150,196],[430,106,212],[442,104,214],[466,100,176]];
  const walk=[...tour,...[[480,103,162],[492,77,135],[504,69,103],[516,19,92],[528,4,94],[540,12,119],[552,12,119],[564,14,146],[576,13,151],[588,13,173],[600,31,182],[612,47,203],[624,58,196],[636,102,214],[660,147,210],[684,150,200],[708,136,150]],...tour.slice(19).map(([f,x,y])=>[f+400,x,y]),[900,96,170]];
  const player=route(walk,99);
  // Where the first fifteen came from, as angles round the boss, and their headings
  const from=[-82,-8,-4,-53,-64,-93,-167,-183,-145,-136,-89,-12,4,-23,-26,-94],to=[101.9,167.4,166.6,125.8,119.8,94.8,7,3,42.4,46.3,87.8,176.5,191,165,146.5,97];
  for(let k=0;;k++){
    const round=Math.floor(k/5),i=k%5,t=79.4+200*round+30*i;
    if(t>=end)break;
    const side=round%2?-1:1,turn=from[k]??-90+side*(90+[-90,-10,2,-46,-54][i]+r.span(-8,8));
    const c=boss(t),o={x:c.x+160*cs(turn*rad),y:c.y+160*sn(turn*rad)},hue=i%3,[amp,phase]=swing[hue];
    b.ring(t,o.x,o.y,64,0,390,3.19);
    const aim=to[k]===undefined?toward(o,player(t))+r.span(-8,8)*rad:to[k]*rad,path:number[][]=[];
    let {x,y}=o;
    for(let s=0;s<700;s++){
      path.push([x,y]);
      const h=aim+amp*rad*sn(tau*s/166+phase*rad);
      x+=cs(h);y+=sn(h);
    }
    b.span(t,t+140,(age,ink)=>{
      const head=5*(age+3),long=375,girth=(d:number)=>sn(tau/4*Math.pow(Math.max(.012,Math.min(1,d/120)),.6));
      const list:number[][]=[];
      for(let s=Math.max(0,head-long);s<head&&s<700;s+=Math.min(head-s,s-head+long)<30?1.5:3){
        const [px,py]=path[Math.floor(s)];
        if(px< -9||px>201||py< -9||py>233)continue;
        list.push([px,py,Math.min(girth(head-s),girth(s-head+long)),(head-s)/long]);
      }
      for(const [px,py,g] of list)ink(386+hue,px,py,0,0,1,g);
      for(const [px,py,g,q] of list)ink(389,px,py,0,0,q<.18?.98:Math.max(0,.98-.98*Math.pow((q-.18)/.74,1.15)),g*(q<.12?.86:.92));
    });
  }
  return {visit:b.visit.bind(b),boss,aim:player};
}

// 大蜈蚣「ドラゴンイーター」. Every 106 frames five heads leave the boss in a fan that
// opens away from the player and swing round to the spot where the player stood. Each
// sheds two scales a frame, ever more scattered. A scale rests for 35 frames and
// then gathers speed along the way its head was going.
function dragons(no:number,end:number):Card{
  const b=new Barrage(end,8),r=dice(no*17);
  const player=route([[60,96,212],[100,92,212],[120,65,217],[130,31,217],[141,6,217],[150,4,214],[160,3,196],[170,3,183],[198,4,187],[210,28,175],[220,72,178],[230,86,191],[240,116,209],[250,161,209],[262,180,213],[280,174,211],[290,177,196],[300,147,177],[310,103,179],[320,69,188],[330,66,208],[362,66,216],[370,28,208],[380,3,182],[391,3,177],[400,40,172],[410,71,176],[420,82,193],[430,85,211],[442,94,215],[452,110,215],[460,136,199],[470,176,189],[480,187,195],[491,186,186],[500,174,170],[510,132,177],[520,98,193],[530,91,206],[552,86,204],[570,63,207],[580,20,202],[590,22,190],[600,31,164],[610,69,173],[620,84,188],[630,87,207],[640,87,215],[662,96,215],[670,115,207],[680,158,201],[690,186,190],[711,188,181],[720,164,175],[730,124,185],[740,100,206],[762,90,213],[775,40,208],[786,8,196],[800,10,185],[808,32,170],[820,72,176],[832,86,193]],99);
  const boss=route([[0,96,46],[46,97,61],[158,88,57],[258,67,55],[372,80,65],[472,94,65],[572,86,55],[678,96,51],[786,86,57]],32);
  for(let k=0;;k++){
    const t0=61+106*k-(k>3?1.5*(k-3):0);
    if(t0>=end)break;
    const p=boss(t0+3),q=player(t0),away=toward(q,p),red=k%2===0,sparks:number[][]=[];
    for(let j=-2;j<=2;j++){
      const a=away+32*j*rad,mx=676*cs(a),my=676*sn(a);
      const at=(u:number)=>{const h=u*u*(3-2*u),w=u*(1-u)*(1-u);return {x:p.x+(q.x-p.x)*h+mx*w,y:p.y+(q.y-p.y)*h+my*w}};
      for(let s=0;s<94;s+=.45){
        const u=s/98,o=at(u),n=at(u+.01),z=.8+.23*s,x=o.x+r.span(-z,z),y=o.y+r.span(-z,z);
        sparks.push([s,x,y,r.span(.6,1)]);
        const shot=b.fire(t0+s,x,y,toward(o,n)+r.span(-13,13)*rad,red?391:392,[{v:0,d:35},{v:0,a:.1,d:30},{v:3}],.82,9);
        shot.show=t0+s+4;
      }
    }
    // The mist each scale condenses from
    sparks.sort((m,n)=>m[0]-n[0]);
    b.span(t0,t0+107,(age,ink)=>{
      for(let i=Math.max(0,Math.floor((age-13)*11));i<sparks.length;i++){
        const [s,x,y,z]=sparks[i],d=age-s;
        if(d<0)break;
        if(d<13)ink(393,x,y,0,0,.5*(1-d/13),z*(1-.045*d));
      }
    });
  }
  return {visit:b.visit.bind(b),boss,aim:player};
}

// 「蠱毒のグルメ」, 80 seconds without a boss to shoot at. A circle round the middle of
// the field draws in at half a unit a frame and leaves grains that crawl inwards at
// .3, most of them well off the straight way. When the next circle starts they hurry off.
// Five times this happens, closer and denser each time. All the while Momoyo dives
// across from the four sides in turn, every 100 frames, straight at the player, and
// eats every grain within 12 units of her way.
const dives=[ // frame, x, y and frame, x, y on the way: top, left, bottom, right
  [256,28,0,320,41,208],[355,0,123,415,191,157],[455,97,223,515,89,31],[555,189,123,615,0,143],
  [661,24,0,725,24,219],[755,0,124,800,139,163],[855,96,223,920,116,16],[955,191,117,1015,0,140],
  [1055,81,0,1120,82,206],[1155,0,151,1210,170,197],[1250,92,223,1310,50,52],[1355,191,120,1415,8,197],
  [1455,92,2,1520,92,208],[1555,2,176,1605,159,152],[1655,89,223,1710,19,63],[1755,191,119,1810,15,150],
  [1855,109,5,1920,115,209],[1955,3,137,2015,186,191],[2055,126,223,2110,36,73],[2145,191,154,2190,79,149],
  [2257,60,0,2320,81,213],[2355,0,130,2395,100,199]];
function brew(no:number,end:number):Card{
  const b=new Barrage(end,60),r=dice(no*19),c={x:96,y:111.5};
  const player=route([[60,18,118],[110,18,118],[125,8,118],[150,9,120],[180,16,124],[220,29,124],[262,40,124],[280,63,133],[300,81,144],[340,95,151],[360,96,145],[380,85,129],[440,90,131],[480,79,135],[500,87,144],[520,93,150],[560,95,134],[580,90,123],[600,62,121],[620,35,124],[660,27,128],[680,50,136],[700,80,151],[720,94,160],[760,95,155],[800,94,135],[860,101,122],[880,75,124],[900,54,138],[920,57,148],[940,82,146],[980,78,155],[1040,83,157],[1080,72,147],[1110,68,150],[1120,80,164],[1140,90,176],[1160,93,174],[1180,75,157],[1200,55,128],[1240,63,122],[1300,90,122],[1320,83,128],[1340,84,165],[1380,86,188],[1420,93,175],[1460,96,176],[1500,108,183],[1540,100,184],[1560,92,162],[1580,65,131],[1600,40,125],[1660,44,124],[1700,84,125],[1760,93,136],[1800,95,126],[1840,112,137],[1880,125,154],[1920,134,168],[1960,127,179],[2000,114,202],[2020,108,192],[2070,66,131],[2130,36,123],[2190,62,130],[2250,75,118],[2310,70,133],[2370,60,186],[2400,60,186]],99);
  const waves=[[98,113],[570,106],[1052,97],[1568,87],[2088,78]];
  waves.forEach(([stop,near],k)=>{
    const start=stop-2*(150-near),rush=k<4?waves[k+1][0]-2*(150-waves[k+1][1])+17:1e9,births:number[][]=[];
    const rate=[6.6,7,8.2,9.2,9.6][k];
    for(let i=0;i<rate*(stop-start);i++){
      const t=start+i/rate,q=(i*.6180340+.012*r())*tau,z=near+.5*(stop-t)+r.span(0,2),x=c.x+z*cs(q),y=c.y+z*sn(q);
      b.fire(t,x,y,q+tau/2+(r()<.12?r.span(-20,20):r.span(-125,125))*rad,395,[{v:.3,d:Math.max(1,rush+r.span(0,12)-t)},{v:.3,a:.023}],.93,8);
      if(i%2&&x> -9&&x<201&&y> -9&&y<233)births.push([t,x,y]);
    }
    b.span(start,stop+10,(age,ink)=>{
      const f=start+age;
      for(let i=births.length-1;i>=0;i--){const [t,x,y]=births[i],d=f-t;if(d>9)break;if(d>=0)ink(393,x,y,0,0,.34*(1-d/9),.95)}
    });
  });
  const away={x:96,y:-70},fly=(d:number[],f:number)=>{const q=(f-d[0])/(d[3]-d[0]);return {x:d[1]+(d[4]-d[1])*q,y:d[2]+(d[5]-d[2])*q}};
  for(const d of dives){
    const out=(f:number)=>{const p=fly(d,f);return p.x< -9||p.x>201||p.y< -9||p.y>233};
    let last=d[3];while(!out(last)&&last<d[3]+40)last++;
    const eaten:number[][]=[];
    for(const g of b.shots)if(g.s<last&&g.e>d[0])for(let f=Math.max(g.s,d[0]);f<Math.min(g.e,last);){
      const l=g.legs[1]&&f>=g.legs[1].t?g.legs[1]:g.legs[0],q=f-l.t,p=fly(d,f);
      const x=l.x+l.vx*q+l.ax*q*q/2,y=l.y+l.vy*q+l.ay*q*q/2,far=Math.hypot(x-p.x,y-p.y)-12;
      if(far<0){g.e=f;if(x> -9&&x<201&&y> -9&&y<233)eaten.push([f,x,y]);break}
      f+=Math.max(1,far/4.5);
    }
    const o=fly(d,d[0]-3),turn=r()*tau;
    // Her mark opens at the edge half a second before
    b.span(d[0]-33,d[0]-10,(age,ink)=>{
      ink(398,o.x,o.y,0,0,.72*clip((23-age)/14),1.6-1.05*clip(age/20));
      for(let j=0;j<7;j++){const a=turn+j*tau/7+.6*sn(j*9),z=(58+9*(j%3))*(1-clip((age-3)/15))+8;ink(399,o.x+z*cs(a),o.y+z*sn(a),cs(a+2.2+age*.05),sn(a+2.2+age*.05),.75*clip(age/3)*clip((23-age)/6),.8+.25*(j%3))}
    });
    // Every grain eaten bursts, so the orb draws a trail only where it finds food
    if(eaten.length)b.span(d[0],last+18,(age,ink)=>{
      for(const [t,x,y] of eaten){const q=d[0]+age-t;if(q>=0&&q<17)ink(397,x,y,cs(x*2+y),sn(x*2+y),clip((17-q)/7),.42+.03*q)}
    });
    b.span(d[0]-4,last,(age,ink)=>{const p=fly(d,d[0]-4+age);ink(393,p.x,p.y,0,0,1,1.1);ink(396,p.x,p.y,0,0,1,1)});
  }
  const boss=(f:number)=>{
    if(f<46)return {x:96,y:112};
    for(const d of dives)if(f>=d[0]-4&&f<d[3]+14){const p=fly(d,f);return p.x< -14||p.x>206||p.y< -14||p.y>238?away:p}
    return away;
  };
  return {visit:b.visit.bind(b),boss,aim:player,hidden:()=>true};
}

// 「蟲姫さまの輝かしく落ち着かない毎日」. Each volley has three arms and their mirror
// image. Within an arm the first scale starts at full pace and the last from rest, all
// catch up after 34 frames, and then all together turn 75°, one arm to the left, the
// mirror to the right, and go on slower. The arms step round from volley to volley.
// She loses her bullets three times and comes back with 3, 5, 7 and 12 scales an arm.
const acts=[ // first and last volley, step, scales, spacing, turn per volley, pace before and after the turn
  [51.5,335,10,3,6,9,1.93,1.1],[346,692,10,5,9,9,1.93,1.07],[702.5,1038,12,7,7.5,9,1.93,.965],[1070,1e9,10,12,6,11.6,1.54,.535]];
function princess(no:number,end:number):Card{
  const b=new Barrage(end,26);
  const boss=route([[0,96,63],[100,96,63],[155,84,66],[172,84,66],[225,93,59],[285,105,56],[335,94,60],[395,103,66],[455,93,59],[515,80,61],[580,91,67],[640,78,69],[700,89,74],[770,100,71],[815,107,64],[880,98,66],[935,107,60],[975,99,55],[1060,94,62],[1140,95,64],[1190,101,67],[1290,104,69],[1360,99,67],[1430,102,70],[1500,99,68],[1580,102,67]],52);
  acts.forEach(([first,last,step,n,gap,back,v,w],act)=>{
    const over=[340,697,1043,1e9][act];
    for(let k=0,t=first;t<=last&&t<end;t=first+step*++k){
      const p=boss(t);
      for(let arm=0;arm<3;arm++)for(let i=0;i<n;i++)for(const side of [1,-1]){
        const a=(30-back*k+gap*i+120*arm)*rad,h=side>0?a:tau/2-a,v0=1-i/(n-1);
        // The turn is a curve of 15 frames, drawn as five short chords
        const course=[{v:v0,a:(v-v0)/34,d:34},...[0,1,2,3,4].map(j=>({v:v+(w-v)*(j+.5)/5,d:3,turn:-15*side*rad})),{v:w}];
        b.fire(t,p.x+20*cs(h),p.y+20*sn(h),h,394,course,.82,5,over-t);
      }
    }
    // What is on the field when she breaks turns to gold and scatters
    if(over<end)for(const s of b.shots.slice())if(s.e===over){
      const q=s.legs,l=q[q.length-1],f=over;
      let m=q.length-1;while(m&&q[m].t>f)m--;
      const g=q[m],d=f-g.t,x=g.x+g.vx*d+g.ax*d*d/2,y=g.y+g.vy*d+g.ay*d*d/2;
      if(l&&x> -4&&x<196&&y> -4&&y<228)b.span(f,f+11,(age,ink)=>ink(384,x,y,cs(x*.7+y),sn(x*.7+y),clip((11-age)/5)*clip((age+2)/3),.34+.028*age));
    }
  });
  return {visit:b.visit.bind(b),boss};
}

export const table:Table=[[93,93,shield],[94,94,snakes],[95,95,dragons],[96,96,brew],[97,97,princess]];

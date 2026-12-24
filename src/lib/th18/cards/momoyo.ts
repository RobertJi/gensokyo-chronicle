import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,ease,rad,roam,route,toward,type Card,type Point} from '../../th10/shots.ts';
import type {Sprites} from '../art.ts';
import type {Table} from '../engine.ts';

type Pen=CanvasRenderingContext2D;
const oval=(g:Pen,x:number,y:number,w:number,h:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill()};
const fade=(g:Pen,r:number,stops:[number,string][])=>{const c=g.createRadialGradient(0,0,0,0,0,r);for(const [at,shade] of stops)c.addColorStop(at,shade);oval(g,0,0,r,r,c)};
/** One joint of an insect: a white grain under a pair of blue barbs */
const joint=(g:Pen)=>{
  g.lineCap='round';
  for(const [w,shade] of [[2,'#1a1c74b0'],[1.25,'#7e8cf4'],[.5,'#e4e8ff']] as const){
    g.strokeStyle=shade;g.lineWidth=w;g.beginPath();g.moveTo(-2.4,-2.3);g.quadraticCurveTo(.8,-2.1,3,0);g.quadraticCurveTo(.8,2.1,-2.4,2.3);g.stroke();
  }
  oval(g,-.1,0,2.4,1.45,'#6f7cf0');oval(g,.1,0,2,1.05,'#fff');
};
/** Seed: a pointed oval, pale inside */
const seed=(tint:string,pale:string)=>(g:Pen)=>{
  const leaf=(w:number,h:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.moveTo(w,0);g.quadraticCurveTo(0,-2*h,-w,0);g.quadraticCurveTo(0,2*h,w,0);g.fill()};
  leaf(3.4,1.95,'#06201c50');leaf(3.2,1.8,tint);leaf(2.75,1.45,pale);
};
/** Curls of light left where a seed goes out */
const curl=(tint:string)=>(g:Pen)=>{
  g.strokeStyle=tint;g.lineCap='round';
  for(let k=0;k<9;k++){
    const a=k*tau/9,r=4.4+.9*(k%3);
    g.lineWidth=1.5-.4*(k%2);g.beginPath();g.arc(0,0,r,a,a+.75);g.stroke();
    g.lineWidth=.8;g.beginPath();g.moveTo(r*cs(a),r*sn(a));g.lineTo((r+2.2)*cs(a-.3),(r+2.2)*sn(a-.3));g.stroke();
  }
};

export const sprites:Sprites={
  360:{radius:1.6,half:6,draw:joint},
  361:{radius:1.3,half:5,draw:seed('#7fdcbc','#d6fbea')},
  362:{radius:1.3,half:5,draw:seed('#ecdca0','#fff8dc')},
  363:{radius:2.4,half:8,draw:g=>{oval(g,0,0,5.5,3.1,'#3a320870');oval(g,0,0,5.2,2.8,'#efe57a');oval(g,.2,0,4.6,2.25,'#fffcca')}},
  364:{radius:1.25,half:5,draw:g=>{oval(g,0,0,3.4,1.8,'#5a142080');oval(g,0,0,3.15,1.55,'#e2707f');oval(g,.1,-.25,2.85,1.2,'#f6b4b4');oval(g,.25,-.5,2.3,.8,'#fff0ea')}},
  365:{radius:2,half:6,draw:g=>{fade(g,3.6,[[0,'#fff'],[.8,'#fff'],[.9,'#f4f2ffb0'],[1,'#e8e6ff00']])}},
  366:{radius:42,half:64,turn:'none',draw:g=>{fade(g,62,[[0,'#fff'],[.68,'#fffef0'],[.76,'#ffff62'],[.88,'#fff81c'],[.94,'#ffec00b0'],[1,'#ffe00000']])}},
  367:{radius:0,half:12,draw:g=>fade(g,11,[[0,'#fffdf0e0'],[.5,'#fff6e8a0'],[1,'#ffffff00']])},
  368:{radius:0,half:10,draw:curl('#2fd45c'),turn:5},
  369:{radius:0,half:10,draw:curl('#f2e02c'),turn:-5},
  370:{radius:0,half:9,draw:g=>{fade(g,8,[[0,'#fff'],[.55,'#fff'],[.68,'#bfeaff90'],[1,'#7fd8ff00']])}},
  371:{radius:0,half:14,draw:g=>fade(g,13,[[0,'#d6ffe0c0'],[.5,'#b8f0c870'],[1,'#b8f0c800']])},
  372:{radius:0,half:14,draw:g=>fade(g,13,[[0,'#fff6cce0'],[.5,'#f6e6a080'],[1,'#f6e6a000']])},
  ...Object.fromEntries(['#40e6f4','#5cf2fa','#80f9fc','#a0fcfd','#bcfefb','#d0fff9','#dcfef6'].map((tint,i)=>[373+i,{radius:1.6,half:6,draw:(g:Pen)=>{oval(g,0,0,5,2.8,'#2fd8ec20');oval(g,0,0,4.6,2.15,tint)}}])),
};

/** Follow [frame, x, y] at an even pace */
const trail=(stops:number[][])=>(f:number):Point=>{
  let i=0;while(i<stops.length-2&&f>=stops[i+1][0])i++;
  const [a,x,y]=stops[i],[b,u,v]=stops[i+1],q=clip((f-a)/(b-a));
  return {x:x+(u-x)*q,y:y+(v-y)*q};
};

// 蠱毒「カニバリスティックインセクト」. Rings of insects, each a chain of 15 joints that
// follow one another in 1.5 frames. All run the same course: out in a spiral,
// almost to a halt 110 units away, a turn back, and at full speed through the
// middle and off on the other side. The next ring, wound the other way, sets
// out 83 frames later, and every second time there are two insects more.
const pace=[[0,1.26,1.19],[12,1.81,2.03],[24,2.2,2.02],[40,2.23,1.98],[60,1.58,2.08],[80,.77,.58],[90,.46,-1.89],[100,1,-3.57],[115,2.28,-4.22],[130,3.52,-4.68],[145,4.18,-4.62],[155,4.36,-2.58],[170,4.57,.04],[250,4.98,0]];
function insects(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*43),course:number[]=[];
  for(let s=0,x=0,y=0,h=0,i=0;s<=250;s+=.5){
    while(i<pace.length-2&&s>=pace[i+1][0])i++;
    const [a,v,w]=pace[i],[c,p,q]=pace[i+1],k=(s-a)/(c-a);
    course.push(x,y,h);x+=.5*(v+(p-v)*k)*cs(h);y+=.5*(v+(p-v)*k)*sn(h);h+=.5*(w+(q-w)*k)*rad;
  }
  const seats=[[0,96,64],[118,96,64],[132,84.5,73],[200,84.5,73],[214,73,63],[280,73,63],[296,58.5,65],[362,58.5,65],[378,67,77.5],[444,67,77.5],[460,80.5,81],[526,80.5,81],[542,66,82.5]];
  const boss=route(roam(no,seats,83,end,[58,132,60,84],22),18);
  for(let k=0,t0=58;t0<end;t0+=82.8,k++){
    const {x,y}=boss(t0),n=20+2*Math.floor(k/2),side=k%2?-1:1,from=r()*tau;
    b.span(t0-10,t0+245+22,(age,ink)=>{
      if(age<26)ink(81,x,y,0,0,.7*clip(age/6)*clip((26-age)/8),.62);
      for(let i=14;i>=0;i--){
        const s=2*(age-10-1.5*i);
        if(s<0||s>=498)continue;
        const at=3*Math.floor(s),q=s%1,X=course[at]+(course[at+3]-course[at])*q,Y=side*(course[at+1]+(course[at+4]-course[at+1])*q),h=side*course[at+2];
        const c=cs(h),d=sn(h);
        for(let j=0;j<n;j++){
          const g=from+j*tau/n,u=cs(g),w=sn(g),px=x+X*u-Y*w,py=y+X*w+Y*u;
          if(px> -8&&px<200&&py> -8&&py<232)ink(360,px,py,c*u-d*w,c*w+d*u,1,1);
        }
      }
    });
  }
  return {visit:b.visit.bind(b),boss};
}

// 蠱毒「ケイブスウォーマー」. Three swarms crawl out side by side, 30° apart, the
// middle one towards the player. They sway as they go and drop seeds all the
// way, which creep off in every direction and go out after 160 frames.
function swarm(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*47),every=206;
  const boss=route(roam(no,[[0,91,40],[190,91,40],[215,113,44],[400,113,44],[425,97,42]],every,end,[74,118,38,48],22),25);
  // The player draws the swarms to one side near the top and slips back under
  const rest=[[0,40,30],[54,34,45],[62,44,69],[72,50,85],[92,83,122],[130,95,138],[168,91,144],[186,147,110],[200,184,60],[230,187,30],[262,188,24],[276,188,70],[294,168,150],[315,110,205],[350,100,205],[384,84,165],[402,20,135],[420,8,60],[440,5,22],[466,5,24],[482,6,78],[500,30,110],[520,90,185],[560,93,190],[640,96,172]];
  for(let k=3,side=1;k*every<end+every;k++,side=-side){const t=54+k*every,at=(x:number)=>96+side*x;rest.push([t-44,at(50),110],[t-24,at(88),40],[t,at(90),32],[t+18,at(88),80],[t+42,at(20),180],[t+110,96,188])}
  const aim=trail(rest);
  for(let t0=54;t0<end;t0+=every){
    const c=boss(t0),to=toward(c,aim(t0+8));
    for(let j=0;j<3;j++){
      const id=j===1?362:361,at=r()*tau,bent=r.span(.6,1.1),line:Point[]=[];
      for(let s=-14,x=c.x,y=c.y;s<190;s++){
        line.push({x,y});
        if(s<0)continue;
        const h=to+(j-1)*30*rad+13*rad*sn(at+s*.06)+5*rad*sn(at*2+s*.15*bent);
        x+=1.04*cs(h);y+=1.04*sn(h);
        if(s>40&&(x< -16||x>208||y< -16||y>240))break;
      }
      b.span(t0-14,t0+line.length-15,(age,ink)=>{const p=line[Math.floor(age)];ink(id+10,p.x,p.y,1,0,.8*clip(age/8),1);ink(id+10,p.x+4*sn(age*.4),p.y+4*cs(age*.5),1,0,.45*clip(age/8),.8)});
      for(let s=0;s<line.length;s+=.8){
        const p=line[Math.floor(s)],a=r()*tau,q=r.span(0,8),g=r()*tau,x=p.x+q*cs(a),y=p.y+q*sn(a),t=t0-14+s,v=r.span(.46,.54);
        b.fire(t,x,y,g,id,[{v:.1,a:(v-.1)/14,d:14},{v}],1,4,160);
        const z=.1*14+(v-.1)*7+v*146,ex=x+z*cs(g),ey=y+z*sn(g);
        if(ex>0&&ex<192&&ey>0&&ey<224)b.span(t+158,t+168,(age,ink)=>ink(id+7,ex,ey,1,0,clip(age/2)*clip((10-age)/4),.7+.4*clip(age/10)));
      }
    }
  }
  return {visit:b.visit.bind(b),boss,aim};
}

// 蠱毒「スカイペンドラ」. White lights open at the top, one every 4.5 frames,
// scattered 50 units either way about a point that sweeps from side to side and
// back in 141 frames. From each a curved laser of 57 units crawls down at two a
// frame. It turns 20° to either side in 60 frames, and its body follows the
// head, deep cyan at the tail and nearly white in front. Every 107 frames she
// adds five rows of three big grains towards the player.
function pendra(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*53);
  const boss=route(roam(no,[[0,97,64],[128,97,64],[146,121,69],[196,121,69],[222,144,67],[330,144,67],[352,115,68],[400,115,68],[430,129,70],[470,129,70],[484,140,73],[560,140,73],[584,123,64],[670,123,64],[694,141,56],[770,141,56],[798,127,78]],107,end,[84,144,56,78],24),22);
  const track:number[]=[];
  for(let u=0,x=0,y=0;u<=150;u++){track.push(x,y);const h=(90-20*cs(u*tau/60))*rad;x+=2*cs(h);y+=2*sn(h)}
  const long=28.5,cuts=24;
  for(let t=40;t<end;t+=4.5){
    const w=Math.abs((((t-38.8)/141.2)%1+1)%1-.5)*4-1,x=92-105*w+r.span(-50,50),y=r.span(-24,30);
    if(x< -8||x>200)continue;
    b.span(t-6,t+long+4,(age,ink)=>ink(370,x,y,0,0,.95*clip(age/6)*clip((long+10-age)/6),1.5-.5*clip(age/6)));
    const at=(u:number)=>{const i=Math.min(149,Math.floor(u)),q=u-i;return {x:x+track[2*i]+(track[2*i+2]-track[2*i])*q,y:y+track[2*i+1]+(track[2*i+3]-track[2*i+1])*q}};
    // Pieces sit closer together where the body tapers
    b.span(t,t+148,(age,ink)=>{
      for(let k=0;k<=cuts;k++){
        const f=.4*k/cuts+.3*(1-cs(Math.PI*k/cuts)),u=age-long*(1-f);
        if(u<0)continue;
        const p=at(u),q=at(u+1);
        ink(373+Math.min(6,Math.floor(7*f)),p.x,p.y,q.x-p.x,q.y-p.y,1,.93*Math.max(.24,Math.sqrt(4*f*(1-f))));
      }
    });
  }
  for(let t0=162;t0<end;t0+=106.9){
    const p=boss(t0),q={x:96+26*sn(t0*.0173),y:188+7*sn(t0*.0127+1)},a=toward(p,q);
    for(let k=0;k<5;k++)for(let j=-1;j<=1;j++)b.fire(t0+5*k,p.x,p.y,a+j*5.2*rad,363,4,1,4);
  }
  return {visit:b.visit.bind(b),boss};
}

// 採掘「積もり続けるマインダンプ」. Grains drop from the top edge, fall faster for 50
// frames and brake for 60, as if they lay down on a heap. The heap is a tent: it
// grows by 9 units every 32 frames, in the middle 33 frames earlier than at the
// sides. There each grain opens into three, which slide off downwards at once,
// each its own way, and gather speed.
function dump(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*59);
  for(let t=62;t<end;t+=1){
    const top=r.span(-2,4),x=r.span(-4,196),way=(90+r.span(-5,5))*rad,u=cs(way),w=sn(way);
    const layer=Math.max(0,Math.floor((t+110-150.7-.343*Math.abs(x+110*u-98))/31.75)),stop=Math.max(31,220.5-9*layer)+r.span(-.8,.8);
    const v=(stop-top-7.5)/55/w,fall=v*55+7.5;
    b.fire(t,x,top,way,364,[{v:.3,a:(v-.3)/50,d:50},{v,a:-v/60,d:60},{v:0}],1,3,110);
    for(let k=-1;k<=1;k++){
      const v0=r.span(.14,.28),a=r.span(.0155,.021),d=r.span(54,63);
      b.fire(t+110,x+u*fall,top+w*fall,(90-30*k+r.span(-30,30))*rad,364,[{v:v0,a,d},{v:v0+a*d}],1,0);
    }
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:46})};
}

// 採掘「マインブラスト」. Three fans of five mines, 20° apart and aimed at the player,
// fly to the edge of the field and stick there. After 124 frames of smouldering
// each blows up into a ball of 55 units that stays for a second and throws out
// white shot. A shot is large at first, shrinks where it is and then sets off.
function blast(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*61),every=275;
  const boss=route(roam(no,[[0,96,62],[112,96,62],[136,99,62],[262,99,62],[288,122,62],[390,122,62],[412,110,66],[540,110,66],[562,93,68]],137,end,[80,124,60,70],22),22);
  // The player draws each volley to one side and is gone when it goes off
  const stops=[[0,20,25],[44,30,14],[92,60,14],[112,120,65],[128,105,118],[200,108,152],[270,125,160],[290,90,165],[306,36,146],[325,24,136],[345,24,112],[372,18,116],[392,86,102],[420,104,114],[540,95,150],[556,152,132],[575,176,178],[600,178,180],[626,190,190],[650,170,140]];
  for(let k=3,side=-1;50+k*every<end+every;k++,side=-side){const t=50+k*every,at=(x:number)=>96+side*x;stops.push([t-150,at(6),118],[t-50,at(4),150],[t-20,at(66),146],[t,at(76),130],[t+28,at(80),114],[t+70,at(10),104])}
  const aim=trail(stops);
  for(let t0=50;t0<end;t0+=every)for(let k=0;k<3;k++){
    const t=t0+14*k,p=boss(t),a=toward(p,aim(t));
    for(let j=-2;j<=2;j++){
      const h=a+j*20*rad,u=cs(h),w=sn(h);
      const far=Math.min(u>0?(191-p.x)/u:u<0?(1-p.x)/u:1e9,w>0?(222-p.y)/w:w<0?(1-p.y)/w:1e9),x=p.x+u*far,y=p.y+w*far,land=t+far/3.2,boom=land+124;
      b.fire(t,p.x,p.y,h,363,[{v:3.2,d:far/3.2},{v:0}],1,5,land-t+70-3*j);
      // Pale lights close in on the mine again and again
      b.span(land+8,boom,(age,ink)=>{for(let q=0;q<2;q++){const s=(age/20+q/2+j*.17)%1;ink(367,x+3*sn(j+q*2+age*.05),y+3*cs(j*2+q+age*.04),1,0,.95*clip(age/12)*Math.sin(s*Math.PI),1.7-1*s)}});
      b.span(boom,boom+64,(age,ink)=>{
        if(age<50)ink(366,x,y,1,0,clip((50-age)/7),(.18+.82*ease(age/9))*(1-.5*clip((age-30)/26)));
        if(age>39)for(let q=0;q<6;q++){const g=q*tau/6+j,z=9+3*(q%3);ink(369,x+z*cs(g),y+z*sn(g),1,0,.9*clip((age-39)/6)*clip((64-age)/10),1.2)}
      });
      for(let q=0;q<42;q++){
        const s=boom+r.span(3,36),c=r()*tau,z=54*Math.sqrt(r()),X=x+z*cs(c),Y=y+z*sn(c);
        if(X< -6||X>198||Y< -6||Y>230)continue;
        const v=r.span(.8,2.1),small=r.span(.68,1.05),big=r.span(2.2,3.6)/small,shot=b.fire(s,X,Y,r()*tau,365,[{v:.3,d:12},{v:.3,a:(v-.3)/10,d:10},{v}],small,4);
        shot.grow=age=>big-(big-1)*clip(age/20);
      }
    }
  }
  return {visit:b.visit.bind(b),boss,aim};
}

export const table:Table=[[88,88,insects],[89,89,swarm],[90,90,pendra],[91,91,dump],[92,92,blast]];

import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,ease,lane,rad,route,toward,type Card,type Point,type Step} from '../../th10/shots.ts';
import type {Table} from './index.ts';

// 勁疾技「スリリングショット」. A cloud of red balls bursts out and freezes in
// mid-air. While it hangs there, rings of forty scales shoot through it down the
// same forty spokes. Then time moves on and the next cloud follows.
function thrill(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*83),x=96,y=64;
  for(let t0=48;t0<end;t0+=174){
    const stop=t0+107,go=t0+178;
    for(let i=0;i<400;i++){
      const t=t0+66*(i+r())/400,v=r.span(1.4,2.12);
      b.fire(t,x+r.span(-5,5),y+r.span(-5,5),r()*tau,9,[{v,d:stop-t},{v,a:-v/11,d:11},{v:0,d:go-stop-11},{v:0,a:v/16,d:16},{v}],1,2);
    }
    // The gap between two spokes points at the player.
    const from=toward({x,y},lane(t0+136))+tau/80;
    for(let k=0;k<27;k++)b.ring(t0+127+1.7*k,x,y,40,from,21,5.2);
    b.span(t0+118,t0+174,(age,ink)=>{for(const s of [-13,13])ink(83,x+s,y-10,0,0,clip(age/8)*clip((56-age)/8),1.5)});
    b.span(t0-10,t0+56,(age,ink)=>ink(80,x,y,0,0,.9*clip(age/10)*clip((66-age)/10),1.3));
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y})};
}

// 勁疾技「ライトニングネイ」. A sweep lays needles of light along a line while their
// heading turns from one side over the bottom to the top. Every needle grows to
// forty units, waits for a second and then darts off. One sweep goes right, one
// goes left, and the last two cross at once.
function neigh(no:number,end:number):Card{
  const b=new Barrage(end),boss=route([[0,96,58],[150,106,53],[194,98,58],[298,105,54],[342,97,58],[446,106,53],[490,97,58],[594,105,54],[640,97,58]],20);
  const needle=(t:number,x:number,y:number,a:number)=>{
    const u=cs(a),v=sn(a);
    b.span(t,t+140,(age,ink)=>{
      const head=40*Math.min(1,age/8)+3.4*Math.max(0,age-33),tail=Math.max(0,head-115);
      if(tail>260)return;
      ink(141,x+u*tail,y+v*tail,u*(head-tail),v*(head-tail),1,.95);
      ink(81,x+u*head,y+v*head,0,0,.7,.2);
    });
  };
  for(let t0=47;t0<end;t0+=148){
    const sweep=(from:number,side:number,close:boolean)=>{
      const c=boss(from+20).x;
      for(let s=0;s<(close?28:32);){
        const x=close?-42+4.1*s:-43+4.9*s;
        const turn=close?145-11.2*s:145-(s<18?5.9*s:106+11.5*(s-18));
        needle(from+s,c+side*x,close?76-.5*s:75-1.2*s,side>0?turn*rad:Math.PI-turn*rad);
        s+=close?.75:s<18?1.3:.7;
      }
    };
    sweep(t0,1,false);sweep(t0+38,-1,false);sweep(t0+78,1,true);sweep(t0+78,-1,true);
  }
  return {visit:b.visit.bind(b),boss};
}

// 勁疾技「デンスクラウド」. Red balls seep in from every edge towards the middle.
// Close to Saki they turn into yellow scales, which mill about there for a while
// and then leave three times as fast.
function cloud(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*89),x=96,y=112,v=.57;
  for(let t=48;t<end;t+=1.08){
    const a=r()*tau,u=cs(a),w=sn(a),far=Math.min(100/Math.max(1e-6,Math.abs(u)),116/Math.max(1e-6,Math.abs(w)));
    const near=r.span(36,50),d=(far-near)/v,at=t+d;
    b.fire(t,x+far*u,y+far*w,a+Math.PI,9,v,1,0,d);
    if(at>end)continue;
    const px=x+near*u,py=y+near*w,first=a+Math.PI+r.span(-.7,.7),steps:Step[]=[{v:.55,face:first,d:r.span(18,42)}];
    const n=Math.floor(r()*3);
    for(let i=0;i<n;i++)steps.push({v:r.span(.7,1),turn:r.span(-1.7,1.7),d:r.span(14,26)});
    steps.push({v:.8,turn:r.span(-1.6,1.6),a:.03,d:30},{v:1.7});
    b.fire(at,px,py,first,25,steps,1,5);
    b.span(at-8,at+8,(age,ink)=>ink(83,px,py,0,0,.3*clip(age/6)*clip((16-age)/6),.5));
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y:104})};
}

// 勁疾技「ビーストエピデミシティ」. Sixteen dark flames fly out to a circle of
// eighty-five units and die there. Out of each comes a yellow one that drifts on
// outwards, is slowly drawn round and then makes for the player's place.
function epidemic(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*97),x=96,y=97;
  for(let t0=47;t0<end;t0+=75){
    const from=r()*tau,at=t0+33,goal=lane(at+45);
    b.ring(t0,x,y,16,from,34,[{v:2.6,d:33}],.85);
    for(const s of b.shots.slice(-16))s.e=at;
    for(let j=0;j<16;j++){
      const a=from+j*tau/16,px=x+86*cs(a),py=y+86*sn(a);
      const mark={x:goal.x+r.span(-22,22),y:goal.y-14+r.span(-14,14)};
      const h=toward({x:px+18*cs(a),y:py+18*sn(a)},mark),out=.75;
      b.fire(at+2,px,py,a,35,[{v:out,g:[(1.68*cs(h)-out*cs(a))/50,(1.68*sn(h)-out*sn(a))/50],d:50},{v:0,keep:true}],.95,6);
      b.span(at-2,at+14,(age,ink)=>ink(84,px,py,0,0,.45*clip(age/4)*clip((16-age)/9),.7));
    }
    b.span(t0-12,t0+5,(age,ink)=>ink(81,x,y,0,0,clip(age/10)*clip((17-age)/5),.9));
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y:98})};
}

// 勁疾技「トライアングルチェイス」. Saki charges at the player again and again and
// every pass leaves a line of scales standing. In the end they all set off, each
// turned ten degrees from its neighbour, so the lines curl up.
const passes:[number,number,number][]=[
  [0,96,64],[65,96,64],[80,188,79],[83,188,77],[112,1,29],[142,1,29],[158,56,216],[163,56,216],[176,4,97],[204,1,97],
  [221,106,-4],[225,106,-4],[248,1,150],[269,1,150],[289,138,-2],[296,134,8],[330,1,204],[359,1,204],[380,10,-4],[387,8,-2],
  [411,48,216],[418,52,210],[440,66,180],[468,82,144],[500,97,104],[560,97,104],
];
const ridden=[2,4,6,10,12,14,16,18,20];
const chase=(f:number):Point=>{
  let i=1;while(i<passes.length-1&&passes[i][0]<f)i++;
  const [s,x,y]=passes[i-1],[e,u,v]=passes[i],q=clip((f-s)/(e-s)),w=ridden.includes(i)?q*q*(1.6-.6*q):ease(q);
  return {x:x+(u-x)*w,y:y+(v-y)*w};
};
function triangle(no:number,end:number):Card{
  const b=new Barrage(end),go=436;
  const still=[180,-80,-16,-45,135,-45,135,0,0];
  ridden.forEach((i,k)=>{
    const [s,x,y]=passes[i-1],[e,u,v]=passes[i],n=Math.round(Math.hypot(u-x,v-y)/([4.2,5.8,8][Math.min(2,k)]));
    for(let j=0;j<n;j++){
      const q=(j+.5)/n;
      let lo=0,hi=1;
      for(let m=0;m<18;m++){const c=(lo+hi)/2;if(c*c*(1.6-.6*c)<q)lo=c;else hi=c}
      const t=s+(e-s)*lo+3,h=(k===0?-90+190*q:k===1?100-170*q:still[k]+110-10*j)*rad;
      b.fire(t,x+(u-x)*q,y+(v-y)*q,h,21,[{v:0,d:go-t},{v:0,a:.02,d:55},{v:1.1}],.95,5).still=still[k]*rad;
    }
  });
  b.span(40,end,(age,ink)=>{for(let i=1;i<5;i++){const p=chase(40+age-1.5*i);ink(83,p.x,p.y,0,0,.3*(1-i/5),.7)}});
  // In the footage the player hugs the left wall and draws the charges there.
  const player=route([[0,96,170],[62,40,60],[95,10,56],[135,8,76],[160,14,112],[205,14,140],[250,16,168],[290,24,190],[330,28,204],[362,34,210],[392,62,208],[430,96,198],[520,96,186]],30);
  return {visit:b.visit.bind(b),boss:chase,aim:player};
}

// 勁疾技「ブラックペガサス流星弾」. Six rings of thirty small stars, each half a step
// off the last. Meanwhile great stars tumble down, gathering speed, and red
// lances shoot up and out to the sides.
function meteor(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*101),x=96,y=64;
  for(let t0=85;t0<end;t0+=157){
    const from=r()*tau;
    for(let k=0;k<6;k++)b.ring(t0+10.4*k,x,y,30,from+k*tau/60,175,2.87,1.12);
    for(let t=t0+4;t<t0+66;t+=2.8){
      const a=(90+r.span(-38,38))*rad;
      b.fire(t+r(),x+r.span(-3,3),y,a,187,[{v:1.2,a:.145,d:60}],1,4);
    }
    for(let t=t0-1;t<t0+62;t+=2){
      const h=r()*tau,a=sn(h)>.36?-h:h,u=cs(a),v=sn(a);
      b.span(t,t+80,(age,ink)=>{
        const head=5.5*age,tail=Math.max(0,head-200);
        if(tail>240)return;
        ink(140,x+u*tail,y+v*tail,u*(head-tail),v*(head-tail),1,.85);
        ink(80,x+u*head,y+v*head,0,0,.8,.2);
      });
    }
    b.span(t0-12,t0+72,(age,ink)=>ink(84,x,y,0,0,clip(age/10)*clip((84-age)/12),.9+.12*sn(age*.6)));
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y})};
}

// 勁疾技「マッスルエクスプロージョン」. A solid disc of balls swells round Saki and
// trembles. Half of them fly off at all speeds, the rest are drawn in and leave
// a second later as long pellets, all at the same high speed.
function muscle(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*103);
  const stops=[[0,96,64],[68,96,75],[192,116,88],[247,113,78],[371,116,88],[426,97,80],[550,78,88],[605,92,77],[729,104,86],[784,98,78]];
  const boss=route(stops,14);
  for(let k=0,t0=74;t0<end;t0+=179,k++){
    const c=boss(t0+4),x=c.x,y=c.y;
    for(let j=0;j<430;j++){
      const a=r()*tau,q=Math.sqrt(r.span(.06,1)),R=44*q,t=t0+10*(1-q)+r()*2,px=x+R*cs(a),py=y+R*sn(a);
      if(j%2){
        const go=t0+r.span(32,56),v=r.span(1.6,3.2),w=r.span(.55,1.15);
        b.fire(t,px,py,a,8,[{v:0,d:go-t},{v,a:(w-v)/30,d:30},{v:w}],1,3);
      }else{
        const go=t0+r.span(46,56),fire=t0+r.span(95,107),near=R*r.span(.35,.6),d=22;
        b.fire(t,px,py,a+Math.PI,8,[{v:0,d:go-t},{v:2*(R-near)/d,a:-2*(R-near)/d/d,d},{v:0}],1,3,fire-t);
        b.fire(fire,x+near*cs(a),y+near*sn(a),a+r.span(-.1,.1),137,3.1,1.3,3);
      }
    }
    b.span(t0-8,t0+20,(age,ink)=>ink(84,x,y,0,0,.9*clip(age/8)*clip((28-age)/12),2.4));
    b.span(t0+88,t0+108,(age,ink)=>ink(80,x,y,0,0,.9*clip(age/10)*clip((20-age)/6),2));
  }
  return {visit:b.visit.bind(b),boss};
}

// 「フォロミーアンアフライド」. Blue drops fall ever faster from above. Saki follows the
// player sideways and lets a huge red sphere roll down at them. The pauses
// between the spheres grow shorter from one to the next.
function unafraid(no:number,end:number):Card{
  const b=new Barrage(end,40),r=dice(no*107);
  const drops=[[114,80],[213,47],[306,53],[397,110],[483,160],[567,114],[648,96]];
  const boss=route([[0,96,60],...drops.map(([t,x])=>[t-8,x,60])],44);
  for(let t=36;t<end;t+=2.2)b.fire(t+r(),r.span(1,191),-5,90*rad,1,[{v:2.4,a:.067}],.8,0);
  for(const [t] of drops){
    if(t>=end)break;
    const p=boss(t),q=lane(t),a=toward(p,{x:Math.max(p.x-52,Math.min(p.x+52,q.x)),y:216});
    b.fire(t,p.x,p.y+2,a,78,[{v:1.34,a:.0212}],5.2,9);
  }
  return {visit:b.visit.bind(b),boss};
}

// 「鬼形のホイポロイ」. Souls spiral in from the corners, every one dropping a yellow
// bead each second. The beads drift off seventy degrees to the spoke. Having
// met in the middle the souls burst out red. Nine waves, ever more crowded, and
// all but the first and last arrive one after another as an open coil.
function hoipolloi(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*109),x=96,y=112,pull=.425,swing=.94;
  [[407,10],[730,15],[1054,20],[1377,25],[1696,30],[2019,30],[2324,30],[2570,30],[2924,45]].forEach(([meet,n],w)=>{
    const side=w%2?-1:1,from=r()*tau,start=Math.max(30,meet-318);
    const lag=(j:number)=>w&&w<8?(j/n-.5)*34:0;
    const at=(t:number,j:number)=>{const q=Math.max(0,pull*(meet+lag(j)-t)),a=from+j*tau/n+side*swing*rad*(t-start);return {x:x+q*cs(a),y:y+q*sn(a),a,q}};
    b.span(start,meet+18,(age,ink)=>{
      for(let j=0;j<n;j++){
        const p=at(start+age,j),v=p.q*swing*rad;
        ink(36,p.x,p.y,-pull*cs(p.a)-side*v*sn(p.a),-pull*sn(p.a)+side*v*cs(p.a),clip(age/20)*clip((meet+lag(j)-start-age)/8),1.2);
      }
    });
    for(let t=meet-292;t<meet-8;t+=29.2)for(let j=0;j<n;j++){
      const p=at(t,j);
      if(p.q>6)b.fire(t,p.x,p.y,p.a+side*70*rad,8,.52,1,6);
    }
    b.span(meet-14,meet+34,(age,ink)=>ink(80,x,y,0,0,clip(age/14)*clip((48-age)/10),.8));
    if(w<8)for(let j=0;j<n;j++)b.fire(meet+22+r()*8,x,y,from+(j+r.span(-.3,.3))*tau/n,30,r.span(.95,1.45),1,6);
  });
  return {visit:b.visit.bind(b),boss:()=>({x,y:104})};
}

// 「鬼畜生の所業」. White grain is sown one golden angle after another, almost two a
// frame. Blue scales join after ten seconds, then a red arm four speeds wide
// turning once in eighty frames, and at last yellow grain from both of Saki's sides.
function atrocity(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*113),x=96,y=64,gold=137.508*rad;
  for(let i=0,t=41;t<end;t+=.577,i++)b.fire(t,x,y,132*rad-gold*i,17,.96,.95,5);
  for(let i=0,t=338;t<end;t+=1.15,i++)b.fire(t,x,y,75*rad+gold*i,21,1.02,.95,5);
  for(let t=730;t<end;t+=2.2){
    const a=(-80+4.5*(t-730))*rad;
    for(const v of [1.12,1.27,1.42,1.57])b.fire(t,x,y,a,20,v,1,4);
  }
  for(let i=0,t=1048;t<end;t+=.62,i++){
    const s=i%2?1:-1;
    b.fire(t,x+s*r.span(14,34),y+r.span(-9,9),r()*tau,15,r.span(.85,1.15),.95,6);
  }
  b.span(34,end,(age,ink)=>{
    ink(83,x,y,0,0,.75*clip(age/12),1);
    if(age>1005)for(const s of [-26,26])ink(84,x+s,y,0,0,.45*clip((age-1005)/12),.9);
  });
  return {visit:b.visit.bind(b),boss:()=>({x,y})};
}

export const pegasus:Table=[[92,92,thrill],[93,93,neigh],[94,94,cloud],[95,95,epidemic],[96,96,triangle],[97,97,meteor],[98,98,muscle],[99,99,unafraid],[100,100,hoipolloi],[101,101,atrocity]];

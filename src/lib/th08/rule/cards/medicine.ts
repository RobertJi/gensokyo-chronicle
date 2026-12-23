import {clip,cs,sn,tau,type Ink} from '../field.ts';
import {Barrage,dice,ease,lane,rad,route,toward,type Point} from '../../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

const polar=(p:Point,r:number,a:number):Point=>({x:p.x+r*cs(a),y:p.y+r*sn(a)});
// Boss stops visited in turn: a rest, then a glide of `glide` frames from first+k·every on
const hops=(stops:number[][],first:number,every:number,glide:number)=>
  route(stops.map(([x,y],k)=>[k?first+every*(k-1)+glide:0,x,y]),glide);
// A light on its way: Hermite curve between two places and two velocities
const curve=(p:Point,q:Point,vp:Point,vq:Point,span:number,u:number):Point=>{
  const a=(1+2*u)*(1-u)**2,b=u*(1-u)**2*span,c=u*u*(3-2*u),d=u*u*(u-1)*span;
  return {x:a*p.x+b*vp.x+c*q.x+d*vq.x,y:a*p.y+b*vp.y+c*q.y+d*vq.y};
};
// Bright light with a tapering tail that ends in dots
const comet=(ink:Ink,at:(age:number)=>Point,age:number,alpha=1)=>{
  for(let j=11;j;j--){
    const p=at(Math.max(0,age-.8*j));
    ink(501,p.x,p.y,1,0,alpha*(j<7?.85-.08*j:.3),j<7?.92-.11*j:.16);
  }
  const p=at(age);ink(501,p.x,p.y,1,0,alpha,1);
};

// 薬符「壺中の天地」. Sixteen lights leave her two
// frames apart and close a ring of radius forty round the player. Every fourth
// frame each light throws pairs of rice outward and to both sides, while slow
// pellets drift in from one light after the other. In the end the ring opens.
function jar(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no),every=211;
  const boss=hops([[[96,63],[121,46],[150,42],[121,36],[145,52]],[[96,63],[124,51],[153,46],[136,35],[144,31]],
    [[96,63],[123,49],[152,43],[126,30],[157,31]],[[96,63],[125,54],[147,35],[116,37],[91,52]]][d],89,every,26);
  const centre=(k:number)=>{const p=lane(every*k+30);return {x:Math.max(44,Math.min(148,p.x)),y:Math.min(180,p.y)}};
  const slow=[[.68,.72],[.7,.83],[.88,.94],[1.16,1.24]][d];
  for(let k=0;every*k<end;k++){
    const t0=every*k,c=centre(k),from=boss(t0),radius=(f:number)=>40+Math.max(0,f-t0-210);
    for(let j=0;j<16;j++){
      const a=-(90+22.5*j)*rad,q=polar(c,40,a),out=r.span(0,tau),born=t0+1+2*j;
      const at=(age:number)=>curve(from,q,polar({x:0,y:0},3.5,out),polar({x:0,y:0},3,a-tau/4),59,clip(age/59));
      b.span(born,t0+110,(age,ink)=>comet(ink,at,Math.min(age,66),1));
      b.span(t0+108,t0+299,(age,ink)=>{const p=polar(c,radius(t0+108+age),a);ink(507,p.x,p.y,1,0,1,1)});
    }
    for(let t=t0+110.7;t<t0+299;t+=4)for(let j=0;j<16;j++){
      const a=-(90+22.5*j)*rad,p=polar(c,radius(t),a);
      if(p.x<-4||p.x>196||p.y<-4||p.y>228)continue;
      for(const w of [0,90,-90])for(const s of [4,-4])b.fire(t,p.x,p.y,a+(w+s)*rad,27,3);
    }
    for(let i=0,t=t0+128;t<t0+299;t+=6,i++){
      const a=(-67.5+22.5*i)*rad,p=polar(c,radius(t),a);
      if(p.x<0||p.x>192||p.y<0||p.y>224)continue;
      b.fire(t,p.x,p.y,a+tau/2+r.span(-24,24)*rad,46,r.span(slow[0],slow[1]));
    }
  }
  const aim=(f:number)=>{const k=Math.floor(Math.max(0,f-20)/every);return centre(k)};
  return {visit:b.visit.bind(b),boss,aim};
}

// 神符「神代の記憶」, 「天人の系譜」. A pedigree of light forks towards the player,
// seven generations six frames apart, first as a hairline and then as a beam.
// Fans of rice follow him and great balls leave on the side turned away from him.
function lineage(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,60);
  const boss=hops([[[96,64],[125,58],[100,44.5],[122,24],[149,38],[122,50],[151,44.5],[122,46]],[[96,64],[126,59],[151,46],[126,59],[150,42],[125,59],[153,52],[126,56]],
    [[96,64],[125,59],[155,58],[128,44],[155,57],[127.5,46],[157,43],[127,50]],[[96,64],[127,61],[154,58],[130,49],[148,28],[127,30],[151,39],[124,46]]][d],94,120,18);
  const [ways,step,gap,v,fork,c]=[[8,11.9,10,1.41,39.3,1],[12,6.65,10,1.41,39.3,1],[17,5.8,10,1.81,43.5,0],[21,4.4,120/14,2.01,43.5,0]][d];
  for(let t=-1;t<end;t+=24){
    const p=boss(t),a=toward(p,lane(t));
    for(let j=0;j<10;j++)b.fire(t,p.x,p.y,a+tau/2+(j-4.5)*22.5*rad,70,1);
  }
  for(let t=-5;t<end;t+=gap){
    const p=boss(t),a=toward(p,lane(t));
    for(let m=0;m<ways;m++)b.fire(t,p.x,p.y,a+(m-(ways-1)/2)*step*rad,20+(d>1?1:0),v);
  }
  for(let t0=0;t0<end;t0+=120){
    const p=boss(t0),a=toward(p,lane(t0));
    const grow=(q:Point,h:number,g:number)=>{
      const t=t0+6*g-3;
      b.span(t,t+77,(age,ink)=>ink(500+c,q.x,q.y,1,0,clip(age/3)*clip((77-age)/5),.92));
      if(g>6||q.x<-30||q.x>222||q.y>250||q.y<-20)return;
      for(const s of [-1,1]){
        const w=h+s*fork*rad,n=polar(q,35.5,w);
        b.span(t,t+77,(age,ink)=>{
          const u=clip(age/6);
          for(let j=0;j<4;j++){const m=u-.12*j;if(age<9&&m>0)ink(510+c,q.x+(n.x-q.x)*m,q.y+(n.y-q.y)*m,1,0,.8-.15*j,1)}
          ink(140+c,q.x,q.y,(n.x-q.x)*u,(n.y-q.y)*u,clip((77-age)/5),age<13?.2:.24+.34*clip((age-13)/5)*clip((77-age)/6));
        });
        grow(n,w,g+1);
      }
    };
    grow(polar(p,34.6,a),a,0);
  }
  return {visit:b.visit.bind(b),boss};
}

// 蘇活「生命遊戯」, 「ライジングゲーム」. A light rests twice on its way to the player.
// Round each rest a honeycomb of still balls grows cell by cell and dies again.
// From the second bar on three families of spirals turn out of her without a pause.
const half=Math.sqrt(3)/2;
function lifeGame(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no),c=d===3?0:3,every=130;
  const boss=hops([[[96,64],[121.5,48],[150,31],[124,27],[145,46],[124,25],[152,48],[124,40]],[[96,64],[125,55],[151,43],[128,32],[158,34],[128,44],[159,44],[128,44]],
    [[96,64],[123.6,53],[151,39],[122,28],[154,32],[124,32],[96,34],[124,42]],[[96,64],[124.2,54],[157,50.5],[126,54],[151,38],[128,32],[151,40],[126,44]]][d],22,every,23);
  const comb=(t:number,o:Point,spare:number,dead:number)=>{
    // Eden growth: every step opens a random neighbour of the living cells
    const alive=new Map<string,[number,number]>([['0,0',[0,0]]]);
    const edge:[number,number][]=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],rim=edge.slice(),order:[number,number][]=[[0,0]];
    while(order.length<(spare?112:92)&&rim.length){
      const [i,j]=rim.splice(Math.floor(r()*rim.length),1)[0],key=i+','+j;
      if(alive.has(key)||Math.hypot(i+j/2,j*half)>6.3)continue;
      alive.set(key,[i,j]);order.push([i,j]);
      for(const [p,q] of edge)rim.push([i+p,j+q]);
    }
    order.forEach(([i,j],n)=>{
      const x=o.x+12*(i+j/2),y=o.y+12*half*j;
      if(Math.hypot(x-o.x,y-o.y)<spare)return;
      const s=t+7*n/order.length,last=dead+2*r();
      b.fire(s+10,x,y,0,1,[{v:0,d:200},{v:0}],1,1,last-s-10);
      b.span(s,s+12,(age,ink)=>ink(81,x,y,1,0,(.3+.6*age/12)*clip(age/2)*clip((12-age)/3),.7-.38*age/12));
      b.span(last,last+8,(age,ink)=>ink(511,x,y,1,0,.8*(1-age/8),.9+.03*age));
    });
  };
  for(let k=0;every*k-17<end;k++){
    const t=every*k,from=boss(t-17),to=lane(t+30),rest={x:from.x+.65*(to.x-from.x),y:from.y+.65*(to.y-from.y)};
    b.span(t-17,t+46,(age,ink)=>comet(ink,s=>{
      const u=s<29?.65*(1-(1-s/29)**2):s<31?.65:.65+.35*(1-(1-clip((s-31)/30))**2);
      return {x:from.x+(to.x-from.x)*u,y:from.y+(to.y-from.y)*u};
    },age));
    comb(t+14,rest,0,t+93);comb(t+47,to,24,t+123);
  }
  const spiral=(t0:number,gap:number,step:number,arms:number,v:number,a0:number,id:number)=>{
    for(let i=0,t=t0;t<end;t=t0+gap*++i){const p=boss(t);for(let j=0;j<arms;j++)b.fire(t,p.x,p.y,(a0+step*i+360/arms*j)*rad,id,v)}
  };
  const grain=[[114.2,3,.97,-.6],[115,6,1.05,26],[115.9,6,1.14,26.4],[114.1,9,1.18,2.4]][d];
  const ball=[[120.4,3,1.07,147.4],[120.7,5,1.07,7.3],[121.4,5,1.095,36.25],[121.7,5,1.095,196.7]][d];
  const great=[[113,1,1.05,322],[114.8,4,1.4,72.75],[115.4,6,1.79,37],[115.7,6,1.8,25.9]][d];
  spiral(great[0],6,12.9,great[1],great[2],great[3],70+c);
  spiral(ball[0],4,-10.6,ball[1],ball[2],ball[3],50+c);
  spiral(grain[0],2.5,4.3,grain[1],grain[2],grain[3],190+c);
  const visit=(f:number,ink:Ink)=>{const p=boss(f);b.visit(f,ink);if(f>111)ink(520+c,p.x,p.y,1,0,.72*clip((f-110)/3),2)};
  return {visit,boss};
}

// 操神「オモイカネディバイス」, 神脳「オモイカネブレイン」. A brain drifts below her, spinning its
// beams and rings of hollow grains whose gap turns with the beams, then rises round
// the other side in the next round. At her hand a second light writes an endless spiral.
function brain(_no:number,d:number,end:number):Scene{
  const b=new Barrage(end,60),round=390,red=d>1;
  const path=[[0,96,158],[50,96,155],[80,98,151],[170,104,148],[184,107,147],[200,111,149],[220,117,156],[250,123,164.5],[260,126,172],[300,124,198],[340,105,216],[348,99,220]];
  const node=(f:number):Point=>{
    let i=0;while(i<path.length-2&&f>=path[i+1][0])i++;
    const p=path[i],q=path[i+1],u=clip((f-p[0])/(q[0]-p[0]));
    return {x:p[1]+(q[1]-p[1])*u,y:p[2]+(q[2]-p[2])*u};
  };
  const swing=(f:number)=>90+.83*Math.max(0,f-59);
  for(let k=0;round*k<end;k++){
    const t0=round*k,s=k%2?-1:1,flip=(p:Point)=>s>0?p:{x:192-p.x,y:p.y},turn=(a:number)=>s>0?a:180-a;
    const n=d?26:22;
    for(let t=32.2;t<341;t+=5){
      const p=flip(node(t)),a=swing(t);
      for(let j=0;j<n;j++)b.fire(t0+t,p.x,p.y,turn(a+180+(j-(n-1)/2)*12.2)*rad,red?190:191,4);
    }
    // It is thrown from her hand, waits as a small light and swells with the first ring
    const from={x:96,y:64};
    if(k)b.span(t0-24,t0+9,(age,ink)=>comet(ink,s=>({x:96,y:from.y+94*(1-(1-clip(s/32))**2)}),age));
    b.span(k?t0+9:0,t0+36,(_age,ink)=>ink(501,96,158,1,0,1,1.1));
    b.span(t0+30,t0+348,(age,ink)=>{const p=flip(node(age+30));ink(red?520:521,p.x,p.y,1,0,.85*clip(age/5)*clip((318-age)/8),1)});
    if(red)b.span(t0+29,t0+344,(age,ink)=>{
      const f=age+29,p=flip(node(f)),w=f<47?.2:.2+.3*clip((f-47)/3)*clip((344-f)/6);
      for(const o of [-44,-21.7,21.7,44]){const a=turn(swing(f)+o)*rad;ink(141,p.x,p.y,300*cs(a),300*sn(a),clip(age/4),w)}
    });
  }
  const [t1,step,n,gap,a0,speeds]=([[172.8,15.65,2,1.55,101,[1]],[172.2,10.91,4,1.8,43.5,[1]],[172.5,10.91,4,1.8,137.5,[1]],[172.3,10.91,4,1.8,318,[1.1,1.4]]] as [number,number,number,number,number,number[]][])[d];
  for(let i=0,t=t1;t<end;t=t1+ ++i)for(const v of speeds)for(let j=0;j<n;j++)b.fire(t,88,48,(a0+step*i+(j-(n-1)/2)*gap)*rad,21,v);
  b.span(164,end,(age,ink)=>{ink(521,88,48,1,0,.6*clip(age/8),.95);ink(501,88,48,1,0,clip(age/8),1.1)});
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:64})};
}

// 天呪「アポロ13」. Hollow grains open from thirty-two points of two rings, red to one
// side and blue to the other, and come to rest. A hand sweeps round and turns them
// into rice of the other colour, then all of them start again for the far side.
function apollo(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,60),r=dice(no),every=242;
  const boss=hops([[[96,64.2],[122,51],[150,39],[122,52],[150,44]],[[96,64.2],[126,59],[151,43],[125,60],[150,46]],[[96,64.2],[126,61],[150,44],[120,42],[150,46]],[[96,64.2],[126,61],[154,51],[125,46],[150,44]]][d],108,every,24);
  const [ways,sp,phase,odd]=[[6,28.2,9,1],[11,14.1,7.3,1],[13,14.1,6,1],[15,14.1,1.9,-1]][d],first=[[12,30],[10,9],[3,14],[25,13]][d];
  for(let k=0;every*k<end;k++){
    const t0=every*k+26.5,o=boss(t0);
    for(const red of [1,-1]){
      const from=k?Math.floor(r()*32):first[red>0?0:1];
      for(let i=0;i<32;i++){
        const a=(phase+11.25*i)*rad,p=polar(o,red>0?48:24,a),swap=every*k+60+((red*(i-from))%32+32)%32;
        for(let m=0;m<ways;m++){
          const h=a+red*(-11+sp*(m-(ways-1)/2))*rad,rest=30;
          b.fire(t0,p.x,p.y,h,red>0?190:191,[{v:3.56,a:-3.56/rest,d:rest},{v:0,d:200}],1,3,swap-t0);
          const q=polar(p,53.4,h);
          b.fire(swap,q.x,q.y,h,red>0?21:20,[{v:0,d:every*k+106-swap},{v:1.2,turn:(i%2?-1:1)*odd*144*rad}],1,0);
        }
      }
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 秘術「天文密葬法」. Lights sown over the whole field go dark one by one. Great balls
// rebound between the side walls, and every spent light they pass wakes up and scatters
// its hollow grains in all directions, blue after a ball straight down, red after the slanting ones.
const urns=[[96,64],[72,66],[120,66],[88,80],[104,80],[74,82],[118,82],[58,85],[134,85],[26,87],[166,87],[87,97],[103,97],[29,98],[163,98],[71,98.5],[121.5,98.5],[55,103],[137,103],[40,108],[152,108.5],[11,112],[181,112],[85,112],[106.5,112.5],[63,117],[129,117.5],[21,124],[171,124],[43.5,125],[148.5,125],[84,128],[107,129],[65,133],[127,133],[24,137],[168,137],[45.5,143],[147.5,143],[86,144.5],[105.5,145],[64.5,149],[127,150.5],[28.5,156],[163,155.5],[47.5,161],[145,160.5],[13.5,173],[178.5,174],[31.5,175.5],[160,175.5],[22.5,193.5],[169,193],[16,213],[176,214]];
function burial(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no),n=[2.5,10,10,10][d],[lo,hi]=[[.4,.95],[.5,1.2],[.8,1.7],[1,1.95]][d];
  const boss=route([[0,96,64],[56,96,40],[490,124,48],[612,125,38],[694,117,38],[800,147,36]],26);
  urns.forEach(([x,y],i)=>{
    const go=-10+1.98*(urns.length-1-i),from=boss(go),side=x<96?1:-1,q={x,y},out=r.span(0,180)*rad;
    const at=(age:number)=>curve(from,q,polar({x:0,y:0},4.5,out),{x:side*.8,y:-1.6},53,clip(age/53));
    b.span(go,150,(age,ink)=>comet(ink,at,Math.min(age,64)));
    b.span(149,end,(age,ink)=>ink(526,x,y,1,0,.85*clip(age/3),1));
  });
  const volley=(t:number,vx:number,vy:number,c:number)=>{
    const o=boss(t),s=Math.hypot(vx,vy),steps=[];
    // The walls stand a ball's width outside the field
    let x=o.x,u=vx,left=230/vy;
    while(u&&left>0){const w=((u>0?207:-15)-x)/u;if(w>=left)break;steps.push({v:s,d:w,face:Math.atan2(vy,u)});x+=u*w;left-=w;u=-u}
    steps.push({v:s,face:Math.atan2(vy,u)});
    b.fire(t,o.x,o.y,Math.atan2(vy,vx),71,steps);
    for(const [px,py] of urns){
      let best=99,when=0,X=o.x,U=vx;
      for(let a=0;a<230/vy;a+=.5){X+=U*.5;if(X>207||X<-15)U=-U;const q=Math.hypot(X-px,o.y+vy*a-py);if(q<best){best=q;when=a}}
      if(best>33)continue;
      const wake=t+when+16.5+.4*best+(d?0:4);
      b.span(wake-5,wake+2,(age,ink)=>ink(c?501:507,px,py,1,0,clip(age/2),.8));
      const m=Math.floor(n+r());
      for(let j=0;j<m;j++)b.fire(wake,px,py,r.span(0,tau),190+c,r.span(lo,hi));
    }
  };
  volley(150,0,2.5,1);
  for(let t=296,i=0;t<end;t+=80,i++)volley(t,[2.05,-2.05,0][i%3],[2.1,2.1,2.5][i%3],i%3<2?0:1);
  // Chains of the spell before are still leaving, eleven of them, open towards the player
  for(let t=-60;t<=0;t+=2)for(let j=0;j<11;j++)b.fire(t,96,64,(97+34.5*j)*rad,191,4);
  return {visit:b.visit.bind(b),boss};
}

// 禁薬「蓬莱の薬」. Beams wander for two minutes through a honeycomb round the elixir.
// Its five doses: rings that gain a grain each time; a fan of rice and chains of hollow
// grains with an open side that wheels about; rings that turn back at the moon's rim
// while others break out; plain rings ever closer together; and at last dense slow
// rings with a growing crown of rice, until the glass is empty.
const spokes:[number,number][][][]=[
  [[[96,112],[96,56]],[[96,112],[96,168]]],
  [[[96,56],[48,28]],[[96,56],[144,28]],[[96,168],[48,196]],[[96,168],[144,196]]],
  [[[48,28],[0,56]],[[144,28],[192,56]],[[48,196],[0,168]],[[144,196],[192,168]]],
  [[[0,56],[0,112]],[[0,168],[0,112]],[[192,56],[192,112]],[[192,168],[192,112]]],
  [[[0,112],[48,84]],[[0,112],[48,140]],[[192,112],[144,84]],[[192,112],[144,140]]],
  [[[48,84],[96,112]],[[48,140],[96,112]],[[144,84],[96,112]],[[144,140],[96,112]]],
];
function elixir(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no),c={x:96,y:112},last=3595;
  // The light walks one side of the honeycomb in eight frames, in the last dose in sixteen
  for(let i=0,t=34.5;t<last;i++){
    const slow=i>=272,beat=slow?15.92:7.9,s=slow?1.9:1,stop=Math.min(21*s,last-t);
    for(const [p,q] of spokes[i%6]){
      const [x,y]=p,u=q[0]-x,v=q[1]-y;
      b.span(t,t+stop,(age,ink)=>{
        const w=clip(age/beat);
        ink(141,x,y,u,v,clip(age/2),age<3.5*s?.22:.24+.8*clip((age-3.5*s)/(3*s))*clip((18.5*s-age)/(2.5*s)));
        if(age<beat+4)for(let j=0;j<5;j++){const m=w-.09*j;if(m>0)ink(511,x+u*m,y+v*m,1,0,.8-.12*j,1)}
      });
      b.span(t+beat,t+beat+Math.min(21*s,last-t-beat),(age,ink)=>ink(501,q[0],q[1],1,0,clip(age/3)*clip((21*s-age)/3),1));
    }
    t+=beat;
  }
  // First dose
  const base=[1,6,12,12][d],soft=[.73,.92,1.12,1.33][d];
  for(let k=0,t=d?82.3:84.5;t<394;t+=10,k++){
    const n=Math.min(32,base+k),a=r.span(0,tau);
    // Every other grain keeps its hollow shape a little longer
    for(let j=0;j<n;j++){swap(t,a+j*tau/n,soft,17,191,21,396);swap(t-2.5,a+(j+.5)*tau/n,soft,29.5,191,21,396)}
  }
  /** Hollow until `turn` frames old, rice from then on */
  function swap(t:number,h:number,v:number,turn:number,first:number,then:number,stop=last,more:{v:number,a?:number,d?:number}[]=[{v}]){
    b.fire(t,c.x,c.y,h,first,v,1,3,Math.min(turn,stop-t));
    if(t+turn<stop){const p=polar(c,v*turn,h);b.fire(t+turn,p.x,p.y,h,then,more,1,0,stop-t-turn)}
  }
  // Second dose: the open side starts below and wheels a third of a degree each frame
  const hand=d>1?1:-1,open=(t:number)=>90+hand*.3*Math.max(0,t-515.3),width=[200,317,328.5,337.5][d];
  for(let t=[403.3,403.3,402.8,402.3][d];t<1394;t+=4)for(let j=0;j<16;j++)
    b.fire(t,c.x,c.y,(open(t)+180+width*(j/15-.5))*rad,20,5,1,3,1397-t);
  for(let t=[429.7,429.7,429.3,429][d];t<1390;t+=30)for(let j=0;j<=60;j++)
    b.fire(t,c.x,c.y,(open(t)+180+width*(j/60-.5))*rad,190,4,1,3,1397-t);
  // From the middle of it on three streams of darts hunt the player through the opening
  for(let t=996;t<1394;t+=2)for(const w of [-45,0,45])b.fire(t,c.x,c.y,(open(t)-hand*4+w)*rad,531,1.7,1.35,3,1397-t);
  // Third dose: two rings at once. Near the rim one is drawn back through the centre, the other bolts.
  const n3=[24,48,52,56][d],late=[0,-.2,-.5,-1][d];
  for(let k=0,t=1429.5+late;k<11;t+=29-k++){
    const p=r.span(0,tau),q=r.span(0,tau);
    for(let j=0;j<n3;j++){
      swap(t,p+j*tau/n3,1,48,190,20,last,[{v:1,a:-.056,d:17.8},{v:0,a:-.056,d:17.8},{v:-1}]);
      swap(t,q+j*tau/n3,1,48,190,20,last,[{v:.98,a:.044,d:80},{v:4.5}]);
    }
  }
  // Fourth dose
  const n4=[23,47,49,51][d];
  for(let k=0,t=1823+late;k<10;t+=40-3*k++){
    const p=r.span(0,tau);
    for(let j=0;j<n4;j++)swap(t,p+j*tau/n4,1,48,193,23);
  }
  // Last dose
  const crown=d?104:70,creep=d===3?.7:.5;
  for(let t=2188.8,gap=d===3?99.5:119.5;t<last;t+=gap,gap=Math.max(14.5,gap-5)){
    const p=r.span(0,tau);
    for(let j=0;j<crown;j++)b.fire(t,c.x,c.y,p+j*tau/crown,191,creep,1,3,last-t);
  }
  for(let k=0,t=2218.5;t<last;t+=20,k++){
    const n=Math.min([20,28,30,30][d],(d?6:1)+k),p=r.span(0,tau);
    for(let j=0;j<n;j++){
      swap(t,p+j*tau/n,.82,33,191,21);
      b.fire(t-2.5,c.x,c.y,p+(j+.5)*tau/n,191,.82,1,3,last-t);
    }
  }
  const boss=()=>({x:96,y:48});
  const aim=(f:number)=>{
    const l=lane(f);
    if(f<400||f>1420)return l;
    const w=ease((f-400)/50)*ease((1420-f)/24),p=polar(c,70,open(f)*rad);
    return {x:l.x+(p.x-l.x)*w,y:l.y+(p.y-l.y)*w};
  };
  return {visit:b.visit.bind(b),boss,cast:()=>[c],aim};
}

// 「天網蜘網捕蝶の法」. A thread runs towards the player and forks at every knot, eight times
// over. Each piece is a line across the whole field, a hairline first and a beam six
// knots later. Where a knot hung, two small balls part, one straight up and one down.
function web(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),every=120;
  const boss=hops([[96.5,62],[122.8,48.5],[92.5,45.5],[114.4,25.2],[84,31.7],[116,37.5],[93.3,57.4],[118,44]],88,every,24);
  const forks=[52.2,51,59.8,71.6,56.5,57.4,66.6];
  for(let k=0;every*k-4<end;k++){
    const t0=every*k-4,o=boss(t0),fork=forks[k%7]*rad,seen=new Set<string>();
    const grow=(p:Point,h:number,g:number)=>{
      const t=t0+7*g,q=polar(p,35,h),key=[Math.round(p.x),Math.round(p.y),g].join();
      b.span(t,t+88,(age,ink)=>{
        ink(141,p.x,p.y,330*cs(h),330*sn(h),clip(age/2)*clip((88-age)/3),age<41?.18:.2+.42*clip((age-41)/3)*clip((87-age)/8));
        if(age<9)for(let j=0;j<5;j++){const m=clip(age/7)-.13*j;if(m>0)ink(511,p.x+(q.x-p.x)*m,p.y+(q.y-p.y)*m,1,0,(.9-.14*j)*clip((9-age)/2),1)}
      });
      if(!seen.has(key)){
        seen.add(key);
        if(p.x>-12&&p.x<204&&p.y>-12&&p.y<236)b.span(t,t+88,(age,ink)=>ink(501,p.x,p.y,1,0,clip(age/2)*clip((88-age)/4),1));
        if(k&&g)for(const s of [1,-1])b.fire(t+48,p.x,p.y,s*tau/4,1,1);
      }
      if(g<7)for(const s of [1,-1])grow(q,h+s*fork,g+1);
    };
    grow(o,toward(o,lane(t0)),0);
  }
  return {visit:b.visit.bind(b),boss};
}

export const medicine:Table=[
  [[120,121,122,123],(no,d,end)=>jar(no,d,end)],
  [[124,125,126,127],(no,d,end)=>lineage(no,d,end)],
  [[128,129,130,131],(no,d,end)=>lifeGame(no,d,end)],
  [[132,133,134,135],(no,d,end)=>brain(no,d,end)],
  [[136,137,138,139],(no,d,end)=>apollo(no,d,end)],
  [[140,141,142,143],(no,d,end)=>burial(no,d,end)],
  [[144,145,146,147],(no,d,end)=>elixir(no,d,end)],
  [[210],(no,d,end)=>web(no,d,end)],
];

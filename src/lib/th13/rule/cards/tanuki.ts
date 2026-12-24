import {clip,cs,sn,tau,type Ink} from '../../../th08/rule/field.ts';
import {Barrage,dice,ease,lane,rad,roam,route,toward,type Point} from '../../../th10/shots.ts';
import type {Figure,Scene,Table} from './index.ts';

type Pen=CanvasRenderingContext2D;
/** Animals move their legs and wings and gain speed at a steady rate */
type Beast={t:number,x:number,y:number,a:number,id:number,v:number,g:number};
const bird=910,runner=(a:number)=>cs(a)>0?920:923,pose=[0,1,2,1];
function stampede(herd:Beast[],f:number,ink:Ink){
  for(const h of herd){
    const age=f-h.t;
    if(age<0||age>130)continue;
    const s=h.v*age+h.g*age*age/2,u=cs(h.a),v=sn(h.a);
    ink(h.id+pose[Math.floor(age/3.2)%4],h.x+s*u,h.y+s*v,u,v,1,1);
  }
}

// 壱番勝負「霊長化弾幕変化」. Every 210 frames sixteen pearls, later more, open to a ring of 70 units and
// turn into people. These walk off along the tangent, one ring to the left and the next to the
// right, and throw a seed at the player every 10 frames, each slower than the one before.
function people(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,20),x=96,y=80,roll=dice(no),first=[13.9,14.7,7.6];
  for(let g=0;g*210<end;g++){
    const t=g*210,n=16+(g>>1),turn=(g%2?1:-1)*tau/4,start=(first[g]??roll()*360/n)*rad;
    for(let i=0;i<n;i++){
      const a=start+i*tau/n,px=x+69.8*cs(a),py=y+69.8*sn(a),way=a+turn;
      b.fire(t,x,y,a,941,[{v:2.2,d:29},{v:2.2,a:-.4,d:5.5}],1,3,34);
      b.fire(t+33,px,py,a,951,[{v:.9,a:-.05,d:16},{v:.1}],.9,1,13).grow=age=>1-age/14;
      b.fire(t+33,px,py,way,901,[{v:0,d:5},{v:0,a:.05,d:20},{v:1}],1,1);
      for(let j=0;j<13;j++){
        const h=20+10*j,q=h<20?h*h/40:h-10,sx=px+q*cs(way),sy=py+q*sn(way),at=t+58+10*j;
        if(sx< -40||sx>232||sy< -60)break;
        b.fire(at,sx,sy,toward({x:sx,y:sy},lane(at)),930,3-.2*j,1,1);
      }
    }
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y})};
}

// 六番勝負「狸の化け学校」. A row of thirteen people, blue and red by turns, comes down every 90 frames
// at one unit a frame. Every 45 frames all of them throw a seed at the player.
function school(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,20);
  for(let r=0;r*90-6<end;r++)for(let i=0;i<13;i++){
    b.fire(r*90-5.9,16*i,0,tau/4,i%2?900:901,1);
    for(let j=0;j<5;j++){
      const p={x:16*i,y:33+45*j},t=r*90+27.1+45*j;
      b.fire(t,p.x,p.y,toward(p,lane(t)),930,2,1,1);
    }
  }
  const boss=route(roam(no,[[0,96,64],[130,110,57],[272,95,59],[413,81,54],[556,65,50],[700,75,61],[858,64,71]],143,end),36);
  return {visit:b.visit.bind(b),boss};
}

// 七番勝負「野生の離島」 and「ワイルドカーペット」. Flocks and packs run in from alternate sides and speed up
// at a steady rate. The heights follow the golden section, so that no row stays free. Birds come in
// slightly aslant. In OverDrive the pack enters from the other side together with the flock.
type Pack={t:number,n:number,gap:number,dog:boolean,left:boolean,y:number};
function wild(no:number,d:number,end:number):Scene{
  const over=d===5,period=over?285:290,roll=dice(no),packs:Pack[]=[];
  const starts=over?[112.5,113,185,149,85,87,163,125]:[197,12,195,97,84,211,169,72,148];
  for(let c=0,k=0;c*period<end;c++)for(const [at,dog,left] of
    (over?[[15.4,1,0],[13.5,0,1],[138.6,0,0],[171.9,1,1]]:[[10.3,0,1],[72.6,1,1],[140.1,0,0],[200.9,1,0]]) as number[][]){
    packs.push({t:at+c*period,n:dog?97:65,gap:over?(dog?1.25:2.5):1,dog:!!dog,left:!!left,y:starts[k++]??roll()*224});
  }
  const herd:Beast[]=[];
  for(const p of packs)for(let n=0;n<p.n;n++){
    const y=((p.y+n*138.43)%224),lean=(p.dog?roll.span(-3.5,3.5):roll.span(-15,15))*rad;
    herd.push({t:p.t+n*p.gap,x:p.left?-6:198,y:y+(p.dog?0:roll.span(-6,6)),a:p.left?lean:tau/2-lean,id:p.dog?(p.left?920:923):bird,v:0,g:.032});
  }
  return {visit:(f,ink)=>stampede(herd,f,ink),boss:route(roam(no,over?[[0,96,64],[150,108,73],[296,96,63],[450,82,58]]:[[0,96,64],[146,82,60],[288,88,74],[430,80,76],[576,88,64]],143,end),32)};
}

// 「マミゾウ化弾幕十変化」, survival. The real Mamizou floats off the top and red balls turn into copies of her,
// two at the sides, then four in the corners, then four more beside those.
// Sides: columns of pearls open up and down, become dogs one after the other and run across.
// Corners: five pearls each, spread round the player, become birds and dive at where the player is by then.
// Inner corners: every 30 frames a blue person walks down and a red one up. These copies close in at last.
const packs=[156.5,276.5,376.5,456.5,516.5,576.5,636.5,836.5,956.5,1056.5,1136.5,1196.5,1256.5,1486.5,1606.5,1706.5,1786.5,1866.5,1946.5,2026.5,2106.5,2186.5,2266.5];
const inner=(f:number)=>40+.098*Math.max(0,f-1725);
/** The player's place in the middle, weaving from side to side anew in each of the three parts */
const weave=(f:number):Point=>{
  const swing=(mid:number,wide:number,from:number)=>mid+wide*cs((f-from)*tau/175),two=ease((f-790)/40),three=ease((f-1405)/50);
  const x=swing(110,14,860)*(1-two)+swing(96,42,860)*two*(1-three)+swing(96,42-34*clip((f-1700)/500),1490)*three;
  return {x,y:98+4*sn(f*.02)};
};
function changes(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,90),herd:Beast[]=[],roll=dice(no),start=.16,gain=.0265,copies:[number,(f:number)=>Point][]=[];
  // Red balls carry the copies to their places
  const send=(t:number,x:number,y:number,to:(f:number)=>Point)=>{
    const p=to(t),far=Math.hypot(p.x-x,p.y-y),a=toward({x,y},p);
    b.fire(t,x,y,a,960,[{v:far/16,a:-far/512,d:32},{v:0}],1,2,33);
    b.fire(t+33,p.x,p.y,a,950,.1,1,1,14).grow=age=>1-age/20;
    copies.push([t+33,to]);
  };
  const corners=[[1,0],[0,0],[1,1],[0,1]];
  for(const s of [0,1])send(59.6,96,112,()=>({x:24+144*s,y:111}));
  for(const [s,low] of corners){
    send(746,24+144*s,112,()=>({x:24+144*s,y:24+176*low}));
    send(1396,24+144*s,112,f=>({x:s?192-inner(f):inner(f),y:24+176*low}));
  }
  const flash=(t:number,x:number,y:number)=>{b.fire(t,x,y,0,955,0,.95,0,4).grow=age=>1-.16*age};
  for(const t of packs)for(const s of [0,1]){
    flash(t-4.5,24+144*s,107);flash(t-4.5,24+144*s,117);
    for(const way of [-1,1])for(let j=13;j>=0;j--){
      const far=7.4+12.9*j,last=2.5+6.05*j,x=24+144*s,y=112+way*far;
      b.fire(t,x,112,way*tau/4,943,[{v:2*far/last,a:-2*far/last/last,d:last},{v:0}],1,1,last);
      if(j>8)continue;
      const a=(s?tau/2:0)+roll.span(-7.5,7.5)*rad;
      herd.push({t:t+last,x,y,a,id:runner(a),v:start,g:gain});
      b.fire(t+last+3,x,y,a+tau/2,953,.4,.85,1,9).grow=age=>1-age/12;
    }
  }
  for(let k=0;k<17;k++){
    const t=k<6?843.5+80*k:1468.5+80*(k-6);
    for(const [s,low] of corners){
      const p={x:24+144*s,y:24+176*low},aim=toward(p,weave(t));
      flash(t-3.5,p.x,p.y);
      for(let i=-2;i<=2;i++){
        const a=aim+20.3*i*rad,q={x:p.x+34.6*cs(a),y:p.y+34.6*sn(a)};
        b.fire(t,p.x,p.y,a,943,[{v:69.2/34,a:-69.2/34/34,d:34},{v:0}],1,1,35);
        herd.push({t:t+35,...q,a:toward(q,weave(t+35)),id:bird,v:start,g:gain});
        b.fire(t+38,q.x,q.y,a,953,.3,.85,1,9).grow=age=>1-age/12;
      }
    }
  }
  for(let t=1488;t<end;t+=30)for(const [s,low] of corners)for(const way of [-1,1])
    b.fire(t,s?192-inner(t):inner(t),25+174*low,way*tau/4,way>0?901:900,[{v:0,a:1/120,d:120},{v:1}],1,4);
  // She waits above the field: hidden() would take the copies away as well
  return {visit(f,ink){b.visit(f,ink);stampede(herd,f,ink)},boss:f=>({x:96,y:Math.max(-40,112-.055*Math.max(0,f-90)**2)}),aim:weave,
    cast:f=>copies.flatMap(([t,to]):Figure[]=>f<t?[]:[{...to(f),who:'mamizou',alpha:clip((f-t)/3),size:.87}])};
}

// 狢符「満月のポンポコリン」. The belly drum opens a ring of 56 lights that slows down at a radius of 108.5
// and turns thinner. The lights then leave along the tangents, every other one clockwise and 7.5 frames
// apart, and a frog stays at the place of each. Bubbles close round the frogs, which become seeds for
// the player. The drum beats faster as she loses health.
const beats=[[2,152.5],[4,117.5],[5,107.5],[7,87.5],[99,67.5]];
const drums=[[96,64],[84,59],[92.5,69.5],[80.5,66.5],[93,69],[107,67],[95,59],[109.5,61],[96,67],[83,69],[97,64.5],[84,69],[97.5,63.5],
  [83.5,59],[91,69],[105.5,67.5],[97,59],[109.5,67],[99,59],[112,61],[103.5,69],[89,66],[80.5,69],[93.5,62.5],[108.5,63.5],[98,69]];
function moon(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,20),under=new Barrage(end,20),roll=dice(no),times:number[]=[0],full=108.5,count=56;
  for(const [n,gap] of beats)for(let i=0;i<n&&times[times.length-1]<end+20;i++)times.push(times[times.length-1]+gap);
  const at=(k:number)=>drums[Math.min(k,drums.length-1)];
  const reach=(age:number)=>full*(1-(1-clip(age/104))**2),thick=(age:number)=>14-8*clip(age/100);
  const phases=times.map(()=>roll()*tau/count);
  times.forEach((t,k)=>{
    const [x,y]=at(k),shot=toward({x,y},lane(t));
    for(let i=0;i<count;i++){
      const a=phases[k]+i*tau/count,px=x+full*cs(a),py=y+full*sn(a),late=7.5*(i%2),way=(i+k)%2?-1:1;
      b.fire(t+97+late,px,py,a+way*tau/4,960,1.68,1,1);
      if(px< -8||px>200||py< -8||py>232)continue;
      under.fire(t+103+late,px,py,shot,990,0,1,5,103);
      b.fire(t+208+late,px,py,toward({x:px,y:py},lane(t+212+late)),930,[{v:0,d:4},{v:1.8}],1,6);
      under.fire(t+182+late,px,py,0,954,0,1.5,9,24).grow=age=>1-(age/24)**2;
    }
  });
  return {visit(f,ink){
    under.visit(f,ink);
    // All rims first, then the white cores with fillers between them
    times.forEach((t,k)=>{
      const age=f-t,[x,y]=at(k);
      if(age<=0||age>104.5)return;
      const r=reach(age),w=thick(age),show=clip(age/3);
      const light=(id:number,i:number,size:number)=>{
        const a=phases[k]+i*tau/count,u=cs(a),v=sn(a);
        ink(id,x+r*u,y+r*v,u,v,show,size);
      };
      for(let i=0;i<count;i++)light(970,i,(w+3.6)/16);
      for(let i=0;i<count;i++){light(980,i,w/13);light(980,i+.5,w/14)}
    });
    b.visit(f,ink);
  },boss(f){
    let k=0;
    while(k<times.length-1&&f>times[k+1]-15)k++;
    const [x,y]=at(k),[p,q]=at(k+1),s=k<times.length-1?ease((f-times[k+1]+42)/27):0;
    return {x:x+(p-x)*s,y:y+(q-y)*s};
  },front(ctx:Pen,f:number){
    // The light at the drum when it is struck
    times.forEach((t,k)=>{
      const age=f-t,[x,y]=at(k),show=clip((age+13)/3)*clip((22-age)/6);
      if(!show)return;
      const r=24+3*clip((age+9)/9),g=ctx.createRadialGradient(x,y,0,x,y,r+5);
      g.addColorStop(0,'#fff');g.addColorStop(r/(r+5),'#fff');g.addColorStop((r+1.6)/(r+5),'#ff9cf0c0');g.addColorStop(1,'#a040ff00');
      ctx.globalAlpha=show;ctx.fillStyle=g;ctx.fillRect(x-r-5,y-r-5,2*r+10,2*r+10);
    });
    ctx.globalAlpha=1;
  }};
}

export const tanuki:Table=[[[110],people],[[115],school],[[116,127],wild],[[118],changes],[[119],moon]];

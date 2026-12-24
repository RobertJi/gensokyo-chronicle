import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Card} from '../../th10/shots.ts';
import type {Sprites} from '../art.ts';
import type {Table} from '../engine.ts';

type Pen=CanvasRenderingContext2D;
const glare=(r:number,stops:(readonly [number,string])[])=>(g:Pen)=>{
  const s=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,c] of stops)s.addColorStop(at,c);
  g.fillStyle=s;g.beginPath();g.arc(0,0,r,0,tau);g.fill();
};
export const sprites:Sprites={
  // 340: yellow kunai, a leaf-shaped blade with a ring at the end of the grip
  340:{radius:1.5,half:6,draw:g=>{
    const blade=new Path2D('M3.7 0L1.4 1.75L-1.1 1.2L-1.3 .5H-2V-.5H-1.3L-1.1 -1.2L1.4 -1.75Z');
    g.lineWidth=1.1;g.strokeStyle='#4a4a10a0';g.stroke(blade);
    g.lineWidth=1.5;g.beginPath();g.arc(-2.9,0,1.15,0,tau);g.stroke();
    g.fillStyle='#f2ec5e';g.fill(blade);g.fillStyle='#fffde0';g.fill(new Path2D('M3 0L1.2 .95L-.8 .5V-.5L1.2 -.95Z'));
    g.lineWidth=.75;g.strokeStyle='#e6e08c';g.beginPath();g.arc(-2.9,0,1.15,0,tau);g.stroke();
  }},
  // 341: yellow light of the two familiars, 342: the small orb inside it
  341:{radius:0,turn:'none',draw:glare(15,[[0,'#fffff0'],[.5,'#fffbd0f0'],[.75,'#f6ee9ab0'],[1,'#e8dc7000']])},
  342:{radius:0,half:8,turn:'none',draw:glare(6,[[0,'#fff'],[.5,'#fffde0'],[.75,'#efe678'],[1,'#c8bc3000']])},
  // 343: head of a needle, 344: glare where a needle comes out of the wall
  343:{radius:2.6,half:8,turn:'none',draw:glare(4.1,[[0,'#fffff4'],[.55,'#fbf9c4'],[.78,'#ebe698'],[1,'#a8a24000']])},
  344:{radius:0,turn:'none',draw:glare(11,[[0,'#fff'],[.55,'#fffff0f8'],[.75,'#f2f0a8b0'],[1,'#d8d67000']])},
  // 345: mint star with dark points, 346: sun, 347: ring that closes before a burst
  345:{radius:3.2,half:8,turn:2.2,draw:g=>{
    const star=(r:number,inner:number)=>{
      g.beginPath();
      for(let k=0;k<10;k++){const a=-tau/4+tau*k/10,q=r*(k%2?inner:1);g.lineTo(q*cs(a),q*sn(a))}
      g.closePath();
    };
    star(6.6,.56);g.lineWidth=.7;g.strokeStyle='#5aa88a90';g.stroke();g.fillStyle='#cdeedd';g.fill();
    star(5.6,.56);g.fillStyle='#eafaf2';g.fill();
    const core=g.createRadialGradient(0,0,0,0,0,3.6);core.addColorStop(0,'#fff');core.addColorStop(1,'#ffffff00');
    g.fillStyle=core;g.beginPath();g.arc(0,0,3.6,0,tau);g.fill();
    g.fillStyle='#4fa585';
    for(let k=0;k<5;k++){const a=-tau/4+tau*k/5;g.beginPath();g.arc(5.7*cs(a),5.7*sn(a),.75,0,tau);g.fill()}
  }},
  346:{radius:29,half:72,turn:'none',draw:glare(71,[[0,'#fff'],[.5,'#fffffa'],[.56,'#fff4b0'],[.62,'#f0c848f0'],[.72,'#cf9a18a0'],[.86,'#96700c38'],[1,'#90680000']])},
  347:{radius:0,half:13,turn:'none',draw:g=>{g.lineWidth=2.2;g.strokeStyle='#8cff6c';g.beginPath();g.arc(0,0,10,0,tau);g.stroke()}},
  // 350–357: needles of 10 to 80 units, blunt behind the head and fine at the tail
  940:{radius:0,beam:'#ece890'},
};
for(let i=0;i<8;i++){
  const long=10*(i+1);
  sprites[350+i]={radius:0,half:long/2+2,draw:g=>{
    const shape=(w:number)=>{g.beginPath();g.moveTo(long/2,-w);g.lineTo(long/2,w);g.lineTo(-long/2,.1);g.lineTo(-long/2,-.1);g.closePath()};
    shape(2.7);g.fillStyle='#d8d27490';g.fill();shape(2.3);g.fillStyle='#f3efa4';g.fill();shape(1.8);g.fillStyle='#fffff0';g.fill();
  }};
}

// 狐符「フォックスワインダー」. Two lights keep on opposite sides of Tsukasa and throw
// rings of six times three kunai every five frames. For half of a round they stand
// still, then they swing round her ever faster while the rings turn the other way.
// Each round starts afresh, mirrored to the one before.
function winder(no:number,end:number):Card{
  const b=new Barrage(end),glow=new Barrage(end),r=dice(no*131),T=160,stops=[[0,96,63],[130,109.7,60.7],[292,122.7,66.8],[454,107.5,61]];
  const boss=route(roam(no,stops,T,end,[74,124,58,68],20),84);
  const swing=(s:number)=>64*(clip(s/145)**2.8);
  const light=(t:number,c:number,side:number)=>{
    const p=boss(t),q=32+swing(t-50-T*c),a=(c%2?180-q:q)*rad;
    return {x:p.x+side*36*cs(a),y:p.y-side*36*sn(a)};
  };
  for(let c=0;50+T*c<end;c++){
    const t0=50+T*c,from=[-1,1,-3][c]??r.span(-3,3);
    for(let k=0;k<30;k++)for(const side of [1,-1]){
      const t=t0+5*k,p=light(t,c,side),h=from+(c%2?-1:1)*swing(5*k);
      for(let j=0;j<18;j++)b.fire(t,p.x,p.y,(h+60*Math.floor(j/3)+10*(j%3-1))*rad,340,3.2,1,2);
    }
    for(const side of [1,-1])glow.span(t0-7,t0+150,(age,ink)=>{
      const p=light(t0-7+age,c,side),s=age-7,u=s<0?0:s%5;
      if(s<0)return ink(342,p.x,p.y,0,0,clip(age/6),1);
      ink(341,p.x,p.y,0,0,u<1?.7:clip(1.25-.33*(u-1)),u<1?.95:.95-.1*(u-1));
      ink(342,p.x,p.y,0,0,1,1);
    });
  }
  return {visit:(f,ink)=>{b.visit(f,ink);glow.visit(f,ink)},boss};
}

// 管狐「シリンダーフォックス」. Twelve long needles start slowly and speed up without
// end, with the player between two of them. At the wall each one comes out again as
// from a mirror, slow at first, and so five times before it leaves the field.
function cylinder(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*137),T=210,long=79;
  const stops=[[0,96,63.5],[124,84,55],[215,93,64],[334,80,54],[425,90,50]];
  const boss=route(roam(no,stops,100,end,[78,112,50,66]),20);
  const far=(s:number)=>s>0?1.6*s+.0695*s*s:0,when=(d:number)=>(Math.sqrt(2.56+.278*d)-1.6)/.139;
  for(let c=0,t0=44.3;t0<end;t0=44.3+T*++c){
    const p=boss(t0),aim=toward(p,lane(t0))+(15+(c?r.span(-4,4):-4))*rad;
    for(let j=0;j<12;j++){
      let x=p.x,y=p.y,a=aim+j*tau/12,t=t0;
      for(let n=0;n<6&&t<end;n++){
        const u=cs(a),v=sn(a),sx=(u>0?192-x:-x)/u,sy=(v>0?224-y:-y)/v,d=Math.min(sx,sy),at=t,ox=x,oy=y,bounce=n>0,stay=when(d+long);
        const last=n===5,reach=last?d+long+20:d;
        b.span(at,at+(last?when(d+long):stay),(age,ink)=>{
          const head=far(age),tail=Math.max(0,head-long),tip=Math.min(head,reach);
          if(bounce&&head<long)ink(344,ox,oy,0,0,clip(age/3)*clip((long-head)/12),1);
          // The core carries the hit, the drawing on top the shape. Whatever has yet
          // to come out of the wall lies outside the field.
          for(let i=0;i<3;i++){
            const lo=Math.max(tail,head-(i+1)*19),hi=Math.min(tip,head-i*19);
            if(hi>lo)ink(940,ox+u*lo,oy+v*lo,u*(hi-lo),v*(hi-lo),1,.6-.13*i);
          }
          const size=bounce?8:Math.max(1,Math.min(8,Math.round(head/10))),mid=head-5*size;
          ink(349+size,ox+u*mid,oy+v*mid,u,v,1,1);
          if(head<=reach)ink(343,ox+u*head,oy+v*head,0,0,1,1);
        });
        x+=u*d;y+=v*d;t+=when(d);
        if(sx<sy)a=Math.PI-a;else a=-a;
      }
    }
    b.span(t0-10,t0+16,(age,ink)=>ink(344,boss(t0-10+age).x,boss(t0-10+age).y,0,0,clip(age/8)*clip((26-age)/8),1.7));
  }
  return {visit:b.visit.bind(b),boss};
}

// 星狐「天狐龍星の舞」. Every eighty frames another sun comes down from the top, left
// and right in turn. Twice a second a green ring closes on its middle and twelve
// stars burst out there, one of them towards the player, ever faster at first.
function heaven(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*139),xs=[11,186,84,142,72,151,24],speed=1.508;
  const boss=route(roam(no,[[0,96,63],[130,108,55],[210,98,67],[290,101,72],[370,94,71]],80,end,[86,110,56,72],12),60);
  for(let k=0;35+80*k<end;k++){
    const t0=95+80*k,x=xs[k]??(k%2?r.span(116,186):r.span(8,86));
    const y=(t:number)=>21+speed*(t-t0);
    b.span(t0-62,t0+180,(age,ink)=>ink(346,x,y(t0-62+age),0,0,1,1));
    for(let j=0;j<10;j++){
      const at=t0+15.07*j,cy=y(at),t=at+5;
      b.span(at-1,at+7,(age,ink)=>ink(347,x,cy,0,0,clip(age/1.5)*clip((8-age)/2),Math.max(.6,1.75-.27*age)));
      b.ring(t,x,cy,12,toward({x,y:cy},lane(t)),345,[{v:.45,a:.0385,d:57.7},{v:2.67}]);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

export const table:Table=[[85,85,winder],[86,86,cylinder],[87,87,heaven]];

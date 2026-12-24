import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,lane,rad,route,toward,type Card} from '../../th10/shots.ts';
import type {Sprites} from '../art.ts';
import type {Table} from '../engine.ts';

// 山符「動天の雲間草」 and 山怪「驚愕の雲間草」. Seven arcs close into one even ring. On the
// way out every seed is pushed aside, and the direction of the push goes round
// once per arc, so the ring swells into six petals. All seeds brake alike, the
// slow ones at the notches drift back, and then a second push, once round per
// arc and measured from the line to the player, scatters the flower. From
// then on the seeds tire for two seconds.
const flowers=[
  {n:21,rings:1,turn:[[9.6,70],[63.1,284],[30.7,224],[54.4,133],[-6.7,98],[60.5,120],[.8,249]],
    seat:[[95.6,63.8],[105.7,64],[95.4,65.6],[84.9,66.8],[94.9,69],[85.8,63.5],[94,56.8]]},
  {n:60,rings:1,turn:[[27.5,168],[1.5,41],[3,344],[31.5,178],[50.5,45],[45.5,168],[29.5,308]],
    seat:[[96,63.8],[106.1,63.8],[95.7,64.8],[103.4,71.1],[110.8,63.9],[101.3,59.2],[111.4,61]]},
  {n:46,rings:2,turn:[[10,344],[43.5,81],[43,233],[21.5,177],[25.5,199],[43,127],[12.5,221]],
    seat:[[95.6,63.8],[86.6,69.1],[76.3,67.6],[86,70.1],[95.6,73.2],[85.3,70.7],[76,75.1]]},
  {n:56,rings:2,turn:[[10,335],[7.5,354],[31.5,255],[29.5,69],[28,331],[2,84],[9.5,195]],
    seat:[[95.9,63.8],[85.6,62],[75.4,59.8],[84.5,63.8],[92.2,56.9],[82.8,52],[92.8,54]]},
];
function flower(no:number,end:number):Card{
  const {n,rings,turn,seat}=flowers[no-21],b=new Barrage(end,8),r=dice(no*131);
  const boss=route(seat.map(([x,y],i)=>[i?i*120+9:0,x,y]),23);
  const v0=1.48,push=.034,bend=14.23,brake=.1213,halt=15.9,kick=.144,last=13.5,tire=.0155;
  for(let m=0;47.65+120*m<end;m++){
    const [from,first]=turn[m]??[r()*360,r()*360],t0=47.65+120*m,p=boss(t0+30),goal=lane(t0+47.5);
    for(let q=0;q<rings;q++)for(let k=0;k<n;k++)for(let j=0;j<7;j++){
      // The second ring starts nine frames later and turns together with the first.
      const out=17.35-9*q,h=(from+(j+k/n)*360/7)*rad,g=(first+360*k/n)*rad,gx=push*cs(g),gy=push*sn(g);
      const u=cs(h),w=sn(h),vx=u*v0+gx*bend,vy=w*v0+gy*bend,v=Math.hypot(vx,vy),far=v*halt-brake*halt*halt/2;
      const x=p.x+u*v0*(out+bend)+gx*bend*bend/2+vx/v*far,y=p.y+w*v0*(out+bend)+gy*bend*bend/2+vy/v*far;
      const s=toward({x,y},goal)+(first+171+180*(m%2)+360*(k/(n-1)-.5))*rad;
      const stop=v-brake*halt,ex=vx/v*stop+kick*last*cs(s),ey=vy/v*stop+kick*last*sn(s),e=Math.hypot(ex,ey),rest=Math.min(61,(e-.2)/tire);
      b.fire(t0+9*q,p.x,p.y,h,240,[{v:v0,d:out},{v:0,keep:true,g:[gx,gy],d:bend},{v,face:Math.atan2(vy,vx),a:-brake,d:halt},
        {v:0,keep:true,g:[kick*cs(s),kick*sn(s)],d:last},
        {v:e,face:Math.atan2(ey,ex),a:-tire,d:rest},{v:e-tire*rest}],.86,2);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 山符「妖光輝く薄雪草」 and 山怪「妖魔犇めく薄雪草」. Five lasers dart from the light above
// her, the widest gap between them always on the player. On the way their heads
// strew small lights to all sides. These brake within a second and a half and
// then creep on. Three volleys, a rest, three volleys. The harder versions add
// even rings of seeds that slow down as well.
const stars=[
  {gap:2,seat:[[95.7,64],[102.3,61.2],[95,58.8],[100.8,54.2],[94.9,58.8],[101.7,56],[107.3,60.2],[113.8,56.8],[108.3,51.8],[104.2,58],[111.3,56],[105.8,51]]},
  {gap:.9,seat:[[95.7,64],[88.3,62.2],[95.4,63.9],[102.6,63],[95.4,61],[89.2,65.1],[83.8,69.7],[87.3,76],[92.7,70.9],[86.7,74.9],[93.7,74.8],[88.3,69]]},
  {gap:.9,ring:80,beat:60,seat:[[95.7,64],[88.1,61.7],[94.8,64.7],[101.8,64.3],[108,60.8],[100.9,58],[93.8,58.3],[100.8,57.7],[93.3,59.6],[99.9,56.3],[106.2,59.8],[101,54.3]]},
  {gap:.9,ring:96,beat:45,seat:[[95.7,64],[102.1,60.1],[94.6,59.9],[100.6,63.8],[106.3,59],[112.8,62.2],[105.2,63.2],[97.8,61.8],[104.9,63.1],[111.3,65.2],[106.3,60.3],[99,62.5]]},
];
function star(no:number,end:number):Card{
  const {gap,seat,ring,beat}=stars[no-25] as {gap:number,seat:number[][],ring?:number,beat?:number},b=new Barrage(end,6),r=dice(no*137);
  const at=(i:number)=>51+235*Math.floor(i/3)+45*(i%3);
  const boss=route(seat.map(([x,y],i)=>[i?at(i-1)+34:0,x,y]),24);
  for(let i=0;at(i)<end;i++){
    const t=at(i),p=boss(t),x=p.x,y=p.y-20.4,aim=toward({x,y},lane(t))+36*rad;
    for(let j=0;j<5;j++){
      const a=aim+j*tau/5,u=cs(a),w=sn(a);
      b.span(t-2,t+110,(age,ink)=>{
        const f=age-2,head=Math.max(0,3*f+22),tail=Math.max(0,3*(f-37.5)),full=Math.min(head,tail+34);
        if(head>full)ink(920,x+u*full,y+w*full,u*(head-full),w*(head-full),1,.8);
        // The end thins out to a violet thread
        for(let k=0;k<8;k++){const s=tail+(full-tail)*k/8,l=(full-tail)/8+.15;ink(920,x+u*s,y+w*s,u*l,w*l,.5+.06*k,.14+.082*k)}
        for(let k=0;k<3;k++)ink(244,x+u*(head-6*k+1),y+w*(head-6*k+1),0,0,.75-.12*k,.75+.12*k);
      });
      for(let s=gap*.5;s<60;s+=gap){
        const q=3*s+2,px=x+u*q,py=y+w*q;
        if(px< -4||px>196||py< -4||py>228)break;
        const v=r.span(2.4,3.4);
        b.fire(t-1+s,px,py,r()*tau,242,[{v,a:(.4-v)/45,d:45},{v:.4}],1,4);
      }
    }
    b.span(t-13,t+36,(age,ink)=>ink(243,x,y,0,0,clip(age/5)*clip((49-age)/3),.8+.09*sn(age*1.9)));
  }
  if(ring&&beat)for(let t=149.6;t<end;t+=beat){
    const p=boss(t);
    b.ring(t,p.x,p.y,ring,toward(p,lane(t)),241,[{v:3.03,a:(.815-3.03)/50.5,d:50.5},{v:.815}],.86);
    b.span(t-9,t+7,(age,ink)=>ink(243,p.x,p.y,0,0,.9*clip(age/6)*clip((16-age)/5),.8));
  }
  return {visit:b.visit.bind(b),boss};
}

// 山花「殺戮の駒草」 and 山花「殺戮の山の女王」. Every fifteen frames a white orb leaves her,
// each 36° on from the last, and comes to rest 48 units out. A second later it
// fires thin lasers at the player, five frames apart, and then bursts into rings
// of 28. The next round runs the other way while she glides to a new place.
const queens=[
  {orbs:6,shots:4,v:3.05,rings:[3.05],seat:[[95.7,64],[66.4,67],[93,76],[64.4,68],[87.4,76],[61.5,75.7]]},
  {orbs:6,shots:6,v:4,rings:[3.05,2.03,.97],seat:[[95.8,64],[69.8,51.8],[98.7,56.4],[69.2,60.5],[98.1,59.8],[123,52]]},
  {orbs:9,shots:6,v:4,rings:[3.05,2.03,.97],seat:[[95.5,64],[74.3,76],[45.4,76],[73,65.4],[102.3,67]]},
  {orbs:11,shots:6,v:4,rings:[3.05,2.03,.97],seat:[[95.8,64],[122.8,52],[98,68],[69.3,58.4]]},
];
function queen(no:number,end:number):Card{
  const {orbs,shots,v,rings,seat}=queens[no-29],b=new Barrage(end,8),round=15*orbs+80;
  const boss=route(seat.map(([x,y],i)=>[i?64+round*i-20:0,x,y]),57);
  for(let c=0;64+round*c<end;c++)for(let i=0;i<orbs;i++){
    const t=64+round*c+15*i,p=boss(t),a=(c%2?180-36*i:36*i)*rad,x=p.x+48*cs(a),y=p.y+48*sn(a),fuse=62,burst=fuse+5*shots+5;
    for(let k=0;k<shots;k++){
      const from=t+fuse+5*k,h=toward({x,y},lane(from)),u=cs(h),w=sn(h);
      b.span(from,from+(270+60)/v,(age,ink)=>{
        const head=v*age+4,tail=Math.max(4,head-60);
        // Pointed at the back, drawn out to a thread at the front
        for(let q=0;q<12;q++){
          const s0=tail+(head-tail)*q/12,l=(head-tail)/12+.12,m=s0+l/2,back=tail>4?clip((m-tail)/24):1,front=clip((head-m)/17);
          ink(921,x+u*s0,y+w*s0,u*l,w*l,1,.8*Math.min(.16+.84*back,.2+.8*front));
        }
        ink(247,x+u*head,y+w*head,u,w,.85,1);
      });
    }
    b.span(t+fuse-4,t+burst+14,(age,ink)=>ink(246,x,y,0,0,clip(age/8)*clip((burst+18-fuse-age)/10),1+.05*sn(age*1.3)));
    b.span(t,t+burst+13,(age,ink)=>{
      const s=Math.min(age,60),r=1.6*s-1.6*s*s/120,last=clip((burst+13-age)/6);
      ink(245,p.x+r*cs(a),p.y+r*sn(a),0,0,clip((age+1)/4)*last,.6+.4*last);
    });
    for(const f of rings)b.ring(t+burst,x,y,28,0,249,[{v:f,a:(.6-f)/60,d:60},{v:.6}],.86);
    b.span(t+burst-3,t+burst+7,(age,ink)=>ink(248,x,y,0,0,.95*clip(age/3)*clip((10-age)/5),.55+.07*age));
  }
  return {visit:b.visit.bind(b),boss};
}

export const sprites:Sprites={
  // White seed with a rose rim
  240:{radius:1.5,half:6,draw(g){
    const seed=(l:number,w:number,c:string)=>{g.beginPath();g.moveTo(l,0);g.quadraticCurveTo(l*.1,-w*1.15,-l*.98,-w*.18);g.quadraticCurveTo(-l*1.06,0,-l*.98,w*.18);g.quadraticCurveTo(l*.1,w*1.15,l,0);g.fillStyle=c;g.fill()};
    seed(3.65,3.4,'#5a1a3090');seed(3.4,3.1,'#ff8d96');seed(2.85,2.4,'#fff');
  }},
  // The same seed with a straw-coloured rim
  241:{radius:1.5,half:6,draw(g){
    const seed=(l:number,w:number,c:string)=>{g.beginPath();g.ellipse(0,0,l,w,0,0,tau);g.fillStyle=c;g.fill()};
    seed(3.8,2.1,'#2a2a1090');seed(3.5,1.85,'#e6e2a0');seed(2.9,1.35,'#fffff4');
  }},
  // Small white light in a violet halo
  242:{radius:2.1,half:6,draw(g){
    const c=g.createRadialGradient(0,0,0,0,0,4.9);
    for(const [f,q] of [[0,'#fff'],[.42,'#fff'],[.52,'#d9ccff'],[.62,'#6a50f0d0'],[.8,'#3a22c070'],[1,'#2a10a000']] as const)c.addColorStop(f,q);
    g.fillStyle=c;g.beginPath();g.arc(0,0,4.9,0,tau);g.fill();
  }},
  // The seed of the bursts has a lilac rim
  249:{radius:1.5,half:6,draw(g){
    const seed=(l:number,w:number,c:string)=>{g.beginPath();g.ellipse(0,0,l,w,0,0,tau);g.fillStyle=c;g.fill()};
    seed(4,2.3,'#30103c80');seed(3.7,2.05,'#c68ade');seed(3,1.5,'#fff');
  }},
  // Glare over the crest, and the haze at the head of a laser
  243:{radius:0,half:18,light:true,draw(g){
    const c=g.createRadialGradient(0,0,0,0,0,17);
    for(const [f,q] of [[0,'#fff'],[.5,'#fff'],[.68,'#f3e2ffc0'],[1,'#b58aff00']] as const)c.addColorStop(f,q);
    g.fillStyle=c;g.beginPath();g.arc(0,0,17,0,tau);g.fill();
  }},
  244:{radius:0,half:10,light:true,draw(g){
    const c=g.createRadialGradient(0,0,0,0,0,9);
    for(const [f,q] of [[0,'#ffffffe0'],[.4,'#f4eaffa0'],[1,'#d8c0ff00']] as const)c.addColorStop(f,q);
    g.fillStyle=c;g.beginPath();g.arc(0,0,9,0,tau);g.fill();
  }},
  // White orb, its red aura, the spark at a laser's tip and the flash of the burst
  245:{radius:4.6,half:8,draw(g){
    const c=g.createRadialGradient(0,0,0,0,0,6.2);
    for(const [f,q] of [[0,'#fff'],[.8,'#fff'],[.88,'#f3dcdc'],[.94,'#7a4048c0'],[1,'#3a101800']] as const)c.addColorStop(f,q);
    g.fillStyle=c;g.beginPath();g.arc(0,0,6.2,0,tau);g.fill();
  }},
  246:{radius:0,half:14,draw(g){
    const c=g.createRadialGradient(0,0,4,0,0,12);
    for(const [f,q] of [[0,'#ff3a58'],[.3,'#ff2c4ee0'],[.65,'#e0183c60'],[1,'#c0102c00']] as const)c.addColorStop(f,q);
    g.fillStyle=c;g.beginPath();g.arc(0,0,12,0,tau);g.fill();
  }},
  247:{radius:0,half:5,light:true,draw(g){
    const c=g.createRadialGradient(0,0,0,0,0,3.4);
    for(const [f,q] of [[0,'#fff'],[.35,'#ffd0dc'],[.6,'#ff5c86a0'],[1,'#ff305000']] as const)c.addColorStop(f,q);
    g.fillStyle=c;g.beginPath();g.arc(0,0,3.4,0,tau);g.fill();
  }},
  248:{radius:0,half:18,light:true,draw(g){
    const c=g.createRadialGradient(0,0,0,0,0,16);
    for(const [f,q] of [[0,'#e6b8ff'],[.6,'#d890f0c0'],[1,'#ff408000']] as const)c.addColorStop(f,q);
    g.fillStyle=c;g.beginPath();g.arc(0,0,16,0,tau);g.fill();
  }},
  920:{radius:0,beam:'#9a70ff'},
  921:{radius:0,beam:'#ff9db2'},
};
export const table:Table=[[21,24,flower],[25,28,star],[29,32,queen]];

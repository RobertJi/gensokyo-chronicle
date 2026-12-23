import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,ease,lane,rad,route,toward,type Point} from '../../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

const home={x:96.4,y:64.2};
type Pen=CanvasRenderingContext2D;
// The wings of fire, 108 across and rising above her head: a glowing outer edge, a fan of
// openwork with rows of slits along every quill, two pierced discs a side and three tail feathers
let plumage:HTMLCanvasElement|undefined;
function wings(ctx:Pen,x:number,y:number,alpha=.92){
  if(!plumage){
    plumage=document.createElement('canvas');plumage.width=600;plumage.height=520;
    const g=plumage.getContext('2d')!;g.translate(300,228);g.scale(4,4);
    const blob=(px:number,py:number,r:number,c:string,a:string)=>{const q=g.createRadialGradient(px,py,0,px,py,r);q.addColorStop(0,c+a);q.addColorStop(.55,c+a);q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(px-r,py-r,2*r,2*r)};
    blob(0,17,19,'#140204','d0');
    for(const t of [-1,0,1]){
      g.save();g.translate(1+t*12,24);g.rotate(-t*.24);
      const f=g.createLinearGradient(0,-2,0,29);f.addColorStop(0,'#2c0a0a');f.addColorStop(.35,'#7c3024');f.addColorStop(.8,'#a8483a');f.addColorStop(1,'#a8483a70');
      g.fillStyle=f;g.fill(new Path2D('M-1.2 0Q-7 12 -4.6 24Q-1 31 0 29.5Q1 31 4.6 24Q7 12 1.2 0Z'));
      g.strokeStyle='#d0705860';g.lineWidth=.5;for(const k of [-2.6,0,2.6]){g.beginPath();g.moveTo(k*.3,4);g.quadraticCurveTo(k*1.5,14,k,26);g.stroke()}
      g.restore();
    }
    for(const m of [-1,1]){
      g.save();g.scale(m,1);
      // Only the blurred shadow of this outline is seen, it is the glow of the outer edge
      g.save();g.shadowColor='#fb2c18';g.shadowBlur=30;g.shadowOffsetX=m*2000;g.fillStyle='#000';
      const edge=new Path2D('M29 -24L41 -34L48 -50L56 -46L56 -20L52 -3L43 5L30 3L17 0Z');
      g.translate(-500,0);g.fill(edge);g.fill(edge);g.restore();
      // The fan: its upper edge is a bowl, the outer quills end in separate fingers
      const top=(q:number)=>[52*q,-16-7*q*q-19*q**5],low=(q:number)=>[42*q,13-7*q-6*q*q];
      const cloth=g.createLinearGradient(0,0,52,-14);cloth.addColorStop(0,'#93402f');cloth.addColorStop(.5,'#b94a2f');cloth.addColorStop(1,'#ee4c2a90');
      g.fillStyle=cloth;g.beginPath();g.moveTo(0,-16);
      for(let q=0;q<=.78;q+=.05){const [a,b]=top(q);g.lineTo(a,b)}
      for(const [ax,ay,bx,by] of [[51,-46,44,-28],[55,-40,46,-22],[57,-31,47,-15],[56,-21,46,-8],[53,-11,43,-1]]){g.lineTo(ax,ay);g.lineTo(bx,by)}
      for(let q=1;q>=0;q-=.1){const [a,b]=low(q);g.lineTo(a,b)}
      g.closePath();g.fill();
      g.lineCap='round';
      // Four rows of dark slits run below the upper edge, each slit pointing away from the root
      for(let row=0;row<4;row++)for(let k=1;k<20;k++){
        const q=k/20.5,[a,c]=top(q),x=a*(1-.045*row),y=c+4+5.6*row*(1-.25*q),h=Math.atan2(y-22,x+3),l=(1.9-.15*row)*(1+.8*q);
        if(y>low(q)[1]-2)continue;
        g.strokeStyle='#2a0a08'+(q>.8?'90':'e0');g.lineWidth=1.05-.1*row;
        g.beginPath();g.moveTo(x-l*Math.cos(h),y-l*Math.sin(h));g.lineTo(x+l*Math.cos(h),y+l*Math.sin(h));g.stroke();
      }
      g.strokeStyle='#ff9a6a70';g.lineWidth=.5;
      for(const [ax,ay] of [[50,-44],[54,-38.5],[56,-30],[55,-20.5],[52,-11]]){g.beginPath();g.moveTo(ax*.62,ay*.55-4);g.lineTo(ax,ay);g.stroke()}
      g.strokeStyle='#d8603c';g.lineWidth=1.3;g.beginPath();g.moveTo(0,-16);for(let q=0;q<=.84;q+=.04){const [a,b]=top(q);g.lineTo(a,b)}g.stroke();
      for(const [cx,cy,r,c] of [[28.5,17,9,'#a8452f'],[46,2,5.6,'#f0563a'],[15,11,5,'#7a2c20']] as const){
        g.fillStyle=c+'d8';g.beginPath();g.arc(cx,cy,r,0,tau);g.fill();
        g.fillStyle='#200808a8';for(let k=0;k<6;k++){const a=k*tau/6+.3;g.beginPath();g.ellipse(cx+.62*r*Math.cos(a),cy+.62*r*Math.sin(a),.25*r,.15*r,a,0,tau);g.fill()}
        g.strokeStyle='#e0745890';g.lineWidth=.6;g.beginPath();g.arc(cx,cy,r-.4,0,tau);g.stroke();
      }
      g.restore();
    }
  }
  ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(plumage,x-75,y-57,150,130);ctx.restore();
}
const winged=(boss:(f:number)=>Point)=>(ctx:Pen,f:number)=>{const p=boss(f);wings(ctx,p.x,p.y)};
/** A flash of soft light that swells while a volley is made ready */
function flash(b:Barrage,s:number,e:number,x:number,y:number,size:number,id=80){
  b.span(s,e,(age,ink)=>ink(id,x,y,0,0,.75*clip(age/4)*clip((e-s-age)/6),size*(.6+.4*clip(age/6))));
}
/** Where a flight at speed v leaves the screen by more than `out` */
const gone=(x:number,y:number,out:number)=>x< -out||x>192+out||y< -out||y>224+out;

// 時効「月のいはかさの呪い」. Eight rays of rice turn slowly while four rays of blue
// kunai turn the other way. Kunai that have not strayed too far when their time
// is up come back as orange ones, aimed at the player and very slow.
function iwakasa(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end);
  for(let k=0;;k++){
    const t=-11.07+5.014*k;
    if(t>end)break;
    b.ring(t,home.x,home.y,8,(-.6-2.526*k)*rad,13,2,1.05);
  }
  for(let k=0;;k++){
    const t=-3.68+7.4924*k,v=2.894,flight=62.8;
    if(t>end)break;
    for(let j=0;j<4;j++){
      const a=(-21+7.14*k)*rad+j*tau/4,x=home.x+v*flight*cs(a),y=home.y+v*flight*sn(a);
      b.fire(t,home.x,home.y,a,31,v,1.15);
      if(!gone(x,y,32))b.fire(t+flight,x,y,toward({x,y},lane(t+flight)),38,.585,1.15);
    }
  }
  b.span(-20,end,(_age,ink)=>ink(81,home.x,home.y,0,0,.55,1.2));
  const boss=()=>home;
  return {visit:b.visit.bind(b),boss,back:winged(boss)};
}

// 不死「火の鳥 -鳳翼天翔-」. A ring of 32 seeds and a bird of fireballs that gathers
// speed towards the player. Every ball of the bird leaves grains behind, which lie
// still for some four seconds and then follow the bird. After two single shots
// come five rings and five birds in a fan.
const plume=[[7.5,-1],[14,-5],[21.5,-8.5],[17,-13.5],[28,-12.5],[22.7,-19.5],[28.5,-25],[23.3,-29],[34,-30.5],[28.3,-35.5]];
const bird=[[0,-12.5],[0,12],[0,19.5],...plume,...plume.map(([x,y])=>[-x,y])];
/** One bird of fire. Offsets are across and along its heading. */
function phoenixShot(b:Barrage,t:number,o:Point,a:number,id:number,start:number,v0:number,acc:number,head=true){
  const u=cs(a),v=sn(a);
  const at=(p:number[],age:number)=>{const l=start+v0*age+acc*age*age/2+p[1];return {x:o.x+l*u-p[0]*v,y:o.y+l*v+p[0]*u}};
  for(const p of bird){const q=at(p,5);b.fire(t+5,q.x,q.y,a,id,[{v:v0+acc*5,a:acc}],1,6)}
  if(head){const q=at([0,0],5);b.fire(t+5,q.x,q.y,a,640,[{v:v0+acc*5,a:acc}],1,6)}
  return at;
}
function wingsOfFire(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(196),period=255.2;
  const stops=[[0,96.5,64.4]];
  const shoot=(t:number,o:Point,a:number)=>{
    const at=phoenixShot(b,t,o,a,60,-6.35,.4,.0722);
    for(const p of [[0,0],...bird])for(let age=6+8*r();age<92;age+=r.span(8,12)){
      const q=at(p,age);
      if(gone(q.x,q.y,2)||t+age<0)continue;
      const rest=t+r.span(118,146)-t-age,h=a+r.span(-14,14)*rad;
      b.fire(t+age,q.x+r.span(-1.5,1.5),q.y+r.span(-1.5,1.5),a,10,[{v:0,d:Math.max(12,rest)},{v:0,a:.05,d:44,face:h},{v:2.2}],1.05);
    }
  };
  const ring=(t:number,o:Point)=>b.ring(t,o.x,o.y,32,r()*tau,620,2.5);
  for(let c=0;c*period<end;c++){
    const s=c*period,m=c%2?-1:1;
    const first={x:c?98.6:96.5,y:c?51.2:64.4},second=c?{x:125.5,y:37.6}:{x:68.8,y:53.9},third=c?{x:99.6,y:52.8}:{x:98.6,y:51.1};
    if(c)stops.push([s+12,first.x,first.y]);
    stops.push([s+66,second.x,second.y],[s+140,third.x,third.y]);
    for(const [t,o] of [[s+16.4,first],[s+86.7,second]] as [number,Point][]){
      flash(b,t-9,t+8,o.x,o.y,2.1);flash(b,t-9,t+8,o.x-22,o.y-18,1.3);flash(b,t-9,t+8,o.x+24,o.y-12,1.3);
      ring(t,o);shoot(t,o,toward(o,lane(t)));
    }
    const aim=toward(third,lane(s+157));
    for(let k=0;k<5;k++)ring(s+147.8+4.95*k,third);
    [-45,0,45,67.5,90].forEach((q,k)=>shoot(s+157+5*k,third,aim+m*q*rad));
    for(const [x,y,q] of [[0,0,3],[-24,-16,2.6],[-18,24,2.4],[24,8,2.6],[14,-22,2.2]])flash(b,s+136+Math.abs(x)/3,s+186,third.x+x,third.y+y,q);
  }
  const boss=route(stops,34);
  return {visit:b.visit.bind(b),boss,back:winged(boss)};
}

// 藤原「滅罪寺院傷」. From the boss two servants walk to the sides. Every seven frames
// each fires a talisman straight up and one straight down. At the edge the
// talismans turn purple and come back at four sevenths of the speed.
function templeScar(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),starts=[[-6.9,91.5],[83.3,130],[175.6,164],[267.75,134],[358,156],[449.75,126],[541,156]];
  const r=dice(1971);
  while(starts[starts.length-1][0]<end){const [t,x]=starts[starts.length-1];starts.push([t+91.2,x>120?r.span(62,110):r.span(104,150)])}
  for(const [s,c] of starts)for(let k=0;k<28;k++)for(const side of [-1,1]){
    const t=s+7*k,x=c+side*7*k;
    if(x< -5||x>197)continue;
    for(const up of [-1,1]){
      const go=(up>0?224-64:64)/3.5;
      b.fire(t,x,64,up*tau/4,231,3.5,1,3,go);
      b.fire(t+go,x,up>0?224:0,-up*tau/4,234,2,1,0);
    }
    b.span(t-7,t,(age,ink)=>ink(81,x-side*(7-age),64,0,0,.35,.5));
  }
  const boss=route([[-20,91.5,64],...starts.map(([t,x])=>[t+(t<0?20:-6),x,64])],44);
  return {visit:b.visit.bind(b),boss,back:winged(boss)};
}

// 不死「徐福時空」. Four servants draw a swastika of talismans, each running four
// straight stretches of growing length that start fast and die away. After a
// second the talismans sink (blue) or rise (orange) and vanish. The next cross
// starts half a period later and is mirrored. Rings open downwards leave the
// boss, and a slow aimed line comes through the opening.
function xuFu(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),o={x:96.4,y:96};
  const laid:number[][]=[],lengths=[40.5,81,121.5,162],dirs=[[0,-1],[1,0],[0,1],[-1,0]],v0=6.15;
  {let from=0,x=0,y=0,t=0;
    lengths.forEach((l,i)=>{
      const span=2*l/v0;
      for(;t<from+span;t+=1.95){const u=(t-from)/span,q=l*(1-(1-u)**2);laid.push([t,x+dirs[i][0]*q,y+dirs[i][1]*q])}
      x+=dirs[i][0]*l;y+=dirs[i][1]*l;from+=span;
    });}
  for(let w=0;w*50.03-13.98<end;w++){
    const s=w*50.03-13.98,sign=w%2?-1:1;
    for(const [dt,dx,dy] of laid)for(let q=0;q<4;q++){
      const c=[1,0,-1,0][q],n=[0,1,0,-1][q],x=o.x+dx*sign*c-dy*n,y=o.y+dx*sign*n+dy*c,t=s+dt;
      if(x< -8||x>200||y< -8||y>232)continue;
      b.fire(t,x,y,sign*tau/4,sign>0?231:230,[{v:0,d:33},{v:0,a:.0394}],1.1,5,68);
      const yo=y+sign*.0394*35*35/2;
      b.span(t+66,t+76,(age,ink)=>ink(sign>0?121:120,x,yo+sign*age*1.4,0,0,1-age/10,1.1+.05*age));
    }
  }
  for(let k=0;70.3+29.92*k<end;k++)for(let a=22.6;a<337.5;a+=360/88)b.fire(70.3+29.92*k,o.x,o.y,(90+a)*rad,18,1.59,1);
  for(let t=75;t<end;t+=10)b.fire(t,o.x,o.y,toward(o,lane(t)),18,.83,1.1);
  const boss=()=>o;
  return {visit:b.visit.bind(b),boss,back:winged(()=>({x:o.x,y:88}))};
}

// 滅罪「正直者の死」. Four servants spray eight rays each, one grain a frame, and
// sway with a period of twelve frames, so that every ray stands as a wave. The
// boss adds fans of hollow grains and, every five seconds, a beam that sweeps
// across the opening left for the player, first one way and then the other.
function honestDeath(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),mid=96.4;
  for(const [dx,y,a0,phase,v,t0] of [[47.6,56.5,-32,0,6.43,1.4],[31.6,80.2,-28.4,1.2,6.55,.63]])
    for(let k=0;t0+k<end;k++){
      const t=t0+k,sway=-2.8*sn(tau*t/12+phase)+1.6*sn(t/140);
      for(let j=0;j<8;j++){
        const a=(a0+sway+30*j)*rad;
        b.fire(t,mid-dx,y,a,11,v,1);b.fire(t,mid+dx,y,tau/2-a,11,v,1);
      }
    }
  const o={x:mid,y:63};
  for(let k=0;30+5.02*k<end;k++){
    const t=30+5.02*k,c=89.5+2.2*sn(k*.64);
    for(let j=-7;j<=7;j++)b.fire(t,o.x,o.y,(c+5.6*j)*rad,190,2.45,.95);
  }
  for(let k=0;74+145*k<end;k++)b.span(74+145*k,154+145*k,(age,ink)=>{
    const a=k%2?1.9-.0152*age:1.315+.0148*age,w=age<14?.18:.75*clip((age-12)/6)*clip((80-age)/8);
    ink(142,o.x,o.y,270*cs(a),270*sn(a),age<14?.5:.95,w);
  });
  const boss=()=>o;
  return {visit:b.visit.bind(b),boss,back:winged(boss)};
}

// 虚人「ウー」. Three servants run side by side and gather speed, dropping three
// grains at every step. The grains rest for a while and then drift apart, each
// its own way. One round has a run down, one run outwards and five while the
// boss crosses the field, their direction turning from up to outwards.
function wu(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(200),period=369.5,stops:number[][]=[[0,96.4,62]];
  const run=(s:number,x:number,y:number,a:number,id:number)=>{
    for(const w of [-25.2,0,25.2])for(let g=0;g<62;g+=3.3){
      const l=.087*g*g,px=x+l*cs(a)-w*sn(a),py=y+l*sn(a)+w*cs(a);
      if(gone(px,py,8))break;
      const h=r()*tau;
      for(let j=0;j<3;j++)b.fire(s+g,px+r.span(-.8,.8),py+r.span(-.8,.8),h+j*tau/3+r.span(-.5,.5),id,[{v:0,d:r.span(42,50)},{v:0,a:.06,d:20},{v:1.2}],1.05);
    }
    b.span(s-6,s+44,(age,ink)=>{for(const w of [-25.2,0,25.2]){const l=.087*Math.max(0,age-6)**2;ink(81,x+l*cs(a)-w*sn(a),y+l*sn(a)+w*cs(a),0,0,.4*clip(age/6),.5)}});
  };
  for(let c=0;c*period<end;c++){
    const s=c*period-2,m=c%2?-1:1,x=(v:number)=>96.4+m*(v-96.4),a=(q:number)=>(m>0?q:180-q)*rad;
    run(s,96.4,67,tau/4,10);
    run(s+72,x(162),65,a(0),14);
    [[150,125,60,247,10],[168,103,62,232,10],[186,84,62,216,14],[206,66,62,201,11],[226,36,63,180,12]].forEach(([t,px,py,q,id])=>run(s+t,x(px),py,a(q),id));
    stops.push([s+38,96.4,60],[s+74,x(162),60],[s+134,x(160),60],[s+226,x(32),62],[s+300,x(32),62],[s+366,96.4,62]);
  }
  const boss=route(stops,92);
  return {visit:b.visit.bind(b),boss,back:winged(boss)};
}

// 不滅「フェニックスの尾」. Every 88 frames five pairs of servants circle the boss. One pair
// flies off over the shoulders, one closes in on her, three run below her to the
// other side and then drift away. They keep dropping fireballs in twos, one that
// rises and one that sinks, ever faster. A great ball comes with each wave,
// aimed at the player.
function phoenixTail(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(2011),o={x:96.4,y:64};
  // Angle below the horizontal and distance from the boss, g frames into the wave
  const paths:[number,number,(g:number)=>[number,number]][]=[
    [22,64,g=>[-15+.72*(g-34),54+1.85*(g-34)]],
    [20,66,g=>[-10+2.3*(g-26),46-.2*(g-26)]],
    [22,104,g=>[32+1.66*(g-34),g<50?56+.9*(g-34):70-.15*(g-50)+1.3*Math.max(0,g-64)]],
    [22,98,g=>[g<58?51+2.4*(g-34):109+1.6*(g-58),64+.2*(g-34)+1.25*Math.max(0,g-58)]],
    [26,104,g=>[14+1.66*(g-34),g<56?52+.8*(g-34):69.6+1.3*Math.max(0,g-72)]],
  ];
  for(let w=0;w*88-34<end;w++){
    const s=w*88-34;
    paths.forEach(([from,to,path],j)=>{
      for(const m of [-1,1]){
        const at=(g:number):Point=>{const [a,l]=path(g);return {x:o.x+m*l*cs(a*rad),y:o.y+l*sn(a*rad)}};
        for(let g=from+j;g<to;g+=4.9){
          for(const h of [-1,1]){
            const p=at(g+r.span(-1.5,1.5)),x=p.x+r.span(-6,6),y=p.y+r.span(-5,5),acc=.006+.05*r()**1.4;
            if(gone(x,y,4))continue;
            b.fire(s+g,x,y,h*tau/4,y>78?67:60,[{v:0,d:r.span(0,14)},{v:0,a:acc,d:1.7/acc},{v:1.7}],1.12);
          }
        }
        b.span(s+from-10,s+to,(age,ink)=>{const p=at(age+from-10);ink(651,p.x,p.y,0,0,.32*clip(age/8),.85)});
      }
    });
    if(s>-40)b.fire(s+92,o.x,o.y+2,toward(o,lane(s+92)),640,1,1.05);
  }
  const boss=()=>o;
  return {visit:b.visit.bind(b),boss,back:winged(boss)};
}

/** A magic circle that bursts at frame t: rays of nested balls, then small shrapnel */
function eruption(b:Barrage,seed:number,t:number,x:number,y:number,rays=10,from=t-60,origin?:Point){
  const r=dice(seed),turn=r()*tau;
  if(origin)b.span(from,t-6,(age,ink)=>{
    const q=ease(age/50);
    ink(81,origin.x+(x-origin.x)*q,origin.y+(y-origin.y)*q,0,0,.8*clip(age/8),1.7-.7*q);
    if(age>30)ink(651,x,y,0,0,clip((age-34)/12),1);
  });
  b.span(t-6,t+4,(age,ink)=>{ink(86,x,y,0,0,1,1.1+.12*age)});
  b.span(t+4,t+26,(age,ink)=>ink(651,x,y,0,0,clip((22-age)/14),1-.02*age));
  for(let j=0;j<rays;j++){
    const a=turn+j*tau/rays;
    for(let k=0;k<3;k++){
      const h=a+r.span(-.16,.16),n=2;
      const v=5-.3*k,q=14;
      b.fire(t,x,y,h,640,[{v,a:-.32,d:q}],1.55-.35*k,3,q);
      const px=x+(v*q-.16*q*q)*cs(h),py=y+(v*q-.16*q*q)*sn(h);
      for(let i=0;i<n;i++){
        const g=h+r.span(-2.2,2.2),w=r.span(1,2.9);
        b.fire(t+q,px,py,g,0,[{v:w,a:-.05,d:18}],1,2,18).grow=age=>1-.75*clip((age-12)/6);
      }
    }
  }
}

// 蓬莱「凱風快晴 -フジヤマヴォルケイノ-」. With a ring of 24 balls goes a light that settles
// where the player was and erupts two seconds later. Three rings a second apart,
// six in quick succession, then thirteen fast rings of forty. Between the rings
// the boss pours out three streams of scales, nine at a time.
function fujiyama(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),period=428,stops:number[][]=[[-10,96.4,64]];
  const shot=(t:number,x:number,y:number,blob=true)=>{
    b.ring(t,x,y,24,(12+t*3.1%15)*rad,0,1,1);
    const p=lane(t);
    if(blob)eruption(b,Math.round(t)+700,t+60,p.x,p.y,10,t,{x,y});
  };
  b.ring(-34.25,96.4,64,24,11.7*rad,0,1,1);eruption(b,1,22,98,89);
  for(let c=0;c*period<end+60;c++){
    const s=c*period;
    shot(s+86.2,63.8,48.7);shot(s+116.3,97.5,35.8);shot(s+146.4,97.5,35.9);
    [[237,134,40],[247.3,127,37],[257.5,113,33],[267.6,104,30],[277.5,100,27],[287.5,99.3,28]].forEach(([t,x,y])=>shot(s+t,x,y));
    const place=(t:number)=>({x:98-64*ease((t-352)/58),y:27+10*ease((t-352)/30)-3*ease((t-385)/25)});
    for(let k=0;k<13;k++){const t=s+347.3+10.02*k,p=place(t-s);b.ring(t,p.x,p.y,40,(2.3*k%9)*rad,0,2,1)}
    shot(s+376.5,68,42);
    stops.push([s+82,64,48.7],[s+114,97.5,35.8],[s+206,99,36],[s+234,134,39],[s+288,99,28],[s+344,99,27],[s+408,34,34],[s+476,34,34],[s+508,67,46]);
  }
  const boss=route(stops,56);
  for(let c=0;c*period<end;c++)for(const [from,groups] of [[57,10],[212,10],[484,0]])for(let g=0;g<groups;g++){
    const s=c*period+from+12.62*g;
    for(let i=0;i<9;i++){
      const t=s+1.036*i,p=boss(t),q={x:p.x,y:p.y+4},a=toward({x:boss(s).x,y:boss(s).y+4},lane(s));
      for(let j=-1;j<=1;j++)b.fire(t,q.x,q.y,a+5.73*j*rad,130,[{v:5,a:.195,d:5.2},{v:6.02}],1.1);
    }
  }
  return {visit:b.visit.bind(b),boss,back:winged(boss)};
}

// 「パゼストバイフェニックス」. The bird has taken hold of the player, so its wings follow
// the player and Mokou herself is out of sight. Servants are left behind at both
// wing tips. In the first part each comes apart into slow balls after two
// seconds, in the second it becomes a star of scales, in the third it erupts,
// and at the end it does both. Outrunning them is the way through.
const flightPath=[[-1,47,200],[60,48,200],[80,48,162],[95,47,95],[107,48,75],[125,48,39],[143,50,14],[185,100,14],[215,147,18],[233,173,42],[251,175,77],[287,164,145],[323,148,203],[341,138,209],[360,104,210],[400,28,204],[440,14,144],[467,13,115],[485,25,98],[522,50,50],[540,57,44],[594,58,36],[612,90,44],[635,122,72],[655,136,108],[670,138,130],[700,114,165],[735,76,172],[760,50,150],[790,52,117],[830,92,94],[864,136,104],[900,141,150],[918,120,164],[954,69,159],[990,45,124],[1008,50,103],[1026,65,89],[1062,111,75],[1098,148,104],[1116,148,127],[1152,118,162],[1188,70,163],[1224,48,130],[1242,56,111],[1270,88,96],[1300,140,128],[1316,150,170],[1330,144,191],[1348,115,206],[1365,73,204],[1386,49,152],[1400,42,110],[1415,48,52],[1443,83,10],[1465,125,20],[1486,148,68],[1505,158,130],[1526,143,197],[1543,90,205],[1558,49,160],[1588,49,47],[1605,60,16],[1618,85,12],[1635,120,14],[1650,145,34],[1667,146,92],[1683,144,150],[1700,130,200],[1725,60,204],[1750,20,120],[1775,30,30],[1800,80,16],[1835,125,18],[1865,143,40],[1875,143,57],[1905,143,117],[1935,143,172],[1965,120,199],[1995,62,197],[2025,49,163],[2055,49,108],[2085,49,61],[2115,85,16],[2145,130,16],[2175,143,58],[2205,143,110],[2245,143,165]];
function follow(points:number[][]){
  return (f:number):Point=>{
    let i=1;
    while(i<points.length-1&&points[i][0]<f)i++;
    const [s,x,y]=points[i-1],[e,u,v]=points[i],q=clip((f-s)/(e-s));
    return {x:x+(u-x)*q,y:y+(v-y)*q};
  };
}
function possessed(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(203),way=follow(flightPath),span=43.5;
  const aim=(f:number)=>{let x=0,y=0;for(let k=-3;k<=3;k++){const p=way(f+4*k);x+=p.x/7;y+=p.y/7}return {x,y}};
  const pair=(t:number,then:(x:number,y:number,side:number)=>void)=>{const p=aim(t);then(p.x-span,p.y,0);then(p.x+span,p.y,1)};
  const servant=(s:number,e:number,x:number,y:number,hot:boolean)=>b.span(s,e,(age,ink)=>{
    if(!hot)return ink(651,x,y,0,0,.42*clip(age/8),.8);
    ink(86,x,y,0,0,clip(age/10),.75);if(age>8)ink(651,x,y,0,0,.5,.7);
  });
  const burst=(t:number,x:number,y:number,n:number,clear=1e9)=>{
    for(let j=0;j<n;j++)b.fire(t,x,y,r()*tau,4,r.span(.3,1.35),.72,3,clear-t);
  };
  for(const t of [58,59,60])pair(t,(x,y)=>{servant(t,t+62,x,y,true);burst(t+62+r()*3,x,y,8,592)});
  for(let t=118;t<548;t+=8.3)pair(t,(x,y)=>{servant(t,t+66,x,y,false);burst(t+66,x,y,8,592)});
  for(let t=598,k=0;t<1196;t+=5,k++)pair(t,(x,y,side)=>{
    servant(t,t+62,x,y,false);
    b.span(t+58,t+66,(age,ink)=>ink(81,x,y,0,0,.9*clip(age/2)*clip((8-age)/3),.55));
    // All that is left of a part goes when the next one begins
    for(const v of [1,1.45,1.9])for(let j=0;j<5;j++)b.fire(t+62,x,y,(side?1:-1)*k*2.6*rad+.3+j*tau/5,131,[{v:2.6,a:(v-2.6)/16,d:16},{v}],1,3,1258-t-62);
  });
  let n=0;
  for(const t of [1330,1390,1446,1499,1541,1583,1615,1647,1675,1692,1708,1727,1743])pair(t-60,(x,y)=>{servant(t-60,t-5,x,y,true);eruption(b,2030+n++,t,x,y,8)});
  for(let t=1845;t<end-6;t+=30)pair(t-60,(x,y)=>{servant(t-60,t-5,x,y,true);eruption(b,2060+n++,t,x,y,8);burst(t,x,y,16)});
  return {visit:b.visit.bind(b),boss:aim,aim,hidden:()=>true,back:(ctx,f)=>{const p=aim(f-3);wings(ctx,p.x,p.y+10,.92*clip((f-40)/30))}};
}

// 「蓬莱人形」. A red and a blue doll walk round the edge of the field at opposite
// corners. Behind them they leave a chain of balls, and each ball sets off for
// the player after a while. Every 37 pixels a ball stays and creeps inwards.
// Later the boss adds rings of 32 grains and in the end long columns of scales.
function dolls(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end);
  // Times at which the blue doll turns the corners, clockwise from the bottom left
  const turns=[-70,22,108,235,320,388,450,535,605];
  while(turns[turns.length-1]<end+80){const [d,q]=turns.length%4===1?[78,0]:turns.length%4===2?[62,0]:turns.length%4===3?[82,0]:[68,0];turns.push(turns[turns.length-1]+d+q)}
  const corners=[[1.5,224],[1.5,2],[190.5,2],[190.5,222]];
  for(let e=0;e<turns.length-1;e++){
    const [x,y]=corners[e%4],[u,v]=corners[(e+1)%4],long=Math.hypot(u-x,v-y),s=turns[e],pace=long/(turns[e+1]-s);
    for(const m of [0,1]){
      const at=(l:number)=>{const q=l/long,px=x+(u-x)*q,py=y+(v-y)*q;return m?{x:192-px,y:224-py}:{x:px,y:py}},id=m?0:1;
      for(let l=2;l<long*.84;l+=4.9){
        const t=s+l/pace,p=at(l),go=t+44;
        if(t>end)break;
        b.fire(t,p.x,p.y,0,id,.0001,.92,3,44);
        b.fire(go,p.x,p.y,toward(p,lane(go)),id,[{v:1.95,a:-.009,d:60},{v:1.4}],.92,0);
      }
      for(let l=18+(Math.floor(e/4)*13.7+m*6)%37.3-(e<4?0:18);l<long;l+=37.3){
        const p=at(l),h=toward(p,{x:96,y:112})+(m-.5)*.5;
        // The first round is already standing when the card opens
        b.fire(s+l/pace,p.x,p.y,h,id,[{v:.0001,d:20},{v:.04}],1.2,6);
      }
      b.span(s,turns[e+1],(age,ink)=>{const p=at(age*pace);ink(m?80:81,p.x,p.y,0,0,.5,.9)});
    }
  }
  for(let k=0;485.5+20.15*k<end;k++)b.ring(485.5+20.15*k,home.x,home.y,32,(-1+2.45*k)*rad,25,1.97,.95);
  for(let k=0;938+42*k<end;k++){
    const s=938+42*k,a=toward(home,lane(s));
    for(let i=0;i<16;i++)for(const j of [-1,0,1])b.fire(s+1.7*i,home.x,home.y,a+2*j*rad,130,2.1,.95);
  }
  const boss=()=>home;
  return {visit:b.visit.bind(b),boss,back:winged(boss)};
}

// 「インペリシャブルシューティング」. A ring opens to a given radius and stands still. Sixty
// frames after its launch the grains fly outwards, the further from a few fixed
// points the faster, 16 grains to a point, so that the ring becomes a star. After
// 64 frames they stop short and fall back just as they came, close the ring and
// leave at full speed, nested rings all together. One ring, two, three round the centre, five that climb the
// sides, two sets of five nested rings. Then five times six curved arms from the
// corners of a pentagon, which close to rings and turn into stars themselves.
type Star={id:number,x:number,y:number,r:number,teeth:number,on:number,fold:number,off?:number,angle?:number,v?:number,size?:number};
const push=.0228;
const swell=(d:number)=>d<0?0:d<64?push*d*d:Math.max(0,push*(4096-(d-64)**2));
const leave=(d:number)=>d<0?0:2.9*d+.025*d*d;
function star(b:Barrage,w:Star){
  const v=w.v??3.5,angle=w.angle??0,n=16*w.teeth,off=w.off??w.fold+127;
  b.span(w.on,off+75,(age,ink)=>{
    const d=w.on+age-w.fold,out=swell(d),base=Math.min(w.r,v*age)+leave(w.on+age-off);
    for(let j=0;j<n;j++){
      const a=angle+j*tau/n,h=2*Math.abs((j/16+.5)%1-.5),r=base+out*h,u=cs(a),s=sn(a),x=w.x+r*u,y=w.y+r*s;
      if(x> -6&&x<198&&y> -6&&y<230)ink(w.id,x,y,u,s,clip(age/3),w.size??1);
    }
  });
}
/** The rings of 56 at the end open into a cross with four rounded arms */
function cross(b:Barrage,id:number,x:number,y:number,rest:number,on:number,off:number,angle:number,reach:number){
  b.span(on,off+80,(age,ink)=>{
    const f=on+age,d=Math.max(0,f<2192?f-2112:2272-f),l=Math.max(0,f-off);
    const base=Math.min(rest,1.2*age)+1.9*l*clip(.3+l/9),out=reach*(1-Math.exp(-((d/30)**2)));
    for(let j=0;j<56;j++){
      const a=angle+j*tau/56,h=2*Math.abs((j/14+.5)%1-.5),r=base+out*h**1.9,u=cs(a),s=sn(a);
      if(!gone(x+r*u,y+r*s,6))ink(id,x+r*u,y+r*s,u,s,clip(age/3),1);
    }
  });
}
function imperishable(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),x=96.4,y=96.25,r=dice(205);
  star(b,{id:11,x,y,r:79.5,teeth:10,on:43.6,fold:104.4});
  star(b,{id:11,x:95.8,y:99.9,r:79,teeth:10,on:268.5,fold:329,off:487,angle:7.9*rad});
  star(b,{id:18,x:91,y:95.9,r:47.4,teeth:10,on:299,v:3,fold:359.5,off:487,angle:25.7*rad});
  for(const [k,px,py,id,a] of [[0,66.6,126.3,18,8.6],[1,126.6,126.3,17,24.4],[2,96.6,66.3,11,38.3]])
    star(b,{id,x:px,y:py,r:63.4,teeth:7,on:512+15.5*k,v:3.2,fold:575.5+15*k,off:733,angle:a*rad});
  for(const [on,px,py,id,a] of [[763,32.7,192,18,3.5],[829,161,160.2,11,5],[896,32.8,128.2,18,5.6],[963,161,96.3,11,9.8],[1029,32.8,64.2,18,-.8]])
    star(b,{id,x:px,y:py,r:43,teeth:10,on,v:2.7,fold:on+59,angle:a*rad});
  for(let i=0;i<5;i++)star(b,{id:[11,17,11,17,18][i],x:96.8,y,r:48+11.8*i,teeth:9,on:1277-6.2*i,v:3.3,fold:1310-5*i,off:1437,angle:(9-4.5*i)*rad});
  for(let i=0;i<5;i++)star(b,{id:[18,17,18,17,11][i],x:96.8,y,r:48+11.8*i,teeth:9,on:1493-7.7*i,v:3.3,fold:1522-5*i,off:1650,angle:(8.1+4.5*i)*rad});
  // Between frames 1694 and 1755 the footage stands still
  [[1667.9,90,1,1766.3,1915],[1682,-54,-1,1780,1928],[1755,162,-1,1794.2,1935],[1768,18,1,1808,1941],[1780,-126,-1,1819.3,1949]].forEach(([on,corner,dir,fold,off])=>{
    const cx=x+15.6*cs(corner*rad),cy=y+15.6*sn(corner*rad);
    const clock=(f:number)=>on<1694&&f>1694?Math.max(1694,f-61):f;
    b.span(on,off+75,(age,ink)=>{
      const f=on+age,g=clock(f)-on,d=f-fold,out=swell(d),away=leave(f-off);
      if(g<14&&on+g<1768)ink(83,cx,cy,0,0,.8*clip(g/3)*clip((14-g)/5),.75);
      for(let k=0;k<16;k++){
        const t=g-.5*k;
        if(t<=0)break;
        const l=80*(1-(1-clip(t/30.5))**2)+out*2*Math.abs(k/16-.5)+away;
        for(let j=0;j<6;j++){
          const a=(30+dir*3.75*k+60*j)*rad,u=cs(a),v=sn(a),px=cx+l*u,py=cy+l*v;
          if(!gone(px,py,6))ink(13,px,py,u,v,clip(t/2),1.1);
        }
      }
    });
  });
  for(let k=0;k<64;k++)for(let j=0;j<5;j++){
    const t=1984+.62*k,a=(-k*5.2)*rad+j*tau/5,d=Math.max(4,2024-t);
    b.fire(t,x,y,a,131,[{v:2.5,d},{v:.62,d:88},{v:.24,turn:r.span(-.6,.6)}],1);
  }
  for(let i=0;i<7;i++)cross(b,130,x,y,9+3.1*i,2052+7*i,2316-6*i,45*rad+(i%2)*3.2*rad,48+9*i);
  for(let k=0;k<30;k++)b.ring(2282+2*k,x,y,7,-k*11*rad,130,1.95,1);
  const boss=()=>({x,y});
  return {visit:b.visit.bind(b),boss,back:ctx=>wings(ctx,x,y-14,.45)};
}

// 「フェニックス再誕」. Rings of 24 darts, one every 2.4 frames, and under them a flock
// of birds with a great ball for a head. Two bursts of five birds go after the
// player. Then the birds leave in all directions, turning now one way and now
// the other, while the darts change from red to purple and blue.
function rebirth(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),period=340,stops=[[-1,96.4,64]];
  for(let c=0;c*period<end;c++){
    const s=c*period,m=c%2?-1:1,A={x:96.4,y:64},B={x:c%2?116:68,y:c%2?62:56},C={x:97,y:53};
    const rings=(t:number,n:number,o:Point,id:(k:number)=>number)=>{for(let k=0;k<n;k++)b.ring(t+2.36*k,o.x,o.y,24,(10+t*7+8.03*k)*rad,id(k),3.24,1.05)};
    const shot=(t:number,o:Point,a:number)=>{
      phoenixShot(b,t,o,a,60,6,.9,.27);
      b.fire(t+3,o.x+27*cs(a),o.y+27*sn(a),a,70,[{v:1.7,a:.27}],1,5);
    };
    const red=()=>630;
    rings(s+7.9,13,A,red);rings(s+82,13,B,red);
    rings(s+161.2,46,C,k=>k<16?630:k<31?634:631);
    const down=toward(A,lane(s+6)),next=toward(B,lane(s+80));
    for(let k=0;k<5;k++){shot(s+17.5+5.3*k,A,down);shot(s+92+5.3*k,B,next)}
    for(let k=0;k<8;k++)shot(s+169+5.6*k,C,(m>0?-50+42*k:230-42*k)*rad);
    for(let k=0;k<8;k++)shot(s+210+5.7*k,C,(m>0?170-45*k:10+45*k)*rad);
    for(let k=0;k<5;k++)shot(s+250.5+5.3*k,C,(m>0?42+46*k:138-46*k)*rad);
    for(const [t,e,o] of [[s+2,s+40,A],[s+76,s+116,B],[s+157,s+274,C]] as [number,number,Point][])
      for(const [x,y,q] of [[0,0,.8],[-20,-18,2.1],[20,-18,2.1]])flash(b,t,e,o.x+x,o.y+y,q);
    if(c)stops.push([s-26,96.4,64]);
    stops.push([s+80,B.x,B.y],[s+160,97,53],[s+310,96.4,64]);
  }
  const boss=route(stops,40);
  return {visit:b.visit.bind(b),boss,back:winged(boss)};
}

export const phoenix:Table=[[[195],iwakasa],[[196],wingsOfFire],[[197],templeScar],[[198],xuFu],[[199],honestDeath],[[200],wu],[[201],phoenixTail],[[202],fujiyama],
  [[203],possessed],[[204],dolls],[[205],imperishable],[[212],rebirth]];

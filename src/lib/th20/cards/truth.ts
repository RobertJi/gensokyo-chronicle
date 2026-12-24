import {clip,cs,sn,tau} from '../../th08/rule/field.ts';
import {Barrage,dice,lane,rad,route,toward} from '../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

type Pen=CanvasRenderingContext2D;
function lamp(ctx:Pen,x:number,y:number,r:number,stops:[number,string][],alpha=1){
  if(r<=0||alpha<=0)return;
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  for(const [at,c] of stops)g.addColorStop(at,c);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=clip(alpha);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();ctx.restore();
}

// 真実「レプティリアンインテリジェンス」. Every 175 frames bubbles run out from Nina along six rays that leave
// the player in the middle of a gap, one more every ten frames and 30 units further. A bubble
// shrinks to nothing and opens into a ring of eight scales, turned by chance. Each scale waits for
// a time of its own, up to four seconds, then gathers speed to 2 the way from its ring to the player.
const dens=[[96,63.8],[110.5,62.3],[100.2,72.7],[114.2,68.8],[98,65]];
function reptilian(no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),roll=dice(no*97),boss=route(dens.map(([x,y],k)=>[k?17+175*k:-99,x,y]),28);
  for(let s=17;s<end;s+=175){
    const o=boss(s),axis=toward(o,lane(s))+30*rad;
    for(let r=0;r<240;r+=30)for(let j=0;j<6;j++){
      const a=axis+j*tau/6,x=o.x+r*cs(a),y=o.y+r*sn(a),t=s+r/3,turn=roll()*tau/8;
      if(x< -8||x>200||y< -8||y>232)continue;
      b.span(t,t+30,(age,ink)=>ink(853,x,y,1,0,clip(age/9)*(.45+.55*clip((26-age)/10)),1.76*(1-age/30)));
      b.span(t+30,t+38,(age,ink)=>ink(856,x,y,1,0,clip((age+1)/3),Math.max(.45,1.5-.34*age)));
      for(let i=0;i<8;i++){
        const h=turn+i*tau/8,wait=roll.span(8,126),go=t+43+wait;
        b.fire(t+35,x+2*cs(h),y+2*sn(h),h,803,[{v:1.25,a:-.15625,d:8},{v:0,d:wait},{v:0,a:1/15,d:30,face:toward({x,y},lane(go))},{v:2}],1,4);
      }
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 真実「フラットアーサー」. Rice at speed 2 comes straight in from all four sides. On each side the place it
// comes from runs along the edge, 7.5 units every 6.5 frames, clockwise round the field. A new run
// starts every 96 frames, give or take seven, and after three runs the sense of rotation changes.
// Per run: when and how far along the edge the first grain enters, left, top, right, bottom.
const runs=[
  [[23.2,3.4],[21.7,4.8],[18.4,8],[25.2,3.9]],
  [[120.8,7.5],[115.3,5.9],[129.1,9.1],[117.3,5.1]],
  [[213.2,4.9],[213.2,7.4],[218.6,9.5],[211.6,4.4]],
  [[306,5.1],[314.9,2.6],[311.2,.9],[313.3,1.5]],
  [[409.8,1.4],[411.8,3.4],[399.8,1],[403.2,5.6]],
  [[501,.6],[501.2,6.6],[510.3,7.6],[493.6,3]],
  [[596.2,6.4],[590.9,1.9],[607,7.6],[594.6,2]],
];
function flat(no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),roll=dice(no*41);
  for(let k=0;18+96*k<end;k++)for(let side=0;side<4;side++){
    const [t0,p0]=runs[k]?.[side]??[18+96*k+roll.span(-7,7)+4,roll.span(0,7.5)],back=Math.floor(k/3)%2===1,long=side%2?192:224;
    for(let n=0;p0+7.5*n<long;n++){
      const p=p0+7.5*n,t=t0+6.5*n-3,q=(side===0||side===3)!==back?long-p:p;
      if(side===0)b.fire(t,-6,q,0,811,2,1,0);
      else if(side===1)b.fire(t,q,-6,tau/4,811,2,1,0);
      else if(side===2)b.fire(t,198,q,tau/2,811,2,1,0);
      else b.fire(t,q,230,-tau/4,811,2,1,0);
    }
  }
  return {visit:b.visit.bind(b),boss:route([[-99,96,64],[115,111,59],[209,98,66],[305,107,76],[401,114,65],[497,104,65],[593,114,56],[689,98,62],[785,108,68]],26)};
}

// 真実「アーティフィシャルディザスター」. Two fires at the bottom throw up red flames for 81 frames that fall back,
// then two at the sides below the top throw violet ones down that rise again. One flame a frame
// from each fire, at a speed of 4.7 to 5.5 and leaning in by ten degrees with some spread.
const pull=.064,blaze=81;
const fires=(k:number)=>k%2?{id:824,t:158+298.5*(k>>1),x:[0,192],y:24,up:false,spread:11}:{id:820,t:20+300.5*(k>>1),x:[16,176],y:224,up:true,spread:14};
function disaster(no:number,_d:number,end:number):Scene{
  // Violet flames rise from far below the field, so they are kept a long way out
  const b=new Barrage(end,60),roll=dice(no*53);
  for(let k=0;fires(k).t<end;k++){
    const q=fires(k);
    for(let n=0;n<blaze;n++)q.x.forEach((x,side)=>{
      const lean=((side?100:80)+roll.span(-q.spread,q.spread))*rad;
      b.fire(q.t+n+roll()*.5,x,q.y,q.up?-lean:lean,q.id,[{v:roll.span(4.7,5.5),g:[0,q.up?pull:-pull]}],1,2);
    });
  }
  return {visit:b.visit.bind(b),boss:route([[-99,96,64],[185,111,58],[335,101,69],[437,111,63],[485,112,60],[635,98,62],[785,108,66]],28),back(ctx,f){
    for(let k=0;fires(k).t<end;k++){
      const q=fires(k),u=f-q.t;
      if(u> -6&&u<blaze+8)for(const x of q.x)lamp(ctx,x,q.y,20,q.up?[[0,'#ff5a30c0'],[.5,'#d8301870'],[1,'#c0201000']]:[[0,'#b040ffc0'],[.5,'#8020d070'],[1,'#6010b000']],clip((u+6)/8)*clip((blaze+8-u)/8));
    }
  }};
}

// 真実「ニューワールドオーダー」. Ten lasers turn round Nina clockwise by 2° a frame, ten short ones the other
// way by 1.2°. Every four frames she lets one scale go, each turned 137.5° from the last. She comes
// down on the player, stays, draws back to the middle and stays, 250 frames for the whole round.
const visits=[[111,118,144],[211,114.5,100],[361,88.5,143.5],[461,95,100],[611,118,144],[711,88.4,99.8],[861,112,144]];
function order(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),first=18;
  // The middle of each move, which takes 92 frames
  const boss=(f:number)=>{
    let x=96,y=64;
    for(const [t,p,q] of visits){const u=clip((f-t+46)/92),s=u*u*u*(10-15*u+6*u*u);x+=(p-x)*s;y+=(q-y)*s}
    return {x,y};
  };
  const wheels=[{near:32,far:108,wide:3.6,turn:(f:number)=>2*f-41.9},{near:6,far:49,wide:3.1,turn:(f:number)=>13-1.2*f}];
  const girth=(f:number)=>.12+.88*clip((f-first-3)/20);
  b.span(first+2,end,(age,ink)=>{
    const f=first+2+age,p=boss(f),w=girth(f);
    for(const {near,far,turn} of wheels)for(let j=0;j<10;j++){
      const a=(turn(f)+36*j)*rad,c=cs(a),s=sn(a),l=far-near-8;
      ink(145,p.x+near*c,p.y+near*s,l*c,l*s,1,.6*w);
    }
  });
  for(let n=4;1.4+4*n<end;n++){const t=1.4+4*n,p=boss(t);b.fire(t,p.x,p.y,(38.4+137.5*n)*rad,805,2)}
  return {visit:b.visit.bind(b),boss,front(ctx,f){
    if(f<first)return;
    const p=boss(f),w=girth(f);
    ctx.save();ctx.translate(p.x,p.y);
    for(const {near,far,wide,turn} of wheels){
      const long=far-near;
      for(let j=0;j<10;j++){
        ctx.save();ctx.rotate((turn(f)+36*j)*rad);ctx.translate(near,0);
        // Rim, dark groove and white heart, all drawn out to a point
        for(const [h,l,c] of [[1,long,'#e0e83ce8'],[.72,long*.93,'#fffbd8'],[.5,long*.62,'#b39a38a0'],[.26,long*.56,'#fff']] as const){
          const k=h*wide*w;
          ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,-k);ctx.lineTo(l*.45,-k*.92);ctx.quadraticCurveTo(l*.8,-k*.6,l,0);ctx.quadraticCurveTo(l*.8,k*.6,l*.45,k*.92);ctx.lineTo(0,k);ctx.fill();
        }
        ctx.restore();
      }
    }
    ctx.restore();
    for(let j=0;j<10;j++){const a=(wheels[0].turn(f)+36*j)*rad;lamp(ctx,p.x+33*cs(a),p.y+33*sn(a),7.5,[[0,'#fff'],[.5,'#fffdf0'],[.75,'#ffe8b8a0'],[1,'#ffd08000']],clip((f-first)/4))}
    lamp(ctx,p.x,p.y,20,[[0,'#fffef060'],[.4,'#fffef080'],[.7,'#fffef0f0'],[.88,'#fff4c8a0'],[1,'#ffe89000']],clip((f-first)/4));
  }};
}

// 真実「タルタリアンラプソディ」. A gun turns clockwise by 10° a shot, a shot every .45 frames, each at speed 1.
// It fires for 160 frames, 15 longer each time, and rests for two seconds in between. Petals that get
// four units out of the field come back in over the opposite edge with the same heading, and from
// then on they fall as pale drops: from the sides in long bows, along the lower edge in low hops.
const bursts=[[18.8,57,96,47.8],[296.3,85,99.9,49.4],[598.4,288,103.6,51.4]];
function tartarian(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end,40),edge=4;
  bursts.forEach(([start,first,x,y],k)=>{
    for(let n=0;.45*n<160+15*k;n++){
      const t=start+.45*n,a=(first+10*n)*rad,c=cs(a),s=sn(a);
      if(t>end)break;
      const side=(c>0?192+edge-x:x+edge)/Math.abs(c),level=(s>0?224+edge-y:y+edge)/Math.abs(s),run=Math.min(side,level);
      b.fire(t,x,y,a,835,1,1,3,run);
      const p=x+run*c,q=y+run*s,wide=Math.sign(c)*(192+2*edge),high=Math.sign(s)*(224+2*edge);
      b.fire(t+run,side<level?p-wide:p,side<level?q:q-high,a,842,[{v:1,g:[0,.02]}],1,0);
    }
  });
  return {visit:b.visit.bind(b),boss:route(bursts.map(([t,,x,y],k)=>[k?t:-99,x,y]),60),back(ctx,f){
    bursts.forEach(([start,,x,y],k)=>{const u=f-start;lamp(ctx,x,y,12,[[0,'#fff6b0'],[.6,'#e8d060a0'],[1,'#c0a02000']],.6*clip(u/6)*clip((162+15*k-u)/8))});
  }};
}

export const truth:Table=[[[107],reptilian],[[108],flat],[[109],disaster],[[110],order],[[111],tartarian]];

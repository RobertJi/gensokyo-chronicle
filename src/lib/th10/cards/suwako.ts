import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,route,roam,toward,type Card} from '../shots.ts';

const home={x:96,y:64};
/** A needle of light that keeps its length and may glance off walls */
function needle(b:Barrage,t:number,x:number,y:number,a:number,v:number,long:number,id:number,bounces=0,size=1){
  const path:[number,number,number][]=[[x,y,0]];
  let u=cs(a),w=sn(a),px=x,py=y,d=0;
  for(let k=0;k<=bounces;k++){
    const sx=(u>0?192-px:-px)/(u||1e-9),sy=(w>0?224-py:-py)/(w||1e-9),far=k===bounces?Math.min(sx,sy)+long+20:Math.min(sx,sy);
    px+=u*far;py+=w*far;d+=far;path.push([px,py,d]);
    if(sx<sy)u=-u;else w=-w;
  }
  b.span(t,t+(d+long)/v,(age,ink)=>{
    const head=Math.min(d,v*age),tail=Math.max(0,v*age-long);
    for(let i=0;i<path.length-1;i++){
      const [ax,ay,s]=path[i],[bx,by,e]=path[i+1],lo=Math.max(s,tail),hi=Math.min(e,head);
      if(hi-lo<.5)continue;
      const p=(lo-s)/(e-s),q=(hi-s)/(e-s);
      ink(id,ax+(bx-ax)*p,ay+(by-ay)*p,(bx-ax)*(q-p),(by-ay)*(q-p),1,size);
    }
  });
}

// 開宴「二拝二拍一拝」. Two bows, two claps, one bow: arms of light swing down
// from the horizontal, bubbles burst twice in between, and both arms close.
export function banquet(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no),{x,y}=home;
  const bow=(t0:number,side:number,id:number)=>{
    for(let s=0;s<92;s+=1.9){const a=.96*s*rad;needle(b,t0+s,x,y,side>0?a:Math.PI-a,6,46,id,0,.8)}
  };
  // Bubbles gather over her head and are clapped on towards the player.
  const clap=(t:number,meet:number)=>{
    const aim=toward(home,lane(meet));
    for(let i=0;i<48;i++){
      const kind=i<4?117:i<15?51:i<33?1:7,a=(180+r()*180)*rad,q=r.span(30,125);
      const px=x+q*cs(a),py=Math.max(3,y+q*.6*sn(a)),born=t+r()*8,d=Math.max(12,meet+r.span(-7,9)-born);
      const goal={x:x+r.span(-20,20),y:y+r.span(-18,14)},far=Math.hypot(goal.x-px,goal.y-py);
      b.fire(born,px,py,toward({x:px,y:py},goal),kind===7?1:kind,
        [{v:0,a:2*far/d/d,d},{v:r.span(1.7,2.7),face:aim+r.span(-.42,.42)}],kind===7?.62:kind===51?r.span(.7,1):1,5);
    }
  };
  for(let k=0,t0=38;t0<end;t0+=120,k++){
    const s=k%2?-1:1;
    bow(t0,s,153);bow(t0+14,-s,154);clap(t0+36,t0+86);clap(t0+60,t0+90);bow(t0+59,1,153);bow(t0+59,-1,153);
  }
  return {visit:b.visit.bind(b),boss:()=>home};
}

// 土着神「手長足長さま」. Long arms and long legs glance off the walls and swap
// places every few seconds. Broken rings open towards the player, whole ones
// follow far more slowly.
export function limbs(no:number,end:number):Card{
  const b=new Barrage(end),{x,y}=home;
  for(let t=33;t<end;t+=2.6){
    const w=26*sn((t-40)*tau/410);
    for(const [a,id] of [[44-w,153],[44+w,155]])for(const p of [a,180-a])needle(b,t,x,y,p*rad,6.4,40,id,1,.72);
  }
  for(let t=60;t<end;t+=31){
    const aim=toward(home,lane(t));
    for(let j=0;j<120;j++){
      const a=j*3-180;
      if(Math.abs(a)>47)b.fire(t,x,y,aim+a*rad,11,1.37,1,4);
    }
  }
  for(let t=66;t<end;t+=180)b.ring(t,x,y,96,0,11,.53,1);
  return {visit:b.visit.bind(b),boss:()=>home};
}

// 神具「洩矢の鉄の輪」. Three hoops of forty-two grains open to 24, 32 and 40
// units, hang for a moment and then roll as one towards wherever the player
// stands. The innermost turns back at the edge, white and mirrored.
export function hoops(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no),x=96,y=112,v=1.7,n=42;
  for(let t0=31;t0<end;t0+=278)for(let k=0;k<10;k++){
    const t=t0+20.6*k,go=t+33,aim=toward({x,y},lane(go)),from=r()*tau;
    for(const q of [40,32,24])b.ring(t,x,y,n,from+(q===32?Math.PI/n:0),18,[{v:q/15,a:-q/450,d:30},{v:0,d:3},{v,face:aim}],1.02);
    const u=cs(aim),w=sn(aim),wall=(96+26)/Math.abs(u),floor=(112+26)/Math.abs(w),far=Math.min(wall,floor);
    const back=wall<floor?Math.PI-aim:-aim,X=x+u*far,Y=y+w*far;
    for(let j=0;j<n;j++){
      const a=from+j*tau/n;
      b.fire(go+far/v,X+24*cs(a),Y+24*sn(a),a,16,[{v:0,d:.01},{v,face:back}],1.02,0);
    }
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y})};
}

// 源符「厭い川の翡翠」. Two strings of jade pour in from above, first splayed
// wide, then drawn parallel to the player, and curl up at the tail.
export function jade(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no);
  for(let k=0,t0=30;t0<end;t0+=156,k++){
    const mid=k?r.span(76,130):141,gap=k?28:23,aim=toward({x:mid,y:0},lane(t0+70))/rad;
    for(let s=0;s<146;s+=2.1)for(const side of [-1,1]){
      const open=62*(1-clip(s/37))**1.3,tail=Math.max(0,s-118);
      const a=aim-side*open+tail*tail*.12,v=2.2+2.6*(1-clip(s/30))-Math.min(1.2,tail*.05);
      b.fire(t0+s,mid+side*gap,-4,a*rad,13,v,1,3);
    }
  }
  return {visit:b.visit.bind(b),boss:()=>home};
}

// 蛙狩「蛙は口ゆえ蛇に呑まるる」. A coil of lights winds out from the middle and
// sows clover behind it. The clover drifts apart and sheds its leaves while
// pearls of the other colour follow.
export function serpent(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no),x=96,y=112;
  for(let k=0,t0=46;t0<end;t0+=205,k++){
    const side=k%2?-1:1,id=k%2?182:183,from=65-37;
    const at=(s:number,d=0)=>{const q=(k?k*70:0)+side*(from+6.2*(s-d)),p=15+.71*(s-d);return {x:x+p*cs(q*rad),y:y+p*sn(q*rad)}};
    for(let s=0;s<132;s+=.72){
      const p=at(s),px=p.x+r.span(-9,9),py=p.y+r.span(-9,9),go=t0+s+r.span(66,84);
      if(px<-6||px>198||py<-6||py>230)continue;
      const out=toward({x,y},{x:px,y:py})+r.span(-.7,.7);
      b.fire(t0+s,px,py,r()*tau,id,[{v:0,d:go-t0-s},{v:0,face:out,a:.015,d:52},{v:.78}],1,4);
      if(r()<.6)b.fire(go+r.span(10,40),px,py,out+r.span(-1.4,1.4),k%2?12:13,r.span(.7,1.3),1,3);
    }
    for(let i=0;i<3;i++)b.span(t0,t0+134,(age,ink)=>{const p=at(age,i*2.6);ink(k%2?88:87,p.x+3*sn(age*.6+i*2),p.y+3*cs(age*.5+i),0,0,clip(age/5),.75)});
    for(let s=66;s<190;s+=4.4){
      const a=(-side*s*5.4+r.span(-50,50))*rad;
      b.fire(t0+s,x,y,a,k%2?93:92,r.span(.65,1.3),1.35,6);
    }
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y})};
}

// 土着神「七つの石と七つの木」. Seven pillars of light drop into fixed lanes and
// stand there while a seven-coloured rosette opens over them.
export function sevens(no:number,end:number):Card{
  const b=new Barrage(end),{x,y}=home,tint=[0,5,6,3,2,1,4];
  for(let t0=38;t0<end;t0+=182){
    tint.forEach((c,i)=>b.span(t0,t0+176,(age,ink)=>{
      const head=Math.min(238,age*10.5),tail=head<130?Math.max(0,head-104):Math.min(134,Math.max(26,(age-3)*2.1)),w=clip(age/6)*clip((176-age)/14);
      ink(190+c,96+28*(i-3),tail,0,head-tail,w,.85*w);
    }));
    for(let k=0;k<25;k++)for(let j=0;j<14;j++)b.fire(t0+6+5*k,x,y,(k*11.3+j*360/14)*rad,130+tint[(j+k)%7],1.5,1,4);
    b.span(t0-4,t0+130,(age,ink)=>ink(89,x,y,0,0,.9*clip(age/6)*clip((134-age)/8),1.05));
  }
  return {visit:b.visit.bind(b),boss:()=>home};
}

// 土着神「ケロちゃん風雨に負けず」. Arms of spray are thrown up, sway in the wind and
// fall over into hairpins, while a finer rain comes down everywhere.
export function storm(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no),{x,y}=home,arms=10;
  for(let t=32,k=0;t<end;t+=1.75,k++)for(let j=0;j<arms;j++){
    const sway=clip((t-60)/50)*34*sn(t*tau/83+j*.35);
    const a=(172+196*(j+.5)/arms+sway)*rad;
    b.fire(t,x,y,a,92,[{v:2.5,g:[.016*sn(t*.031),.043],d:150},{v:0,keep:true}],.8,3);
  }
  for(let t=92;t<end;t+=.55){
    const a=r()*tau,v=r.span(.35,1.15);
    b.fire(t,x+r.span(-14,14),y+r.span(-7,7),a,12,[{v,g:[0,.0135],d:110},{v:0,keep:true}],1,3);
  }
  b.span(30,end,(age,ink)=>ink(88,x,y,0,0,.9*clip(age/10),1.05+.06*sn(age*.8)));
  return {visit:b.visit.bind(b),boss:()=>home};
}

// 土着神「宝永四年の赤蛙」. A frog leaps to the player, away and back again. Each
// leap leaves a chain of beads that whiten and burst six seconds later.
export function frog(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no),c={x:96,y:112};
  let p={x:96,y:112},t=34;
  const leap=(q:{x:number,y:number},d:number)=>{
    const from=p,t0=t,far=Math.hypot(q.x-from.x,q.y-from.y),n=Math.max(2,Math.round(far/5.4));
    for(let i=1;i<=n;i++){
      const u=i/n,x=from.x+(q.x-from.x)*u+r.span(-1.4,1.4),y=from.y+(q.y-from.y)*u+r.span(-1.4,1.4),s=t0+d*(1-Math.sqrt(1-u*.98)),go=s+196;
      b.fire(s,x,y,-90*rad,20,0,1,4,176);
      b.fire(s+176,x,y,-90*rad,26,0,1,3,20);
      for(let k=0;k<4;k++)b.fire(go,x,y,r()*tau,16,[{v:r.span(.5,1.7)}],1,3);
    }
    b.span(t0,t0+d+12,(age,ink)=>{const u=1-(1-clip(age/d))**2;ink(80,from.x+(q.x-from.x)*u,from.y+(q.y-from.y)*u,0,0,clip(age/4)*clip((d+12-age)/10),.85)});
    p=q;t+=d;
  };
  leap({x:96,y:62},24);leap({x:96,y:196},38);t+=22;
  for(let k=0;t<end;k++){
    leap(lane(t+30),30);
    const away=(k%3===2?-60:r()<.5?-162:-18)*rad;
    t+=16;
    const h={x:p.x+88*cs(away),y:p.y+88*sn(away)};
    if(h.x<14||h.x>178)h.x=p.x*2-h.x;
    leap(h,30);t+=8;
  }
  return {visit:b.visit.bind(b),boss:()=>c};
}

// 「諏訪大戦」. Vines climb with a growing sway, wither and slide back down.
// Between two growths iron wheels fall in. The rounds follow ever closer.
export function war(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no),c={x:96,y:112};
  [30,492,915,1285,1575,1835,2040,2190,2290,2380].forEach((t0,k)=>{
    for(const i of [-3,-2,-1,1,2,3])for(let s=0,x=96+32*i+(k%2?6:-3),y=226;y>-8;s+=1.9){
      const a=-90+(k%2?-1:1)*(8+s*.62)*sn(s*tau/62+.6),t=t0+s;
      x+=4.1*cs(a*rad);y+=4.1*sn(a*rad);
      b.fire(t,x,y,a*rad,13,[{v:0,d:36}],1,4,36);
      b.fire(t+36,x,y,a*rad,16,[{v:0,d:6},{v:0,face:(a+180+(k%2?-1:1)*22*sn(s*.09))*rad,a:.0135,d:102},{v:1.38}],1,0);
    }
  });
  const wheel=(t:number,x:number,a:number,v:number,red:boolean)=>{
    const y=-12,u=cs(a)*v,w=sn(a)*v,spin=r()<.5?-1:1,from=r()*tau;
    b.fire(t,x,y,a,50,v,.85,3);
    b.span(t,t+264/Math.max(.5,w),(age,ink)=>{
      for(let j=0;j<12;j++){const q=from+j*tau/12+spin*age*.045;ink(red?120:126,x+u*age+10.6*cs(q),y+w*age+10.6*sn(q),cs(q),sn(q),1,1)}
    });
  };
  [262,700,1085,1475,1715,1950,2110,2230,2340].forEach((t0,k)=>{
    for(let i=0;i<17;i++){
      const t=t0+i*6.6,x=r.span(6,186),red=k%2===1;
      wheel(t,x,red?toward({x,y:-12},lane(t+70)):(90+r.span(-16,16))*rad,r.span(1.05,1.45),red);
    }
  });
  return {visit:b.visit.bind(b),boss:()=>c};
}

// 祟符「ミシャグジさま」. One plain ring after another. Each brakes a hand's breadth
// from the player and drifts on sideways, and the gaps between them shrink.
export function curse(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no),{x,y}=home;
  for(let t=-10,k=0;t<end;k++){
    b.ring(t,x,y,60,r()*tau,23,[{v:2.02,a:-.0195,d:80},{v:.45,a:.0052,d:80,turn:-74*rad},{v:.87}],.96);
    t+=k<6?50:k<13?40:k<22?30:k<33?25:20;
  }
  return {visit:b.visit.bind(b),boss:()=>home};
}

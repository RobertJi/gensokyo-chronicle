import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Card} from '../shots.ts';

// 神符「水眼の如き美しき源泉」. Eleven jets at a time, each a string of drops
// let go together at nine different speeds.
export function fountain(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no),boss=route(roam(no,[[0,96,64],[146,100,56],[252,96,64]],108,end,[82,112,52,68],14));
  for(let w=0;43+109*w<end;w++)for(let k=0,q=r()*360;k<13;k++){
    const t=43+109*w+6.5*k,c=boss(t);
    q+=20+r.span(-1,1)*4;
    for(let j=0;j<11;j++)for(let i=0;i<9;i++)
      b.fire(t,c.x,c.y,(q+j*360/11)*rad,11,[{v:1.35+.33*i,a:.005,d:60},{v:1.65+.33*i}],1,3);
    b.span(t,t+7,(age,ink)=>ink(81,c.x,c.y,0,0,.9,.95+.1*sn(age*1.4)));
  }
  return {visit:b.visit.bind(b),boss};
}

// 神符「杉で結ぶ古き縁」. Rings are drawn from a wide circle back into the
// goddess. Green shoals run out to the walls, slide down to the player's
// height, close in from both sides and scatter where they meet.
export function cedar(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no),x=96,y=63;
  for(let j=0;j<4;j++)b.ring(38+4*j,x,y,36,j*.05,11,[{v:6.4,a:-.265,d:24}],1);
  for(const s of b.shots)s.e=Math.min(s.e,s.s+24);
  for(let t=62,k=0;t<end;t+=4.5,k++)for(let j=0;j<36;j++){
    const a=(j+k*.381)*tau/36;
    b.fire(t,x+77*cs(a),y+77*sn(a),a+Math.PI,11,[{v:0,d:8},{v:0,a:.34,d:19.6},{v:6.6}],1,5,8+19.8);
  }
  for(let t=40,k=0;t<end;t+=42,k++){
    const row=k<3?150:lane(t+45).y,meet=t+94;
    for(const side of [1,-1])for(let i=0;i<13;i++){
      const s=t+r()*11,v=r.span(4.2,5),h=y+r.span(-9,9),cross=(93-4)/v;
      const drop=row+r.span(-7,7)-h,fall=drop/3.7,gather=meet+r.span(-4,4)-(s+cross+fall+5);
      const v1=(drop-5.1*fall*.6)/(fall*.4);
      b.fire(s,x,h,side>0?0:Math.PI,13,[{v,d:cross},{v:5.1,face:90*rad,d:fall*.6},{v:v1,d:fall*.4},{v:0,d:5},
        {v:86/gather,face:side>0?Math.PI:0,d:gather}],1,3,cross+fall+5+gather);
      b.fire(s+cross+fall+5+gather,x+side*7,h+drop,r()*tau,16,1,1,2);
    }
    b.span(t-5,t+12,(age,ink)=>ink(87,x,y,0,0,clip(age/5)*clip((17-age)/6),.9));
  }
  b.span(34,end,(age,ink)=>ink(81,x,y,0,0,.8*clip(age/6),.55+.05*sn(age*.7)));
  return {visit:b.visit.bind(b),boss:()=>({x,y})};
}

// 神符「神が歩かれた御神渡り」. A god walks down the lake and leaves a straight
// crack with a winding one around it. The ice breaks up from the top and the
// winding edge rolls into loops.
export function crossing(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no);
  for(let k=0,t0=33;t0<end;t0+=112,k++){
    const x=k?Math.max(20,Math.min(172,lane(t0).x+(k%2?46:-34))):96,flip=k%2?-1:1;
    for(let y=0,i=0;y<232;y+=2.15,i++){
      const t=t0+y/4.1,go=t0+76+y/3.3;
      b.fire(t,x+r.span(-1.6,1.6),y,r.span(35,145)*rad,11,[{v:0,d:go-t},{v:0,face:(i*12.9+r.span(-50,50))*rad,a:.05,d:20},{v:1}],1,3);
      const s=y*tau/109;
      b.fire(t,x+flip*14*sn(s-.25),y,Math.atan2(1,flip*.8*cs(s-.25)),16,[{v:0,d:go-t},{v:0,face:flip*(i*12.9+200)*rad,a:.05,d:20},{v:1}],1,3);
    }
    b.span(t0,t0+56,(age,ink)=>{const y=age*4.1;ink(89,x,y,0,0,.9,.8);ink(89,x+flip*14*sn(y*tau/109-.25),y-2,0,0,.8,.6)});
  }
  return {visit:b.visit.bind(b),boss:route(roam(no,[[0,96,60],[128,126,60]],112,end,[62,130,44,68],36))};
}

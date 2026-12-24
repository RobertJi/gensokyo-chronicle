import {clip,cs,sn} from '../../th08/rule/field.ts';
import {Barrage,dice,ease,lane,rad,route,toward} from '../../th10/shots.ts';
import type {Call,Scene,Table} from './index.ts';

type Pen=CanvasRenderingContext2D;
const Oval=910,Tablet=920,Lozenge=936,Pellet=946,Cloud=956,Red=960;
const gold=905,silver=906,copper=900;
/** A soft round light */
function lamp(ctx:Pen,x:number,y:number,r:number,stops:[number,string][],alpha:number){
  if(alpha<=0||r<=0)return;
  ctx.save();ctx.globalAlpha*=Math.min(1,alpha);
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  for(const [at,color] of stops)g.addColorStop(at,color);
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();
}
/** Strength of a light that is lit from s to e */
const lit=(f:number,s:number,e:number,rise=5,fall=6)=>clip((f-s)/rise)*clip((e-f)/fall);

// 投銭「宵越しの銭」. Three rings leave one point together, one round of each flies at the player.
// Every level adds a round to the ring and a tenth to the speed. Lv2 throws two rings of coins with
// one of pellets between them, Lv3 gold, silver and copper, each at four fifths of the one before.
const TOSS=31.2;
function coins(_no:number,kind:number,end:number):Scene{
  const b=new Barrage(end),witch=kind===3;
  //           frame, second, level, place
  const throws=witch?[[18,2842.444,1,123.7,64],[250,2842.444,1,123.7,64],[482,2842.444,1,123.7,64],[714,2842.444,1,123.7,64]]
    :[[18,2882.562,2,126.3,37.6],[250,2869.545,3,90,37],[482,382.111,10,128.5,45],[714,382.111,10,128.5,45]];
  const calls:Call[]=[];
  for(const [f,at,level,x,y] of throws){
    calls.push({f,at,level:`Class ${witch?'Witch':'Fairy'}　Level ${String(level).padStart(2,'0')}`,petals:[[x,y]]});
    const s=f+TOSS,n=33+level,v=2.1+.1*level,aim=toward({x,y},lane(s));
    const rings=witch?[[copper,.64],[silver,.8],[gold,1]]:[[gold,.6],[Pellet,.8],[gold,1]];
    for(const [id,part] of rings)b.ring(s,x,y,n,aim,id,v*part);
  }
  return {calls,visit:b.visit.bind(b),boss:f=>{const t=throws.findLast(t=>t[0]<=f)??throws[0];return {x:t[3],y:t[4]}},hidden:()=>true};
}

// 罪符「彷徨える大罪」. A lamp sets out from the middle of the field in a random direction and shoots
// once a tick, 11.25° further each time. Lv2: pellets, every eighth a lozenge. Lv3: lozenges and
// tablets in turn. A tablet starts late and stays a cloud of light for its first seven frames.
const SIN=35.4,LATE=3.3,VEIL=7;
function sins(_no:number,kind:number,end:number):Scene{
  const b=new Barrage(end),witch=kind===3,x=96,y=95;
  //          frame, second, level, first heading, drift of the lamp per frame
  const lamps=witch?[[18,2978.536,2,94.8,-1.26,.43],[242,2985.145,3,96.8,1.04,-1.71],[466,337.193,8,85.8,-1.38,-.66],[690,360.703,10,-10.4,-1.01,1.47]]
    :[[18,2981.263,3,54.7,1.5,1.07],[242,2981.263,3,54.7,1.5,1.07],[466,442.703,9,139.6,.44,-1.49],[690,442.703,9,139.6,.44,-1.49]];
  const calls:Call[]=[],shifts=(level:number)=>Math.round(47+2.55*level);
  for(const [f,at,level,start,wx,wy] of lamps){
    calls.push({f,at,level:`Class ${witch?'Witch':'Fairy'}　Level ${String(level).padStart(2,'0')}`,petals:[[96,95]]});
    const s=f+SIN,v=1.54+.0175*level,ticks=shifts(level);
    for(let j=0;j<ticks;j++){
      const t=s+j/2,px=x+wx*j/2,py=y+wy*j/2,a=(start+11.25*j)*rad;
      if(!witch)b.fire(t,px,py,a,j%8?Pellet:Lozenge,v);
      else if(j%2===0)b.fire(t,px,py,a,Lozenge,v);
      else{
        b.fire(t,px,py,a,Tablet,[{v:0,d:LATE},{v}]).show=t+LATE+VEIL;
        b.span(t+.5,t+LATE+VEIL,(age,ink)=>{const q=v*Math.max(0,age+.5-LATE);ink(Cloud,px+q*cs(a),py+q*sn(a),1,0,.55*clip((age+1)/2),.85)});
      }
    }
    b.span(s-3,s+ticks/2+2,(age,ink)=>{const g=Math.max(0,age-3);ink(Red,x+wx*g,y+wy*g,1,0,.75*clip(age/3),.9)});
  }
  const last=(f:number)=>lamps.findLast(l=>l[0]<=f)??lamps[0];
  return {calls,visit:b.visit.bind(b),hidden:()=>true,
    boss:f=>{const [s,,level,,wx,wy]=last(f),g=Math.max(0,Math.min(shifts(level)/2,f-s-SIN));return {x:x+wx*g,y:y+wy*g}},
    back(ctx,f){
      if(!witch)return;
      const [s,,level,,wx,wy]=last(f),g=f-s-SIN,d=Math.max(0,Math.min(shifts(level)/2,g));
      lamp(ctx,x+wx*d,y+wy*d,28,[[0,'#8a8c86e0'],[.7,'#82847ed0'],[1,'#7a7c7600']],.85*lit(g,-5,shifts(level)/2+4,6,8));
    }};
}

// 死神「ヒガンルトゥール」. Komachi goes round three places. In the middle she lets a ring of copper
// rounds go, each an oval with a coin at its heel, and hurries off. On the side she pours for 75 frames:
// three streams of ovals and, with every third of them, eight coins across the same quarter circle.
// On her third stop she scatters white ovals, coins and pellets in a narrow shower.
function ferry(_no:number,_kind:number,end:number):Scene{
  const b=new Barrage(end),r=dice(3302);
  const calls:Call[]=[
    {f:0,at:2852.367,level:'Class Dragon　Level 01'},
    {f:515,at:2869.9,level:'Class Dragon　Level 01'},   // the picture of the player's own card stops the game here
    {f:583,at:358.8,level:'Class Dragon　Level 08'},
    {f:640,at:361.033,level:'Class Dragon　Level 08'},  // and here
  ];
  const post=route([[0,96,63],[66,131,37],[232,99.5,63],[325,66,35],[405,112,31],[530,74,46],[583,96.5,63],[654,56.5,40]],26);
  const ring=(s:number,x:number,y:number,level:number)=>{
    const n=64+level,v=.99+.01*level,aim=toward({x,y},lane(s));
    b.ring(s,x,y,n,aim,Oval,v,1,5);
    b.ring(s,x,y,n,aim,copper,v);
  };
  const pour=(s:number,x:number,y:number,level:number)=>{
    const v=3.79+.14*level;
    for(let k=0;k<16;k++){
      for(const side of [-1,0,1])b.fire(s+5*k,x,y,(90+35.5*side)*rad,Oval+5,v);
      if(k%3===0&&k<15)for(let j=0;j<8;j++)b.fire(s+5*k,x,y,(90+11.25*(j-3.5))*rad,gold,v/2);
    }
  };
  ring(39.5,95.5,64,1);pour(122,131,38,1);
  ring(304,99.3,64.5,1);ring(379.5,66.5,33.5,1);
  for(let k=0;k<7;k++){
    const s=454.5+5*k;
    for(const [id,count,lo,hi] of [[Oval+6,2,1.4,1.95],[silver,2,2.1,2.6],[Pellet,3,2.9,3.4]])
      for(let j=0;j<count;j++)b.fire(s,112,31,(96+r.span(-10,10))*rad,id,r.span(lo,hi));
  }
  ring(636.5,96.5,63.5,8);pour(708.4,56.5,40,8);
  // [from, to, place, strength of the red, yellow or white light she stands in]
  const lights:[number,number,number,number,number,string,string][]=[
    [36,43,95.5,64,9,'#ff6a50','#c0302000'],[300,307,99.3,64.5,9,'#ff6a50','#c0302000'],[376,383,66.5,33.5,9,'#ff6a50','#c0302000'],[633,640,96.5,63.5,9,'#ff6a50','#c0302000'],
    [116,204,131,40,24,'#fffbd8','#e8dc3800'],[702,790,56.5,42,24,'#fffbd8','#e8dc3800'],[450,488,112,32,15,'#ffffff','#d8d8d800']];
  return {calls,visit:b.visit.bind(b),boss:post,back(ctx,f){
    for(const [s,e,x,y,size,core,rim] of lights)if(f>s&&f<e)
      lamp(ctx,x,y,size,[[0,core],[.3,core],[.72,rim.slice(0,7)+'b0'],[1,rim]],lit(f,s,e,4,5));
  }};
}

// 審判「ラストジャッジメント」. Shikieiki has three verdicts and moves between them.
// Tablets: eight directions 15° apart with the player in the middle, a row every four frames,
// one row more than her level. Rings: four at once, pellets and lozenges in turn, at 1, .8, .6 and .4
// of the speed. Light: four pairs of beams open on both sides of the line to the player from 62° up,
// then a thin line marks the way of the great beam, which falls 14 frames later.
const WARN=16.5,FALL=31,FADE=74.5,CLOSE=80;
function verdict(_no:number,_kind:number,end:number):Scene{
  const b=new Barrage(end),pace=(level:number)=>3+.1*level;
  const calls:Call[]=[
    {f:0,at:2951.8,level:'Class Dragon　Level 01'},
    {f:592,at:375.867,level:'Class Dragon　Level 12'},
    {f:779,at:382.467,level:'Class Dragon　Level 12'},  // the picture of the player's own card stops the game here
  ];
  const tablets=[[7.5,95.8,64,1],[76.1,52.1,53.2,1],[314.1,88.9,36.5,1],[381.9,125.5,62.4,1],[450.5,87.7,38.1,1],[671,137.8,48.3,12],[787.5,104.1,18.5,12]];
  const rings=[[249.6,133,31,1],[606.6,95,63.5,12]];
  const beams=[[135.5,89.3,29],[511.5,128.3,57]];
  const post=route([[0,95.8,62],[66,52,51],[132,89.3,27],[214,133,29],[304,89,34],[374,125.5,60],[442,87.7,36],[508,128.3,55],[592,95,62],[660,137.8,46],[779,104,18]],28);
  for(const [s,x,y,level] of tablets){
    const v=pace(level),aim=toward({x,y},lane(s));
    // The older row lies on top, so its black foot shows between two rows
    for(let k=level;k>=0;k--){
      const t=s+4*k;
      for(let j=0;j<8;j++)b.fire(t,x,y,aim+15*(j-3.5)*rad,Tablet,v).show=t+VEIL;
      b.span(t-(k?4:8),t+VEIL,(age,ink)=>{const q=v*.55*Math.max(0,age-(k?4:8));ink(Cloud,x+q*cs(aim),y+q*sn(aim),1,0,.8*clip(age/3),.9+.012*age)});
    }
  }
  for(const [s,x,y,level] of rings){
    const v=pace(level),aim=toward({x,y},lane(s));
    for(const [k,part] of [.4,.6,.8,1].entries())b.ring(s,x,y,40+level,aim,k%2?Pellet:Lozenge,v*part);
    b.span(s-6,s+2,(age,ink)=>ink(Red,x,y,1,0,clip(age/3),1));
  }
  for(const [s,x,y] of beams){
    const aim=toward({x,y},lane(s+WARN));
    const ray=(ink:(id:number,x:number,y:number,u:number,v:number,a:number,size:number)=>void,id:number,a:number,from:number,to:number,size:number,alpha=1)=>
      ink(id,x+from*cs(a),y+from*sn(a),(to-from)*cs(a),(to-from)*sn(a),alpha,size);
    // Beams 6 units wide, blue clockwise of the line and red on the other side
    for(let k=0;k<4;k++)for(const side of [-1,1])b.span(s+2.6*k,s+2.6*k+44,(age,ink)=>
      ray(ink,side>0?211:210,aim+side*(62.4+11.25*k)*rad,6,270,.8*clip((age+1)/14)*clip((44-age)/8)));
    b.span(s+WARN,s+FALL,(_age,ink)=>ray(ink,146,aim,20,270,.16,.8));
    // The great beam: 15 units wide at first, 30 after 14 frames, narrow where it leaves her
    b.span(s+FALL,s+CLOSE,(age,ink)=>{
      const wide=(15+15*clip(age/13.5))*clip((CLOSE-FALL-age)/(CLOSE-FADE))/7.6;
      const cut=(from:number,to:number,part:number)=>{ray(ink,214,aim,from,to,wide*part);ray(ink,217,aim,from,to,wide*part,.7)};
      for(let k=0;k<40;k++)cut(20+2*k,22+2*k,.2+.8*ease((k+.5)/40));
      cut(100,280,1);
    });
  }
  return {calls,visit:b.visit.bind(b),boss:post,
    back(ctx,f){
      for(const [s,x,y,level] of tablets)lamp(ctx,x,y+6,26,[[0,'#a8a8a8d0'],[.66,'#8c8c8cb0'],[1,'#70707000']],lit(f,s-9,s+4*level+10,4,6));
      // Magenta rim of the great beam
      for(const [s,x,y] of beams){
        const age=f-s-FALL;
        if(age<0||age>CLOSE-FALL)continue;
        const w=(7.5+7.5*clip(age/13.5))*clip((CLOSE-FALL-age)/(CLOSE-FADE));
        ctx.save();ctx.translate(x,y);ctx.rotate(toward({x,y},lane(s+WARN)));ctx.fillStyle='#f818e8d8';ctx.beginPath();ctx.moveTo(280,-w);
        for(let k=20;k>=0;k--)ctx.lineTo(20+4*k,-w*(.2+.8*ease(k/20)));
        for(let k=0;k<=20;k++)ctx.lineTo(20+4*k,w*(.2+.8*ease(k/20)));
        ctx.lineTo(280,w);ctx.fill();ctx.restore();
      }
    },
    front(ctx,f){
      for(const [s,x,y] of beams){
        const age=f-s;
        if(age<0||age>CLOSE)continue;
        // Close to her every beam still has its full colour
        const aim=toward({x,y},lane(s+WARN));
        const stain=(a:number,to:number,color:string,w0:number,w1:number,alpha:number)=>{
          if(alpha<=0||w1<=0)return;
          ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=Math.min(1,alpha);
          const g=ctx.createLinearGradient(12,0,to,0);g.addColorStop(0,color);g.addColorStop(.4,color+'d0');g.addColorStop(1,color+'00');
          ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(12,-w0);ctx.lineTo(to,-w1);ctx.lineTo(to,w1);ctx.lineTo(12,w0);ctx.fill();ctx.restore();
        };
        for(let k=0;k<4;k++){
          const g=age-2.6*k,w=3*clip((g+1)/14)*clip((44-g)/8);
          for(const side of [-1,1])if(g>0)stain(aim+side*(62.4+11.25*k)*rad,74,side>0?'#4438ff':'#ff3a38',w,w,.85);
        }
        if(age>FALL){const w=15*clip((CLOSE-age)/(CLOSE-FADE))*clip(.5+(age-FALL)/27);stain(aim,112,'#ff28f0',.2*w,.95*w,.9)}
        // A spark in her hands, then a ball of fire
        const ball=clip((age-13)/4),r=age<13?3+5*age/13:8+14*ball,flash=dice(Math.floor(f/2)*13+7);
        if(ball){
          ctx.save();ctx.translate(x,y);ctx.globalAlpha=.8*ball;ctx.fillStyle='#ff5a48';ctx.beginPath();
          for(let j=0;j<56;j++){const a=j*Math.PI/28,q=r*(j%2?1.08:1.2+.3*flash());ctx.lineTo(q*cs(a),q*sn(a))}
          ctx.fill();ctx.restore();
          lamp(ctx,x,y,r*1.7,[[0,'#ff4838d0'],[.6,'#ff382890'],[1,'#f0202000']],ball);
        }
        lamp(ctx,x,y,r*1.15,[[0,'#ffffff'],[.7,'#fff4ee'],[1,'#ffb0a000']],1);
      }
    }};
}
export const river:Table=[[[32],coins],[[33],ferry],[[34],sins],[[35],verdict]];

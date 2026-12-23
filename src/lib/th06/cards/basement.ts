import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,ease,lane,rad,roam,route,toward,type Point,type Step} from '../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

const at=(p:Point,a:number,r:number)=>({x:p.x+r*cs(a),y:p.y+r*sn(a)});
/** Speed up at rate a from v0 to v */
const surge=(a:number,v:number,v0=0):Step[]=>[{v:v0,a,d:(v-v0)/a},{v}];
/** The swollen light a bullet shows before it takes its shape */
function bloom(b:Barrage,t:number,p:Point,id:number,size:number,before=8){
  b.span(t-before,t+1,(age,ink)=>ink(id,p.x,p.y,0,0,.9*clip(age/3+.3),size*(1.25-.5*age/(before+1))));
}

// 月符「サイレントセレナ」. Five rows a volley, one way more with each volley, until
// the fan of 15° steps has closed. From then on the volleys take turns between the
// gaps. Rice falls from the top edge all the while.
function selene(no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*61);
  const stops=[[0,96,40],[60,83,24],[157,53,39.7],[246,81,24],[336,96,54.5]];
  const boss=route(roam(no,stops,95,end,[54,130,24,56],30),42);
  for(let j=0,t=0;(t=j*2.88+(j>=10?1.2:0))<end;j++){
    const k=Math.floor(j/5),n=Math.min(24,12+k),{x,y}=boss(t),mid=k>12&&k%2?-82.5:-90;
    for(let i=0;i<n;i++)b.fire(t,x,y,(mid+(i-(n-1)/2)*15)*rad,12,2.873,1,2);
  }
  for(let t=0;t<end;t+=1.47)b.fire(t,192*r(),0,90*rad,11,r.span(.75,1.95),1,2);
  return {visit:b.visit.bind(b),boss};
}

// 日符「ロイヤルフレア」. Suns wind outwards from the middle of the field, 8.5° and
// three units every 2.9 frames, and each step leaves a pair of balls 30° apart on
// headings that never change. Waves of three, five, seven … suns take turns to
// wind either way.
function flare(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),mid={x:96,y:112};
  for(let k=0,t0=-2.8;t0<end;k++,t0+=133.2){
    const n=[3,5,7,9][Math.min(k,3)],spin=k%2?-1:1,step=2.886;
    for(let j=0;j<n;j++)for(let i=1;i<44;i++){
      const t=t0+i*step,axis=j*tau/n,p=at(mid,axis+(k%2?tau/2/n:0)+spin*8.5*i*rad,3.04*i);
      if(p.x< -20||p.x>212||p.y< -20||p.y>244)continue;
      for(const side of [-15,15])b.fire(t,p.x,p.y,axis+side*rad,0,surge(.0328,k?1.93:1.87),1,1);
      b.span(t-13,t+1,(age,ink)=>{const u=clip(age/13);ink(90,p.x,p.y,0,0,1.6*clip(age/6)*(1-.3*u),1-.55*u);ink(80,p.x,p.y,0,0,.16*clip(age/6),.9-.5*u)});
    }
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:36})};
}

// 火水木金土符「賢者の石」. Five stones, each with a rhythm of its own: water aims
// eleven pairs, fire bursts at random angles, metal opens sixteen fixed ways, wood
// and earth scatter.
function philosopher(no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*71);
  const [water,earth,fire,wood,metal]=[[32,55],[64,48],[96,71],[128,48],[160,55]].map(([x,y])=>({x,y}));
  for(let t=33.2;t<end;t+=25.05){
    const a=toward(water,lane(t-8)),v=t<70?3.27:2.91;
    for(let j=-5;j<=5;j++){
      for(const s of [-.1,.1])b.fire(t,water.x,water.y,a+j*15*rad,11,v+s,1,1).show=t+5;
      b.span(t-9,t+5,(age,ink)=>{const p=at(water,a+j*15*rad,14*ease((age-1)/13));ink(81,p.x,p.y,0,0,.3*clip(age/3),1.45-.075*age)});
    }
  }
  for(let t=7.3;t<end;t+=47.6)for(let k=0;k<2;k++){
    const a=r()*tau;
    for(const v of [2.42,1.78])b.ring(t,fire.x,fire.y,10,a,10,v);
    bloom(b,t,fire,80,.8);
  }
  for(let t=14.3;t<end;t+=35.1)b.ring(t,metal.x,metal.y,16,0,16,2.93);
  for(let t=1.1;t<end;t+=9.95){
    for(let j=0;j<8;j++)b.fire(t,wood.x,wood.y,r()*tau,13,r.span(1.3,2.9),1,1);
    bloom(b,t,wood,83,.72,4);
  }
  for(let t=1;t<end;t+=20.05){
    for(let j=0;j<6;j++)b.fire(t,earth.x,earth.y,r.span(-8,180)*rad,15,r.span(1,2.7),1,1);
    bloom(b,t,earth,85,.6,5);
  }
  [water,earth,fire,wood,metal].forEach((p,i)=>b.span(0,end,(_,ink)=>ink([81,85,80,83,86][i],p.x,p.y,0,0,.4,.42)));
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:38})};
}

// 禁忌「クランベリートラップ」. Pairs of magic circles run round the frame, always
// on opposite sides, and brake towards each corner. Twenty shots each: the violet
// ones cross in the middle of the field, the blue ones are aimed.
function cranberry(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),leg=62,mid={x:96,y:112};
  // Up the right side and along the top, or down the right side and along the bottom
  const spot=(f:number,down:boolean,far:boolean)=>{
    const u=clip((f%leg)/leg),s=1-(1-u)**2,x=f<leg?191:191-190*s,q=f<leg?s:1,y=down?1+222*q:223-222*q;
    return far?{x:192-x,y:224-y}:{x,y};
  };
  const run=(t0:number,down:boolean,legs:number,blue:boolean)=>{
    for(const far of [false,true]){
      for(let k=0;k<legs*10+(legs===1?1:0);k++){
        const t=t0+6.1*k,p=spot(6.1*k,down,far);
        b.fire(t,p.x,p.y,toward(p,blue?lane(t):mid),blue?1:4,1.36,1,3);
      }
      const last=legs*leg-.01;
      b.span(t0-10,t0+last+12,(age,ink)=>{const p=spot(Math.max(0,Math.min(last,age-10)),down,far);ink(blue?81:84,p.x,p.y,0,0,.5*clip(age/10)*clip((last+22-age)/12),.8)});
    }
  };
  run(2,false,2,false);run(85,true,2,true);run(163,false,2,false);run(202,true,1,false);
  for(const down of [false,true])run(301,down,1,true);
  for(let t=403;t<end;t+=401){
    for(const down of [false,true]){run(t,down,2,false);run(t+299,down,1,true)}
    run(t+83,true,2,true);run(t+161,false,2,false);run(t+200,true,1,false);
  }
  const stops=[[0,78,23],[50,77,23],[95,75,60],[165,75,60],[210,37,25],[272,37,25],[315,91,43],[374,91,43],[420,146,30],[460,143,29],[500,92,48]];
  return {visit:b.visit.bind(b),boss:route(roam(55,stops,103,end,[46,146,26,58],50),46)};
}

// 禁忌「レーヴァテイン」. The burning sword is swung clockwise from the left over the
// top, then carried upright across the field and back, and swung the other way.
// Every 2.4 frames it leaves a row of rice, 24 units apart, that gathers speed.
function sword(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),turn=338;
  const glide=(f:number,a:number,n:number)=>{const u=clip((f-a)/n);return 1-(1-u)**2};
  const boss=(t:number)=>{
    const f=((t+20)%turn+turn)%turn-20;
    if(f<127){const s=glide(f,41,50);return {x:96-96*s,y:40-20*s}}
    if(f<200){const s=glide(f,127,45);return {x:183*s,y:20+25*s-26*ease((f-172)/24)}}
    if(f<236){const s=glide(f,200,45);return {x:183-175*s,y:20}}
    const s=ease((f-236)/62);return {x:15+81*s,y:20+20*s};
  };
  const drop=(t:number,x:number,y:number,a:number)=>{
    b.fire(t,x,y,a,10,surge(.043,2.32),1,1).show=t+6;
    b.span(t-1,t+8,(age,ink)=>ink(90,x,y,0,0,1.6*clip(age/2+.3)*clip((9-age)/3),.7-.03*age));
  };
  const blade=(t0:number,t1:number,done:number,angle:(t:number)=>number)=>b.span(t0,t1,(age,ink)=>{
    const t=t0+age,p=boss(t),a=angle(t),w=Math.max(.12,3.6*clip((age-8)/9)*clip((done-t)/6));
    const q=at(p,a,14);
    for(let i=4;i>0;i--){const c=boss(t-i*.8),h=angle(t-i*.8),o=at(c,h,14);if(w>1)ink(140,o.x,o.y,330*cs(h),330*sn(h),.13,w*.9)}
    ink(140,q.x,q.y,330*cs(a),330*sn(a),.95,w);ink(80,q.x,q.y,0,0,.9*clip(age/8)*clip((t1-t)/5),.85);
  });
  for(let o=0;o-20<end;o+=turn){
    for(const [t0,side] of [[o,1],[o+248.3,-1]]){
      const swing=(t:number)=>90*rad+side*(Math.min(99,95+4.75*(t-t0-38))-90)*rad;
      blade(t0-24,t0+50,t0+45,swing);
      for(let j=0;j<24;j++){
        const t=t0+38.3-2.3*j,a=90*rad+side*(-2.4-11*j)*rad,p=boss(t);
        for(let k=0;k<9;k++){const q=at(p,a,16+24*k);if(q.x>-9&&q.x<201&&q.y>-9&&q.y<233)drop(t,q.x,q.y,a+side*90*rad)}
      }
    }
    for(const [t0,a] of [[o+127.2,0],[o+200.5,180*rad]]){
      blade(t0-22,t0+40,t0+35,()=>90*rad);
      for(let j=0;j<12;j++){
        const t=t0+2.4*j,p=boss(t);
        for(let k=-1;k<9;k++)drop(t,p.x,p.y+(k<0?0:16+24*k),a);
      }
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 禁忌「フォーオブアカインド」. Flandre and three doubles open rings of rice, 48 ways
// hers and 32 theirs. After its share each one throws middle balls once and starts
// over: yellow in eight straight columns, green aimed, blue in three full rings.
function four(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end);
  const paths=[
    route(roam(570,[[0,68,42],[14,75,39],[33,83,32],[52,84.5,30.5],[90,84.5,30.5],[108,68,33.6],[127,59.5,36],[184,57,36.5],[202,70,24],[258,75,23],[334,71,22],[373,67,27.5],[392,55,34],[424,52,30]],98,end,[48,92,20,42],26),40),
    route(roam(571,[[0,160,42],[20,147,30],[40,140.5,23],[196,140,25],[224,140,25],[250,144.5,18],[325,140.4,18],[424,140,19]],98,end,[126,160,18,34],20),40),
    route(roam(572,[[0,120,42],[12,137,38],[31,149.5,32],[49,153,30],[197,151.6,29],[232,146,30],[274,127.5,34.5],[293,120.4,40],[424,119,43]],98,end,[108,150,26,46],24),40),
    route(roam(573,[[0,32,42],[27,38,20],[56,38.5,17.7],[168,38.5,18],[244,42,17],[262,36,20],[299,58,22],[327,66,22],[424,63,25]],98,end,[34,74,16,32],24),40),
  ];
  // Ways, gap, first ring, rings, rest until the balls, then until the next ring, phases
  const arms:[number,number,number,number,number,number,number,number,number][]=[
    [48,18.7,14.8,15,333,354.3,3.1,-2.5,1],[32,18.7,1,9,222,249.8,-1.8,3.1,3],[32,18.7,11.6,9,197,274,4.1,1.5,5],[32,28.2,27,6,244.5,299,-1.3,3,1]];
  arms.forEach(([n,gap,first,rings,balls,again,ph0,ph1,hue],j)=>{
    const p=paths[j];
    for(let k=0,o=0;o+first<end;k++,o+=again-first){
      for(let i=0;i<rings;i++){
        const t=o+first+i*gap,{x,y}=p(t);
        b.ring(t,x,y,n,(k%2?ph1:ph0)*rad,10,2.17,1,3);
      }
      const t=o+balls,q=p(t);
      if(hue===5)for(let a=0;a<8;a++)for(let i=0;i<9;i++)b.fire(t,q.x,q.y,a*45*rad,55,1.5+.42*i,1,4);
      else if(hue===3){const a=toward(q,lane(t));for(let i=-3;i<=3;i++)for(let v=0;v<5;v++)b.fire(t,q.x,q.y,a+i*18*rad,53,1.55+.46*v,1,4)}
      else for(let i=0;i<3;i++)b.ring(t,q.x,q.y,40,4*rad,51,1.76+.66*i);
      bloom(b,t,q,80+hue,.9);
    }
  });
  const cast=paths.slice(1);
  return {visit:b.visit.bind(b),boss:paths[0],cast:f=>cast.map(p=>p(f))};
}

// 禁忌「カゴメカゴメ」. Lights draw a cage of still beads, first along the axes, then
// three diagonals from the right and three from the left. Great balls break it: a
// bead within 32 units of their way drifts off, turned away twice as far as it
// stood from the line of the throw.
function cage(no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*83),turn=330;
  const boss=route(roam(no,[[0,96,40],[165,96,40],[194,123,23],[240,121,24],[275,94,56],[495,96,56],[524,123,23],[570,121,24],[605,94,56]],110,end,[80,112,40,60],20),34);
  const cage=[64,308,148,320,128,244,180,256,52,116],balls:{t:number,p:Point,a:number}[]=[];
  for(let o=0;o<end;o+=turn){
    for(const [t,off] of [[115.5,26],[145,-21],[206,28],[221,-60],[221,0],[221,60],[283,38],[299,-60],[299,0],[299,60]]){
      const p=boss(o+t),a=toward(p,lane(o+t))+off*rad;
      balls.push({t:o+t,p,a});
      b.fire(o+t,p.x,p.y,a,75,3.75,.87,5);
      if(off!==-60&&off!==60)bloom(b,o+t,p,85,1.1);
    }
  }
  const bead=(t:number,x:number,y:number,last:number)=>{
    let go=last+r.span(0,20),a=90*rad+r.span(-.8,.8);
    for(const s of balls){
      const dx=x-s.p.x,dy=y-s.p.y,along=dx*cs(s.a)+dy*sn(s.a),side=dy*cs(s.a)-dx*sn(s.a);
      if(along<=0||Math.abs(side)>32)continue;
      const hit=s.t+Math.max(2,(along-Math.sqrt(1024-side*side))/3.75);
      if(hit>t+2&&hit<go){go=hit;a=s.a+1.9*Math.atan2(side,along)}
    }
    b.fire(t,x,y,a,3,[{v:0,d:go-t},{v:0,a:.025,d:44},{v:1.1}],1,1);
    b.span(t-12,t+1,(age,ink)=>ink(93,x,y,0,0,1.15*clip(age/5),.86-.036*age));
  };
  for(let o=0;o<end;o+=turn){
    cage.forEach((v,i)=>{
      const upright=[64,128,256,320].includes(v),plus=[64,128,116,148,180].includes(v),span=upright?224:192;
      for(let j=0;j<(upright?23:20);j++){
        const d=(upright?(plus?3.6:7.6):1.6)+9.6*j,u=plus?d:span-d;
        bead(o+4.8*i+2.88*j,upright?v/2:u,upright?u:v/2,o+288+2*i);
      }
    });
    for(const [t,left] of [[169,0],[247,1]])for(let i=0;i<3;i++)for(let j=0;j<28;j++){
      const d=.5+6.72*j,y=1+64.5*i+d;
      if(y<224&&d<192)bead(o+t+6*i+2.9*j,left?d:192-d,y,o+t+(left?150:185));
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 禁忌「恋の迷路」. From the middle of the field a string of rice, four a frame, turns
// anticlockwise and leaves one opening a round. Behind every opening three rings of
// balls spread, and they too leave a quarter free on that side.
function maze(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),boss=(f:number)=>{const u=clip(f/15);return {x:96,y:42+70*(1-(1-u)**2)}};
  for(let i=0,t=21.5,a=111.8;t<end;i++){
    const frames=i%3===2?20:19,q=boss(t);
    for(let k=0;k<3;k++)for(let j=0;j<24;j++)b.fire(t,q.x,q.y,(a+(j+4.5)*11.25)*rad,1,Math.min(2.38,2.33+.004*i)+.533*k,1,2);
    for(let j=i?1:-22;j<=frames;j++){
      const s=Math.max(0,t+j+.5),p=boss(s),c=a+(j>0?(j-1)*15.56:j*15.56-38.2);
      for(let n=0;n<4;n++)b.fire(s,p.x,p.y,(c+(n-1.5)*3.68)*rad,12,Math.min(1.45,1.4+.005*i),1,1);
    }
    t+=frames;a-=frames===20?26.2:41.8;
  }
  return {visit:b.visit.bind(b),boss};
}

// 禁弾「スターボウブレイク」. Lights of the seven colours string balls across the top
// half: a fan over Flandre, seven slanted lines from the left, seven from the right
// and seven level ones from both sides in turn. A moment later the balls fall, each
// at a pace of its own.
function starbow(no:number,_d:number,end:number):Scene{
  const b=new Barrage(end,20),r=dice(no*89),turn=344,hues=[4,1,2,3,5,8,0];
  const stops=[[0,96,38],[62,45,24],[122,45,24],[165,95,46],[268,95,46],[305,96,58],[366,97,56],[402,113,24],[466,115,25],[512,163,47],[608,164,48],[656,97,61],[714,96,60],[752,73,22],[808,73,23]];
  const boss=route(roam(no,stops,100,end,[46,146,24,58],70),42);
  const line=(t:number,x:number,y:number,a:number,hue:number,v=5.8)=>{
    for(let j=1;j<30;j++){
      const p=at({x:x+r.span(-1.5,1.5),y:y+r.span(-3,3)},a,v*1.85*j),s=t+1.85*j;
      if(p.x<1||p.x>191||p.y<1)break;
      b.fire(s,p.x,p.y,90*rad,hue,[{v:.03,d:r.span(0,12)},...surge(r.span(.024,.06),r.span(1,3.4),.03)],1,1);
      b.span(s-7,s+1,(age,ink)=>ink(90+hue,p.x,p.y,0,0,1.2*clip(age/3),.62-.03*age));
    }
  };
  for(let o=0;o-20<end;o+=turn){
    const p=boss(Math.max(0,o+4));
    for(let j=0;j<13;j++)line(o+7.5,p.x+3*cs((45-22.5*j)*rad),p.y-30,(45-22.5*j)*rad,[4,2,3,3,5,3,5,3,5,5,5,8,0][j],6.2);
    for(let k=0;k<7;k++){
      line(o+63.5+5.2*k,.5,[131,103,100,90,62,43,24][k],([-35,-19,-36,-28,-32,-12,8][k]+r.span(-4,4))*rad,hues[k],5.5);
      line(o+166+5*k,191.5,[124,108,98,88,72,54,36][k],(194+r.span(-6,6))*rad,hues[k],6);
      line(o+262+4.6*k,k%2?191.5:.5,[139,121,102,91,73,54,39][k],(k%2?180:0)*rad,hues[k],5.8);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

/** A bullet that turns back once it is out of sight: at the top and at one side, or only the first time */
function mirror(b:Barrage,t:number,p:Point,a:number,id:number,v:number,margin:number,once=false){
  const steps:Step[]=[];
  let {x,y}=p,u=cs(a),w=sn(a);
  for(let side=false;;){
    const wall=u?((u>0?192+margin:-margin)-x)/(u*v):1e9,rim=w?((w>0?224+margin:-margin)-y)/(w*v):1e9,d=Math.min(wall,rim),last=once&&steps.length>0||(rim<=wall?w>0:side);
    steps.push({v,face:Math.atan2(w,u),d:last?undefined:d});
    if(last)break;
    x+=u*v*d;y+=w*v*d;
    if(wall<rim){u=-u;side=true}else w=-w;
  }
  return b.fire(t,p.x,p.y,a,id,steps);
}

// 禁弾「カタディオプトリック」. One great ball drags eight middle and nine small ones
// behind it, all of them bent back by the sides and the top. Five such trains leave
// upwards, five to the right, five to the left, then five straight up from left to
// right in turn.
function mirrors(no:number,_d:number,end:number):Scene{
  const b=new Barrage(end,20),r=dice(no*97),turn=340;
  const burst=(t:number,x:number,y:number,a:number)=>{
    const p={x,y};
    mirror(b,t,p,a,71,5.2,16);
    for(let i=0;i<9;i++){
      if(i<8)mirror(b,t,p,a+r.span(-.028,.028),51,(303-23*i)/60,8);
      mirror(b,t,p,a+r.span(-.115,.115),1,r.span(.5,1.7),4);
    }
  };
  const stops:number[][]=[];
  for(let o=0;o-10<end;o+=turn){
    stops.push(...[[0,96,44],[30,96,44],[69,144,48],[85,144,48],[132,48,48],[145,48,48],[205,16,48],[254,144,48],[294,96,40]].map(([f,x,y])=>[f+o,x,y]));
    for(let j=0;j<5;j++){
      const a=(j-2)*22.5*rad;
      burst(o-1.2,96,44,a-90*rad);burst(o+84.1,144,48,a);burst(o+144.2,48,48,a+180*rad);burst(o+207+12*j,16+32*j,48,-90*rad);
    }
  }
  return {visit:b.visit.bind(b),boss:route(stops,60)};
}

// 禁弾「過去を刻む時計」. Two hubs with four tapering blades each turn against one
// another, 2.33° a frame, while they cross the field: from side to side, back, then
// both down along the diagonals. Flandre fires a fast fan of 31 over her head and a
// slow one of 17 at the crane, the third time without a pause.
function clock(_no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),boss={x:96,y:40};
  const hub=(t0:number,x:number,y:number,dx:number,dy:number,spin:number)=>b.span(t0-7,t0+152,(age,ink)=>{
    const t=age-7,u=clip((t-24.8)*1.217/128),p={x:x+dx*u,y:y+dy*u},glow=clip((t-2)/3)*clip((141-t)/4),open=clip((t-13.5)/5)*clip((140-t)/9);
    ink(96,p.x,p.y,0,0,.5*clip(age/9)*clip((152-t)/10),1.05);
    if(!glow)return;
    for(let k=0;k<4;k++){
      const a=(spin*2.33*t+90*k)*rad;
      if(open<.1){ink(146,p.x,p.y,96*cs(a),96*sn(a),1,.12);continue}
      for(let j=0;j<27;j++){const q=at(p,a,12+3.4*j),w=2.5*sn(Math.PI*((j+1.5)/29)**.8)*open;ink(141,q.x,q.y,3.4*cs(a),3.4*sn(a),1,w)}
    }
    ink(84,p.x,p.y,0,0,glow,.95);ink(86,p.x,p.y,0,0,glow,.8);
  });
  for(let o=.3;o-7<end;o+=526.2){
    hub(o,160,80,-128,0,-1);hub(o,32,144,128,0,1);
    hub(o+168.3,32,80,128,0,1);hub(o+168.3,160,144,-128,0,-1);
    hub(o+335.7,32,64,128,80,1);hub(o+335.7,160,64,-128,80,-1);
    for(const [t0,fast,slow,gap] of [[29.2,15,10,11.5],[197.5,15,10,11.5],[366.3,16,16,7.7]]){
      for(let j=0;j<fast;j++)for(let i=-15;i<=15;i++)b.fire(o+t0+7.7*j,boss.x,boss.y,(-90+7.5*i)*rad,0,5.47,1,1);
      for(let j=0;j<slow;j++){
        const t=o+t0+gap*j,a=toward(boss,lane(t));
        for(let i=-8;i<=8;i++)b.fire(t,boss.x,boss.y,a+9*i*rad,0,1.94,1,1);
      }
    }
  }
  return {visit:b.visit.bind(b),boss:()=>boss};
}

// QED「４９５年の波紋」. Rings of 88 grains open anywhere in the upper half, each
// sooner and faster than the last, and bend back once at a side or the top. Rows are
// frame, centre, speed; the waits shrink from 109 frames to 25.
const drops=[[-1.4,97,41,1.2],[107.7,83,54,1.32],[203.2,58,66,1.39],[291.4,86.5,52,1.47],[372.6,142,71,1.56],[447.6,154,34,1.64],[514,100,45,1.62],[582,38,48,1.62],
  [645.7,113,68,1.69],[700.9,48,72,1.74],[750.3,149,58,1.81],[795,39,32,1.85],[836.5,115,65,1.84],[878,115,52,1.82],[919.5,103,54,1.82],[960.4,58,46,1.87],[995.5,74.5,54,1.91],
  [1027.9,123.5,70,1.93],[1056.6,167.5,40,1.95],[1082.5,39,24,1.96],[1107.5,96,20,1.98],[1132,134,68,2]];
function ripples(no:number,_d:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*101);
  for(const [t,x,y,v] of drops){
    const a=r()*tau;
    for(let j=0;j<88;j++)mirror(b,t,{x,y},a+j*tau/88,11,v,4,true);
    bloom(b,t+4,{x,y},81,.5,6);
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:40})};
}

// 秘弾「そして誰もいなくなるか?」. Flandre is gone and the crane has to keep running.
// A light glides to where it last was, 92 frames a leg and four legs a life, and all
// the way fires three slow balls, one at the crane and two 60° aside. Five more of
// them follow from frame 405. Later the frame of the field closes in, one kind of
// ring after another: red through the middle, blue straight across at two speeds,
// green in two slanting crowds, yellow on headings that go once round the frame and
// turn 0.94° a frame, one way and the next time the other.
const chase=[[0,8,215],[20,15,200],[40,15,188],[60,43,189],[80,128,190],[100,171,198],[116,182,200],[127,182,198],[140,183,155],[150,183,108],[160,182,69],[180,182,27],[208,182,27],[220,145,29],[240,62,29],[260,9,28],[300,9,28],[320,9,62],[340,9,100],
  [360,24,173],[372,22,187],[388,19,212],[420,20,213],[444,38,213],[476,46,213],[500,96,210],[516,118,205],[524,134,205],[532,156,188],[546,182,147],[560,187,126],[602,187,118],[630,187,88],[644,187,83],[658,175,54],[686,165,45],[714,140,31],[756,111,31],[770,106,30],
  [784,67,29],[798,24,54],[812,25,90],[840,65,132],[860,108,143],[900,107,165],[940,96,188],[1180,98,190],[1200,100,150],[1240,96,173],[1290,85,187],[1430,97,204],[1500,97,188],[1980,90,190],[2020,73,192],[2060,98,196],[2200,94,190],[2340,92,190],[2380,92,150],[2411,92,125]];
function vanish(no:number,_d:number,end:number):Scene{
  const b=new Barrage(end,8),r=dice(no*103),leg=92.3,volleys:[number,Point][]=[];
  const aim=(f:number)=>{
    const i=Math.max(0,chase.findLastIndex(s=>s[0]<=f)),[t,x,y]=chase[i],n=chase[i+1];
    if(!n)return {x,y};
    const u=clip((f-t)/(n[0]-t));return {x:x+(n[1]-x)*u,y:y+(n[2]-y)*u};
  };
  for(const [born,go,x,y] of [[0,20.5,96,48],[373,405,96,48],[432,434,2,0],[464,466,190,0],[526,528,192,224]]){
    const ends=[{x,y}];
    for(let k=0;k<4;k++)ends.push(aim(go+k*leg));
    const light=(f:number)=>{const k=clip((f-go)/leg/4)*3.999|0,p=ends[k],q=ends[k+1],u=1-(1-clip((f-go)/leg-k))**2;return {x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u}};
    const stop=Math.min(803,go+4*leg);
    for(let t=born+1;t<stop;t+=2.35)volleys.push([t,light(t)]);
    b.span(born,stop+4,(age,ink)=>{
      const f=born+age,p=light(f),q=light(f-3),w=clip((stop+4-f)/8);
      ink(96,q.x,q.y,0,0,.8*w,.62);ink(84,p.x,p.y,0,0,w,.72);ink(86,p.x,p.y,0,0,w,.6);
    });
  }
  // The game holds 640 bullets at most. With the pool full the lights fall silent.
  volleys.sort((p,q)=>p[0]-q[0]);
  let live:{e:number}[]=[];
  for(const [t,p] of volleys){
    live=live.filter(s=>s.e>t);
    for(let j=-1;j<=1&&live.length<640;j++)live.push(b.fire(t,p.x,p.y,toward(p,aim(t))+j*60*rad,1,.52,1,1));
  }
  // An edge is a normal, a corner and a length. Odd ones run against the clock.
  const edges=[[0,0,224],[90,0,192],[180,192,224],[-90,224,192]];
  [896,1049,1206,1353,1505,1664,1778,1897,2008,2123,2192,2258,2328,2392].forEach((t,i)=>{
    const kind=i%5,hue=[0,1,3,5,5][kind],step=[15,22.3,22.4,19.6,19.6][kind];
    edges.forEach(([face,line,size],e)=>{
      const turn=e%3?-1:1,shift=r()*step;
      for(let s=shift,j=0;s<size;s+=kind===2?step/2:step,j++){
        const p=e%2?{x:s,y:line}:{x:line,y:s},bend=kind===3?-1:1;
        const ball=(a:number,v:number|Step[])=>b.fire(t,p.x,p.y,a,hue,v,1,1);
        if(kind===0)ball(toward(p,{x:96,y:112}),1.32);
        else if(kind===1)for(const v of [1.62,1.19])ball(face*rad,v);
        else if(kind===2)ball((face+(j%2?-30:22.5)*turn)*rad,j%2?.9:.84);
        else ball((face-47*bend-45*turn*(2*s/size-1))*rad,[{v:1.1,d:2.5},...Array.from({length:23},(_,k)=>({v:1.1,turn:4.7*bend*rad,d:k<22?5:undefined}))]);
        b.span(t-12,t,(age,ink)=>{ink(80+hue,p.x,p.y,0,0,.14*clip(age/3),1);ink(96,p.x,p.y,0,0,clip(age/3),.8)});
      }
    });
  });
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:48}),hidden:()=>true,aim};
}

export const basement:Table=[[[52],selene],[[53],flare],[[54],philosopher],[[55],cranberry],[[56],sword],[[57],four],[[58],cage],[[59],maze],[[60],starbow],[[61],mirrors],[[62],clock],[[63],vanish],[[64],ripples]];

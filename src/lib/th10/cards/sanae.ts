import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,ease,lane,rad,route,roam,toward,type Card,type Step} from '../shots.ts';

// 秘術. Sanae draws two pentagrams in a single stroke each, on Hard a loose
// ring and on Lunatic a third star around them. The figure splits into copies
// that glide apart and halt. Then every grain leaves along the stroke, each
// turned a little further than the one before, and the stars curl open.
export function pentagram(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*31),copies=no===58?3:5,cx=96,cy=64;
  type Pen={R:number,o:number,step:number,n:number,far:number,id:number,hold:number,glow:number};
  const pens:Pen[]=[
    {R:48.6,o:90,step:144,n:20,far:70,id:11,hold:146,glow:81},
    {R:32,o:-90,step:216,n:20,far:47,id:120,hold:no===61?162:149,glow:80},
  ];
  if(no===61)pens.push({R:66,o:-90,step:216,n:15,far:90,id:126,hold:169,glow:0});
  for(let t=36;t<end;t+=210){
    for(const p of pens){
      const turn=(p.step>180?p.step-360:p.step)/p.n,total=5*p.n;
      const at=(i:number)=>{
        const k=Math.floor(i/p.n),q=i/p.n-k,a=(p.o+p.step*k)*rad,c=(p.o+p.step*(k+1))*rad;
        return [cx+p.R*(cs(a)*(1-q)+cs(c)*q),cy+p.R*(sn(a)*(1-q)+sn(c)*q),Math.atan2(sn(c)-sn(a),cs(c)-cs(a))];
      };
      for(let i=0;i<total;i++){
        const [x,y,a]=at(i),born=t+50*i/total,wait=t+62-born;
        const out=(p.o+Math.sign(turn)*142+turn*i)*rad;
        for(let j=0;j<copies;j++){
          const way=(p.o+j*360/copies)*rad,v=2*p.far/40;
          const s=b.fire(born,x,y,a,p.id,[{v:0,d:wait},{v,face:way,a:-v/40,d:40},{v:0,d:p.hold-138},{v:0,face:out,a:.026,d:35},{v:.91}],1,j?0:3);
          if(j)s.show=t+62;
          s.still=a;
        }
      }
      if(p.glow)b.span(t,t+50,(age,ink)=>{const [x,y]=at(Math.min(total-1,age*total/50));ink(p.glow,x,y,0,0,clip((50-age)/4),p.glow===81?.95:.55)});
    }
    if(no===60)for(let i=0;i<42;i++){
      const a=r()*Math.PI*2,q=r.span(52,74),x=cx+q*cs(a),y=cy+q*sn(a),born=t+50*i/42;
      for(let j=0;j<5;j++){
        const way=(-90+j*72)*rad,v=2*r.span(44,66)/40;
        const s=b.fire(born,x,y,a,126,[{v:0,d:t+62-born},{v,face:way,a:-v/40,d:40},{v:0,d:32},{v:0,face:r()*Math.PI*2,a:.026,d:35},{v:.91}],1,j?0:3);
        if(j)s.show=t+62;
      }
    }
  }
  return {visit:b.visit.bind(b),boss:()=>({x:cx,y:cy})};
}

// 奇跡「客星」. Two guest stars throw needles of light while they turn. On Easy
// and Normal they mirror each other, above that both wind the same way round.
export function gueststar(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*17),even=no<=63;
  const step=even?11.25:6.12,v=even?1.67:1.88,long=48;
  for(const side of [-1,1]){
    const x=96+side*64,y=63.5;
    for(let t=even?30+(no-62)*2:34.5,i=0;t<end;t+=2,i++){
      const a=(side<0?(even?0:180)-step*i:180+step*i)*rad,u=cs(a),w=sn(a);
      let d=0;
      while(d<260&&x+u*d>-8&&x+u*d<200&&y+w*d>-8&&y+w*d<232)d+=8;
      b.span(t,t+(d+long)/v,(age,ink)=>{
        const head=v*age,tail=Math.max(0,head-long),n=head-tail;
        ink(151,x+u*tail,y+w*tail,u*n,w*n,1,1);
      });
    }
    b.span(32,end,(age,ink)=>ink(89,x,y,0,0,clip(age/8),no===64?.35:.8+.08*sn(age*1.3)));
  }
  const [every,q]=[[30,1.5],[30,1.5],[60,1.5],[10,2.5]][no-62];
  for(let t=no===65?36:37.5;t<end;t+=every)b.fire(t,96,64,toward({x:96,y:64},lane(t)),90,q,1.1);
  // On Normal a rosette unfolds between them. Every grain runs half a circle
  // and leaves on a tangent, the stem advancing with each volley.
  if(no===63)for(let t=36.75,i=0;t<end;t+=3,i++)for(const side of [1,-1])for(let j=0;j<8;j++){
    const bend:Step[]=Array.from({length:15},(_,k)=>({v:1.32,d:2,turn:side*(k?12:6)*rad}));
    b.fire(t,96,64,(side*3.75*i+45*j)*rad,11,[...bend,{v:1.32,turn:side*6*rad,d:31},{v:1.32*r.span(.75,1.25),turn:r.span(-.45,.45)}],1,2);
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:64})};
}

// 開海. Walls of light close in from both sides and leave a winding channel
// that scrolls down the field. Orbs near Sanae send strings of spheres into it.
export function parting(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*37),low=[167,113,138,158][no-66],v=1.4;
  const drift=(t:number)=>-31*cs((t-low)*2*Math.PI/180);
  for(let t=-165;t<end;t+=4.2)b.span(Math.max(26,t),t+172,(age,ink)=>{
    const f=Math.max(26,t)+age,y=-14+v*(f-t);
    if(y<-2||y>226)return;
    // The first rows are already on their way when the sea begins to part.
    const shut=t<20?ease((f-24)/50):ease((f-t-6)/26),wait=70*(1-shut),d=drift(t+10);
    ink(151,-46,y,Math.max(0,46+47+d-wait),0,1,1.9);
    ink(151,238,y,-Math.max(0,238-146-d-wait),0,1,1.9);
  });
  const boss=route(roam(no*7,[[0,96,64],[70,82,60],[104,104,50]],40,end,[62,130,36,66],34));
  const easy=no===66;
  for(let t=easy?112:93;t<end;t+=easy?37:24.5){
    const h=boss(t),x=Math.max(34,Math.min(158,h.x+r.span(-48,48))),y=Math.max(18,h.y+r.span(-26,24)),up=r.span(-1.1,-.5),side=r.span(-.2,.2);
    const at=(f:number)=>{const s=Math.max(0,f-t-14);return {x:x+side*s,y:y+up*s*.7}};
    b.span(t,t+38,(age,ink)=>{const p=at(t+age);ink(no<68?80:81,p.x,p.y,0,0,clip(age/6)*clip((38-age)/12),.95)});
    for(let i=0;i<14;i++){
      const s=t+11+i*1.6,p=at(s),run:Step[]=[{v:2.4,a:.13,d:22},{v:5.3}];
      b.fire(s,p.x,p.y,toward(p,lane(t+11))+r.span(-.01,.01),0,run,1,2);
      if(no>=68)b.fire(s,p.x,p.y,90*rad,1,run,1,2);
      if(no===69)for(const a of [57,123])b.fire(s,p.x,p.y,a*rad,1,run,1,2);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 準備. Two pens draw a small star in opposite directions. It multiplies into
// a wreath of ten, and later each stroke slips away along its own line. Red
// strokes fan out on the way, blue ones stay straight.
export function rite(no:number,end:number):Card{
  const b=new Barrage(end),cry=no>=72;
  type Star={R:number,D:number,n:number,id:number,off:number,fan:number};
  const red:Star={R:no===73?24:17,D:no<72?46:68,n:no===70?5:no===71?10:12,id:0,off:-15.5,fan:-80};
  const blue:Star={R:no<72?24:31.5,D:no<72?70:92,n:no===70?5:no===71?10:12,id:1,off:-17.5,fan:14};
  const boss=route([[0,96,64],[200,108,46],[380,92,44],[560,110,54],[740,86,48],[920,100,56]],24);
  const [acc,v]=no===73?[.031,1.25]:[.025,.89];
  for(let k=0,t=25;t<end;t=25+180*(++k>>1)+(k&1)*79){
    const c=boss(t+40);
    for(const p of cry?[blue,red]:[k&1?blue:red])for(const pen of [1,-1]){
      const apex=(q:number)=>{const a=(90+pen*144*q)*rad;return [p.R*cs(a),p.R*sn(a)]};
      const at=(q:number)=>{const m=Math.min(4,Math.floor(q)),[x,y]=apex(m),[u,w]=apex(m+1),s=q-m;return [x+(u-x)*s,y+(w-y)*s,Math.atan2(w-y,u-x)]};
      for(let i=0;i<5*p.n;i++){
        const m=Math.floor(i/p.n),j=i%p.n,[ax,ay]=apex(m),[bx,by]=apex(m+1),s=(j+1)/p.n;
        const x=c.x+ax+(bx-ax)*s,y=c.y+ay+(by-ay)*s,h=Math.atan2(by-ay,bx-ax),born=t+30*i/(5*p.n);
        for(let q=0;q<5;q++){
          const way=(90+(pen>0?0:36)+72*q)*rad,go=p.D/20;
          const shot=b.fire(born,x,y,h,p.id,[{v:0,d:t+37-born},{v:go,face:way,a:-go/40,d:40},{v:0,d:8},
            {v:0,face:h+pen*(p.off+p.fan*j/p.n)*rad,a:acc,d:v/acc},{v}],1,q?0:3);
          if(q)shot.show=t+37;
        }
      }
      b.span(t,t+33,(age,ink)=>{const [x,y]=at(5*clip(age/30));ink(p.id?81:80,c.x+x,c.y+y,0,0,clip((33-age)/3),.75)});
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 奇跡「神の風」 and 大奇跡「八坂の神風」. The seeds of a sunflower: every grain is
// set down one golden angle further round and a little further out, then left
// almost still. When the wind rises they all go off at 132° to the spoke, so
// the whole head tightens into a ring before it bursts.
export function wind(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*41),cx=96,cy=112;
  const hard=no>=76,lunatic=no===77;
  const period=no<=75?150:91,rate=lunatic?3:2,grow=lunatic?.78:.49,top=lunatic?1.9:no===76?1.45:1;
  const length=[166,166,200,128][no-74],first=[-18,-18,-15,-19][no-74];
  for(let k=0;first+period*k<end;k++){
    const start=first+period*k,side=k%2?1:-1,from=r()*360;
    for(let i=2;i<length*rate;i++){
      const s=i/rate,t=start+s,d=grow*s,a=(from+side*137.508*i)*rad;
      if(d>112)break;
      const x=cx+d*cs(a),y=cy+d*sn(a),h=a-side*132*rad;
      // Lunatic lets the rim go first and works inwards.
      const go=lunatic?start+229-d:start+(hard?201:181);
      if(go<=t+4)continue;
      const green=hard&&!lunatic?(Math.floor((t+73)/90)+1)%2:k%2;
      b.fire(t,x,y,h,green?13:11,[{v:.1,d:go-t},{v:.1,a:.026,d:(top-.1)/.026},{v:top}],1,5);
    }
  }
  const gale=[[171,150,1],[174,25,1.5],[118,25,1.5],[115,25,1.5]][no-74];
  for(let t=gale[0],k=0;t<end;t+=gale[1],k++){
    b.ring(t,cx,cy,16,r()*tau,51,gale[2],.95);
    b.span(t-16,t+4,(age,ink)=>ink(81,cx,cy,0,0,clip(age/10)*clip((20-age)/5),1.1));
  }
  return {visit:b.visit.bind(b),boss:()=>({x:cx,y:cy})};
}

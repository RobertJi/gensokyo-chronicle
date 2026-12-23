import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Card,type Step} from '../shots.ts';

// 神祭 and 奇祭. Sacred pillars fall as columns of light, each pair closer to
// the middle and slower than the last. Charms hang in the air and then make for
// the player. On the upper levels sparks climb from both lower corners.
export function pillars(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*43);
  const at=[44,52,60,68,76,84,92,101,116,134].map(t=>t-2.8);
  const pace=[20.5,19.5,17,15,13.5,11.5,9.6,8,6.5,5];
  for(let w=0;40+196*w<end;w++)at.forEach((t0,k)=>{
    const t=t0+196*w,v=pace[k],x=8.2+8.35*k;
    b.span(t,t+(224+215)/v,(age,ink)=>{
      const head=v*age,tail=head-215;
      for(const p of [x,192-x])ink(152,p,tail,0,215,1,1);
    });
  });
  const boss=route(roam(no*11,[[0,96,56],[40,96,56],[78,no===78?66:100,50]],62,end,[64,128,42,58],26));
  const ways=[4,8,8,16][no-78],every=no===81?20:30;
  for(let t=37,k=0;t<end;t+=every,k++){
    const c=boss(t),turn=r()*tau;
    for(let j=0;j<ways;j++){
      const a=(k?turn:-Math.PI/2)+j*tau/ways,go=3.1,far=go*16,p={x:c.x+far*cs(a),y:c.y+far*sn(a)};
      b.fire(t,c.x,c.y,a,41,[{v:go,a:-go/32,d:32},{v:0,d:6},{v:0,face:toward(p,lane(t+44)),a:.06,d:16.7},{v:1}],1,4);
    }
  }
  if(no>=80)for(let w=0;w*196<end;w++)for(let i=0;i<10;i++)for(const side of [1,-1]){
    const t=53+196*w+6.3*i,x=96-side*(96-6*i);
    for(const a of [-90,-45,-135])b.fire(t,x,226,a*rad,0,.6);
  }
  return {visit:b.visit.bind(b),boss};
}

// 筒粥 and 贄符. Rings of grain swell from two bowls side by side, on Lunatic
// with a third between them. At the rim every husk splits off a slow seed.
export function porridge(no:number,end:number):Card{
  const b=new Barrage(end),n=no===82?34:50,every=no===84?17.6:25;
  const pour=(t:number,x:number,y:number,id:number,colour:number,seed:number,start:number)=>{
    for(let j=0;j<n;j++){
      const a=start+j*tau/n,far=5.72*30-.143*450;
      b.fire(t,x,y,a,id,[{v:5.72,a:-.143,d:30},{v:1.43}],1,4,30);
      const s=b.fire(t+30,x+far*cs(a),y+far*sn(a),a,seed,.8,1,5);
      s.show=t+30;
    }
    b.span(t-5,t+4,(age,ink)=>ink(colour,x,y,0,0,clip(age/3)*clip((9-age)/4),1.15));
  };
  for(let t=36.4;t<end;t+=every){
    pour(t,80,84,no<84?130+4:133,no<84?82:87,no<84?14:13,-Math.PI/2);
    pour(t,112,84,130,80,18,-Math.PI/2);
  }
  if(no===85)for(let t=50;t<end;t+=25)pour(t,96,72,131,81,11,-Math.PI/2);
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:84})};
}

// 「御射山御狩神事」. Five brushes sweep out and back in one long spiral. They
// lay down spheres that drift away and knives that wait, then hunt the player.
export function hunt(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*47),boss=route(roam(no,[[0,96,62],[186,96,76]],152,end,[76,116,56,78],22),24);
  const reach=[[0,4],[6,34],[10,40],[14,50],[18,55],[22,58],[26,59.5],[36,60],[41,54],[46,46],[50,39],[54,31],[58,21],[62,10]];
  const bend=[[0,-34],[6,4],[10,18],[14,28],[18,42],[22,57],[26,72],[36,113],[42,143],[46,165],[50,187],[54,212],[58,240],[62,275]];
  const look=(table:number[][],s:number)=>{let i=0;while(i<table.length-2&&table[i+1][0]<s)i++;const [a,p]=table[i],[c,q]=table[i+1];return p+(q-p)*(s-a)/(c-a)};
  for(let k=0,t0=36;t0<end;t0+=152,k++){
    const side=k%2?-1:1,from=k?r()*72:18,c=boss(t0+30);
    const at=(s:number,j:number)=>{const q=look(reach,s),a=(from+side*look(bend,s)+72*j)*rad;return {x:c.x+q*cs(a),y:c.y+q*sn(a),a}};
    for(let s=.6;s<62;s+=1.05)for(let j=0;j<5;j++){
      const p=at(s,j),t=t0+s,gone=t0+72+s*1.22,h=p.a+(side*34*sn(s*.21+.6)+r.span(-26,26))*rad;
      b.fire(t,p.x,p.y,h,51,[{v:0,d:32},{v:0,a:.07,d:1.8/.07},{v:1.8}],.8,4);
      b.fire(t,p.x,p.y,90*rad,100,[{v:0,d:gone-t},{v:0,face:toward(p,lane(gone))*.6+(90+r.span(-9,9))*rad*.4,a:.055,d:2/.055},{v:2}],1.3,4);
    }
    b.span(t0,t0+64,(age,ink)=>{for(let j=0;j<5;j++){const p=at(age,j);ink(80,p.x,p.y,0,0,clip(age/4)*clip((64-age)/5),.6)}});
  }
  return {visit:b.visit.bind(b),boss};
}

// 神秘. Spring water swings round from below to above, first left, then right.
// Drops that leave through a side come back in on the other.
export function spring(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*53),laps=no===88?1:3;
  const boss=route(roam(no*3,[[0,97,62],[132,96,48]],100,end,[78,114,46,64],20));
  for(let k=0;36+100*k<end;k++){
    const t0=36+100*k,left=k%2===0,id=left?163:162;
    for(let s=0;s<90;s+=.8){
      const t=t0+s,c=boss(t),swing=(43-.78*s+r.span(-7,7)),a=(left?180-swing:swing)*rad;
      const u=3.9*cs(a),w=3.9*sn(a);
      let at=t,x=c.x+u*1.5,y=c.y+w*1.5;
      for(let lap=0;lap<=laps;lap++){
        const cross=((u>0?192+8:-8)-x)/u;
        b.fire(at,x,y,a,id,3.9,1,lap?0:3,cross);
        at+=cross;y+=w*cross;x=u>0?-8:200;
        if(y<-10||y>234)break;
      }
    }
    b.span(t0-6,t0+93,(age,ink)=>{const c=boss(t0-6+age);ink(left?87:88,c.x,c.y,0,0,clip(age/6)*clip((99-age)/6),1)});
  }
  return {visit:b.visit.bind(b),boss};
}

// 天水 and 天竜. Beads of rain brake just above the ground and burst. The two
// outer gutters throw petals that turn slowly round, the inner ones answer
// with grain aimed at the player.
export function rain(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*59);
  const inner=[[63,128],[43,77,112,146],[43,60,77,112,129,146],[47,62,78,112,130,146]][no-90],tint=no===90?[15,12]:inner.map((_,i)=>[15,13,13,12,12,11][Math.round(i*5/(inner.length-1))]);
  const bead=(t:number,x:number,burst:(f:number)=>void)=>{
    b.fire(t,x,0,90*rad,91,[{v:9.9,a:-.33,d:30},{v:0}],1,3,32);
    b.span(t+29,t+36,(age,ink)=>ink(89,x,148.5,0,0,.6*clip((7-age)/6),.45));
    burst(t+30);
  };
  const petals=(first:number,cx:number,id:number,course:(f:number)=>number)=>{
    for(let t=first;t<end;t+=3.8){
      const x=cx+6*sn(t*.045+cx)+r.span(-2,2);
      bead(t,x,f=>{for(let i=0;i<(no===90?2:1);i++)b.fire(f+i*1.6,x,148,(course(f)+r.span(-9,9))*rad,id,no===90?1.05:1.2)});
    }
  };
  if(no===90){
    petals(44,15,20,f=>-92+.8*Math.max(0,f-150));
    petals(88,177,24,f=>-88-.75*Math.max(0,f-170));
  }else{
    petals(44,15,20,f=>75-1.15*(f-240));
    petals(92,177,24,f=>255+1.45*(f-240));
  }
  inner.forEach((cx,i)=>{
    for(let t=66+i*(no===90?24:9.7);t<end;t+=no===90?4:7.3){
      const x=cx+6*sn(t*.04+i*2)+r.span(-2.5,2.5);
      bead(t,x,f=>{for(let k=0;k<2;k++)b.fire(f+k*2,x,148,toward({x,y:148},lane(f))+r.span(-.11,.11),tint[i],1.9)});
    }
  });
  return {visit:b.visit.bind(b),boss:route(roam(no,[[0,96,56],[130,108,52]],110,end,[72,122,40,60],26))};
}

// 「マウンテン・オブ・フェイス」 and 「風神様の神徳」. Five brushes lay charms along
// three wreaths, each outside the last: five circles through the centre, five
// petals between them, five wide petals between those. The inner wreath lets
// go first. Its charms cross the middle in short files and stream outwards.
export function faith(no:number,end:number):Card{
  const b=new Barrage(end),period=[148,138,128,110][no-94],lead=[91,90,86,84][no-94];
  type Wreath={R:number,D:number,turn:number,half:number,n:number,files:number,s:number,e:number,go:number,off:number,fan:number,v:number,ids:number[]};
  const easy=no===94;
  const wreaths:Wreath[]=[
    {R:24,D:24,turn:0,half:176,n:48,files:12,s:0,e:36,go:lead,off:181,fan:33,v:.8,ids:[40,43]},
    {R:26,D:42,turn:36,half:108,n:easy?30:42,files:easy?10:12,s:37,e:57,go:easy?128:lead+42,off:easy?237:181,fan:easy?790:33,v:easy?.6:.85,ids:[44,43]},
    {R:37,D:57.5,turn:0,half:102,n:easy?40:55,files:easy?10:11,s:57,e:81,go:easy?147:lead+68,off:easy?151:181,fan:easy?896:33,v:easy?.45:.95,ids:[41,42]},
  ];
  for(let k=0,t0=12;t0<end;t0+=period,k++){
    const side=k%2?-1:1,tone=k%2,shift=k?((k*41)%72-36)*.12:0;
    for(const w of wreaths)for(let j=0;j<5;j++){
      const c=-90+w.turn+72*j+shift;
      const place=(u:number)=>{const q=c+side*w.half*(2*u-1);return {x:96+w.D*cs(c*rad)+w.R*cs(q*rad),y:80+w.D*sn(c*rad)+w.R*sn(q*rad),q}};
      for(let i=0;i<w.n;i++){
        const p=place(i/w.n),file=Math.floor(i*w.files/w.n),mid=place((file+.5)/w.files).q;
        const h=mid+side*(w.off+w.fan*(file+.5)/w.files),born=t0+w.s+(w.e-w.s)*i/w.n;
        b.fire(born,p.x,p.y,p.q*rad,w.ids[tone],[{v:0,d:t0+w.go-born},{v:0,face:h*rad,a:.0145,d:w.v/.0145},{v:w.v}],1,3);
      }
      b.span(t0+w.s,t0+w.e+3,(age,ink)=>{const p=place(Math.min(1,age/(w.e-w.s)));ink(89,p.x,p.y,0,0,.75*clip(age/3)*clip((w.e-w.s+3-age)/3),.55)});
    }
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:80})};
}

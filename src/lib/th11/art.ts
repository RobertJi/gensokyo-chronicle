import {chainHeads} from './capital.ts';
import {tau} from '../th12/field.ts';
import {beam,bullet} from '../th08/art.ts';
type Pen=CanvasRenderingContext2D;

function lance(ctx:Pen,x:number,y:number,u:number,v:number,a:number){
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
  ctx.scale(93,30);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'white');g.addColorStop(.62,'#fffaff');g.addColorStop(.72,'#ffeafa');
  g.addColorStop(.78,'#ffb6de');g.addColorStop(.88,'#fa68cc59');g.addColorStop(1,'#e837a900');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
const tiles=new Map<number,HTMLCanvasElement>();
function grains(ctx:Pen,id:number,x:number,y:number,u:number,v:number,a:number,needle:boolean){
  const key=id+(needle?100:0);
  let tile=tiles.get(key);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=80;
    const p=tile.getContext('2d')!;
    p.translate(40,40);p.scale(2,2);
    if(id===68||id===69){
      const g=p.createRadialGradient(0,0,0,0,0,17);
      g.addColorStop(0,'white');g.addColorStop(.56,'#fffbfb');g.addColorStop(.67,id===68?'#ffe0db':'#dfddff');
      g.addColorStop(.79,id===68?'#ff977b97':'#97a5ff8f');g.addColorStop(1,'#f9e1ff00');
      p.fillStyle=g;p.fillRect(-17,-17,34,34);
    }else if(id===61){
      for(const [r,color] of [[14,'#171939'],[13,'#52c6ef'],[11.25,'#f1fdff']] as const){
        p.beginPath();p.arc(0,0,r,0,Math.PI*2);p.fillStyle=color;p.fill();
      }
    }else{
      const h=id===12?'#7affb3':id===15?(needle?'#ff785c':'#ff9aba'):'#e8a0fb';
      const g=p.createRadialGradient(0,0,0,0,0,11);
      g.addColorStop(0,'#fff');g.addColorStop(.37,h+(needle?'74':'33'));g.addColorStop(1,h+'00');
      p.fillStyle=g;p.fillRect(-11,-11,22,22);
      p.beginPath();p.moveTo(-6.6,0);p.quadraticCurveTo(needle?6:2,-6.4,6.5,0);
      p.quadraticCurveTo(needle?6:2,6.4,-6.6,0);p.fillStyle=h;p.fill();
      p.beginPath();p.ellipse(needle?1.2:0,0,5.13,2.27,0,0,Math.PI*2);
      p.fillStyle='#fff9f2';p.fill();
    }
    tiles.set(key,tile);
  }
  ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);
  if(id!==61&&id!==68&&id!==69)ctx.rotate(Math.atan2(v,u));
  const r=needle||id===61||id===68||id===69?20:16.4;
  ctx.drawImage(tile,-r,-r,2*r,2*r);ctx.restore();
}
export function bridgeLight(ctx:Pen,no:number,f:number,data:Uint16Array,x:number,y:number){
  function soft(u:number,v:number,r:number,alpha:number,color:string){
    const g=ctx.createRadialGradient(2*u,2*v,0,2*u,2*v,r);
    g.addColorStop(0,'#f4fff2');g.addColorStop(.29,color+'af');g.addColorStop(.86,color+'19');g.addColorStop(1,color+'00');
    ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=g;ctx.fillRect(2*u-r,2*v-r,2*r,2*r);ctx.restore();
  }
  if(no>=67){
    for(let j=0;j<7;j++){
      const a=(f*.04+j*tau/7),d=11+3*Math.sin(1.8*a+.02*f);
      soft(x+d*Math.cos(a),y+d*Math.sin(a),48,.49,'#75e1ff');
    }
    soft(x,y,67,.96,'#96f3ff');
    return;
  }
  if(no>=63){soft(x,y,40,.6,'#b0afff');return}
  if(no>=59){
    for(let i=0,p=1;i<data[0];i++){
      const t=f%700-data[p];
      if(t<4&&t> -43)soft(data[p+1],data[p+2],107+Math.max(-36,t),.74*Math.sin((t+43)*Math.PI/47),'#fde3e6');
      p+=5+5*data[p+4];
    }
    return;
  }
  if(no>=43){
    if(no<=46){
      const z=Math.max(0,1-Math.abs(f%100-78)/15);
      soft(x,y,75,.26+z*.52,'#ef207e');
      if(no>=44){
        ctx.save();ctx.lineWidth=no===44?10:19;ctx.strokeStyle='#cbc5ff7d';
        ctx.shadowBlur=11;ctx.shadowColor='#9f69ff';ctx.beginPath();ctx.arc(2*x,2*y,64,0,tau);ctx.stroke();ctx.restore();
      }
    }else if(no<=50){
      const t=f%90;
      soft(x,y,62+21*Math.sin(t*.08),.33+.56*Math.pow(Math.sin(t*Math.PI/90),4),'#fb99ff');
    }else if(no>=55)soft(x,y,83,.8,'#fa65a5');
    return;
  }
  if(no>=39){
    const t=f%240;
    for(const at of [21,60,118]){
      const glow=(t-at+9)/21;
      if(glow>=0&&glow<1)soft(x,y,65+glow*74,.66*Math.sin(Math.PI*glow),'#ffdfef');
    }
  }else if(no>=35)return;
  else if(no>=31){
    if(f>132&&(f-132)%105<90)soft(x,y,61,.86,'#b6b3ff');
  }else if(no>=27){
    for(const [lag,size] of [[0,27],[2.5,24],[5,20]])chainHeads(no,Math.max(0,f-lag),(x,y,k)=>soft(x,y,size*2,.42*k,'#f3b9ff'));
  }else if(no<=14){
    const phase=f%720;
    for(let i=0;i<data.length;i+=3){
      const gap=data[i]-phase;
      if(gap< -6||gap>29||Math.floor(data[i]/240)!==Math.floor(phase/240))continue;
      const k=Math.sin((gap+6)*Math.PI/35);
      soft(data[i+1]/4,data[i+2]/4,32+15*k,k*.5,'#c0ff9d');
    }
  }else if(no<=18){
    const t=(f+27)%45;
    if(t>=26){
      const j=Math.floor((f+27)/45)%12;
      soft(data[3*j]/4,data[3*j+1]/4,62-(t-26),Math.sin(Math.PI*(t-26)/19),'#7fff7b');
    }
  }else if(no<=22){
    const t=f%(no===22?121:196);
    soft(x,y,76,.5,'#92aaff');soft(192-x,y,76,.48,'#ff7665');
    if(t<(no===22?80:160)){
      const q=t%40;
      soft(192-x,y,60,.83*Math.max(0,1-Math.abs(q-5)/7),'#9cff94');
    }
  }else if(no>=25)soft(x,y,34,.7,'#f34d61');
}

function bridgeTile(ctx:Pen,id:number,x:number,y:number,u:number,v:number,a:number){
  const key=id===201?300+Math.floor(15*Math.min(1,Math.max(0,(v-65)/70))):id+500;
  let tile=tiles.get(key);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=160;
    const p=tile.getContext('2d')!;
    p.translate(80,80);p.scale(2,2);
    if(id===201){
      const tone=key-300;
      p.beginPath();p.moveTo(-6,0);p.quadraticCurveTo(1,-7,6,0);p.quadraticCurveTo(1,7,-6,0);
      p.fillStyle='white';p.strokeStyle='rgb(252,'+(140-tone*6)+','+(215-tone*11)+')';p.lineWidth=1.5;
      p.fill();p.stroke();
    }else if(id===95){
      p.fillStyle='#ff9075';p.beginPath();p.moveTo(8,0);p.lineTo(-6,-3);p.lineTo(-6,3);p.fill();
      p.fillStyle='#fff3db';p.fillRect(-4,-1.65,10,3.3);
    }else{
      const r=id===62?14:id===63?9:id===132?33:id===119?15:5;
      const g=p.createRadialGradient(0,0,0,0,0,r);
      const stops:[number,string][]=id===62?
        [[0,'white'],[.73,'#edfffc'],[.83,'#8ffeb7'],[.9,'#2dd979'],[.98,'#132537'],[1,'#06172700']]:
        id===63?[[0,'white'],[.3,'#d9ffe9'],[.52,'#58f0a0'],[.82,'#1fc56c'],[.95,'#0b3a2e'],[1,'#06172700']]:
        id===132?[[0,'#0c1929'],[.12,'#001c17'],[.49,'#20ea25'],[.77,'#efffe9'],[.9,'white'],[1,'#f1fff200']]:
        id===119?[[0,'white'],[.3,'#fff'],[.4,'#c3e2ff'],[.52,'#5a96ffa8'],[.75,'#4b7dde30'],[1,'#4b7dde00']]:
        [[0,'white'],[.49,'#fffcf5'],[.8,'#d7cdff'],[1,'#918fff00']];
      for(const [k,color] of stops)g.addColorStop(k,color);
      p.fillStyle=g;p.fillRect(-r,-r,2*r,2*r);
    }
    tiles.set(key,tile);
  }
  const r=id===132?36:id===28?6:16;
  ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
  if(id===201||id===95)ctx.rotate(id===201?u:Math.atan2(v,u));
  ctx.drawImage(tile,80-r*2,80-r*2,4*r,4*r,-r,-r,r*2,r*2);ctx.restore();
}
function chain(ctx:Pen,x:number,y:number,r:number,a:number,t:number){
  if(r<=0)return;
  ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(.49*t);
  ctx.beginPath();ctx.arc(0,0,r*2,0,tau);
  for(const [size,c] of [[11,'#5749ffa9'],[6,'#c1afff'],[2,'#ecefff']] as const){
    ctx.strokeStyle=c;ctx.lineWidth=size;ctx.stroke();
  }
  ctx.fillStyle='#f5eeff';ctx.strokeStyle='#8484ff';ctx.lineWidth=1;
  ctx.beginPath();
  for(let i=0;i<44;i++){
    const f=tau*i/44,u=Math.cos(f),v=Math.sin(f);
    ctx.moveTo((2*r-6)*u,(2*r-6)*v);ctx.lineTo(2*r*u+3*v,2*r*v-3*u);
    ctx.lineTo((2*r+6)*u,(2*r+6)*v);ctx.lineTo(2*r*u-3*v,2*r*v+3*u);ctx.closePath();
  }
  ctx.stroke();ctx.fill();ctx.restore();
}
function facet(ctx:Pen,id:number,x:number,y:number,u:number,v:number,a:number){
  const dart=id===202,key=dart?1200+Math.round(v*18):1000+id;
  let tile=tiles.get(key);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=192;
    const p=tile.getContext('2d')!;
    p.translate(96,96);p.scale(2.5,2.5);
    if(id>=130&&!dart){
      const color=id===135?'#fa2446':id===130?'#3658fc':'#6334d2';
      const g=p.createRadialGradient(0,0,0,0,0,34);
      g.addColorStop(0,'#100625ed');g.addColorStop(.3,'#211654ee');g.addColorStop(.47,color);
      g.addColorStop(.62,'#f3e6ff');g.addColorStop(.8,'white');g.addColorStop(.9,'#fffeff');g.addColorStop(1,'#eee8ff00');
      p.fillStyle=g;p.fillRect(-34,-34,68,68);
    }else if(dart){
      const h='hsl('+(284+(key-1200)*4)+' 92% 62%)';
      const halo=p.createRadialGradient(0,0,0,0,0,11);
      halo.addColorStop(0,h);halo.addColorStop(.6,key<1209?'#a94dff3a':'#ff6a6a3a');halo.addColorStop(1,'#e93eb100');
      p.fillStyle=halo;p.fillRect(-13,-13,26,26);
      p.fillStyle=h;p.strokeStyle='#31163f';p.lineWidth=1;
      p.beginPath();p.moveTo(8,0);p.lineTo(-3.5,-6.2);p.lineTo(-6,0);p.lineTo(-3.5,6.2);p.closePath();p.fill();p.stroke();
      p.fillStyle='#fff1e7';p.beginPath();
      p.moveTo(7,0);p.lineTo(-3,-4);p.lineTo(-4,-2);
      p.moveTo(6,0);p.lineTo(-3,4);p.lineTo(-4,2);p.fill();
      p.beginPath();p.ellipse(1,0,2,1,0,0,tau);p.fill();
    }else{
      const color=id===100?'#6a62ff':id===101?'#62f1ff':id===105?'#f3566d':'#e695fc';
      p.fillStyle=color;p.strokeStyle=color+'a6';p.lineWidth=1;
      p.beginPath();p.moveTo(9,0);p.lineTo(4,-3.7);p.lineTo(-6,-3);p.lineTo(-9,0);p.lineTo(-6,3);p.lineTo(4,3.7);p.closePath();
      p.fill();p.stroke();p.fillStyle='#ffffffae';p.beginPath();p.moveTo(-6,-1.7);p.lineTo(6,-.8);p.lineTo(0,1.4);p.closePath();p.fill();
    }
    tiles.set(key,tile);
  }
  const r=id>=130&&!dart?36:14;
  ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
  if(id<130||dart)ctx.rotate(dart?u:Math.atan2(v,u));
  const w=r===14?15.5:r;
  ctx.drawImage(tile,96-r*2.5,96-r*2.5,r*5,r*5,-w,-w,w*2,w*2);ctx.restore();
}

// Only three flower tiles are cached. Every petal is drawn in local
// coordinates so that it can grow smoothly out of the same moving bead.
function bloom(ctx:Pen,id:number,x:number,y:number,open:number,angle:number,alpha:number,t:number){
  const key=7300+id;
  const [line,shade,middle,light,rim]=id===216
    ?['#484fff','#17126b','#1e44f9','#268aff','#c9eeff']
    :id===217?['#fff383','#368210','#b3f90a','#faee25','#fffdb2']
    :['#ff3141','#940418','#fd380a','#ffb80c','#fff992'];
  let tile=tiles.get(key);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=144;
    const p=tile.getContext('2d')!;
    p.translate(72,72);
    p.lineJoin='round';p.lineCap='round';
    const halo=p.createRadialGradient(0,0,27,0,0,72);
    halo.addColorStop(0,shade);halo.addColorStop(.37,middle);halo.addColorStop(1,middle+'00');
    p.fillStyle=halo;p.fillRect(-72,-72,144,144);
    for(let layer=0;layer<5;layer++){
      const radius=[60,48,36,24,13][layer],n=[6,5,4,4,3][layer];
      const span=[.63,.74,.85,.89,1.13][layer];
      for(let j=0;j<n;j++){
        const twist=Math.sin(1.87*j+layer);
        p.save();p.rotate(tau*j/n+layer*2.3+.12*twist);
        p.scale(radius*span,radius*(1+twist*.065));
        const g=p.createLinearGradient(0,-1,0,-.24);
        g.addColorStop(0,rim);g.addColorStop(.21,light);
        g.addColorStop(.59,middle);g.addColorStop(.94,shade);g.addColorStop(1,middle);
        p.beginPath();p.moveTo(-.95,-.51);
        p.bezierCurveTo(-1.06,-.84,-.55,-.85,-.27,-.98);
        p.bezierCurveTo(.01,-1.07,.43,-.84,.79,-.78);
        p.bezierCurveTo(1.06,-.56,.79,-.32,.32,-.13);
        p.quadraticCurveTo(-.43,-.16,-.95,-.51);
        p.fillStyle=g;p.fill();p.strokeStyle=shade+'7a';p.lineWidth=.027;p.stroke();
        p.beginPath();p.moveTo(-.96,-.59);
        p.quadraticCurveTo(-.65,-.84,-.22,-.94);
        p.bezierCurveTo(.14,-1.02,.12,-.73,.56,-.78);
        p.lineWidth=.058;p.strokeStyle=rim+'cd';p.stroke();
        p.restore();
      }
    }
    p.beginPath();
    for(let i=0;i<=48;i++){
      const r=i*.28;p.lineTo(r*Math.cos(i*.27),r*Math.sin(i*.27));
    }
    p.strokeStyle=light;p.lineWidth=2.6;p.stroke();
    tiles.set(key,tile);
  }
  ctx.save();ctx.globalAlpha*=alpha;
  ctx.beginPath();ctx.arc(x,y,5.25,0,tau);
  ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2.2;ctx.strokeStyle=line;ctx.stroke();
  ctx.globalAlpha*=.27;ctx.lineWidth=5;ctx.stroke();
  ctx.globalAlpha/=.27;
  if(open>0){
    ctx.translate(x,y);ctx.rotate(angle%tau+.37*t);
    ctx.globalAlpha*=Math.min(1,3*open);
    const r=6.5+26*open;
    ctx.drawImage(tile,-r,-r,2*r,2*r);
  }
  ctx.restore();
}

// 「百万鬼夜行」的弹几乎是纯白的，只在边上带一圈淡色。
function pearl(ctx:Pen,id:number,x:number,y:number,a:number){
  const key=4600+id;let tile=tiles.get(key);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=96;
    const p=tile.getContext('2d')!;p.translate(48,48);
    const g=p.createRadialGradient(0,0,0,0,0,46);
    const stops:[number,string][]=id>=68?[[0,'white'],[.84,'white'],[.92,id===69?'#dfe3ffb8':'#ffeee9b8'],[1,'#ffffff00']]:
      [[0,'white'],[.62,'white'],[.72,id===60?'#a9b0f4':'#d8404f'],[.8,id===60?'#a9b0f4':'#d8404f'],[.88,'#fffaff'],[.95,'#ffffffb0'],[1,'#ffffff00']];
    for(const [k,c] of stops)g.addColorStop(k,c);
    p.fillStyle=g;p.fillRect(-46,-46,92,92);tiles.set(key,tile);
  }
  const r=id>=68?11.5:id===60?11:9.5;
  ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-r,y-r,2*r,2*r);ctx.restore();
}
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number){
  if(no===174&&id===137)return facet(ctx,id,x,y,u,v,a);
  if(id>=216&&id<=218)return bloom(ctx,id,x,y,u,v,a,t);
  if(id===200)return lance(ctx,x,y,u,v,a);
  if(no<=10)return grains(ctx,id,x,y,u,v,a,no>=7);
  if(no<=26)return bridgeTile(ctx,id,x,y,u,v,a);
  if(no<=42){
    if(id===160)return chain(ctx,x,y,u,a,t);
    if(id===28)return bridgeTile(ctx,id,x,y,u,v,a);
    if(id>=100)return facet(ctx,id,x,y,u,v,a);
    if(id===8)return bullet(ctx,id,x,y,0,a);
  }
  if(no>=43&&no<=58){
    if(id===137)return facet(ctx,id,x,y,u,v,a);
    if(id===28)return bridgeTile(ctx,id,x,y,u,v,a);
    if(id===156){
      if(y<105){
        ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a*Math.min(1,(105-y)/20);
        const h=ctx.createRadialGradient(0,0,0,0,0,19);
        h.addColorStop(0,'white');h.addColorStop(.45,'#ffd8ed');h.addColorStop(1,'#ff59bf00');
        ctx.fillStyle=h;ctx.fillRect(-19,-19,38,38);ctx.restore();
      }
      ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y+v);ctx.scale(4,v);
      const g=ctx.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'white');g.addColorStop(.43,'#fff9ff');g.addColorStop(.72,'#ffd3f6');
      g.addColorStop(1,'#ff7bd700');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
      return;
    }
    if(id===145)return beam(ctx,id,x,y,2*u,2*v,a,44);
    if(id===15){
      ctx.save();ctx.translate(x,y);ctx.scale(.88,.81);
      grains(ctx,id,0,0,u,v,a,false);ctx.restore();return;
    }
    if(id===117)return bullet(ctx,id,x,y,0,a,false,no===44?60:0);
    if(id===30||id===35||id===37){
      ctx.save();ctx.translate(x,y);ctx.scale(.94,.94);
      bullet(ctx,id,0,0,Math.atan2(v,u),a);ctx.restore();return;
    }
  }
  if(no>=59&&no<=70){
    if(id===137)return facet(ctx,id,x,y,u,v,a);
    if(id===61)return grains(ctx,id,x,y,u,v,a,false);
    if(id===28)return bridgeTile(ctx,id,x,y,u,v,a);
    if(id===10){
      ctx.save();ctx.translate(x,y);ctx.scale(1.02,1);
      bullet(ctx,id,0,0,Math.atan2(v,u),a);ctx.restore();return;
    }
    if(no>=63&&no<=66&&(id===60||id>=65))return pearl(ctx,id,x,y,a);
    if(id===69||id===68)return grains(ctx,id,x,y,0,0,a,false);
    if(id===60||id===65){
      ctx.save();ctx.translate(x,y);ctx.scale(1.04,1.04);
      bullet(ctx,id,0,0,0,a);ctx.restore();return;
    }
  }
  if(no>=71&&no<=74&&id===12)return grains(ctx,id,x,y,u,v,a,false);
  if(no>=75&&no<=82){
    const key=3000+id;
    let tile=tiles.get(key);
    if(!tile){
      tile=document.createElement('canvas');tile.width=tile.height=72;
      const p=tile.getContext('2d')!;
      p.translate(36,36);p.scale(2,2);
      const h=id===40?'#8185ff':id===41?'#4dedff':'#54ef99';
      const g=p.createRadialGradient(0,0,1,0,0,13);
      g.addColorStop(0,'#fff');g.addColorStop(.5,h+'52');g.addColorStop(1,h+'00');
      p.fillStyle=g;p.fillRect(-13,-13,26,26);
      p.fillStyle=h;p.strokeStyle='#120e44';p.lineWidth=1.15;
      const wedge=new Path2D('M-6 -5.5Q4 -6 8 0 Q4 6 -6 5.5L-4 0Z');
      p.stroke(wedge);p.fill(wedge);
      p.fillStyle='#f6fdff';p.fill(new Path2D('M-5 -4.5Q3 -4 6 0 Q3 4 -5 4.5Q2 0 -5 -4.5'));
      p.beginPath();p.arc(-1,0,1.6,0,tau);p.fill();
      tiles.set(key,tile);
    }
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    ctx.drawImage(tile,-18,-18,36,36);ctx.restore();return;
  }
  if(no>=83&&no<=86){
    ctx.save();ctx.translate(x,y);ctx.scale(1.21,1.21);grains(ctx,id,0,0,u,v,a,false);ctx.restore();return;
  }
  if(no>=87&&no<=94){
    const key=3100+id;
    let tile=tiles.get(key);
    if(!tile){
      tile=document.createElement('canvas');tile.width=tile.height=60;
      const p=tile.getContext('2d')!;
      const g=p.createRadialGradient(30,30,2,30,30,27);
      g.addColorStop(0,'#fff');g.addColorStop(.31,id===3?'#fffde0':'#fff2f4');
      g.addColorStop(.43,id===3?'#f3eeb6':'#ff6775');
      g.addColorStop(.58,id===3?'#d9d48440':'#ff143b78');
      g.addColorStop(1,id===3?'#fff27500':'#ff002100');p.fillStyle=g;p.fillRect(0,0,60,60);
      tiles.set(key,tile);
    }
    ctx.save();ctx.globalAlpha*=a;const w=id===3?11.5:14;ctx.drawImage(tile,x-w,y-w,2*w,2*w);ctx.restore();return;
  }
  if(no>=95&&no<=106){
    if(id===140)return beam(ctx,id,x,y,2*u,2*v,a,44);
    if(id===12&&no>=103){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
      ctx.beginPath();ctx.ellipse(0,0,10.5,4.6,0,0,tau);
      ctx.fillStyle='#8df0b4';ctx.strokeStyle='#17512f';ctx.lineWidth=1.3;ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.ellipse(1,0,7.5,2.5,0,0,tau);ctx.fillStyle='#e4ffe9';ctx.fill();ctx.restore();return;
    }
    if(id===12){
      ctx.save();ctx.translate(x,y);ctx.scale(1.46,1.49);
      grains(ctx,id,0,0,u,v,a,true);ctx.restore();return;
    }
    if(id===108){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
      ctx.fillStyle='#fbf7ee';ctx.strokeStyle='#8b8590';ctx.lineWidth=1.2;
      const knife=new Path2D('M-9 -2.4Q1 -5.6 11 0Q1 5.6 -9 2.4Z');
      ctx.fill(knife);ctx.stroke(knife);ctx.restore();return;
    }
    if(id===5||id===3||id===1||id===0){
      const key=3400+id;
      let tile=tiles.get(key);
      if(!tile){
        tile=document.createElement('canvas');tile.width=tile.height=60;
        const p=tile.getContext('2d')!;
        const h=id===5?'#ff332e':id===0?'#778bff':id===1?'#41eeff':'#ffe9a1';
        const g=p.createRadialGradient(30,30,2,30,30,29);
        g.addColorStop(0,'#fff');g.addColorStop(.31,'#fff');g.addColorStop(.46,h);
        g.addColorStop(.65,h+'57');g.addColorStop(1,h+'00');p.fillStyle=g;p.fillRect(0,0,60,60);
        tiles.set(key,tile);
      }
      const r=no<=98?14.1:id===5?14:13;
      ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-r,y-r,2*r,2*r);ctx.restore();return;
    }
    const scale=id===68?1.07:id===63?1.18:no<=98?1.37:1.13;
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);bullet(ctx,id,0,0,Math.atan2(v,u),a);ctx.restore();return;
  }
  if(no>=107&&no<=118){
    if(id===142){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
      // 伸出去的机械臂根部粗、尖端细。
      const d=Math.hypot(u,v)*2;
      for(const [w,c] of [[6.4,'#57f5a03d'],[4,'#8dfcc4b0'],[2.2,'#fbfffa']] as const){
        ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,-w*.7);
        ctx.quadraticCurveTo(d*.45,-w*1.05,d,0);ctx.quadraticCurveTo(d*.45,w*1.05,0,w*.7);ctx.fill();
      }
      ctx.restore();return;
    }
    if(id===119){
      ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
      const glow=ctx.createRadialGradient(0,0,2,0,0,20);
      glow.addColorStop(0,'white');glow.addColorStop(.46,'#ffffd9');glow.addColorStop(.7,'#b5fa87b0');
      glow.addColorStop(1,'#fcff8300');ctx.fillStyle=glow;ctx.fillRect(-20,-20,40,40);
      ctx.restore();return;
    }
    if(id===61)return grains(ctx,id,x,y,u,v,a,false);
    if(id===10)return grains(ctx,id,x,y,u,v,a,true);
    ctx.save();ctx.translate(x,y);ctx.scale(.95,.95);bridgeTile(ctx,119,0,0,u,v,a);ctx.restore();return;
  }
  if(no>=119&&no<=122){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    ctx.fillStyle='#e5e0ff';ctx.strokeStyle='#737497';ctx.lineWidth=.95;
    ctx.beginPath();ctx.ellipse(0,0,6.7,3.32,0,0,tau);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,0,5.4,2.45,0,0,tau);ctx.fillStyle='#fff';ctx.fill();ctx.restore();return;
  }
  if((no>=123&&no<=126)||(id===203&&no>=135&&no<=138)){
    if(id===28)return bridgeTile(ctx,id,x,y,u,v,a);
    if(id===203){
      ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);ctx.rotate(.17*Math.sin(t*16+x*.05));
        ctx.fillStyle='#b6abfac9';ctx.fill(new Path2D('M2 1 Q3 -10 14 -8 Q14 1 2 1 M2 1 Q9 -1 11 5 Q5 8 2 1'));
        ctx.restore();
      }
      ctx.fillStyle='#7765c3';ctx.strokeStyle='#dfdfec';ctx.lineWidth=1.1;
      const skirt=new Path2D('M0 -4 L7 8 Q0 12 -7 8 Z');ctx.fill(skirt);ctx.stroke(skirt);
      ctx.beginPath();ctx.arc(0,-4,5.2,0,tau);ctx.fillStyle='#f5e6ff';ctx.fill();
      ctx.fillStyle='#505078';ctx.fillRect(-3,-5,2,3);ctx.fillRect(1,-5,2,3);
      ctx.restore();return;
    }
    ctx.save();ctx.translate(x,y);ctx.scale(.71,.71);bridgeTile(ctx,119,0,0,u,v,a);ctx.restore();return;
  }
  if(no>=127&&no<=130){
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    if(id===204||id===205){
      const ghost=id===204,r=ghost?18:80;
      const glow=ctx.createRadialGradient(0,0,0,0,0,r);
      const fade=Math.max(0,Math.min(1,(u-5)/8));
      glow.addColorStop(0,ghost?'white':`rgb(254,${66+189*fade},${231+24*fade})`);
      glow.addColorStop(.31,ghost?'#ebffd8':`rgb(${219+36*fade},${16+219*fade},${231+16*fade})`);
      glow.addColorStop(.55,ghost?'#b5ffc086':'#f282d9cb');glow.addColorStop(1,ghost?'#9cff8200':'#a4217b00');
      ctx.fillStyle=glow;ctx.fillRect(-r,-r,2*r,2*r);
      if(ghost){
        ctx.rotate(Math.atan2(v,u)+Math.sin(10*t+x)*.24);
        ctx.fillStyle='#efffec';ctx.fill(new Path2D('M-6 -2 Q1 -7 16 3 Q8 1 5 5 Q-8 10 -6 -2'));
      }
    }else{
      ctx.rotate(Math.atan2(v,u));
      ctx.fillStyle=id===15?'#fd6463':'#808cff';
      if(id===15){
        ctx.fill(new Path2D('M-8 0L1 -4L8 0L1 4Z'));ctx.fillStyle='#fffad9';
        ctx.fill(new Path2D('M-6 0L1 -2.5L6 0L1 2.5Z'));
      }else{
        ctx.beginPath();ctx.ellipse(0,0,6,3.3,0,0,tau);ctx.fill();
        ctx.beginPath();ctx.ellipse(0,0,5,2.25,0,0,tau);ctx.fillStyle='#f3f5ff';ctx.fill();
      }
    }
    ctx.restore();return;
  }
  if(no>=131&&no<=134){
    if(id===206){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(u,-v));ctx.globalAlpha*=a;
      const g=ctx.createRadialGradient(0,0,0,0,0,15);
      g.addColorStop(0,'white');g.addColorStop(.31,'white');g.addColorStop(.61,'#dfceff76');g.addColorStop(1,'#c0adff00');
      ctx.fillStyle=g;ctx.fillRect(-15,-15,30,30);
      ctx.fillStyle='#fbf7ff';ctx.fill(new Path2D('M-5 2 Q-6 -6 2 -5 L13 3 Q7 0 5 3 Q-3 8 -5 2'));
      ctx.restore();return;
    }
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    ctx.fillStyle=id===15?'#ff9386':'#d3adf5';
    ctx.beginPath();ctx.ellipse(0,0,6.7,3.1,0,0,tau);ctx.fill();
    ctx.fillStyle='#fff5ff';ctx.beginPath();ctx.ellipse(0,0,5.1,2.15,0,0,tau);ctx.fill();
    ctx.restore();return;
  }
  if(no>=135&&no<=138){
    if(id===135)return facet(ctx,id,x,y,u,v,a);
    let tile=tiles.get(5200+id);
    if(!tile){
      tile=document.createElement('canvas');tile.width=tile.height=64;
      const p=tile.getContext('2d')!,g=p.createRadialGradient(32,32,0,32,32,30);
      g.addColorStop(0,'white');g.addColorStop(.4,'white');g.addColorStop(.52,id===5?'#ff8494':'#b3c4ff');
      g.addColorStop(.68,id===5?'#ff1d3c8a':'#3f62ff78');g.addColorStop(1,id===5?'#ff000100':'#4058ff00');
      p.fillStyle=g;p.fillRect(0,0,64,64);tiles.set(5200+id,tile);
    }
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-12,y-12,24,24);ctx.restore();return;
  }
  if(id===209){
    let tile=tiles.get(7209);
    if(!tile){
      tile=document.createElement('canvas');tile.width=tile.height=384;
      const p=tile.getContext('2d')!,g=p.createRadialGradient(192,192,0,192,192,192);
      g.addColorStop(0,'white');g.addColorStop(.31,'#fffdfa');g.addColorStop(.64,'#ffdede');
      g.addColorStop(.728,'#ffb6ab');g.addColorStop(.745,'#ff4a44ed');
      g.addColorStop(.85,'#ff1d26a6');g.addColorStop(1,'#ff143100');
      p.fillStyle=g;p.fillRect(0,0,384,384);tiles.set(7209,tile);
    }
    ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha*=a;
    if(no>=159){
      const extent=u*6.8;
      const glow=ctx.createRadialGradient(x,y,0,x,y,extent);
      glow.addColorStop(0,'#ff8811');glow.addColorStop(.36,'#ff1200cd');
      glow.addColorStop(.58,'#ff00066e');glow.addColorStop(1,'#df102000');
      ctx.fillStyle=glow;ctx.fillRect(x-extent,y-extent,extent*2,extent*2);
    }
    const radius=u*2.72;
    ctx.drawImage(tile,x-radius,y-radius,2*radius,2*radius);ctx.restore();return;
  }
  if(no>=143&&no<=146){
    ctx.save();ctx.globalAlpha*=a;ctx.beginPath();ctx.arc(x,y,6.17,0,tau);
    ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#3635c5';ctx.lineWidth=2.1;ctx.stroke();ctx.restore();return;
  }
  if(no>=147&&no<=150){
    ctx.save();ctx.globalCompositeOperation='screen';ctx.translate(x,y);
    ctx.scale(.625,.625);bridgeTile(ctx,119,0,0,u,v,a);ctx.restore();return;
  }
  if(no>=151&&no<=154){
    ctx.save();ctx.globalAlpha*=a;ctx.beginPath();ctx.arc(x,y,6.35,0,tau);
    ctx.fillStyle=no===154?'#fff9ff':'#ffffe4';ctx.fill();
    ctx.strokeStyle=no===154?'#692060':'#8e6622';ctx.lineWidth=2;ctx.stroke();ctx.restore();return;
  }
  if(no>=155&&no<=158){
    ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha*=a;
    ctx.beginPath();ctx.arc(x,y,9.5,0,tau);ctx.fillStyle='#ff842c77';ctx.fill();
    ctx.beginPath();ctx.arc(x,y,7.3,0,tau);ctx.fillStyle='#ff4529';ctx.fill();
    ctx.beginPath();ctx.arc(x,y,5.7,0,tau);ctx.fillStyle='#fffadb';ctx.fill();ctx.restore();return;
  }
  if(no>=159&&no<=162){
    ctx.save();ctx.globalAlpha*=a;
    if(id===5){
      let halo=tiles.get(7210);
      if(!halo){
        halo=document.createElement('canvas');halo.width=halo.height=32;
        const p=halo.getContext('2d')!,g=p.createRadialGradient(16,16,4,16,16,16);
        g.addColorStop(0,'#ff1616d9');g.addColorStop(.42,'#ff274140');g.addColorStop(1,'#ed283300');
        p.fillStyle=g;p.fillRect(0,0,32,32);tiles.set(7210,halo);
      }
      ctx.drawImage(halo,x-16,y-16);
    }
    ctx.beginPath();ctx.arc(x,y,id===5?5.65:3.55,0,tau);
    ctx.fillStyle='#fffaf5';ctx.fill();
    ctx.strokeStyle=id===5?'#aa1532':'#fff6bd';ctx.lineWidth=id===5?2.4:.72;ctx.stroke();ctx.restore();return;
  }
  if((no===163||no===166)&&id===150){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalCompositeOperation='lighter';
    const length=2*Math.hypot(u,v);
    const beamType=no===163?7211:7213;
    let blade=tiles.get(beamType);
    if(!blade){
      blade=document.createElement('canvas');blade.width=320;blade.height=32;
      const p=blade.getContext('2d')!,g=p.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'white');g.addColorStop(no===163?.4:.24,'#fcfaff');
      g.addColorStop(no===163?.55:.4,'#abaaffca');g.addColorStop(no===163?.7:.57,'#5344ef60');g.addColorStop(1,'#452ef000');
      p.translate(160,16);p.scale(160,16);p.fillStyle=g;p.fillRect(-1,-1,2,2);
      tiles.set(beamType,blade);
    }
    if(no===166){
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(length,0);ctx.strokeStyle='#edf0ffd5';ctx.lineWidth=5.5;ctx.stroke();
    }
    ctx.drawImage(blade,-18,-16,length+36,32);ctx.restore();return;
  }
  if((no===164||no===165)&&id===95){
    let pellet=tiles.get(7212);
    if(!pellet){
      pellet=document.createElement('canvas');pellet.width=pellet.height=22;
      const p=pellet.getContext('2d')!,g=p.createRadialGradient(11,11,0,11,11,11);
      g.addColorStop(0,'white');g.addColorStop(.31,'#fff7dd');
      g.addColorStop(.42,'#ff9292d9');g.addColorStop(.62,'#fb485568');g.addColorStop(1,'#e9405600');
      p.fillStyle=g;p.fillRect(0,0,22,22);tiles.set(7212,pellet);
    }
    ctx.save();ctx.globalAlpha*=a;const w=no===164?9:9.5;ctx.drawImage(pellet,x-w,y-w,2*w,2*w);ctx.restore();return;
  }
  if(no===166||no===167){
    ctx.save();ctx.globalAlpha*=a;ctx.beginPath();ctx.arc(x,y,id===5?5.25:11.45,0,tau);
    ctx.fillStyle='#fffefc';ctx.fill();ctx.strokeStyle=no===167?'#3d339c':'#b11c36';
    ctx.lineWidth=id===5?2.2:2.8;ctx.stroke();ctx.restore();return;
  }
  if(id>=211&&id<=214){
    if(no===172){
      ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='screen';
      const glow=ctx.createRadialGradient(x,y,6,x,y,21);
      glow.addColorStop(0,'#fff3fe');glow.addColorStop(.53,'#ff64cb72');glow.addColorStop(1,'#ff327000');
      ctx.fillStyle=glow;ctx.fillRect(x-21,y-21,42,42);ctx.restore();
    }
    const edge=['#147b98','#514d98','#be2464','#883273'][id-211];
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u)-Math.PI/2);ctx.globalAlpha*=a;
    ctx.beginPath();ctx.moveTo(0,13);
    ctx.bezierCurveTo(-4,10,-13,3,-12,-4);
    ctx.bezierCurveTo(-11,-12,-4,-13,0,-8);
    ctx.bezierCurveTo(5,-13,12,-11,12,-4);
    ctx.bezierCurveTo(13,3,4,10,0,13);
    ctx.closePath();ctx.fillStyle=id<213?'#edffff':'#fff3fc';ctx.fill();
    ctx.lineJoin='round';ctx.lineWidth=2.7;ctx.strokeStyle=edge;ctx.stroke();
    ctx.strokeStyle=id<213?'#b5f8ff':'#ffd9ec';ctx.lineWidth=1.65;
    ctx.beginPath();ctx.moveTo(-9,-4);ctx.quadraticCurveTo(-8,-9,-5,-8);ctx.stroke();
    ctx.restore();return;
  }
  if(no===171||no===173){
    const key=7300+id;
    let tile=tiles.get(key);
    if(!tile){
      tile=document.createElement('canvas');tile.width=tile.height=28;
      const p=tile.getContext('2d')!,g=p.createRadialGradient(14,14,0,14,14,14);
      const color=id===0?'#5954ff':id===2?'#38e998':'#ff45be';
      g.addColorStop(0,'white');g.addColorStop(.245,'#fffffc');
      g.addColorStop(.33,color);g.addColorStop(.425,color+'83');
      g.addColorStop(.52,color+'24');g.addColorStop(1,color+'00');
      p.fillStyle=g;p.fillRect(0,0,28,28);tiles.set(key,tile);
    }
    ctx.save();ctx.globalAlpha*=a;
    const flash=Math.max(0,Math.hypot(u,v)-1);
    if(flash>.001){
      ctx.save();ctx.globalAlpha*=flash*.7;ctx.globalCompositeOperation='screen';
      ctx.drawImage(tile,x-36,y-36,72,72);ctx.restore();
    }
    ctx.drawImage(tile,x-14,y-14);
    ctx.restore();return;
  }
  if(id===215){
    let tile=tiles.get(7215);
    if(!tile){
      tile=document.createElement('canvas');tile.width=tile.height=40;
      const p=tile.getContext('2d')!,g=p.createRadialGradient(20,20,0,20,20,20);
      g.addColorStop(0,'white');g.addColorStop(.36,'#fff5ffea');
      g.addColorStop(.5,'#ff79cd70');g.addColorStop(.75,'#ff3d8c24');g.addColorStop(1,'#fb1e8600');
      p.fillStyle=g;p.fillRect(0,0,40,40);tiles.set(7215,tile);
    }
    ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='screen';ctx.drawImage(tile,x-26,y-26,52,52);ctx.restore();return;
  }
  if(id>=140)return beam(ctx,id,x,y,2*u,2*v,a);
  bullet(ctx,id,x,y,Math.atan2(v,u),a,false,no<=2?68:0);
}

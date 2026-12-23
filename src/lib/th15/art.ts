import {beam,bullet} from '../th08/art.ts';
type Pen=CanvasRenderingContext2D;
const tiles=new Map<number,HTMLCanvasElement>();
function stamp(id:number,paint:(p:Pen)=>void){
  let tile=tiles.get(id);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=120;
    const p=tile.getContext('2d')!;
    p.translate(60,60);p.scale(2,2);paint(p);tiles.set(id,tile);
  }
  return tile;
}
function almond(p:Pen){
  p.scale(17,9);
  const g=p.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'#ffffff');g.addColorStop(.39,'#fffaff');g.addColorStop(.54,'#ffb5ff');
  g.addColorStop(.63,'#fd43dbb3');g.addColorStop(1,'#d8099500');
  p.fillStyle=g;p.fillRect(-1,-1,2,2);
}
function pearl(p:Pen){
  const g=p.createRadialGradient(0,0,0,0,0,19);
  g.addColorStop(0,'#ffffff');g.addColorStop(.46,'#fffcff');g.addColorStop(.6,'#ffe0ee');
  g.addColorStop(.75,'#fa91ad77');g.addColorStop(1,'#ff427700');
  p.fillStyle=g;p.fillRect(-19,-19,38,38);
}
function casing(p:Pen){
  p.beginPath();p.roundRect(-5,-2.65,10.5,5.3,[.7,2.65,2.65,.7]);
  p.strokeStyle='#282261';p.lineWidth=1.65;p.stroke();
  p.fillStyle='#c9ddff';p.fill();p.fillStyle='white';p.beginPath();p.ellipse(1.3,0,3.9,2,0,0,Math.PI*2);p.fill();
  p.fillStyle='#5d6caf';p.fillRect(-4.4,-2.35,1,4.7);
}
function scale(p:Pen){
  const edge=new Path2D('M-5 -5Q3 -4 6 0Q3 4 -5 5L-2 0Z');
  p.strokeStyle='#571029';p.lineWidth=1.6;p.stroke(edge);
  p.fillStyle='#ed3940';p.fill(edge);
  p.strokeStyle='#fff0da';p.lineWidth=1.35;
  p.stroke(new Path2D('M-3.7 -3.7Q2 -2.8 4.3 0Q2 2.8 -3.7 3.7'));
  p.fillStyle='#fff5dd';p.fillRect(-2,-.9,2.8,1.8);
}
function lunarDisk(p:Pen){
  p.scale(.44,.44);
  const g=p.createRadialGradient(-32,-35,2,0,0,63);
  g.addColorStop(0,'#fffefa');g.addColorStop(.28,'#f7eee2');g.addColorStop(.66,'#bdaaa5');
  g.addColorStop(.82,'#806e73');g.addColorStop(.85,'#77636a');
  g.addColorStop(.87,'#b93248cd');g.addColorStop(1,'#dd274900');
  p.fillStyle=g;p.fillRect(-64,-64,128,128);
  p.beginPath();p.arc(0,0,52,0,Math.PI*2);p.clip();
  for(let j=0;j<100;j++){
    const theta=j*2.4,r=54*Math.sqrt((j+.5)/100);
    const x=r*Math.cos(theta),y=r*Math.sin(theta);
    const w=2+8*(.5+.5*Math.sin(j*7.21))**3;
    const c=p.createRadialGradient(x,y,0,x,y,w);
    c.addColorStop(0,'#58434e19');c.addColorStop(.64,'#58394222');
    c.addColorStop(.8,'#ffffee14');c.addColorStop(1,'#ffffff00');
    p.fillStyle=c;p.fillRect(x-w,y-w,2*w,2*w);
  }
}
function moonStar(p:Pen){
  const g=p.createRadialGradient(0,0,0,0,0,18);
  g.addColorStop(0,'white');g.addColorStop(.24,'#eee2ffb3');g.addColorStop(.6,'#c385ec68');
  g.addColorStop(1,'#7f69ff00');p.fillStyle=g;p.fillRect(-18,-18,36,36);
  p.beginPath();
  for(let j=0;j<10;j++){
    const a=-Math.PI/2+j*Math.PI/5,r=j%2?4.8:11.4;
    p.lineTo(r*Math.cos(a),r*Math.sin(a));
  }
  p.closePath();p.fillStyle='#fffeffe1';p.fill();
}
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number,key:number,data:Uint16Array){
  if(no===22){
    const age=t*30-230*Math.floor((key-1)/2000);
    const flash=Math.min(1,Math.max(0,(54-age)/9));
    if(flash<1)bullet(ctx,id,x,y,Math.atan2(v,u),a*(1-flash));
    if(flash>0){
      const tile=stamp(2022,p=>{
        const g=p.createRadialGradient(0,0,0,0,0,10);
        g.addColorStop(0,'white');g.addColorStop(.51,'#fffffa');
        g.addColorStop(.7,'#d5faff99');g.addColorStop(1,'#f4a5ff00');
        p.fillStyle=g;p.fillRect(-10,-10,20,20);
      });
      ctx.save();ctx.globalAlpha*=a*flash;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();
    }
    return;
  }
  if(no<=2&&id===16){
    ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
    ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
    ctx.drawImage(stamp(id,almond),-30,-30,60,60);ctx.restore();return;
  }
  if(no<=10&&(id===45||id===68||id===99)){
    ctx.save();ctx.globalAlpha*=a;
    if(id===68)ctx.globalCompositeOperation='screen';
    ctx.translate(x,y);if(id!==68)ctx.rotate(Math.atan2(v,u));
    if(id===99)ctx.scale(1.14,1.12);
    ctx.drawImage(stamp(id,id===45?scale:id===68?pearl:casing),-30,-30,60,60);ctx.restore();return;
  }
  if(no>=11&&no<=21&&(id===25||id===28)){
    const dango=id===28&&no>=15&&no<=18;
    const tile=stamp(dango?1900:1000+id,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,6);
      if(id===25){
        g.addColorStop(0,'#24173e90');g.addColorStop(.32,'#501337cc');
        g.addColorStop(.46,'#ffd3c7');g.addColorStop(.62,'#e12d4c');
      }else{
        g.addColorStop(0,'white');g.addColorStop(.42,'#fffcfa');
        g.addColorStop(.58,dango?'#ffe9e2':'#f7dcff');g.addColorStop(.7,dango?'#e58d8a9c':'#643cbb8c');
      }
      g.addColorStop(1,'#ef83c000');
      p.fillStyle=g;p.fillRect(-6,-6,12,12);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(no>=15&&no<=18&&(id===68||id===116)){
    const tile=stamp(1000+id,p=>{
      const r=id===68?17:11;
      const g=p.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,'white');g.addColorStop(.35,'#fff9fe');
      g.addColorStop(.55,id===68?'#ffe3fa':'#ffd8fa');
      g.addColorStop(.72,id===68?'#4a254b':'#f87dc156');
      g.addColorStop(.88,id===68?'#100821':'#d039ad16');
      g.addColorStop(1,'#ff499200');
      p.fillStyle=g;p.fillRect(-r,-r,2*r,2*r);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(no>=23&&no<=30){
    const rice=no<27;
    const tile=stamp(2000+id,p=>{
      p.scale(rice?8.2:6.3,rice?4.1:6.3);
      const g=p.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'white');g.addColorStop(.32,rice?'#fffbe9':'#fdf6ff');
      g.addColorStop(.54,rice?'#ffa494':'#cabfff');
      g.addColorStop(.68,rice?'#dd324f':'#6c71fd');
      g.addColorStop(1,rice?'#cd124700':'#4323fe00');
      p.fillStyle=g;p.fillRect(-1,-1,2,2);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);
    if(rice)ctx.rotate(Math.atan2(v,u));
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no>=31&&no<=34){
    const tile=stamp(2013,p=>{
      p.scale(8.7,4.9);
      const g=p.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'white');g.addColorStop(.33,'#ffffed');
      g.addColorStop(.54,'#ffff9a');g.addColorStop(.71,'#dad739bd');
      g.addColorStop(1,'#ffc03300');p.fillStyle=g;p.fillRect(-1,-1,2,2);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no>=35&&no<=38&&id===149){
    ctx.save();ctx.globalAlpha*=a;
    const len=Math.hypot(u,v)*2;
    ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
    ctx.globalCompositeOperation='lighter';
    const g=ctx.createLinearGradient(0,-8,0,8);
    for(const [d,c] of [[0,'#765aff00'],[.24,'#745bf24d'],[.32,'#ada5ffc7'],[.405,'#edeaff'],[.5,'#ffffff']] as const){
      g.addColorStop(d,c);if(d<.5)g.addColorStop(1-d,c);
    }
    ctx.fillStyle=g;ctx.fillRect(0,-8,len,16);
    const tip=stamp(2149,p=>{
      const g=p.createRadialGradient(0,0,1,0,0,12);
      g.addColorStop(0,'#fff');g.addColorStop(.25,'#dfdbff');
      g.addColorStop(.52,'#8a7aff8a');g.addColorStop(1,'#583fde00');
      p.fillStyle=g;p.fillRect(-12,-12,24,24);
    });
    ctx.drawImage(tip,len-30,-30,60,60);ctx.restore();return;
  }
  if(no>=39&&no<=42){
    const tile=stamp(2200+id,p=>{
      p.scale(10.7,6.3);
      const g=p.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'#140c32');g.addColorStop(.39,'#151035');
      g.addColorStop(.54,id===17?'#984779':'#5358d6');
      g.addColorStop(.65,id===17?'#ffafe4':'#a4c2ff');
      g.addColorStop(.8,id===17?'#a454b8be':'#475dcebc');
      g.addColorStop(1,'#30125c00');p.fillStyle=g;p.fillRect(-1,-1,2,2);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no>=43&&no<=54&&[60,65,67,63].includes(id)){
    const mine=no>=47&&no<=50;
    const charge=mine?Math.min(1,Math.max(0,(30*t-Math.floor(key/10)*(no===47?10:5)-16)/7)):1;
    const tile=stamp((mine?2500:2300)+id,p=>{
      const tint=id===60?'#677dff':id===65?'#f989bf':id===67?'#d254b8':'#f9a826';
      const g=p.createRadialGradient(0,0,0,0,0,17);
      g.addColorStop(0,tint);g.addColorStop(.52,tint+'b4');g.addColorStop(1,tint+'00');
      p.fillStyle=g;p.fillRect(-17,-17,34,34);
      p.beginPath();p.arc(0,0,10.8,0,Math.PI*2);
      p.fillStyle='#23152b';p.fill();p.lineWidth=1.2;p.strokeStyle=tint;p.stroke();
      p.beginPath();p.arc(0,0,9,Math.PI/2,Math.PI*1.5);
      p.arc(0,-4.5,4.5,-Math.PI/2,Math.PI/2);p.arc(0,4.5,4.5,-Math.PI/2,Math.PI/2,true);
      p.fillStyle=tint;p.fill();
      for(let j=0;j<2;j++){
        p.fillStyle=j?'#fff':'#21142b';p.beginPath();p.arc(0,j?4.5:-4.5,1.8,0,Math.PI*2);p.fill();
      }
      const petal=mine||id===63;
      if(petal)p.scale(1.34,1.34);
      for(let j=0;j<(petal?5:7);j++){
        p.rotate(Math.PI*2/(petal?5:7));
        const halo=p.createRadialGradient(12,0,0,12,0,8);
        halo.addColorStop(0,'white');halo.addColorStop(.25,'#fff4fa');halo.addColorStop(.55,tint+'b5');
        halo.addColorStop(1,tint+'00');p.fillStyle=halo;p.fillRect(4,-8,16,16);
      }
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(key*.37+t*3.1);
    if(charge<1){
      ctx.save();ctx.globalAlpha*=1-charge;ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);
      ctx.fillStyle='#bc123bec';ctx.fill();ctx.strokeStyle='#ff5249';ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle='#ff6975';ctx.beginPath();ctx.arc(-4,-4,3,0,Math.PI*2);ctx.fill();ctx.restore();
      ctx.globalAlpha*=charge;
    }
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no>=43&&no<=54&&id>=50&&id<60){
    const tile=stamp(2300+id,p=>{
      const tint=id===53?'#ffe568':id===55?'#ff7485':id===57?'#b892ff':'#66bdff';
      p.fillStyle=tint+'50';p.fillRect(-8,-7,16,14);
      p.fillStyle=tint;p.fillRect(-6.3,-5.35,12.6,10.7);
      p.fillStyle='#fff7f1';p.fillRect(-5.2,-4.3,10.4,8.6);
      p.fillStyle=tint;p.fillRect(-3.4,-2.9,6.8,5.8);
      p.fillStyle='#512344';p.fillRect(-2,-1.4,4,2.8);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no>=43&&no<=46&&id===115){
    const tile=stamp(2415,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,24);
      g.addColorStop(0,'white');g.addColorStop(.28,'#fffcfe');g.addColorStop(.42,'#ffced1');
      g.addColorStop(.53,'#ff4b61bd');g.addColorStop(1,'#f42a4300');
      p.fillStyle=g;p.fillRect(-24,-24,48,48);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(no>=55&&no<=58&&id===152){
    const tile=stamp(2552,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,17);
      g.addColorStop(0,'#fffff4');g.addColorStop(.36,'#fffee0e8');
      g.addColorStop(.62,'#f3f08a70');g.addColorStop(1,'#c9e04400');
      p.fillStyle=g;p.fillRect(-17,-17,34,34);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
    ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(no>=55&&no<=58&&id===153){
    const len=Math.hypot(u,v)*2;
    const tile=stamp(2553,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,12);
      g.addColorStop(0,'white');g.addColorStop(.24,'#fffde9ed');
      g.addColorStop(.55,'#ffed9285');g.addColorStop(1,'#ebdc6100');
      p.fillStyle=g;p.fillRect(-12,-12,24,24);
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
    ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
    const widening=1+Math.min(1,len/600)*2.9;
    for(const [width,colour] of [[1.8,'#f8da3925'],[1.28,'#fff6725a'],[1,'#ffffbde9'],[.66,'#ffffff']] as const){
      const half=width*widening,l=width*1.15;
      ctx.fillStyle=colour;
      ctx.beginPath();ctx.moveTo(0,-l);
      ctx.bezierCurveTo(.46*len,-half,.54*len,-half,len,-.35*l);
      ctx.lineTo(len,.35*l);ctx.bezierCurveTo(.54*len,half,.46*len,half,0,l);ctx.fill();
    }
    ctx.drawImage(tile,len-18,-18,36,36);ctx.restore();return;
  }
  if(id===201){
    const tile=stamp(3201,p=>{
      const g=p.createRadialGradient(0,0,1,0,0,30);
      g.addColorStop(0,'white');g.addColorStop(.42,'#fffbfc');
      g.addColorStop(.62,'#ffdee6b8');g.addColorStop(1,'#ff443300');
      p.fillStyle=g;p.fillRect(-30,-30,60,60);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
    ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(id===200){
    const size=60/.44;
    ctx.save();ctx.globalAlpha*=a;
    ctx.drawImage(stamp(3200,lunarDisk),x-size/2,y-size/2,size,size);
    if(no===116){
      ctx.beginPath();ctx.arc(x,y,55,0,2*Math.PI);
      ctx.strokeStyle='#df1537';ctx.lineWidth=2.1;ctx.stroke();
    }
    ctx.restore();return;
  }
  if(no>=59&&no<=78&&id===79){
    ctx.save();ctx.globalAlpha*=a*.92;ctx.translate(x,y);ctx.rotate(key*1.3+t*3.6);
    ctx.globalCompositeOperation='lighter';
    ctx.drawImage(stamp(3079,moonStar),-30,-30,60,60);ctx.restore();return;
  }
  if(no>=59&&no<=70&&id===115){
    const tile=stamp(no>=67?3175:3115,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,13);
      g.addColorStop(0,'#fff');g.addColorStop(.31,'#fffefd');g.addColorStop(.44,'#ffbdc2');
      g.addColorStop(.63,no>=67?'#ff638890':'#ff325883');g.addColorStop(1,'#fd125400');
      p.fillStyle=g;p.fillRect(-13,-13,26,26);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
    const size=no>=67?36:30;
    ctx.drawImage(tile,x-size,y-size,2*size,2*size);ctx.restore();return;
  }
  if(no>=63&&no<=66&&id===78){
    const tile=stamp(3078,p=>{
      p.scale(.52,.52);moonStar(p);
      p.fillStyle='#f1fcff';p.beginPath();p.arc(0,0,4.5,0,2*Math.PI);p.fill();
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(t*4.5+key);
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no>=63&&no<=74&&id===155){
    const length=Math.hypot(u,v)*2;
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    const w=no>=71?12.5:11;
    const g=ctx.createLinearGradient(0,-w,0,w);
    for(const [d,c] of [[0,'#fa064900'],[.17,'#f929655e'],[.29,'#fd597dbb'],[.4,'#ffebf3'],[.48,'#fff']] as const){
      g.addColorStop(d,c);g.addColorStop(1-d,c);
    }
    ctx.fillStyle=g;ctx.fillRect(0,-w,length,2*w);
    const tip=stamp(3155,p=>{
      const h=p.createRadialGradient(0,0,0,0,0,14);
      h.addColorStop(0,'white');h.addColorStop(.38,'#fff9f2');
      h.addColorStop(.64,'#ff6588bd');h.addColorStop(1,'#ff294900');
      p.fillStyle=h;p.fillRect(-14,-14,28,28);
    });
    if(no===112)ctx.globalAlpha*=.72;
    ctx.drawImage(tip,length-30,-30,60,60);
    ctx.drawImage(tip,-21,-21,42,42);ctx.restore();return;
  }
  if(no>=75&&no<=78&&id===117){
    const tile=stamp(3117,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,15);
      g.addColorStop(0,'white');g.addColorStop(.35,'#fffeff');
      g.addColorStop(.44,'#fed7ff');g.addColorStop(.54,'#b454f5ee');g.addColorStop(.74,'#9b43f26d');
      g.addColorStop(1,'#871cad00');p.fillStyle=g;p.fillRect(-15,-15,30,30);
    });
    const r=29+38*(1-a);
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-r,y-r,2*r,2*r);ctx.restore();return;
  }
  if(no>=79&&no<=82){
    const red=id%10===5;
    if(id>=140){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
      ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
      const g=ctx.createLinearGradient(0,-5,0,5);
      for(const [s,c] of [[0,red?'#fa174200':'#4742ff00'],[.21,red?'#ff718d8e':'#867aff8e'],[.39,'#f3f1ff'],[.48,'#ffffff']] as const){
        g.addColorStop(s,c);g.addColorStop(1-s,c);
      }
      const end=2*Math.hypot(u,v);
      ctx.fillStyle=g;ctx.fillRect(0,-5,end,10);
      const tip=stamp(4200+id,p=>{
        const h=p.createRadialGradient(0,0,0,0,0,14);
        h.addColorStop(0,'#ffffffeb');h.addColorStop(.37,red?'#ffb5c7a0':'#e0deffa0');
        h.addColorStop(1,red?'#f6165400':'#636bff00');p.fillStyle=h;p.fillRect(-14,-14,28,28);
      });
      ctx.drawImage(tip,-30,-30,60,60);
      ctx.drawImage(tip,end-14,-14,28,28);
      ctx.restore();return;
    }
    const tile=stamp(4000+id,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,11);
      g.addColorStop(0,'white');g.addColorStop(.33,'#fffaff');
      g.addColorStop(.46,red?'#ffb8cc':'#cac6ff');g.addColorStop(.64,red?'#f63a6ca9':'#6266e8a9');
      g.addColorStop(1,red?'#eb2a3800':'#4a48f900');
      p.fillStyle=g;p.fillRect(-11,-11,22,22);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
    ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(no>=83&&no<=86&&id>=138){
    ctx.save();ctx.globalCompositeOperation='lighter';
    if(id===138){
      ctx.globalAlpha*=a;
      const light=stamp(4138,p=>{
        const g=p.createRadialGradient(0,0,0,0,0,15);
        g.addColorStop(0,'white');g.addColorStop(.41,'white');g.addColorStop(.56,'#ebc1feaa');g.addColorStop(1,'#ff6c9900');
        p.fillStyle=g;p.fillRect(-15,-15,30,30);
      });
      ctx.drawImage(light,x-30,y-30,60,60);
    }else if(id===145){
      ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
      const g=ctx.createLinearGradient(0,-10,0,10);
      for(const [d,c] of [[0,'#fc154c00'],[.16,'#ff264e40'],[.298,'#fc6688ac'],[.39,'#ffe3e9'],[.47,'#fff']] as const){
        g.addColorStop(d,c);g.addColorStop(1-d,c);
      }
      ctx.fillStyle=g;ctx.fillRect(-.24,-10,2*Math.hypot(u,v)+.48,20);
    }else{
      ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=Math.min(1,4*a);
      const w=1+24*a,g=ctx.createLinearGradient(0,-w,0,w);
      for(const [s,c] of [[0,'#ff083300'],[.18,'#ff0a355c'],[.30,'#fa4565ab'],[.385,'#ffccda'],[.45,'#ffffff']] as const){
        g.addColorStop(s,c);g.addColorStop(1-s,c);
      }
      ctx.fillStyle=g;ctx.fillRect(0,-w,2*Math.hypot(u,v),2*w);
    }
    ctx.restore();return;
  }
  if(no>=87&&no<=90&&id>=110&&id<120){
    const tile=stamp(4300+id,p=>{
      const c=id===110?'#584dff':id===113?'#ffad3f':id===115?'#ff4358':'#9e43fc';
      const g=p.createRadialGradient(0,0,0,0,0,18);
      g.addColorStop(0,'#fff');g.addColorStop(.30,'#fffffe');g.addColorStop(.39,c+'cc');
      g.addColorStop(.52,c+'68');g.addColorStop(.74,c+'23');g.addColorStop(1,c+'00');
      p.fillStyle=g;p.fillRect(-18,-18,36,36);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
    ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(no>=91&&no<=94&&id===119){
    const ball=stamp(4419,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,12);
      g.addColorStop(0,'#fff');g.addColorStop(.34,'#fffffe');g.addColorStop(.44,'#d2caff');
      g.addColorStop(.61,'#7464f694');g.addColorStop(1,'#573bf900');p.fillStyle=g;
      p.fillRect(-12,-12,24,24);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
    ctx.drawImage(ball,x-30,y-30,60,60);ctx.restore();return;
  }
  if((no>=99&&no<=106)||no===113){
    const tile=stamp(4500+id,p=>{
      if(id===19)p.scale(1.65,.84);
      const g=p.createRadialGradient(0,0,0,0,0,10);
      const color=id===5?'#ff4555':id===7?'#e060f3':id===19?'#b398fc':'#4356ff';
      g.addColorStop(0,'white');g.addColorStop(.31,'#fffcff');g.addColorStop(.405,id===5?'#ffe2e5':'#e6e7ff');
      g.addColorStop(.52,color+'dc');g.addColorStop(.59,color+'8c');g.addColorStop(.76,color+'2e');
      g.addColorStop(1,color+'00');p.fillStyle=g;p.fillRect(-10,-10,20,20);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);
    if(id===19)ctx.rotate(Math.atan2(v,u));
    if(no===113)ctx.scale(1.04,1.12);
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no===107){
    const tile=stamp(5107,p=>{
      const glow=p.createRadialGradient(0,0,1,0,0,14);
      glow.addColorStop(0,'#fff8ef98');glow.addColorStop(.67,'#fff0d240');glow.addColorStop(1,'#ffe7d400');
      p.fillStyle=glow;p.fillRect(-15,-15,30,30);
      p.fillStyle='#fff3e87a';
      for(const sign of [-1,1]){
        p.beginPath();p.ellipse(sign*6,-4,5.3,7.3,sign*.69,0,2*Math.PI);p.fill();
        p.beginPath();p.ellipse(sign*5,5,4.8,6.4,-sign*.88,0,2*Math.PI);p.fill();
      }
      const h=p.createRadialGradient(0,0,0,0,0,9);
      h.addColorStop(0,'#fff');h.addColorStop(.3,'#fffadf');h.addColorStop(.6,'#ff574c');
      h.addColorStop(.78,'#bd2037');h.addColorStop(1,'#ffd6d68a');
      p.fillStyle=h;p.beginPath();p.arc(0,0,9,0,2*Math.PI);p.fill();
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(Math.atan2(-u,v));
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no===108&&id>=80){
    const heart=stamp(5200+id,p=>{
      const c=['#d09ee7','#ef86fc','#957bf7','#47defb','#53eea0','#e0f967','#ffcb3f','#ff853d','#ef4251'][id-80];
      p.beginPath();p.moveTo(0,9);p.bezierCurveTo(12,1,9,-11,3,-7);
      p.lineTo(0,-4);p.lineTo(-3,-7);p.bezierCurveTo(-9,-11,-12,1,0,9);
      p.strokeStyle='#231335';p.lineWidth=2;p.stroke();p.fillStyle=c;p.fill();
      p.fillStyle='#fffaff';p.beginPath();p.ellipse(-3.6,-1,1.85,4,-.35,0,Math.PI*2);p.fill();
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(Math.atan2(-u,v));
    ctx.drawImage(heart,-25,-25,50,50);ctx.restore();return;
  }
  if(no===108&&id===68){
    const tile=stamp(5268,p=>{
      const g=p.createRadialGradient(-2,-2,0,0,0,12);
      g.addColorStop(0,'white');g.addColorStop(.55,'#fffdee');g.addColorStop(.69,'#ffe2db');
      g.addColorStop(.81,'#ce6c76');g.addColorStop(.94,'#602743');g.addColorStop(1,'#41173a00');
      p.fillStyle=g;p.fillRect(-13,-13,26,26);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(no===109&&id===14){
    const tile=stamp(5314,p=>{
      p.scale(7,4);
      const g=p.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'white');g.addColorStop(.43,'#fff3d7');
      g.addColorStop(.7,'#f87872');g.addColorStop(.86,'#da4859');g.addColorStop(1,'#a52c4900');
      p.fillStyle=g;p.fillRect(-1,-1,2,2);
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no===110||(no===114&&id===115)){
    const tile=stamp(no===110?5416:5415,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,14);
      g.addColorStop(0,'#fff');g.addColorStop(.40,'#fff8ff');g.addColorStop(.58,no===110?'#fb79ffa8':'#fb4256c9');
      g.addColorStop(.77,no===110?'#d91aff4a':'#e700285e');g.addColorStop(1,'#e024fd00');p.fillStyle=g;p.fillRect(-14,-14,28,28);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
    const r=no===114?25:30;
    ctx.drawImage(tile,x-r,y-r,2*r,2*r);ctx.restore();return;
  }
  if((no===111||no===115)&&id===117){
    const fire=stamp(5417,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,15);
      g.addColorStop(0,'#fff');g.addColorStop(.34,'#fff');g.addColorStop(.5,'#ccaaffce');
      g.addColorStop(.64,'#913aff79');g.addColorStop(1,'#6517fd00');p.fillStyle=g;p.fillRect(-15,-15,30,30);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';ctx.drawImage(fire,x-30,y-30,60,60);
    ctx.restore();return;
  }
  if(no>=111&&no<=115&&id===149){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
    ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
    const w=no===111?7:5;
    const g=ctx.createLinearGradient(0,-w,0,w);
    for(const [s,c] of [[0,'#615fff00'],[.20,'#9688fe64'],[.345,'#d1caffea'],[.42,'#fff']] as const){
      g.addColorStop(s,c);g.addColorStop(1-s,c);
    }
    const length=2*Math.hypot(u,v);
    ctx.fillStyle=g;ctx.fillRect(0,-w,length,w*2);
    const tip=stamp(5449,p=>{
      const glow=p.createRadialGradient(0,0,0,0,0,13);
      glow.addColorStop(0,'#fff');glow.addColorStop(.36,'#d2d5ffb8');glow.addColorStop(1,'#706aff00');
      p.fillStyle=glow;p.fillRect(-13,-13,26,26);
    });
    ctx.drawImage(tip,length-30,-30,60,60);ctx.restore();return;
  }
  if((no===111||no===112||no===114||no===115||no===116)&&id===79){
    const star=stamp(5479,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,12);
      g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#a688ff9e');g.addColorStop(1,'#5d43ff00');
      p.fillStyle=g;p.fillRect(-12,-12,24,24);
      p.beginPath();
      for(let i=0;i<10;i++){
        const r=i%2?4.1:7.8,a=i*Math.PI/5;
        p.lineTo(r*Math.cos(a),r*Math.sin(a));
      }
      p.closePath();p.fillStyle='#eefbff';p.fill();p.lineWidth=1.6;p.strokeStyle='#695fff';p.stroke();
    });
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;ctx.rotate(key+2.6*t);
    const radius=no===116?24:30;
    ctx.drawImage(star,-radius,-radius,2*radius,2*radius);ctx.restore();return;
  }
  if(no===117){
    const age=t*30-data[Math.floor((key-1)/64)*4]/50;
    const core=Math.min(1,Math.max(0,(age-53)/9));
    const glow=stamp(5560,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,29);
      g.addColorStop(0,'#fff');g.addColorStop(.31,'#fffdf9');g.addColorStop(.49,'#ffb6b193');
      g.addColorStop(.64,'#ff55595a');g.addColorStop(1,'#ed0a1400');
      p.fillStyle=g;p.fillRect(-29,-29,58,58);
    });
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=a;
    const r=30-4*core;
    ctx.drawImage(glow,x-r,y-r,2*r,2*r);
    ctx.restore();
    if(core>0){
      const orb=stamp(5561,p=>{
        const g=p.createRadialGradient(0,0,0,0,0,14);
        g.addColorStop(0,'#fff');g.addColorStop(.65,'#fff');g.addColorStop(.81,'#8baffe');
        g.addColorStop(.9,'#3651be');g.addColorStop(1,'#28165a18');p.fillStyle=g;p.fillRect(-14,-14,28,28);
      });
      ctx.save();ctx.globalAlpha*=core*a;ctx.drawImage(orb,x-30,y-30,60,60);ctx.restore();
    }
    return;
  }
  if(no===118){
    const tile=stamp(5700+id,p=>{
      const color=id===5||id===82?'#fa2245':id===70||id===80?'#6861ff':'#17e987';
      const g=p.createRadialGradient(0,0,0,0,0,14);
      g.addColorStop(0,'white');g.addColorStop(.28,'#fff9fe');g.addColorStop(.49,color+'8e');
      g.addColorStop(1,color+'00');p.fillStyle=g;p.fillRect(-14,-14,28,28);
      if(id===5)return;
      p.beginPath();
      if(id>=80){
        p.moveTo(0,8);p.bezierCurveTo(15,-2,6,-11,0,-5);
        p.bezierCurveTo(-6,-11,-15,-2,0,8);
      }else for(let j=0;j<10;j++){
        const r=j%2?3.5:7,a=j*Math.PI/5;
        p.lineTo(r*Math.cos(a),r*Math.sin(a));
      }
      p.closePath();p.fillStyle='#fff';p.fill();p.lineWidth=1.6;p.strokeStyle=color;p.stroke();
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);
    if(id>=80){ctx.rotate(Math.atan2(-u,v));ctx.globalCompositeOperation='lighter'}
    else {ctx.rotate(key+3*t);ctx.scale(.88,.88)}
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no===119){
    const tile=stamp(5900+id,p=>{
      if(id===0){
        const g=p.createRadialGradient(0,0,0,0,0,10);
        g.addColorStop(0,'white');g.addColorStop(.46,'#fff');g.addColorStop(.58,'#c8d9ff');
        g.addColorStop(.73,'#5163fd');g.addColorStop(1,'#3f20e500');p.fillStyle=g;p.fillRect(-10,-10,20,20);
      }else{
        const g=p.createLinearGradient(0,-4,0,4);
        g.addColorStop(0,'#7123b7');g.addColorStop(.27,'#cf65e2');g.addColorStop(.48,'#fff6ff');
        g.addColorStop(.77,'#c27bd6');g.addColorStop(1,'#610068');
        p.beginPath();p.moveTo(9,0);p.lineTo(-3.5,4);p.lineTo(-6,0);p.lineTo(-3.5,-4);
        p.closePath();p.fillStyle=g;p.fill();p.strokeStyle='#360956';p.lineWidth=1;p.stroke();
        p.beginPath();p.arc(-7,0,1.7,0,Math.PI*2);p.strokeStyle='#d878ef';p.stroke();
      }
    });
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    if(id===97)ctx.rotate(Math.atan2(v,u));
    else ctx.scale(.91,.91);
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id>=140)return beam(ctx,id,x,y,2*u,2*v,a);
  bullet(ctx,id,x,y,Math.atan2(v,u),a);
}

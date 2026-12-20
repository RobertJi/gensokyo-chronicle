import {pulse} from './miko.ts';
import {tojikoAt} from './tojiko.ts';
import type {Ink} from '../th12/field.ts';
import {seigaAt} from './seiga.ts';
import {petals,desireAt} from './eater.ts';
import {flashTime} from './claws.ts';
import {chamber,voice} from './kyouko.ts';
import {beam,bullet,colors} from '../th08/art.ts';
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

// The glowing wings sit outside the bright circular core.
function spirit(p:Pen,id:number){
  const col=id===110?'#41429e':id===115?'#d53950':id===117?'#773f90':colors[id%10];
  const g=p.createRadialGradient(0,0,0,0,0,17);
  g.addColorStop(0,'#fff');g.addColorStop(.32,'#fff5ffaf');
  g.addColorStop(.56,id===117?'#ffdcffb3':'#ffeffe53');g.addColorStop(1,col+'00');
  p.fillStyle=g;p.fillRect(-17,-17,34,34);
  for(const x of [-1,1]){
    p.save();p.scale(x,1);
    p.fillStyle='#fffdff61';p.beginPath();p.moveTo(0,0);
    p.bezierCurveTo(-11,-15,-15,-4,-8,0);
    p.bezierCurveTo(-13,8,-8,11,0,0);p.fill();p.restore();
  }
  const b=p.createRadialGradient(0,0,0,0,0,7.05);
  b.addColorStop(0,'#fff');b.addColorStop(.43,'#fff');
  b.addColorStop(.63,col);b.addColorStop(.76,col);b.addColorStop(1,col+'00');
  p.fillStyle=b;p.fillRect(-8,-8,16,16);
}
export function bloom(ctx:Pen,no:number,t:number,data:Uint16Array){
  if(no>=103&&no<=106){
    const a=pulse(no,t*30);
    if(a>0){
      const r=132+122*a;
      const g=ctx.createRadialGradient(192,192,0,192,192,r);
      g.addColorStop(0,'#ffa99e1a');g.addColorStop(.72,'#e840454f');
      g.addColorStop(.87,'#fa3447a1');g.addColorStop(1,'#ff334300');
      ctx.save();ctx.globalAlpha*=a;ctx.fillStyle=g;ctx.fillRect(192-r,192-r,r*2,r*2);ctx.restore();
    }
    return;
  }
  if(no>=95&&no<=98){
    const a=ctx.createRadialGradient(192,128,0,192,128,84);
    a.addColorStop(0,'#ffffff');a.addColorStop(.54,'#fffffd');a.addColorStop(.71,'#fffade98');a.addColorStop(1,'#ffd94b00');
    ctx.save();ctx.globalAlpha*=Math.min(1,t*2);ctx.fillStyle=a;
    ctx.fillRect(108,44,168,168);ctx.restore();return;
  }
  if(no>=60&&no<=62||no===124){
    const f=t*30*(no===60?1.196/1.2:no===61?.995:1),p=tojikoAt(no,t*30,data);
    const h=f%105,q=Math.min(1,h/8,(78-h)/12),b=(f+26)%30;
    function aura(x:number,y:number,r:number,strength:number){
      if(strength<=0)return;
      ctx.save();ctx.globalAlpha*=strength;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#fffcca');g.addColorStop(.29,'#fff7b2b5');g.addColorStop(.54,'#ffe04463');g.addColorStop(1,'#fce55a00');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();
    }
    aura(2*p.x,2*p.y-29,71,q*.87);
    aura(2*p.x,2*p.y,52,Math.max(0,1-Math.min(b,30-b)/11)*Math.min(1,f/5));
    return;
  }
  if(no>=45&&no<=47){
    const d=no-45,f=t*30,u=f*[1.19/1.2,.995,1][d]%[280,169.8,140][d];
    const p=seigaAt(no,f);
    const a=Math.max(0,Math.min(1,(u-89)/20,(142-u)/18));
    if(a){
      ctx.save();ctx.globalAlpha*=a;
      const b=ctx.createRadialGradient(2*p.x,2*p.y,0,2*p.x,2*p.y,62);
      b.addColorStop(0,'#efffff');b.addColorStop(.4,'#70ffffce');b.addColorStop(.65,'#23efff94');b.addColorStop(1,'#2466fd00');
      ctx.fillStyle=b;ctx.fillRect(2*p.x-62,2*p.y-62,124,124);ctx.restore();
    }
    return;
  }
  if(no>=41&&no<=44){
    const path=new Path2D();
    let alpha=0;
    petals(no,t*30,(x,y,u,v,key,a,first)=>{
      if(first)path.moveTo(x*2,y*2);
      path.lineTo((x+u)*2,(y+v)*2);alpha=a;
    });
    const h=t*30*(no===42?.992:no===43?.995:1)%(no===44?200:220)-(no===44?90:110);
    const p=desireAt(no,t*30);
    ctx.save();
    if(h>-9&&h<42){
      const g=ctx.createRadialGradient(2*p.x,2*p.y,0,2*p.x,2*p.y,55);
      g.addColorStop(0,'white');g.addColorStop(.36,'#ffa4f6ce');g.addColorStop(1,'#c25aff00');
      ctx.save();ctx.globalAlpha*=Math.min(1,(h+9)/12,(42-h)/18);
      ctx.fillStyle=g;ctx.fillRect(p.x*2-55,p.y*2-55,110,110);ctx.restore();
    }
    if(h>0&&h<62){
      const tile=stamp(860,b=>{
        const g=b.createRadialGradient(0,0,0,0,0,14);
        g.addColorStop(0,'#c7fafc');g.addColorStop(.38,'#4062e9');g.addColorStop(1,'#4345ef00');
        b.fillStyle=g;b.fillRect(-15,-15,30,30);
      });
      for(let i=0;i<20;i++){
        const a=i*2*Math.PI/20,r=(75+9*Math.cos(i*10))*(1-Math.min(1,(h/(54+i%8))**2));
        ctx.save();ctx.globalAlpha*=.8*Math.max(0,Math.min(1,h/8,r/14));
        ctx.drawImage(tile,2*p.x+2*r*Math.cos(a)-30,2*p.y+2*r*Math.sin(a)-30,60,60);ctx.restore();
      }
    }
    ctx.lineJoin=ctx.lineCap='round';ctx.globalAlpha*=alpha;
    for(const [width,color] of [[10,'#a343ff37'],[6,'#ec6cf687'],[3.9,'#fa9dff'],[2.1,'#fff9fc']] as const){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path);
    }
    ctx.restore();return;
  }
  if(no>=27&&no<=30){
    const {x,y,r,a}=voice(no,t*30);
    if(a===0)return;
    ctx.save();ctx.globalAlpha*=a;
    const g=ctx.createRadialGradient(x*2,y*2,0,x*2,y*2,2*r);
    g.addColorStop(0,'#445cf900');g.addColorStop(.72,'#5d62ff44');g.addColorStop(.987,'#8997ffa9');
    g.addColorStop(1,'#b1bcff28');ctx.fillStyle=g;ctx.beginPath();
    ctx.arc(x*2,y*2,r*2,0,2*Math.PI);ctx.fill();ctx.restore();return;
  }
  if(no>=19&&no<=22){
    const {w,h,a}=chamber(no,t*30);
    ctx.save();ctx.translate(192,224);
    const light=ctx.createRadialGradient(0,0,0,0,0,w*2.45);
    light.addColorStop(0,'#3948f800');light.addColorStop(.8,'#6376ff47');light.addColorStop(1,'#adc7ff85');
    ctx.globalAlpha*=a;ctx.fillStyle=light;ctx.fillRect(-w*2,-h*2,4*w,4*h);
    ctx.strokeStyle='#a0bfff7c';ctx.strokeRect(-w*2,-h*2,4*w,4*h);
    ctx.restore();return;
  }
  if(no>=5&&no<=8){
    const f=t*30*[1,.991,.997,1][no-5]%240;
    const h=f-148;
    const gate=h>=-14&&h<=49;
    const alpha=gate?Math.max(0,Math.min(.92,(h+14)/10,(49-h)/9)):Math.max(0,1-Math.abs(f-52)/21);
    if(!alpha)return;
    const radius=gate?Math.max(26,42-h*.45):45+1.6*(f-31);
    ctx.save();ctx.translate(gate?49+7.1*h:192,gate?131-17*Math.sin(.18*h):176);
    const g=ctx.createRadialGradient(0,0,0,0,0,radius);
    g.addColorStop(0,'#fff6fb');g.addColorStop(.32,'#fff6fbdf');
    g.addColorStop(.57,'#ff47bed4');g.addColorStop(1,'#ea64ce00');
    ctx.fillStyle=g;ctx.globalAlpha*=alpha;
    ctx.fillRect(-radius,-radius,2*radius,2*radius);ctx.restore();return;
  }
  if(no>4)return;
  const period=no===4?140:180;
  let f=t*30*[0,1,.989,.995,1][no];
  for(let k=period;f>=k;k=Math.max(120,k-10))f-=k;
  if(f>=92)return;
  ctx.save();
  const g=ctx.createRadialGradient(192,144,0,192,144,62);
  g.addColorStop(0,'#fff3ff');g.addColorStop(.4,no===1?'#adaaffc4':'#ffabb9c4');
  g.addColorStop(1,no===1?'#855df700':'#eb536700');
  ctx.globalAlpha*=Math.min(.96,f/9,(92-f)/22);
  ctx.fillStyle=g;ctx.fillRect(130,82,124,124);ctx.restore();
}

export function curvedLight(ctx:Pen,t:number,visit:(t:number,ink:Ink)=>void){
  const groups=new Map<number,Path2D>();
  const flares=new Map<number,[number,number,number]>();
  visit(t,(id,x,y,u,v,a,k)=>{
    if(id!==141)return;
    let path=groups.get(a);
    if(!path){path=new Path2D();groups.set(a,path)}
    if(k%16===1){
      path.moveTo(2*x,2*y);
      if(k%512===1){
        const speed=Math.hypot(u,v);
        if(speed<2.55)flares.set(k,[x,y,a*Math.min(1,speed*2,2.55-speed)]);
      }
    }
    path.lineTo(2*(x+u),2*(y+v));
  });
  for(const [x,y,a] of flares.values()){
    const g=ctx.createRadialGradient(x*2,y*2,0,x*2,y*2,30);
    g.addColorStop(0,'#fff');g.addColorStop(.4,'#d7ffffaf');g.addColorStop(1,'#6193ff00');
    ctx.save();ctx.globalAlpha*=a;ctx.fillStyle=g;ctx.fillRect(x*2-30,y*2-30,60,60);ctx.restore();
  }
  for(const [alpha,path] of groups){
    ctx.save();ctx.globalAlpha*=alpha;ctx.lineJoin=ctx.lineCap='round';
    for(const [width,color] of [[10,'#23aff12b'],[6.5,'#2385f0ac'],[5.6,'#60fbff'],[3.1,'#edffff']] as const){
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(path);
    }
    ctx.restore();
  }
}
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number,key:number,data:Uint16Array){
  if(id===141||no>=41&&no<=44&&id===147)return;
  if(id===3&&(no===124||no>=60&&no<=62)){
    const tile=stamp(503,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,12);
      g.addColorStop(0,'#fff');g.addColorStop(.4,'#fffdf3');g.addColorStop(.54,'#fff374');
      g.addColorStop(.62,'#ffdf4b99');g.addColorStop(1,'#e9c64200');p.fillStyle=g;p.fillRect(-12,-12,24,24);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(no>=63&&no<=66&&id!==204){
    const tile=stamp(id+910,p=>{
      p.scale(1.36,.87);
      const col=id===12?'#34eec9':'#9372ed';
      const g=p.createRadialGradient(0,0,0,0,0,7.9);
      g.addColorStop(.4,'#fff');g.addColorStop(.52,'#f9fbff');g.addColorStop(.66,col);
      g.addColorStop(1,col+'00');p.fillStyle=g;p.fillRect(-9,-9,18,18);
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id===203||id===204||id===205||id===239||id===254){
    const tile=stamp(id,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,9);
      const color=id===254?'#657adb':id===239?'#89d4d7':id!==205?'#f8df44':'#ff435b';
      g.addColorStop(.3,color+'9a');g.addColorStop(1,color+'00');
      p.fillStyle=g;p.fillRect(-9,-9,18,18);
      const wing=new Path2D('M6 0 L-3.9 -4.1 L-2.2 0 L-3.9 4.1Z');
      p.strokeStyle='#391333';p.lineWidth=1.3;p.stroke(wing);p.fillStyle=color;p.fill(wing);
      p.fillStyle='#ffffed';p.fill(new Path2D('M4 0 L-2 -2.6 L-1.4 0 L-2 2.6Z'));
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    const trail=stamp(id+400,p=>{
      const g=p.createLinearGradient(-22,0,0,0);
      g.addColorStop(0,'#ffffdf00');g.addColorStop(1,id===254?'#9385ff8c':id===239?'#93eaff83':id!==205?'#fffbcaa3':'#ff9284b7');
      p.fillStyle=g;p.fillRect(-22,-1.2,22,2.4);
    });
    ctx.save();ctx.scale(id===254?Math.min(2.25,.64*Math.hypot(u,v)):id===204?.65:Math.hypot(u,v)+.1,id===204?.72:1);ctx.drawImage(trail,-30,-30,60,60);ctx.restore();
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id===200){
    const tile=stamp(200,p=>{
      p.fillStyle='#3c35a6';p.strokeStyle='#161036';p.lineWidth=1.2;
      const blade=new Path2D('M13 0 Q6 -4 -5 -3 L-6 -1.6 L-11 -2 L-11 2 L-6 1.6 L-5 3 Q6 4 13 0Z');
      p.stroke(blade);p.fill(blade);
      p.fillStyle='#bec6ff';p.fill(new Path2D('M13 0 Q4 -2 -4 -2 L-4 2 Q6 3 13 0Z'));
      p.fillStyle='#fff';p.fill(new Path2D('M12 .1 Q1 3 -3 1 L-3 -.4Z'));
      p.fillStyle='#8284ff';p.fillRect(-6,-3.8,1.7,7.6);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no>=48&&no<=51&&id===63){
    if(a<1){
      const g=ctx.createRadialGradient(x,y,1,x,y,31);
      g.addColorStop(.15,'#ffffff9b');g.addColorStop(.44,'#b5fb6d86');g.addColorStop(1,'#bcfc4d00');
      ctx.save();ctx.fillStyle=g;ctx.globalAlpha*=a*(1-a)*2;ctx.fillRect(x-31,y-31,62,62);ctx.restore();
    }
    const tile=stamp(563,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,16);
      g.addColorStop(.45,'white');g.addColorStop(.62,'#faffeb');g.addColorStop(.72,'#d4f9c6');
      g.addColorStop(.79,'#55a863');g.addColorStop(.86,'#12173e');g.addColorStop(1,'#4dcd4300');
      p.fillStyle=g;p.fillRect(-16,-16,32,32);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(no>=37&&no<=44||no===122||id===94){
    const h=no>=41&&no<=44||id===94?10:flashTime(no,t,key);
    const split=no>=41&&no<=44;
    const tile=stamp(split?884:500+id,p=>{
      const color=id===94?'#e8eb27':id===97?'#ef51e7':id===90?'#3e59fc':'#ff4644';
      const g=p.createRadialGradient(0,0,0,0,0,10);
      g.addColorStop(0,color+'ad');g.addColorStop(.66,color+'35');g.addColorStop(1,color+'00');p.fillStyle=g;p.fillRect(-10,-10,20,20);
      p.beginPath();p.arc(-4.5,0,2,0,Math.PI*2);p.strokeStyle=color;p.lineWidth=1.8;p.stroke();
      const blade=new Path2D('M7.4 0 L-.7 3.7 L-3.4 0 L-.7 -3.7Z');
      p.strokeStyle='#211344';p.lineWidth=1.7;p.stroke(blade);p.fillStyle=color;p.fill(blade);
      p.fillStyle=split?'#ffe3c8':'#fff9ff';p.fill(new Path2D(split?'M4.3 0 L-.45 1.94 L-2.4 0 L-.45 -1.94Z':'M5.2 0 L-.55 2.46 L-2.9 0 L-.55 -2.46Z'));
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    if(h<2){
      const q=Math.min(1,(2-h)/7);
      const glow=stamp(600+id,p=>{
        const g=p.createRadialGradient(0,0,1,0,0,19);
        g.addColorStop(.29,'white');g.addColorStop(.44,colors[id%10]+'ca');g.addColorStop(1,colors[id%10]+'00');
        p.fillStyle=g;p.fillRect(-20,-20,40,40);
      });
      ctx.save();ctx.globalAlpha*=q;ctx.drawImage(glow,-30,-30,60,60);ctx.restore();ctx.globalAlpha*=1-.74*q;
    }
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no>=67&&no<=70){
    const tile=stamp(1050+id,p=>{
      if(id===60){
        const g=p.createRadialGradient(0,0,1,0,0,14);
        g.addColorStop(0,'#fff');g.addColorStop(.68,'#f6fdff');g.addColorStop(.82,'#81acff');
        g.addColorStop(.89,'#2e42bb');g.addColorStop(1,'#140c3e00');
        p.fillStyle=g;p.fillRect(-15,-15,30,30);
      }else{
        const crystal=new Path2D('M7.1 0 L-1.2 -3.6 L-6 -2 L-7 0 L-6 2 L-1.2 3.6Z');
        p.strokeStyle='#3040c5';p.lineWidth=2;p.stroke(crystal);
        p.fillStyle='#8da5ff';p.fill(crystal);p.fillStyle='#f1f6ff';
        p.fill(new Path2D('M6 0 L-2 -2.3 L-6 0 L-2 2.3Z'));
      }
    });
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;ctx.rotate(Math.atan2(v,u));
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id===210||id===211){
    const tile=stamp(id,p=>{
      const edge=id===210?'#ff465a':'#ffab24';
      const g=p.createRadialGradient(0,0,1,0,0,21);
      g.addColorStop(0,'#fff');g.addColorStop(.26,'#fffcf4');g.addColorStop(.37,edge+'ed');
      g.addColorStop(.67,edge+'59');g.addColorStop(1,edge+'00');
      const h=p.createLinearGradient(-23,0,1,0);
      h.addColorStop(0,edge+'00');h.addColorStop(.49,edge+'b8');h.addColorStop(1,'#fffbc5');
      p.fillStyle=h;p.fill(new Path2D('M-2 -7 C-14 -9 -13 -1 -23 -5 Q-20 1 -12 2 L-16 5 Q-7 8 2 5Z'));
      p.fillStyle=g;p.fillRect(-21,-21,42,42);
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u)+.125*Math.sin(t*9+key));
    if(no===107)ctx.scale(.87,.87);
    ctx.globalAlpha*=a;ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id===223&&a<1&&t>3){
    const stage=(1-a),index=(key-10000)%6;
    ctx.save();ctx.globalAlpha*=a*(1-a)*3.3;
    ctx.fillStyle='#fff668';ctx.translate(x,y);
    for(let j=0;j<5;j++){
      const r=(10+14*Math.sin(key*67+j*4))*stage;
      const theta=key*44.1+index*1.2566+j*2.4;
      ctx.fillRect(r*Math.cos(theta)-1,r*Math.sin(theta)-1,2.4,2.4);
    }
    ctx.restore();
  }
  if(id===223||id===225){
    const tile=stamp(id,p=>{
      const col=id===225?'#ff7274':'#ffe443';
      const g=p.createRadialGradient(0,0,.5,0,0,6.3);
      g.addColorStop(.18,'white');g.addColorStop(.42,'#fff6e9');g.addColorStop(.56,col+'ac');
      g.addColorStop(1,col+'00');p.fillStyle=g;p.fillRect(-7,-7,14,14);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-28,y-28,56,56);ctx.restore();return;
  }
  if(id===220||id===221){
    const tile=stamp(id,p=>{
      if(id===220){
        p.strokeStyle='#29247c';p.lineWidth=2;p.strokeRect(-7,-5.7,14,11.4);
        p.fillStyle='#c8c6ff';p.fillRect(-6.8,-5.5,13.6,11);
        p.fillStyle='#7865ee';p.fillRect(-5.2,-4.2,10.4,8.4);
        p.fillStyle='#24187a';p.fillRect(-3,-2.6,6,5.2);
        p.fillStyle='#9c83ff';p.fillRect(-2,-.5,4,1);
      }else{
        p.beginPath();p.ellipse(0,0,5.6,3.3,0,0,Math.PI*2);p.lineWidth=1.55;
        p.strokeStyle='#edd84b';p.stroke();p.fillStyle='#fffdd0';p.fill();
      }
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id===146&&no>=79&&no<=82){
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    const h=ctx.createLinearGradient(-9,0,9,0);
    h.addColorStop(0,'#fff4bf00');h.addColorStop(.34,'#fff5de77');h.addColorStop(.46,'#ffffed');
    h.addColorStop(.54,'#ffffed');h.addColorStop(.66,'#fff5de77');h.addColorStop(1,'#fff4bf00');
    ctx.fillStyle=h;ctx.fillRect(-9,0,18,2*v);
    const c=y>350?'#f6f1ff':y>254?'#fff7a9':y>186?'#ff9a87':y>98?'#a4c7ff':'#eb98ff';
    const g=ctx.createRadialGradient(0,0,0,0,0,27);
    g.addColorStop(0,'#fff');g.addColorStop(.37,c+'bc');g.addColorStop(1,c+'00');
    ctx.fillStyle=g;ctx.fillRect(-28,-28,56,56);ctx.restore();return;
  }
  if(id>=230&&id<=237){
    const tile=stamp(id,p=>{
      if(id===230){
        const g=p.createRadialGradient(0,0,5,0,0,14);
        g.addColorStop(0,'white');g.addColorStop(.58,'#fffeff');g.addColorStop(.84,'#d1cbe9');g.addColorStop(1,'#c8ccff00');
        p.fillStyle=g;p.fillRect(-14,-14,28,28);return;
      }
      const c=['#35293a','#d0c7d9','#fff066','#ce414a','#405adb','#bf4ed7','#9545c9'][id-231];
      const path=new Path2D('M7 0 Q3 -6 -3 -6 L-6 -4 L-3 0 L-6 4 L-3 6 Q3 6 7 0Z');
      p.strokeStyle='#100e23';p.lineWidth=1.9;p.stroke(path);
      p.fillStyle=c;p.fill(path);
      p.fillStyle='#fff9fe';p.fill(new Path2D('M4 0 Q2 -4 -2 -4 L0 0 L-2 4 Q2 4 4 0Z'));
      p.strokeStyle='#f7f0fcdc';p.lineWidth=.94;p.stroke(new Path2D('M-5 -4 Q3 -10 7 0 Q3 10 -5 4'));
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    const size=id===230?30:28;
    ctx.drawImage(tile,-size,-size,2*size,2*size);ctx.restore();return;
  }
  if(id===238){
    const tile=stamp(id,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,30);
      g.addColorStop(0,'white');g.addColorStop(.37,'#fffffa');g.addColorStop(.48,'#ffe649ba');
      g.addColorStop(.66,'#fff0476a');g.addColorStop(1,'#fff03200');
      p.fillStyle=g;p.fillRect(-30,-30,60,60);
    });
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=a;
    ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(id===241||id===240){
    const tile=stamp(id,p=>{
      const big=id===241,r=big?29:8.5;
      const g=p.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,'white');g.addColorStop(big?.398:.38,'#fafaff');
      g.addColorStop(.61,big?'#ac99ffb7':'#6884ff');g.addColorStop(.76,big?'#7456ff7a':'#2239ea');
      g.addColorStop(1,'#2404fb00');p.fillStyle=g;p.fillRect(-r,-r,2*r,2*r);
    });
    ctx.save();ctx.globalAlpha*=a;
    if(id===241)ctx.globalCompositeOperation='lighter';
    ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(id>=242&&id<=245){
    const tile=stamp(id,p=>{
      const c=['#ffca34','#509aff','#77ec58','#ff33ff'][id-242];
      const g=p.createRadialGradient(0,0,0,0,0,29);
      g.addColorStop(0,'white');g.addColorStop(.37,'#fffffc');
      g.addColorStop(.51,c+'da');g.addColorStop(.73,c+'66');g.addColorStop(1,c+'00');
      p.fillStyle=g;p.fillRect(-29,-29,58,58);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
    ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(id===148||id===149)return;
  if(id>=246&&id<=251){
    const tile=stamp(id,p=>{
      const color=['#292034','#a4a1ad','#ffec53','#ff3147','#3845e3','#d83ec8'][id-246];
      p.fillStyle='#efe5fd';p.shadowColor=color;p.shadowBlur=7;p.fillRect(-6.85,-6.85,13.7,13.7);
      p.shadowBlur=0;p.fillStyle=color;p.fillRect(-4.8,-4.8,9.6,9.6);
      p.fillStyle='#fff9fe9a';p.fillRect(-1.65,-2.8,3.3,5.6);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(t*2.8+key*2.3);
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id===252||id===253){
    const tile=stamp(id,p=>{
      const c=id===253?'#7b68ff':'#f728fc';
      const g=p.createRadialGradient(0,0,0,0,0,29);
      g.addColorStop(0,'white');g.addColorStop(.4,'#fffefe');g.addColorStop(.53,c+'cf');
      g.addColorStop(.73,c+'65');g.addColorStop(1,c+'00');p.fillStyle=g;p.fillRect(-29,-29,58,58);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);
    if(u<1){
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=1-u;
      ctx.drawImage(tile,-30,-30,60,60);ctx.restore();
    }
    if(u>0){
      ctx.globalAlpha*=u;
      const g=ctx.createRadialGradient(0,0,0,0,0,13);
      g.addColorStop(0,'white');g.addColorStop(.72,'white');
      g.addColorStop(.9,['#a8efff','#ffe6a5','#d0fbce','#e7c5ff'][Math.floor(key/6)%4]);
      g.addColorStop(1,'#6dc6ff00');ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);
      ctx.fillStyle=g;ctx.fill();
    }
    ctx.restore();return;
  }
  if(id===255){
    const tile=stamp(id+u,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,15);
      g.addColorStop(0,'white');g.addColorStop(.71,'#fffafc');
      g.addColorStop(.82,u?'#5f8afe':'#be4450');g.addColorStop(.91,'#230823');g.addColorStop(1,'#1b022400');
      p.fillStyle=g;p.fillRect(-16,-16,32,32);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(id===264){
    const tile=stamp(id,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,8);
      g.addColorStop(0,'#fffffb');g.addColorStop(1,'#ffdd6000');p.fillStyle=g;p.fillRect(-8,-8,16,16);
      p.beginPath();p.ellipse(0,0,5.55,3.05,0,0,Math.PI*2);
      p.strokeStyle='#8b633c';p.lineWidth=1.7;p.stroke();p.fillStyle='#fffcda';p.fill();
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id>=260&&id<=263){
    const color=id===260&&v<0?'#ff8a91':['#9a9aff','#75ffb4','#ff747a','#72f5fc'][id-260];
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    if(u<1){
      const red=id===263&&v===-2;
      const green=id===262&&no===118;
      const ball=stamp(green?975:red?973:700+id,p=>{
        const g=p.createRadialGradient(0,0,0,0,0,9);
        g.addColorStop(0,'#ffffff');g.addColorStop(.44,'#f0fcff');g.addColorStop(.68,green?'#72ffbd':red?'#ff546d':color);
        g.addColorStop(.85,'#251333');g.addColorStop(1,'#03041000');p.fillStyle=g;p.fillRect(-9,-9,18,18);
      });
      ctx.save();ctx.globalAlpha*=1-u;
      const r=id===263&&!red?48:30;
      ctx.drawImage(ball,-r,-r,r*2,r*2);ctx.restore();
    }
    if(id===263&&no===119&&v>.001){
      const aura=stamp(978,p=>{
        const g=p.createRadialGradient(0,0,0,0,0,29);
        g.addColorStop(0,'#deffffe0');g.addColorStop(.76,'#75efff86');g.addColorStop(1,'#6aefff00');
        p.fillStyle=g;p.fillRect(-30,-30,60,60);
      });
      ctx.save();ctx.globalAlpha*=v;
      ctx.drawImage(aura,-30,-30,60,60);ctx.restore();
    }
    if(u>0){
      const phase=Math.round(6+6*Math.sin(t*16+key*.89));
      const tile=stamp(3000+32*id+phase+(id===260&&v<0?16:0),p=>{
        const beat=(phase-6)/6;
        p.lineJoin=p.lineCap='round';p.lineWidth=2.3;
        p.strokeStyle=color;p.fillStyle='#130e23';p.shadowBlur=5;p.shadowColor=color;
        function outline(d:string){const path=new Path2D(d);p.fill(path);p.stroke(path)}
        if(id===260){
          outline('M-3 -9 A3 3 0 1 0 3 -9 A3 3 0 1 0 -3 -9 Z');
          outline('M-2 -5 L-7 -1 L-6 1 L-3 0 L-4 11 L-2 11 L0 4 L2 11 L4 11 L3 0 L6 1 L7 -1 L2 -5Z');
        }else if(id===261){
          outline('M14 -4 L10 -3 L8 -9 L5 -5 L-7 -4 L-13 '+(-8-beat*1.5)+' L-10 0 L-11 7 L-8 7 L-5 2 L5 2 L9 7 L11 6 L9 0 L14 -1Z');
          p.fillStyle='#a9fafa';p.fillRect(8,-4,1.8,1.8);
        }else if(id===262){
          const h=-5+beat*3;
          outline('M0 6 Q-9 3 -13 '+h+' L-6 '+(h+1)+' L-3 0 Q0 -6 3 0 L6 '+(h+1)+' L13 '+h+' Q9 3 0 6Z');
        }else{
          outline('M-8 -3 Q-10 -13 -4 -10 L0 -8 L4 -10 Q10 -13 8 -3 Q10 0 7 2 Q16 6 9 10 L-9 10 Q-16 6 -7 2 Q-10 0 -8 -3Z');
          p.fillStyle='#c4fcff';p.fillRect(-7,-8,3,3);p.fillRect(4,-8,3,3);
          p.stroke(new Path2D('M-7 1 L7 1 M-5 4 L-3 9 M5 4 L3 9'));
        }
      });
      ctx.globalAlpha*=u;
      if(id===261&&v<0)ctx.scale(-1,1);
      if(id===262&&no===118)ctx.rotate(v-Math.PI/2);
      else if(id===262&&Math.abs(v)===2)ctx.rotate(v>0?-Math.PI/2:Math.PI/2);
      ctx.drawImage(tile,-30,-30,60,60);
    }
    ctx.restore();return;
  }
  if(id===265||id===266){
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    if(u<1){
      const sphere=stamp(974,p=>{
        const g=p.createRadialGradient(0,0,0,0,0,8);
        g.addColorStop(0,'white');g.addColorStop(.44,'#e1ecff');g.addColorStop(.67,'#7166ff');g.addColorStop(1,'#5a43fa00');
        p.fillStyle=g;p.fillRect(-8,-8,16,16);
      });
      ctx.save();ctx.globalAlpha*=1-u;ctx.drawImage(sphere,-30,-30,60,60);ctx.restore();
    }
    const tile=stamp(id,p=>{
      const blue=id===265;
      p.shadowBlur=5;p.shadowColor=blue?'#6254ef':'#ffe66a';
      p.fillStyle=blue?'#bab5ff':'#fffdb1';p.fillRect(-6,-5,12,10);
      p.shadowBlur=0;p.fillStyle=blue?'#393478':'#c69632';p.fillRect(-4.4,-3.4,8.8,6.8);
      p.fillStyle=blue?'#d9efff':'#fff9c5';p.fillRect(-2,-1,4,2);
    });
    ctx.globalAlpha*=u;ctx.rotate(v);ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id===267){
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<2;i++){
      if(i?!u:u===1)continue;
      const tile=stamp(976+i,p=>{
        const g=p.createRadialGradient(0,0,0,0,0,26);
        g.addColorStop(0,'#fff');g.addColorStop(.31,'#fffffe');
        g.addColorStop(.4,i?'#ffc8bd':'#ffe5fd');
        g.addColorStop(.51,i?'#ff3842':'#ed4bba');
        g.addColorStop(.68,i?'#eb09284d':'#c821ed5f');
        g.addColorStop(1,'#99115300');
        p.fillStyle=g;p.fillRect(-26,-26,52,52);
      });
      ctx.save();ctx.globalAlpha*=i?u:.62*(1-u);
      ctx.drawImage(tile,-34,-34,68,68);ctx.restore();
    }
    ctx.restore();return;
  }
  if(id===202){
    const tile=stamp(202,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,6);
      g.addColorStop(0,'#eeffff');g.addColorStop(.36,'#9cffff');g.addColorStop(.61,'#48ffff');
      g.addColorStop(.83,'#24dff6d8');g.addColorStop(1,'#1866df00');
      p.fillStyle=g;p.fillRect(-6,-6,12,12);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(id===139){
    const tile=stamp(139,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,27);
      g.addColorStop(0,'#fff');g.addColorStop(.34,'white');g.addColorStop(.4,'#d8f4ff');
      g.addColorStop(.44,'#080112');g.addColorStop(.73,'#01010a');g.addColorStop(.86,'#01000cca');g.addColorStop(1,'#18002300');
      p.fillStyle=g;p.fillRect(-27,-27,54,54);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(id===208){
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);
    const g=ctx.createRadialGradient(0,0,0,0,0,19);
    g.addColorStop(0,'#fff');g.addColorStop(.32,'#f5feff');g.addColorStop(.55,'#a0caffaf');g.addColorStop(1,'#6563ff00');
    ctx.fillStyle=g;ctx.fillRect(-20,-20,40,40);
    ctx.rotate(.42*Math.sin(4*t+key));ctx.fillStyle='#e2feffbe';
    ctx.fill(new Path2D('M-5 2 Q-8 -8 1 -13 Q5 -15 2 -21 Q10 -13 5 -7 Q2 -5 5 2Z'));
    ctx.restore();return;
  }
  if(no>=33&&no<=36){
    const tile=stamp(400+id,p=>{
      if(id===12)p.scale(1.91,.89);
      const g=p.createRadialGradient(0,0,0,0,0,9);
      const c=id===0?'#4249dc':'#fa3a3b';
      g.addColorStop(0,'#fff');g.addColorStop(id===12?.47:.39,'#fffef7');g.addColorStop(.56,c);g.addColorStop(.71,c+'99');
      g.addColorStop(1,c+'00');p.fillStyle=g;p.fillRect(-10,-10,20,20);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(no===31||no===32){
    const tile=stamp(300+id,p=>{
      const c=colors[id%10],grain=id>=100;
      if(grain)p.scale(1.46,.69);
      const g=p.createRadialGradient(0,0,0,0,0,11);
      g.addColorStop(0,'#fff');g.addColorStop(.47,'#fffdfe');g.addColorStop(.6,c+'b5');
      g.addColorStop(.74,c+'64');g.addColorStop(1,c+'00');
      p.fillStyle=g;p.fillRect(-12,-12,24,24);
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    ctx.globalCompositeOperation='lighter';
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if((no>=23&&no<=25)&&(id===5||id===65||id===67)){
    const tile=stamp(id,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,id===5?7.15:13.2);
      const c=id===67?'#df86ee':'#ff263c';
      g.addColorStop(0,'#fff');g.addColorStop(id===5?.49:.67,'#fff9fc');
      g.addColorStop(.82,c);g.addColorStop(.91,'#400521');g.addColorStop(1,'#280b2000');
      p.fillStyle=g;p.fillRect(-14,-14,28,28);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(id===135){
    const tile=stamp(id,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,30);
      g.addColorStop(0,'#110510');g.addColorStop(.28,'#290818');g.addColorStop(.52,'#e60627');
      g.addColorStop(.61,'#ff3445');g.addColorStop(.72,'#fff6f2');g.addColorStop(.89,'#fff');
      g.addColorStop(.94,'#fff9fdba');g.addColorStop(1,'#ffdddd00');
      p.fillStyle=g;p.fillRect(-30,-30,60,60);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(id===45||id===47||id===13||id===15){
    const tile=stamp(id,p=>{
      const scale=id===45||id===47,lemon=id===13;
      const c=id===47?'#df32dd':lemon?'#fff23e':scale?'#e31d36':'#ee3545';
      const halo=p.createRadialGradient(0,0,2,0,0,scale?11:16);
      halo.addColorStop(0,scale?c+'a1':'#fff4dcc0');halo.addColorStop(1,c+'00');
      p.fillStyle=halo;p.fillRect(-16,-16,32,32);
      if(scale){
        const edge=new Path2D('M8 0 Q2 -6 -6 -6 L-4 0 L-6 6 Q2 6 8 0Z');
        p.strokeStyle='#470a28';p.lineWidth=1.5;p.stroke(edge);
        p.fillStyle=c;p.fill(edge);
        p.fillStyle=id===47?'#ffe6fe':'#ffd6c9';
        p.fill(new Path2D('M5 0 Q1 -4 -3 -4 L-1 0 L-3 4 Q1 4 5 0Z'));
      }else{
        p.beginPath();p.ellipse(0,0,10.5,4.8,0,0,Math.PI*2);
        p.strokeStyle='#120416';p.lineWidth=2.4;p.stroke();p.fillStyle=c;p.fill();
        p.beginPath();p.ellipse(0,0,8.7,3,0,0,Math.PI*2);
        p.fillStyle=lemon?'#fffbb8':'#fff5ee';p.fill();
      }
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id===18){
    const tile=stamp(id,p=>{
      const g=p.createRadialGradient(0,0,1,0,0,8);
      g.addColorStop(0,'#fff');g.addColorStop(1,'#fb64be00');
      p.fillStyle=g;p.fillRect(-9,-9,18,18);
      p.beginPath();p.ellipse(0,0,5.18,2.8,0,0,Math.PI*2);
      p.strokeStyle='#c875ae';p.lineWidth=1.18;p.stroke();p.fillStyle='#fff7ff';p.fill();
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id>=140)return beam(ctx,id,x,y,u*2,v*2,a);
  if(id>=110&&id<120){
    const tile=stamp(id,p=>spirit(p,id));
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u)-Math.PI/2);
    ctx.globalAlpha*=a;ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  bullet(ctx,id,x,y,Math.atan2(v,u),a);
}

export function edictLight(ctx:Pen,visit:(t:number,ink:Ink)=>void,t:number){
  const straight=new Map<number,Path2D>(),waves=new Map<number,Path2D>();
  visit(t,(id,x,y,u,v,a)=>{
    if(id!==148&&id!==149)return;
    const list=id===148?straight:waves;
    let line=list.get(a);
    if(!line){line=new Path2D();list.set(a,line)}
    line.moveTo(2*x,2*y);line.lineTo(2*(x+u),2*(y+v));
  });
  for(const [a,p] of straight){
    ctx.save();ctx.globalAlpha*=Math.min(1,a*1.9);
    const w=Math.max(.86,8.75*a-1);
    ctx.lineCap='round';ctx.strokeStyle='#64f5ff73';ctx.lineWidth=w*1.44;ctx.stroke(p);
    ctx.strokeStyle='#8fe8f8';ctx.lineWidth=w;ctx.stroke(p);
    ctx.strokeStyle='#f2ffff';ctx.lineWidth=.64*w;ctx.stroke(p);ctx.restore();
  }
  for(const [a,p] of waves){
    ctx.save();ctx.globalAlpha*=a;ctx.lineCap='round';
    for(const [w,c] of [[12,'#a475ef47'],[7,'#957df2ad'],[5,'#d6caff'],[3.2,'#fffcff']]as const){
      ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(p);
    }
    ctx.restore();
  }
}

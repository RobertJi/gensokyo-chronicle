import {pulse} from './miko.ts';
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
  if(no===103){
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

export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number,key:number,data:Uint16Array){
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
  if(id===252){
    const tile=stamp(id,p=>{
      const c='#f728fc';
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
      const ball=stamp(red?973:700+id,p=>{
        const g=p.createRadialGradient(0,0,0,0,0,9);
        g.addColorStop(0,'#ffffff');g.addColorStop(.44,'#f0fcff');g.addColorStop(.68,red?'#ff546d':color);
        g.addColorStop(.85,'#251333');g.addColorStop(1,'#03041000');p.fillStyle=g;p.fillRect(-9,-9,18,18);
      });
      ctx.save();ctx.globalAlpha*=1-u;
      const r=id===263&&!red?48:30;
      ctx.drawImage(ball,-r,-r,r*2,r*2);ctx.restore();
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
      if(id===262&&Math.abs(v)===2)ctx.rotate(v>0?-Math.PI/2:Math.PI/2);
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

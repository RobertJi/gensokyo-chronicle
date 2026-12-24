import {tau} from '../../th08/rule/field.ts';
import {star,type Families} from '../../th08/rule/family.ts';
// The extra stage. 72 bullets that keep upright, 73 small ones and 74 large ones that follow their heading,
// 75 a piece of the snake and its end, 76 a piece of the huge beam, 77 the lights that shed the rice
export const data:Families={
  72:{hit:2.4,draw({g,k,disc,fade,path}){
    if(k===5)fade(4.1,[[0,'#fff'],[.58,'#fffff2'],[.75,'#fcfbbc'],[.9,'#e6e47ce0'],[1,'#d6d66000']]);
    else if(k===3){
      // A ball in a pale blossom
      g.fillStyle='#dcf6c868';g.beginPath();for(let j=0;j<5;j++){const a=j*tau/5+.3,x=4*Math.cos(a),y=4*Math.sin(a);g.moveTo(x+3.3,y);g.arc(x,y,3.3,0,tau)}g.fill('nonzero');
      disc(5,'#e4facb70');disc(3.3,'#1f7a2c');disc(2.2,'#f4fff0');
    }else if(k===6){
      g.rotate(-tau/4);path(star(5,7.6,4.3),1,'#e9c3d8a0','#f8dcec',1.1);
      fade(5.6,[[0,'#fff'],[.45,'#fff'],[.8,'#fbe4f0b0'],[1,'#f0c8dc00']]);
    }else{g.strokeStyle='#f07ab8';g.lineWidth=1.3;g.beginPath();g.arc(0,0,5.7,0,tau);g.stroke();disc(3.2,'#ffe6f4')}
  }},
  73:{hit:1.6,turn:true,draw({g,k,path}){
    const drop=(c:string,p:string,x:number,y:number)=>{
      const s=g.createLinearGradient(0,-y,0,y);s.addColorStop(.1,'#fff');s.addColorStop(.5,p);s.addColorStop(1,c);
      const lens=(q:number)=>{g.beginPath();g.moveTo(-x-q,0);g.bezierCurveTo(-x*.45,-y*1.5-q,x*.45,-y*1.5-q,x+q,0);g.bezierCurveTo(x*.45,y*1.5+q,-x*.45,y*1.5+q,-x-q,0);g.fill()};
      g.fillStyle='#10202460';lens(.6);g.fillStyle=s;lens(0);
    };
    if(k===1||k===7){
      // A small head on a thin shaft
      const c=k===1?'#8f9cf4':'#e07ae0';
      g.strokeStyle=c+'b0';g.lineWidth=.7;g.beginPath();g.moveTo(-6.6,0);g.lineTo(0,0);g.stroke();
      path('M2.5 0L-.5 -2.1L-.1 -.7L-1.2 0L-.1 .7L-.5 2.1Z',1,'#fff',c,.8);
    }else if(k===0){
      g.strokeStyle='#4a50d8c0';g.lineWidth=.8;g.beginPath();g.arc(-2.7,0,.8,0,tau);g.stroke();
      path('M4 0L.2 -1.6L-1.7 0L.2 1.6Z',1,'#5a62f0','#1e20b0',1.1);
      path('M2.3 0L.2 -.75L-1 0L.2 .75Z',1,'#f4f4ff');
    }else if(k===4){
      // Closed in front, open behind
      g.lineJoin='round';
      for(const [w,s] of [[2.3,'#48105848'],[1.35,'#ee54ee']] as [number,string][]){
        g.strokeStyle=s;g.lineWidth=w;g.beginPath();g.moveTo(-2.5,-2.7);g.quadraticCurveTo(1.7,-2.9,3.1,0);g.quadraticCurveTo(1.7,2.9,-2.5,2.7);g.stroke();
      }
      g.fillStyle='#ffb8ff';g.beginPath();g.ellipse(-.5,0,2,1.45,0,0,tau);g.fill();
      g.fillStyle='#fff';g.beginPath();g.ellipse(-.5,0,1.65,1.05,0,0,tau);g.fill();
    }else if(k===2)drop('#46c4d8','#b4f6fc',3.7,1.5);
    else if(k===3)drop('#a8bc90','#eaf6d4',3.7,1.5);
    else drop('#e0a880','#fde8d4',3.7,1.5);
  }},
  74:{hit:2.6,turn:true,draw({g,k,path}){
    if(k===2||k===7){
      // A square standing on its corner, lit from one side
      const [a,b,c,rim]=k===2?['#f8feff','#b4e0f4','#4fa3d8','#0c2636']:['#fff6fe','#f6caf0','#d67cd4','#2c0c30'];
      const s=g.createLinearGradient(-4.2,-4.2,4.2,4.2);s.addColorStop(.1,c);s.addColorStop(.5,b);s.addColorStop(.9,a);
      path('M-6 0Q-6 -.9 -5.3 -1.5L-1.4 -5.3Q0 -6.3 1.4 -5.3L5.3 -1.5Q6 -.9 6 0Q6 .9 5.3 1.5L1.4 5.3Q0 6.3 -1.4 5.3L-5.3 1.5Q-6 .9 -6 0Z',.9,b,rim+'c0',1.1);
      g.fillStyle=s;g.scale(.9,.9);g.fill(new Path2D('M-5.8 0Q-5.8 -.8 -5.2 -1.4L-1.3 -5.2Q0 -6.1 1.3 -5.2L5.2 -1.4Q5.8 -.8 5.8 0Q5.8 .8 5.2 1.4L1.3 5.2Q0 6.1 -1.3 5.2L-5.2 1.4Q-5.8 .8 -5.8 0Z'));
    }else if(k===0){
      // White blade in front, red handle behind
      g.fillStyle='#f0dcdc30';g.beginPath();g.ellipse(-.5,0,7.6,4.6,0,0,tau);g.fill();
      path('M7.6 0Q4 -3 -2 -2.6L-2 2.6Q4 3 7.6 0Z',1,'#f4e8e8','#a08c8c70',.8);
      g.strokeStyle='#d8a8a8';g.lineWidth=.6;g.beginPath();g.moveTo(-1,0);g.lineTo(6.5,0);g.stroke();
      path('M-3 -2.4L-1.6 -2.4L-1.6 2.4L-3 2.4ZM-3 -1L-6 -1L-6 1L-3 1Z',1,'#ee2a20','#90181880',.8);
    }else if(k===4){
      const s=g.createLinearGradient(0,-3.6,0,3.6);s.addColorStop(0,'#6a50d8');s.addColorStop(.35,'#e4dcff');s.addColorStop(.5,'#fff');s.addColorStop(.65,'#e4dcff');s.addColorStop(1,'#6a50d8');
      g.fillStyle=s;g.beginPath();g.ellipse(0,0,5.8,3.4,0,0,tau);g.fill();
    }else path('M7.4 0C4 -2.6 2 -7.2 -2.6 -7.2C-6.6 -7.2 -7.6 -2.6 -4.4 0C-7.6 2.6 -6.6 7.2 -2.6 7.2C2 7.2 4 2.6 7.4 0Z',.95,'#fffee4','#f2ec5a',1.5);
  }},
  75:{hit:2,turn:true,draw({g,k,fade}){
    if(k===6){fade(3.75,[[0,'#fffcc0'],[.3,'#fffcc0'],[.55,'#fbf250'],[.85,'#e8dc28'],[1,'#d8c81800']]);return}
    const s=g.createLinearGradient(0,-3.75,0,3.75);
    for(const [at,c] of [[0,'#d8c81800'],[.1,'#e8dc28'],[.27,'#fbf250'],[.42,'#fffcc0'],[.58,'#fffcc0'],[.73,'#fbf250'],[.9,'#e8dc28'],[1,'#d8c81800']] as [number,string][])s.addColorStop(at,c);
    g.fillStyle=s;g.fillRect(-2,-3.75,4,7.5);
  }},
  76:{hit:15,turn:true,draw({g}){
    const s=g.createLinearGradient(0,-20,0,20);
    const half:[number,string][]=[[0,'#b0d86800'],[.03,'#b4dc68'],[.08,'#d0ec64'],[.13,'#f2f266'],[.2,'#fbfa7c'],[.28,'#fefcb3'],[.35,'#fffdd8'],[.42,'#fff']];
    for(const [at,c] of half){s.addColorStop(at,c);s.addColorStop(1-at,c)}
    g.fillStyle=s;g.fillRect(-20,-20,40,40);
  }},
  77:{hit:0,turn:true,lighter:true,draw({g,k}){
    const c=k===2?'#8cc8e0':k===3?'#a8e070':'#f0b050';
    g.scale(1.35,1);const s=g.createRadialGradient(4,0,0,0,0,11);s.addColorStop(0,c);s.addColorStop(.45,c+'b0');s.addColorStop(1,c+'00');g.fillStyle=s;g.beginPath();g.arc(0,0,11,0,tau);g.fill();
  }},
};

import {tau} from '../../../th08/rule/field.ts';
import type {Easel,Families} from '../../../th08/rule/family.ts';
// Mamizou's transformed bullets.
//  90 person          k: 0 red, 1 blue, 3 green, always upright
//  91 bird from above k = pose 0 swept, 1 half open, 2 spread, flies along the heading
//  92 dog             k = pose 0 stretched, 1 trotting, 2 gathered, +3 when it runs to the left
//  93 cream seed      94 white pearl      95 lights without a hitbox: k = 0–3 puffs of smoke, 4 cyan bubble, 5 flash
//  96 white ball in a red glow            97 rim and 98 core of the moonlight orbs, rims go below all cores
//  99 frog            Colours of 90, 94 and 95: 0 red, 1 blue, 2 cyan, 3 green
type Spot=[number,number];
/** A glowing outline: dark inside, colour, then a pale line */
function outline({g}:Easel,spots:Spot[],c:string,p:string,inside:string,wide=2.1,core=1){
  g.beginPath();for(const [x,y] of spots)g.lineTo(x,y);g.closePath();
  g.fillStyle=inside;g.fill();
  g.lineWidth=wide;g.strokeStyle=c;g.stroke();
  g.lineWidth=core;g.strokeStyle=p;g.stroke();
}
const swept:Spot[]=[[4.2,0],[1.6,-3.6],[-2.2,-6.6],[-1.2,-3.6],[-2.2,-1.8],[-1.4,0],[-2.2,1.8],[-1.2,3.6],[-2.2,6.6],[1.6,3.6]];
const half:Spot[]=[[3.8,0],[1.8,-3.4],[-.6,-6.8],[-1.2,-3.4],[-3,-1.4],[-1.8,0],[-3,1.4],[-1.2,3.4],[-.6,6.8],[1.8,3.4]];
const spread:Spot[]=[[3.6,0],[1.8,-3.2],[.6,-6.8],[-1,-3],[-3.2,-1.5],[-2,0],[-3.2,1.5],[-1,3],[.6,6.8],[1.8,3.2]];
const dogs:Spot[][]=[
  [[6.8,-2],[4.4,-2.8],[2.9,-4.6],[1.4,-2.1],[-3.8,-1.8],[-6.8,-3],[-5,-.2],[-6.2,4.4],[-3,1],[1,.7],[5.4,4.4],[4.5,.3]],
  [[6.8,-2],[4.4,-2.8],[2.7,-4.6],[1.2,-2.2],[-4,-1.9],[-6.8,-2.9],[-4.8,0],[-4.2,4.6],[-1.6,.9],[.9,.8],[2.5,4.5],[4.3,.6]],
  [[6.8,-1.7],[4.4,-2.6],[2.4,-4.2],[1,-2.4],[-4,-2],[-6.8,-2.2],[-4.2,.6],[-1.4,4.6],[-.4,2.9],[1.6,4.6],[3.7,1.3]],
];
export const tanuki:Families={
  90:{hit:2.4,tint:{0:['#e04848','#ffc8b8'],1:['#4a50e4','#ccd4ff']},draw({g,c,p}){
    g.lineCap='round';
    const body=()=>{
      g.beginPath();g.arc(0,-4.5,1.95,0,tau);
      g.moveTo(-1.1,-2.5);g.lineTo(-4,-1.6);g.moveTo(-4,-.9);g.lineTo(-1.6,.2);g.lineTo(-2.7,5.9);g.lineTo(-1.3,5.9);g.lineTo(0,3);
      g.lineTo(1.3,5.9);g.lineTo(2.7,5.9);g.lineTo(1.6,.2);g.lineTo(4,-.9);g.moveTo(4,-1.6);g.lineTo(1.1,-2.5);
    };
    body();g.lineWidth=2;g.strokeStyle=c;g.stroke();body();g.lineWidth=1;g.strokeStyle=p;g.stroke();
  }},
  91:{hit:2.2,turn:true,draw(e){
    const {g,k}=e;
    outline(e,[swept,half,spread][k]??half,'#d42c3a','#ffa2a4','#c83c4c90',1.5,.85);
    g.fillStyle='#200208';g.beginPath();g.ellipse(.7,0,1.3,1.5,0,0,tau);g.fill();
  }},
  92:{hit:2.4,turn:true,draw(e){
    const pose=dogs[e.k%3];
    outline(e,e.k>2?pose.map(([x,y])=>[x,-y] as Spot):pose,'#2f9c64','#b0f6ca','#08201470',1.7,.85);
  }},
  93:{hit:1.4,turn:true,draw({g}){
    const seed=(l:number,w:number,s:string)=>{g.fillStyle=s;g.beginPath();g.ellipse(0,0,l,w,0,0,tau);g.fill()};
    seed(3.6,2.2,'#2a200870');seed(3.2,1.85,'#d8c890');seed(2.8,1.5,'#fffbe2');
  }},
  94:{hit:2,tint:{1:['#3020c8','#b8b0ff'],3:['#1c9c74','#a8f4d8']},draw({c,p,fade}){fade(4.8,[[0,'#fff'],[.66,'#fff'],[.76,p],[.86,c+'d0'],[1,c+'00']])}},
  95:{hit:0,draw({g,k,disc,fade}){
    if(k===4){disc(18,'#78ece890');g.lineWidth=.5;g.strokeStyle='#a8ffff40';g.beginPath();g.arc(0,0,17.7,0,tau);g.stroke();return}
    if(k===5){fade(15,[[0,'#fff'],[.6,'#fff'],[.78,'#d0ffb0d0'],[1,'#58d02000']]);return}
    const c=['#ff3c30','#b8c0ff','#a8f0ff','#48e050'][k]??'#ffffff';
    for(let j=0;j<11;j++){
      const a=j*2.4,r=1+j*.75,q=g.createRadialGradient(r*Math.cos(a),r*Math.sin(a),0,r*Math.cos(a),r*Math.sin(a),3);
      q.addColorStop(0,c+'d0');q.addColorStop(.5,c+'70');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(-13,-13,26,26);
    }
  }},
  96:{hit:4,lighter:true,draw({fade}){fade(13,[[0,'#fff'],[.46,'#fff'],[.53,'#ffb0a8'],[.6,'#f03438d0'],[.76,'#d0141c70'],[1,'#a0000000']])}},
  97:{hit:0,draw({fade}){fade(18.5,[[0,'#ffa8f4'],[.72,'#ffa8f4'],[.8,'#f478e0c0'],[.88,'#c840d070'],[.95,'#6028c028'],[1,'#3018a000']])}},
  98:{hit:9,draw({fade}){fade(14,[[0,'#fff'],[.92,'#fff'],[1,'#ffe8ff00']])}},
  99:{hit:3.4,draw({g}){
    const body=()=>{
      g.beginPath();g.arc(-2.3,-4.4,1.5,0,tau);g.moveTo(3.8,-4.4);g.arc(2.3,-4.4,1.5,0,tau);
      g.moveTo(5,-1.9);g.ellipse(0,-1.9,5,1.9,0,0,tau);
      g.moveTo(-3.2,.1);g.quadraticCurveTo(-3,3.4,-1.6,5.2);g.moveTo(3.2,.1);g.quadraticCurveTo(3,3.4,1.6,5.2);
      g.moveTo(-3.3,1.2);g.quadraticCurveTo(-6.2,1.8,-5.6,5.2);g.lineTo(5.6,5.2);g.quadraticCurveTo(6.2,1.8,3.3,1.2);
    };
    body();g.fillStyle='#04202880';g.fill();
    body();g.lineWidth=1.7;g.strokeStyle='#38a8ac';g.stroke();body();g.lineWidth=.9;g.strokeStyle='#b4f8f4';g.stroke();
  }},
};

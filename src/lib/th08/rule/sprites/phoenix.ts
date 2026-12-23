import {dark,type Families} from '../family.ts';
// 3 kunai, 6 fireball, 8 soft light, 9 after-image, 13 scale, 23 square talisman.
// Only used by Mokou: 62 long pale seed with a dark rim, 63 dart, 64 burst ball, 65 magic circle
export const phoenix:Families={
  3:{hit:1.5,turn:true,tint:{1:['#26267c','#eef2ff'],8:['#dc4210','#ffe6bc']},draw({g,c,p,fade,path}){
    // The white blade glows round a thin dark spine, grip and ring trail behind
    g.save();g.translate(1.4,0);g.scale(1.35,.8);fade(4.3,[[0,'#fffffff0'],[.5,'#ffffffc0'],[1,'#ffffff00']]);g.restore();
    path('M5.4 0L.4 -2.1L-.7 0L.4 2.1Z',1,p,p,.5);
    g.strokeStyle=c;g.lineWidth=.95;g.lineCap='round';g.beginPath();g.moveTo(3.8,0);g.lineTo(-3.4,0);g.moveTo(-1.5,-2.2);g.lineTo(-1.5,2.2);g.stroke();
    g.fillStyle=c;g.beginPath();g.arc(-4.1,0,1.25,0,6.2832);g.fill();
  }},
  6:{hit:2.6,turn:true,tint:{7:['#f25ca8','#ffdcec']},draw({g,c,p,fade}){
    // A white heart in a round glow, the glow drawn out a little behind
    g.save();g.translate(-1.6,0);g.scale(1.25,1);fade(6.6,[[0,c+'c8'],[.45,c+'9a'],[.75,c+'40'],[1,c+'00']]);g.restore();
    fade(4.3,[[0,'#fff'],[.64,'#fff'],[.78,p],[.89,c+'d0'],[1,c+'00']]);
  }},
  8:{hit:0,lighter:true,draw({c,p,fade}){fade(15,[[0,'#fffffff4'],[.3,'#ffffffd2'],[.55,p+'a4'],[.8,c+'38'],[1,c+'00']])}},
  9:{hit:0,draw({c,fade}){fade(14,[[0,'#ffeae8b8'],[.84,'#ffeae8b8'],[.92,c+'90'],[1,c+'00']])}},
  13:{hit:1.5,turn:true,draw({g,c,p}){
    // A bright rim round the front, open behind, and a white drop inside
    g.beginPath();g.moveTo(-3,-2.9);g.quadraticCurveTo(1.6,-3.5,3.9,0);g.quadraticCurveTo(1.6,3.5,-3,2.9);g.quadraticCurveTo(-1,0,-3,-2.9);
    g.fillStyle=dark+'90';g.fill();
    for(const [w,s] of [[1.5,c],[.65,p]] as const){g.lineWidth=w;g.strokeStyle=s;g.beginPath();g.moveTo(-3,-2.9);g.quadraticCurveTo(1.6,-3.4,3.8,0);g.quadraticCurveTo(1.6,3.4,-3,2.9);g.stroke()}
    g.fillStyle=c;g.beginPath();g.ellipse(-.2,0,2.35,1.6,0,0,6.2832);g.fill();
    g.fillStyle='#fff';g.beginPath();g.ellipse(-.2,0,1.9,1.15,0,0,6.2832);g.fill();
  }},
  23:{hit:2.4,tint:{1:['#4450e0','#a9b4ff'],4:['#b03ce0','#ecb4ff'],0:['#d8481e','#ffc09a']},draw({g,c,p}){
    const box=(r:number,s:string)=>{g.fillStyle=s;g.fillRect(-r,-r,2*r,2*r)};
    box(3.6,c);box(3.1,'#fff');box(2.3,p);
    g.strokeStyle=dark;g.lineWidth=.9;g.beginPath();g.moveTo(-1.4,-1.3);g.lineTo(1.5,1.5);g.moveTo(1.4,-1.3);g.lineTo(-1.4,1.4);g.moveTo(-1.3,-.1);g.lineTo(1.2,-.1);g.stroke();
  }},
  62:{hit:2,turn:true,tint:{0:['#4a2026','#ffd6cc'],1:['#28266a','#d2d8ff'],4:['#4c205c','#f0d0ff']},draw({g,c,p}){
    g.beginPath();g.ellipse(0,0,5.2,2.55,0,0,6.2832);g.fillStyle=p;g.fill();g.lineWidth=.8;g.strokeStyle=c;g.stroke();
    g.beginPath();g.ellipse(.3,-.3,3.7,1.3,0,0,6.2832);g.fillStyle='#fff';g.fill();
  }},
  63:{hit:1.4,turn:true,tint:{0:['#c02c2c','#ffd0c0'],1:['#3a40d0','#ccd4ff'],4:['#8a34c0','#ecc8ff'],8:['#c8541c','#ffe0be']},draw({c,p,path}){
    path('M4.4 0Q1.6 -2 -1.4 -1.7L-3.8 -1L-3.8 1L-1.4 1.7Q1.6 2 4.4 0Z',1,p,c,.8);path('M3.4 0Q1.2 -1.1 -2 -.8V.2Q1.2 .4 3.4 0Z',1,'#fff');
  }},
  64:{hit:4.2,draw({c,p,fade}){fade(6.4,[[0,'#fff'],[.72,'#fff'],[.8,p],[.86,c],[.96,'#5a1010d0'],[1,c+'00']])}},
  65:{hit:0,draw({g,c,p}){
    g.strokeStyle='#fff';g.lineWidth=2.2;g.beginPath();g.arc(0,0,11.4,0,6.2832);g.stroke();
    g.fillStyle=c+'50';g.beginPath();g.arc(0,0,10.4,0,6.2832);g.fill();
    g.strokeStyle=p;g.lineWidth=1.1;
    for(const s of [1,-1]){g.beginPath();for(let k=0;k<3;k++){const a=k*2.0944+s*1.5708;g.lineTo(9*Math.cos(a),9*Math.sin(a))}g.closePath();g.stroke()}
    g.beginPath();g.arc(0,0,4.4,0,6.2832);g.stroke();
  }},
};

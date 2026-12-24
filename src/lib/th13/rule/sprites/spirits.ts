import type {Easel,Families} from '../../../th08/rule/family.ts';
const tau=Math.PI*2;
// Yuyuko's bullets: 80 a small ball in a pale five-petalled blossom, 81 the flash it is born from.
// Miko's: 82 and 83 the talismans of the greater and the lesser cap ranks, 84 the haze they come out of,
// 85 a falling spirit in its glow, 86 one that has noticed the player, pale with a tinted rim
export const spirits:Families={
  80:{hit:2,turn:true,tint:{0:['#d8303a','#ffdcd2'],1:['#3638b0','#ccd2ff'],4:['#7a34a4','#f4e2fb']},draw({g,c,p,disc,fade}){
    // Petals overlap in one path so that the blossom keeps an even tone
    const bloom=(r:number,q:number,s:string)=>{g.fillStyle=s;g.beginPath();for(let k=0;k<5;k++){const a=k*tau/5,x=r*Math.cos(a),y=r*Math.sin(a);g.moveTo(x+q,y);g.arc(x,y,q,0,tau)}g.fill('nonzero')};
    bloom(4.3,3.1,p+'48');bloom(3.8,2.7,p+'70');
    fade(5.2,[[0,p+'d0'],[.7,p+'90'],[1,p+'00']]);
    disc(2.75,c);disc(1.85,'#fff');
  }},
  81:{hit:0,lighter:true,tint:{0:['#e03020','#ffc0a8'],1:['#4038d8','#d0ccff'],4:['#f030a0','#ffd0ec']},draw({c,p,fade}){
    fade(10,[[0,'#fff'],[.55,'#fff'],[.68,p],[.8,c+'c0'],[1,c+'00']]);
  }},
  // Colour, paper and frame per rank: 9 ink, 5 yellow, 0 red, 1 blue, 4 purple
  82:{hit:1.9,turn:true,tint:{9:['#26242a','#d9d8dc'],5:['#a89838','#f4ea9c'],0:['#d02c3c','#ffaaaa'],1:['#2a2cc0','#b4b6f6'],4:['#8a34a8','#e2b0f0']},draw:seal},
  83:{hit:1.9,turn:true,tint:{9:['#4a484e','#eeecee'],5:['#6c9c30','#e4f09c'],0:['#c02838','#f8d8d8'],1:['#3438c8','#d4d6fa'],4:['#b03898','#f4ccec']},draw:seal},
  84:{hit:0,draw({fade}){fade(7,[[0,'#f0e8f4b0'],[.5,'#e0d8ec70'],[1,'#d8d0e800']])}},
  85:{hit:3.6,tint:{4:['#b414f0','#f6d8ff'],1:['#3a36f0','#dcdcff']},draw({c,p,fade}){
    fade(11.5,[[0,c],[.55,c],[.66,c+'d0'],[.8,c+'60'],[1,c+'00']]);
    fade(6.7,[[0,'#fff'],[.8,'#fff'],[.92,p],[1,p+'00']]);
  }},
  86:{hit:3.6,tint:{0:['#d88880','#fff4f0'],1:['#7c80e0','#f6f6ff'],2:['#70c8d4','#f0fdff'],3:['#74cc84','#f0fff2'],4:['#c880d8','#fdf2ff'],5:['#d8d078','#fffff0'],6:['#a8a4a8','#fbfbfb'],7:['#d890b0','#fff2f8']},draw({g,c,p,disc}){
    disc(6.2,'#3a343c');disc(5.9,c);disc(5.1,p);
  }},
};
/** A square of paper in a dull frame with one brushed sign */
function seal({g,c,p,k}:Easel){
  const box=(r:number,s:string)=>{g.fillStyle=s;g.fillRect(-r,-r,2*r,2*r)};
  box(3,k===9?'#6c6a70':p);if(k!==9)box(3,'#80788466');box(2.55,'#fff');box(2.3,p);
  g.strokeStyle=c;g.lineWidth=.85;g.beginPath();g.moveTo(-1.2,-1.2);g.lineTo(1.3,1.2);g.moveTo(1.3,-1.2);g.lineTo(-1.2,1.3);g.moveTo(0,-1.5);g.lineTo(0,1.5);g.stroke();
}

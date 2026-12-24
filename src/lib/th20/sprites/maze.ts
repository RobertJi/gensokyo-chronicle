import type {Families} from '../../th08/rule/family.ts';
// Families 42 and up belong to this group
// 42 the short white grain with a pastel rim that walls are made of
// 43 the puff of light a bullet is born from, harmless
// 44 the hollow gold grain of the trap
// 45 the large white ball with a thin blue rim
// 47 the small ball in a broad blue ring
// 46 the cream coloured building stone, one corner ahead
export const maze:Families={
  42:{hit:1.6,turn:true,tint:{0:['#c85a62','#ffc6c4'],2:['#1f9fb0','#92f4ec'],4:['#9a54bc','#eebcfc'],5:['#9c9250','#fbf0b4']},draw({g,c,p}){
    const grain=(a:number,b:number,s:string)=>{g.beginPath();g.ellipse(0,0,a,b,0,0,6.2832);g.fillStyle=s;g.fill()};
    grain(3.9,2.15,c+'58');grain(3.6,1.9,p);grain(2.9,1.3,'#fff');
  }},
  43:{hit:0,tint:{5:['#d8cf74','#fffbd2'],4:['#7a6af0','#ece8ff']},draw({c,p,fade}){fade(10,[[0,'#fff'],[.3,p],[.62,p+'b8'],[.85,c+'48'],[1,c+'00']])}},
  44:{hit:1.7,turn:true,tint:{5:['#4a3a14','#e8cf82']},draw({g,c,p}){
    const oval=(a:number,b:number,s:string)=>{g.beginPath();g.ellipse(0,0,a,b,0,0,6.2832);g.fillStyle=s;g.fill()};
    oval(4.2,2.5,c+'60');oval(3.9,2.2,p);oval(3.3,1.65,'#fff6d0');oval(2,.85,'#1c1208');
  }},
  45:{hit:4,tint:{1:['#3040b4','#b4bcff']},draw({c,p,fade}){fade(6.6,[[0,'#fff'],[.74,'#fff'],[.82,p],[.89,c+'e0'],[1,c+'00']])}},
  47:{hit:2,tint:{1:['#2c3cc8','#c4ccff']},draw({c,p,fade}){fade(3.7,[[0,'#fff'],[.46,'#fff'],[.58,p],[.7,c],[.86,c+'e8'],[1,c+'00']])}},
  46:{hit:2.8,turn:true,tint:{5:['#6a6224','#f8edb2']},draw({g,c,p}){
    g.rotate(Math.PI/4);
    const box=(r:number,k:number,s:string|CanvasGradient)=>{g.beginPath();g.roundRect(-r,-r,2*r,2*r,k);g.fillStyle=s;g.fill()};
    box(3.85,1.1,c+'c0');
    const q=g.createLinearGradient(-3.4,-3.4,3.4,3.4);q.addColorStop(0,'#d9cc7c');q.addColorStop(.4,p);q.addColorStop(.8,'#fffbe2');q.addColorStop(1,'#fffef4');
    box(3.4,.9,q);
  }},
};

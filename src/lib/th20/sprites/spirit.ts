import type {Families} from '../../th08/rule/family.ts';
// Families 36 and up belong to this group
// 36 white water drop, its tip behind        37 leaf-shaped green grain
// 38 fireball with a short dull tail         39 the soft light bullets are born from, harmless: 0 red, 3 green
export const spirit:Families={
  36:{hit:1.7,turn:true,tint:{6:['#8fa6bc','#eaf4fb']},draw({g,c,p}){
    const drop=(r:number,tip:number,s:string)=>{
      g.beginPath();g.moveTo(-tip,0);g.quadraticCurveTo(-1.6,-.62*r,-.1,-.93*r);
      g.bezierCurveTo(1.5,-1.5*r,r+1.4,-.9*r,r+1.3,0);g.bezierCurveTo(r+1.4,.9*r,1.5,1.5*r,-.1,.93*r);
      g.quadraticCurveTo(-1.6,.62*r,-tip,0);g.fillStyle=s;g.fill();
    };
    g.scale(.84,.84);drop(2.3,4.7,c+'70');drop(2,4.1,p);drop(1.6,3.2,'#fff');
  }},
  37:{hit:1.4,turn:true,tint:{3:['#2f9264','#8ce8b8']},draw({g,c,p}){
    const leaf=(l:number,w:number,s:string)=>{g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,-2*w,l,0);g.quadraticCurveTo(0,2*w,-l,0);g.fillStyle=s;g.fill()};
    g.scale(.81,.81);leaf(4.6,2.5,'#04180e60');leaf(4.3,2.25,c+'b0');leaf(3.95,2,p);leaf(3.1,1.4,'#e2fbec');
  }},
  38:{hit:2.6,turn:true,tint:{0:['#c01c34','#ffb2ae']},draw({g,c,p,fade}){
    g.scale(.88,.88);const tail=g.createLinearGradient(-9,0,0,0);tail.addColorStop(0,c+'00');tail.addColorStop(1,c+'90');
    g.fillStyle=tail;g.beginPath();g.moveTo(-9,0);g.quadraticCurveTo(-5,-3.4,0,-4);g.lineTo(0,4);g.quadraticCurveTo(-5,3.4,-9,0);g.fill();
    fade(6,[[0,c],[.55,c+'e0'],[.76,c+'70'],[1,c+'00']]);
    fade(4,[[0,'#fff0ea'],[.3,'#fff8f4'],[.72,'#fff'],[.87,p],[1,p+'00']]);
  }},
  39:{hit:0,tint:{0:['#b02030','#c43a42'],3:['#8cc086','#c4ecb2']},draw({c,p,fade}){fade(10,[[0,p],[.55,p+'e8'],[.8,c+'90'],[1,c+'00']])}},
};

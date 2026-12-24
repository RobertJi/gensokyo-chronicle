import type {Families} from '../../th08/rule/family.ts';
// Families 60 to 65 belong to this group
//  60 crystal grain, one long side and the tail tinted, the rest white: 0 red 1 blue 2 cyan 3 green 5 yellow
//  61 the pale puff it condenses from, harmless
export const winter:Families={
  60:{hit:1.45,turn:true,tint:{0:['#c87470','#ffc0b4'],1:['#403ac8','#a3a0f8'],2:['#4cd2d2','#5cf2ec'],3:['#3c9a74','#a4f0cc'],5:['#a09c58','#f0ecac']},draw({g,c,p}){
    const grain=(l:number,w:number)=>{
      g.beginPath();g.moveTo(l,0);
      g.bezierCurveTo(l*.98,w*.7,l*.5,w,0,w);g.bezierCurveTo(-l*.6,w,-l,w*.75,-l,0);
      g.bezierCurveTo(-l,-w*.75,-l*.6,-w,0,-w);g.bezierCurveTo(l*.5,-w,l*.98,-w*.7,l,0);
    };
    grain(3.45,1.92);g.fillStyle=c+'b0';g.fill();
    const shade=g.createLinearGradient(-1.2,1.75,.8,-1.15);
    shade.addColorStop(0,p);shade.addColorStop(.3,p);shade.addColorStop(.68,'#fffcfa');shade.addColorStop(1,'#fffcfa');
    grain(3.15,1.65);g.fillStyle=shade;g.fill();
  }},
  61:{hit:0,tint:{2:['#b4dde4','#eafbfc']},draw({c,p,fade}){fade(6,[[0,p+'f0'],[.5,p+'e0'],[.75,c+'b0'],[1,c+'00']])}},
};

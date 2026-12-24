import type {Families} from '../../th08/rule/family.ts';
// Families 86 and up belong to this group
//  86 white rice with a pink rim        87 the same grain under chocolate
//  88 small white star with a blue rim  89 body of a giant star, painted by the card itself
//  90 curl of light left by a star that is wiped away, harmless
const grain=(g:CanvasRenderingContext2D,a:number,b:number)=>{
  g.beginPath();g.moveTo(-a,0);g.bezierCurveTo(-a*.55,-b*1.25,a*.55,-b*1.25,a,0);g.bezierCurveTo(a*.55,b*1.25,-a*.55,b*1.25,-a,0);
};
export const river:Families={
  86:{hit:1.6,turn:true,draw({g}){
    grain(g,4.1,2.7);g.fillStyle='#c83c9a50';g.fill();
    grain(g,3.7,2.3);g.fillStyle='#e58ad0';g.fill();
    grain(g,3.2,1.85);g.fillStyle='#fff';g.fill();
  }},
  87:{hit:1.6,turn:true,draw({g}){
    g.beginPath();g.ellipse(0,0,3.4,2.2,0,0,6.2832);g.fillStyle='#c4660f';g.fill();
    g.lineWidth=.75;g.strokeStyle='#8c3a0c';g.stroke();
    g.beginPath();g.ellipse(-.1,0,1.9,.9,0,0,6.2832);g.fillStyle='#cf7a1c';g.fill();
  }},
  88:{hit:2,lighter:true,draw({fade}){fade(5,[[0,'#fff'],[.5,'#fff'],[.6,'#a8d8ff'],[.72,'#3f78f0d0'],[1,'#1c34c000']])}},
  89:{hit:34,draw(){}},
  90:{hit:0,lighter:true,draw({g}){
    g.lineCap='round';
    for(const [w,s] of [[2,'#4a5ce0a0'],[.8,'#c4d2ff']] as const){
      g.lineWidth=w;g.strokeStyle=s;
      for(let j=0;j<5;j++){
        g.beginPath();
        for(let i=0;i<=10;i++){const a=j*1.2566+i*.2,r=3.4+.32*i+.5*(j%2);g.lineTo(r*Math.cos(a),r*Math.sin(a))}
        g.stroke();
      }
    }
  }},
};

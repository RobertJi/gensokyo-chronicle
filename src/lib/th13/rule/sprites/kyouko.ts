import {dark,type Families} from '../../../th08/rule/family.ts';
// 30 the long grain an echo turns into, twice as long as wide
// 33 a scale in the bright magenta of the great shouts
// 32 the white ball with a faint rim that the second shout returns as
// 31 the puff of light it is born from, harmless
export const kyouko:Families={
  30:{hit:2.1,turn:true,tint:{0:['#d02c3a','#ffb4b0'],5:['#a8a428','#f2f27c']},draw({g,c,p,k}){
    const grain=(a:number,b:number,s:string)=>{g.beginPath();g.ellipse(0,0,a,b,0,0,6.2832);g.fillStyle=s;g.fill()};
    grain(7,3.7,c+'60');grain(6.5,3.2,c+'e0');grain(6,2.7,p);grain(5,1.75,k?'#fcfcb4':'#ffe6de');grain(3.6,.8,k?'#fefed8':'#fffaf0');
  }},
  31:{hit:0,tint:{0:['#d84c50','#ffb8b0'],7:['#e05cc0','#ffc4ee']},draw({c,p,fade}){fade(8,[[0,p],[.5,p+'d8'],[.74,c+'78'],[1,c+'00']])}},
  32:{hit:4,tint:{0:['#c8505a','#ffe2dc'],4:['#9a4fb8','#f6dcff']},draw({c,p,fade}){fade(6.4,[[0,'#fffafa'],[.74,'#fff'],[.86,p],[.92,c+'c0'],[1,c+'00']])}},
  33:{hit:1.5,turn:true,tint:{7:['#b42ccc','#f79cfa']},draw({g,c,p}){
    g.beginPath();g.moveTo(-3,-2.9);g.quadraticCurveTo(1.6,-3.5,3.9,0);g.quadraticCurveTo(1.6,3.5,-3,2.9);g.quadraticCurveTo(-1,0,-3,-2.9);
    g.fillStyle=dark+'80';g.fill();
    for(const [w,s] of [[1.5,c],[.7,p]] as const){g.lineWidth=w;g.strokeStyle=s;g.beginPath();g.moveTo(-3,-2.9);g.quadraticCurveTo(1.6,-3.4,3.8,0);g.quadraticCurveTo(1.6,3.4,-3,2.9);g.stroke()}
    g.fillStyle=c;g.beginPath();g.ellipse(-.2,0,2.35,1.6,0,0,6.2832);g.fill();
    g.fillStyle='#fff';g.beginPath();g.ellipse(-.2,0,1.9,1.15,0,0,6.2832);g.fill();
  }},
};

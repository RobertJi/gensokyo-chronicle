import {star,type Families} from '../../th08/rule/family.ts';
// 30 star of Marisa's rows and streams, 31 paper card seen as a frame round a dark seal,
// 32 white oval of the yin-yang rings, 36 the smaller one that lies crosswise between two of them,
// 33 pearl of Reimu's thin rings, 34 yin-yang orb,
// 35 light gathering at Marisa's hand, without a hitbox
const small=star(5,2.8,1.5);
export const shrine:Families={
  30:{hit:1.5,turn:true,tint:{1:['#4a4cf0','#b9c4ff'],3:['#1fa868','#aef0cc'],5:['#b9a42a','#f6f0a0'],6:['#8f9cc0','#ffffff']},draw({c,p,k,path,fade}){
    if(k===6){path(small,.86,p,c+'90',.8);return}
    fade(4.1,[[0,c+'c0'],[.55,c+'90'],[1,c+'00']]);
    path(small,1,p,c+'e0',.6);
    fade(2,k===5?[[0,'#fffff0'],[.6,'#fdfac8'],[1,'#f6f0a000']]:[[0,'#fff'],[.72,'#fff'],[1,'#ffffff00']]);
  }},
  31:{hit:1.7,turn:true,draw({g,k}){
    const white=k===6;
    g.fillStyle=white?'#5a5a62b0':'#8c2024d0';g.fillRect(-3.15,-2.85,6.3,5.7);
    g.fillStyle=white?'#f4f2ea':'#ffb3a4';g.fillRect(-2.8,-2.5,5.6,5);
    g.fillStyle=white?'#77767a':'#f07a6c';g.fillRect(-1.85,-1.6,3.7,3.2);
    g.strokeStyle=white?'#38363c':'#8e1c20';g.lineWidth=.75;
    g.beginPath();g.moveTo(-1.1,-.8);g.lineTo(1.1,-.8);g.moveTo(-1.1,.8);g.lineTo(1.1,.8);g.moveTo(0,-1.1);g.lineTo(0,1.1);g.stroke();
  }},
  32:{hit:1.8,turn:true,draw({g,k}){
    const oval=(a:number,b:number,s:string)=>{g.fillStyle=s;g.beginPath();g.ellipse(0,0,a,b,0,0,6.2832);g.fill()};
    oval(4.1,3.35,k===0?'#d8323c':'#c98a94a0');oval(3.6,2.85,k===0?'#ffc9c4':'#fff2f0');oval(2.9,2.15,'#fff');
  }},
  36:{hit:1.2,turn:true,draw({g,k}){
    const oval=(a:number,b:number,s:string)=>{g.fillStyle=s;g.beginPath();g.ellipse(0,0,a,b,0,0,6.2832);g.fill()};
    oval(1.95,2.6,k===0?'#d8323ca0':'#c98a9480');oval(1.45,2.1,k===0?'#ffd8d4':'#ffffff');
  }},
  33:{hit:1.4,draw({disc,fade}){disc(2.6,'#c86a6c90');fade(2.25,[[0,'#fff'],[.6,'#fff6f0'],[1,'#ffdcd2']])}},
  34:{hit:10.5,turn:true,draw({g,disc}){
    disc(13.7,'#17121a');
    g.save();g.beginPath();g.arc(0,0,12.9,0,6.2832);g.clip();
    g.fillStyle='#3d3336';g.fillRect(-13,-13,26,26);
    g.fillStyle='#f3efe8';
    g.beginPath();g.arc(0,0,12.9,-1.5708,1.5708);g.arc(0,6.45,6.45,1.5708,-1.5708,true);g.arc(0,-6.45,6.45,1.5708,-1.5708);g.fill();
    g.beginPath();g.fillStyle='#2b2326';g.arc(0,-6.45,1.5,0,7);g.fill();g.beginPath();g.fillStyle='#f3efe8';g.arc(0,6.45,1.5,0,7);g.fill();
    const s=g.createRadialGradient(-4,-5,2,0,0,14);s.addColorStop(0,'#ffffff40');s.addColorStop(.5,'#ffffff00');s.addColorStop(1,'#00000040');g.fillStyle=s;g.fillRect(-13,-13,26,26);
    g.restore();
  }},
  35:{hit:0,lighter:true,draw({fade}){fade(7,[[0,'#fff'],[.35,'#e8e4ffd0'],[.7,'#9a90ff50'],[1,'#8070ff00']])}},
};

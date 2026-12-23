import {dark,star,type Families} from '../family.ts';
void dark;void star;
// 0 small ball with a coloured rim, 12 hollow ring
// 54 familiar, a white light in a coloured ring
// 55 light of a familiar's tail, 558 its turning seal
// 56 by colour: 560 spark, 561 flame lying across its course, 562 needle, 567 pale rice
// 57 great fireball
const kinds:Record<number,Families[number]['draw']>={
  0:({fade})=>fade(4.6,[[0,'#fff'],[.3,'#fff4ee'],[.46,'#ff9a90'],[.66,'#f02a34c0'],[1,'#d0101800']]),
  1:({g,fade})=>{
    g.save();g.scale(.72,1.1);
    fade(6.2,[[0,'#fff'],[.42,'#fff8f0'],[.58,'#ffb0a0'],[.76,'#f03a3ad0'],[1,'#d0141c00']]);
    g.restore();
  },
  2:({path})=>{
    path('M12 0Q3 -2.3 0 -2.3Q-3 -2.3 -12 0Q-3 2.3 0 2.3Q3 2.3 12 0Z',1,'#8c1c28',dark+'c0',.6);
    path('M10 0Q3 -1.6 0 -1.6Q-3 -1.6 -10 0Q-3 1.6 0 1.6Q3 1.6 10 0Z',1,'#fff');
  },
  7:({p,path})=>{
    path('M3.8 0Q1.6 -2.5 0 -2.4Q-2 -2.2 -3.6 0Q-2 2.2 0 2.4Q1.6 2.5 3.8 0Z',1,p,dark+'90',.5);
    path('M3 0Q1.2 -1.75 0 -1.7Q-1.6 -1.5 -2.8 0Q-1.6 1.5 0 1.7Q1.2 1.75 3 0Z',1,'#fff');
  },
};
export const princess:Families={
  0:{hit:2,draw({c,p,k,disc,fade}){
    if(k===6){disc(3.9,'#8d8aa0');disc(3.55,'#fff');return}
    disc(3.95,c+'70');fade(3.8,[[0,'#fff'],[.54,'#fff'],[.7,p],[.86,c],[1,c+'60']]);
  }},
  12:{hit:1.8,draw({c,p,fade}){fade(4.2,[[0,'#0c081870'],[.45,'#0c081870'],[.56,c],[.72,p],[.84,c],[1,c+'00']])}},
  54:{hit:0,draw({c,p,fade}){fade(7.4,[[0,'#fff'],[.4,'#fff'],[.55,p+'e0'],[.72,c+'70'],[.84,p+'c0'],[1,c+'00']])}},
  55:{hit:0,turn:true,draw({g,p,k,fade}){
    if(k!==8){g.globalCompositeOperation='lighter';fade(5,[[0,'#ffffffb0'],[.5,p+'60'],[1,p+'00']]);return}
    fade(12.5,[[0,'#a9b8ff70'],[.45,'#3a3cf050'],[.8,'#3a3cf048'],[1,'#3a3cf000']]);
    g.strokeStyle='#a9b8ff80';g.lineWidth=.6;
    for(let j=0;j<3;j++){g.beginPath();for(let i=0;i<4;i++){const a=(i/2+j/6)*Math.PI;g.lineTo(11.5*Math.cos(a),11.5*Math.sin(a))}g.closePath();g.stroke()}
  }},
  56:{hit:1.3,turn:true,draw(e){(kinds[e.k]??kinds[7])(e)}},
  57:{hit:8,draw({fade}){fade(11.4,[[0,'#ffe2d6'],[.35,'#ffc8bc'],[.62,'#ff9c92'],[.8,'#ee3c40'],[.9,'#d42430d8'],[1,'#c0142000']])}},
};

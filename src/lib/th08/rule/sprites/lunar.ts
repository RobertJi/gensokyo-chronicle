import {dark,type Families} from '../family.ts';
// 5 middle ball, 20 capsule: Reisen's round with a flat base and a rounded tip
export const lunar:Families={
  5:{hit:4,tint:{3:['#23803a','#d2f8c8'],0:['#8c1c14','#ffe0d0'],1:['#18209c','#dce2ff']},draw({c,p,fade}){fade(6.4,[[0,'#fff'],[.56,'#fff'],[.75,p],[.83,c+'d0'],[.89,c],[.94,c+'e0'],[1,c+'00']])}},
  20:{hit:1.2,turn:true,tint:{0:['#a8483c','#ffd9c8'],1:['#3c48a8','#d4deff'],2:['#2c8494','#cdf6f2'],3:['#3c8a50','#d6f8d2'],7:['#a04874','#ffdcea']},draw({g,c,p,path}){
    path('M-3 -1.05Q-3.1 0 -3 1.05L1.7 1.3Q3.1 1.2 3.1 0Q3.1 -1.2 1.7 -1.3Z',1,p,c+'a0',.75);
    path('M-2.6 -.7V.7L1.5 .95Q2.6 .9 2.6 0Q2.6 -.9 1.5 -.95Z',1,'#fff');void g;
  }},
  // Racing head of the full moon: a bright drop with a halo, tail behind
  46:{hit:2,turn:true,draw({fade,path}){
    fade(6.5,[[0,'#ffffffd0'],[.5,'#ffe4ee80'],[1,'#ffb0c800']]);
    path('M4.2 0Q3.8 2.9 .6 2.8Q-2.6 1.8 -8 0Q-2.6 -1.8 .6 -2.8Q3.8 -2.9 4.2 0Z',1,'#fff','#ffb8c8',.6);
  }},
  // Lamp: white heart, thin coloured ring and a pale halo
  47:{hit:2.4,draw({fade,c,p}){fade(6.6,[[0,'#fff'],[.5,'#fff'],[.62,p+'c0'],[.78,p+'58'],[.88,c+'70'],[1,c+'00']])}},
  // Rune wheel of the lamps that run along the edges; 482 and 483 are rings of a bursting grain
  48:{hit:0,tint:{2:['#e05c38','#ffcdb0'],3:['#4448d8','#c8ccff']},draw({g,fade,c,p,k}){
    if(k===2||k===3){fade(4.4,[[0,c+'00'],[.45,c+'18'],[.56,c+'c0'],[.72,p],[.86,c+'d0'],[1,c+'00']]);return}
    fade(10,[[0,'#fff'],[.16,'#ffffffd0'],[.4,c+'70'],[.8,c+'48'],[1,c+'00']]);
    g.strokeStyle='#4a58d8c0';g.lineWidth=.8;for(const r of [5,8.4]){g.beginPath();g.arc(0,0,r,0,6.2832);g.stroke()}
    g.beginPath();for(let j=0;j<6;j++){const a=j*Math.PI/3;g.lineTo(8.4*Math.cos(a*2),8.4*Math.sin(a*2))}g.stroke();
  }},
  // Tewi's lamp: blinding white in a red corona
  49:{hit:9,draw({fade}){fade(17,[[0,'#fff'],[.68,'#fff'],[.74,'#ffd0c8'],[.8,'#ff3a2ce0'],[.9,'#ff302050'],[1,'#ff302000']])}},
};

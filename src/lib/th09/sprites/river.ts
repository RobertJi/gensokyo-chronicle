import type {Easel,Families} from '../../th08/rule/family.ts';
// 90 coin with a square-cut hole   91 long oval   92 wooden tablet, flies with its black foot behind
// 93 white lozenge                 94 white pellet
// 95 cloud of light a tablet comes out of   96 soft light in the colour of the shot. Neither can hit
const plain=(edge:string,face:string)=>({draw,hit,turn}:{draw:(e:Easel,edge:string,face:string)=>void,hit:number,turn?:boolean})=>
  ({hit,turn,draw:(e:Easel)=>draw(e,edge,face)});
const white=plain('#c886a4','#fffafc');
export const river:Families={
  90:{hit:2.2,tint:{0:['#d2685e','#f6b0a2'],5:['#b8a02c','#f0e48c'],6:['#a2a0a4','#ecebe8']},draw({g,c,p,disc}){
    disc(3.75,'#3a2c18c0');disc(3.35,c);disc(2.75,p);
    g.save();g.beginPath();g.arc(0,0,2.75,0,6.2832);g.clip();g.globalAlpha=.4;g.fillStyle=c;
    g.beginPath();g.moveTo(0,0);g.arc(0,0,3,-.2,1);g.lineTo(0,0);g.arc(0,0,3,2.9,4.1);g.fill();g.restore();
    disc(1.5,c);disc(.85,'#1c1410');
  }},
  91:{hit:2.2,turn:true,tint:{0:['#c8685e','#ffcfc4'],5:['#4c4a26','#f2f0a6'],6:['#4a4658','#fbfaff']},draw({g,c,p}){
    const oval=(a:number,b:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.ellipse(0,0,a,b,0,0,6.2832);g.fill()};
    oval(6.2,2.95,c);oval(5.65,2.45,p);oval(4.5,1.5,'#ffffff80');
  }},
  92:{hit:2,turn:true,draw({g}){
    g.lineCap='round';
    const bar=(from:number,to:number,w:number,ink:string)=>{g.lineWidth=w;g.strokeStyle=ink;g.beginPath();g.moveTo(from,0);g.lineTo(to,0);g.stroke()};
    bar(-5.2,-4.6,4.4,'#1c0604');bar(-3.6,5.4,4.9,'#e02812');bar(-2.7,5.5,3.5,'#f58a12');bar(-2.2,5.4,2.3,'#fcc22c');
    g.fillStyle='#b8640c';for(const x of [-1.2,1.2,3.6])g.fillRect(x-.35,-.35,.7,.7);
  }},
  93:white({hit:1.4,turn:true,draw({path},edge,face){path('M-3.6 0Q-1.7 -1.9 0 -1.9Q1.7 -1.9 3.6 0Q1.7 1.9 0 1.9Q-1.7 1.9 -3.6 0Z',1,face,edge,1.1)}}),
  94:white({hit:1.4,draw({disc},edge,face){disc(2.15,edge);disc(1.7,face)}}),
  95:{hit:0,draw({fade}){fade(13,[[0,'#ffffff'],[.62,'#fffffff0'],[.82,'#e4e4e470'],[1,'#c8c8c800']])}},
  96:{hit:0,draw({c,fade}){fade(9,[[0,'#ffffffb0'],[.35,c+'a0'],[1,c+'00']])}},
};

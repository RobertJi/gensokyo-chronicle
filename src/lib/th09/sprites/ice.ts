import type {Easel,Families} from '../../th08/rule/family.ts';
// 60 green ball in a dark line, 61 grain: a white kernel in a coloured rim that trails behind, white ones
// are frozen, 62 small white ball, 63 red kunai with a white kernel at its rear, 64 songbird,
// 65 the light that follows a songbird
const oval=(g:CanvasRenderingContext2D,x:number,rx:number,ry:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.ellipse(x,0,rx,ry,0,0,7);g.fill()};
const grain=({g,c,p,k}:Easel)=>{
  if(k===6){oval(g,0,4,1.85,'#8f9cc8a0');oval(g,0,3.7,1.5,'#eef6f0');oval(g,.1,2.9,1,'#ffffff');return}
  oval(g,-.7,4.2,1.95,c+'60');oval(g,-.4,3.9,1.6,c);
  oval(g,.2,3.4,1.15,p);oval(g,.5,k===2?1.9:2.5,k===2?.55:.75,k===2?'#d8ffff':'#fbfbff');
};
export const ice:Families={
  60:{hit:2.7,tint:{3:['#1d9a55','#c9ffdc']},draw({c,p,disc,fade}){
    disc(3.75,'#06351c');disc(3.4,c);fade(3,[[0,'#ffffff'],[.62,'#f2fff4'],[1,p]]);
  }},
  61:{hit:1.2,turn:true,tint:{1:['#2a2ee8','#c3caff'],2:['#1cc3d2','#8df4f4']},draw:grain},
  62:{hit:1.4,draw({disc}){disc(2.15,'#7c82a870');disc(1.85,'#ffffff')}},
  63:{hit:1.4,turn:true,tint:{0:['#ee3a2c','#ffb0a0']},draw({g,c,p}){
    const arch=new Path2D('M3.5 0C2.2 -1.7 .2 -2.7 -2.9 -2.9C-1.9 -1.9 -1.6 -1 -1.6 0C-1.6 1 -1.9 1.9 -2.9 2.9C.2 2.7 2.2 1.7 3.5 0Z');
    g.fillStyle='#40060890';g.fill(arch);
    g.lineWidth=1.5;g.strokeStyle=c;g.stroke(arch);g.lineWidth=.45;g.strokeStyle=p;g.stroke(arch);
    oval(g,-.5,2.2,1.5,c);oval(g,-.6,1.8,1.1,'#ffffff');
  }},
  64:{hit:2.6,turn:true,draw({g}){
    g.fillStyle='#3a34d8c0';
    g.fill(new Path2D('M1.6 0C1.8 -3 .6 -5.8 -2.6 -7.4C-2.6 -4.6 -2.8 -2.4 -9 0C-2.8 2.4 -2.6 4.6 -2.6 7.4C.6 5.8 1.8 3 1.6 0Z'));
    g.fillStyle='#b9b4ff';
    g.fill(new Path2D('M1.2 0C1.4 -2.8 .4 -5 -1.8 -6.6C-1.4 -4 -2 -1.8 -7.6 0C-2 1.8 -1.4 4 -1.8 6.6C.4 5 1.4 2.8 1.2 0Z'));
    g.fillStyle='#ffffff';
    g.fill(new Path2D('M1 0C1.2 -2.6 .4 -4.6 -1 -6C-.6 -3.6 -.9 -1.4 -3.4 0C-.9 1.4 -.6 3.6 -1 6C.4 4.6 1.2 2.6 1 0Z'));
  }},
  65:{hit:0,draw({fade}){fade(7.4,[[0,'#fff0dcf0'],[.4,'#ffdcc0e8'],[.54,'#ff8a5cc8'],[.68,'#e8302c70'],[1,'#c0202000']])}},
};

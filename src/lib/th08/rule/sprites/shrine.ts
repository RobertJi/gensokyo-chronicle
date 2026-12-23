import type {Easel,Families} from '../family.ts';
// 15 paper charm: a card a little longer than wide, with a scribble in the middle. It flies lengthways.
// Colour 6 is the white card, the others are washed in their colour and drawn with a stronger rim.
const card=({g,c,p,k}:Easel)=>{
  const white=k===6;
  g.fillStyle=white?'#2a2834':c;g.fillRect(-3.65,-3.35,7.3,6.7);
  g.fillStyle=white?'#c6cabb':p;g.fillRect(-3.4,-3.1,6.8,6.2);
  g.fillStyle=white?'#e4e6da':c+'4c';g.fillRect(-2.7,-2.4,5.4,4.8);
  g.strokeStyle=white?'#3a3a3a':'#6a1022';g.lineWidth=.62;
  g.beginPath();g.moveTo(-1.5,-.9);g.lineTo(1.3,-1.1);g.moveTo(-1.2,1.1);g.lineTo(-1,-.4);g.lineTo(1.2,.9);g.moveTo(.2,-1.2);g.lineTo(-.2,1.2);g.stroke();
};
const orb=({g,c,p,disc}:Easel)=>{
  disc(6.1,'#2a2232');disc(5.5,'#f2ecf6');
  g.save();g.rotate(.6);g.fillStyle=c;g.globalAlpha=.75;
  g.beginPath();g.arc(0,0,5.5,-1.5708,1.5708);g.arc(0,2.75,2.75,1.5708,-1.5708,true);g.arc(0,-2.75,2.75,1.5708,-1.5708);g.fill();g.globalAlpha=1;
  g.beginPath();g.arc(0,-2.75,.9,0,7);g.fill();g.fillStyle=p;g.beginPath();g.arc(0,2.75,.9,0,7);g.fill();g.restore();
};
export const shrine:Families={
  15:{hit:1.8,turn:true,tint:{0:['#e2505c','#ffd3cb'],4:['#a43cf0','#e6b8ff'],1:['#5a5cf0','#c4c8ff'],5:['#d8c844','#fbf7c0']},draw:card},
  // 38 plain ball with a dark line round it, 39 the same ball still showing its yin and yang
  38:{hit:4,draw({c,p,k,disc,fade}){
    disc(6.1,k===6?'#3a3846':k===4?'#5b1f96':'#4a1a20');fade(5.5,[[0,'#fffdfa'],[.8,'#fff8f4'],[1,k===6?'#d8d8e4':p]]);void c;
  }},
  39:{hit:4,draw:orb,tint:{4:['#5a3a78','#f2ecf6'],6:['#8f88a0','#f2ecf6']}},
  // 40 white ball in a halo of its colour, 41 a card seen edge on
  40:{hit:3,draw({c,p,fade}){fade(6.8,[[0,'#fff'],[.42,'#fff4f0'],[.58,p],[.74,c+'d0'],[1,c+'00']])}},
  41:{hit:1.3,turn:true,draw({g,c,p}){
    g.fillStyle=c;g.fillRect(-3.4,-1.15,6.8,2.3);g.fillStyle=p;g.fillRect(-2.9,-.6,5.8,1.2);g.fillStyle='#fff';g.fillRect(-1,-.6,2,1.2);
  }},
};

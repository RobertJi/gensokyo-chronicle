import {dark,type Families} from '../family.ts';
// 1 rice, 2 rice with a coloured rim, 19 hollow grain: a bright outline round a dark heart
// 50 burning light or lattice node, 51 travelling bubble, 52 glow and spent familiar, 53 pale dart
const grain='M3.7 0C3.1 1.4 1.5 2.05 0 2.05C-1.5 2.05 -3.1 1.4 -3.7 0C-3.1 -1.4 -1.5 -2.05 0 -2.05C1.5 -2.05 3.1 -1.4 3.7 0Z';
export const medicine:Families={
  1:{hit:1.3,turn:true,draw({c,path}){
    path(grain,1.02,c,dark+'90',.4);path(grain,.8,'#fff');
  }},
  2:{hit:1.3,turn:true,tint:{0:['#8a2c30','#ffd8c8'],1:['#33368c','#dfe2ff'],3:['#1c7038','#d2f8d6'],7:['#8c3450','#ffdbe2']},draw({c,p,path}){
    path(grain,.96,c+'c0',c+'40',.6);path(grain,.86,p);path(grain,.68,'#fff');
  }},
  19:{hit:1.3,turn:true,tint:{0:['#c8504a','#ffc4b4'],1:['#4a56c8','#c8d2ff'],3:['#1e9c46','#b8f8c0']},draw({g,c,p}){
    g.beginPath();g.ellipse(0,0,3.3,1.9,0,0,6.2832);g.fillStyle='#0c081890';g.fill();
    g.lineWidth=1.5;g.strokeStyle=c;g.stroke();g.lineWidth=.8;g.strokeStyle=p;g.stroke();
  }},
  50:{hit:0,draw({c,p,fade}){fade(8,[[0,'#fff'],[.52,'#fff'],[.64,p+'e0'],[.8,c+'80'],[1,c+'00']])}},
  51:{hit:0,lighter:true,tint:{1:['#4a58d8','#c4ccff']},draw({g,c,p}){
    g.beginPath();g.arc(0,0,3.2,0,6.2832);g.fillStyle=c+'38';g.fill();g.lineWidth=1.5;g.strokeStyle=c;g.stroke();g.lineWidth=.7;g.strokeStyle=p;g.stroke();
  }},
  // Glowing discs in the colour of the bullets, or in white the spent familiar
  52:{hit:0,tint:{0:['#e8604c','#ffb8a4'],1:['#5058d8','#c0c6ff'],3:['#3cd03c','#a4f49a']},draw({g,c,p,k,fade}){
    if(k!==6)return fade(12,[[0,'#fff'],[.22,p],[.62,p+'e0'],[.78,p+'c0'],[.86,c+'70'],[1,c+'00']]);
    fade(9.5,[[0,'#7884e8b0'],[.3,'#3c3a90a0'],[.68,'#2c1238a0'],[.84,'#b84448c0'],[1,'#b8444800']]);
    g.beginPath();g.arc(0,0,7.6,0,6.2832);g.lineWidth=1.1;g.strokeStyle='#e07868b0';g.stroke();
  }},
  53:{hit:1.2,turn:true,tint:{1:['#4a6ae0','#b8d0ff']},draw({c,p,path}){
    path('M4 0L-.4 2.3L.4 .9L-3.4 1.3V-1.3L.4 -.9L-.4 -2.3Z',1,c+'90',p+'d0',.6);path('M3 0L-2.6 .55V-.55Z',1,'#ffffffd0');
  }},
};

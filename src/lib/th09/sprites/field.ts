import type {Families} from '../../th08/rule/family.ts';
// 80 pointed grain, 81 scale open at the back, 82 small white ball, 83 lit ball in a coloured rim,
// 84 great pale ball with a dark line round it, 85 and 87 the light a round is born in, without a hitbox,
// 86 coloured ring on white in a pale glow
export const field:Families={
  80:{hit:1.3,turn:true,tint:{6:['#a8443c','#ffd6c4'],5:['#a8a020','#f6f29a']},draw({c,p,path}){
    path('M3.5 0Q1.6 -1.75 0 -1.75Q-1.6 -1.75 -3.5 0Q-1.6 1.75 0 1.75Q1.6 1.75 3.5 0Z',1,p,c+'b0',.8);
    path('M2.8 0Q1.2 -1.2 0 -1.2Q-1.2 -1.2 -2.8 0Q-1.2 1.2 0 1.2Q1.2 1.2 2.8 0Z',1,'#fffdf6');
  }},
  81:{hit:1.4,turn:true,tint:{0:['#e2303a','#ff9a90'],5:['#b8b414','#f4f05c']},draw({g,c,p,path}){
    path('M4 0Q2.6 -2.6 0 -2.8Q-2 -2.9 -3.4 -2.3L-2.5 0L-3.4 2.3Q-2 2.9 0 2.8Q2.6 2.6 4 0Z',1,c+'d0',p+'b0',.7);
    g.lineWidth=.6;g.strokeStyle=p;g.beginPath();g.moveTo(-2.9,-2);g.quadraticCurveTo(1.8,-2.6,3.3,0);g.quadraticCurveTo(1.8,2.6,-2.9,2);g.stroke();
    path('M2.4 0Q1.4 -1.15 0 -1.1L-2 0L0 1.1Q1.4 1.15 2.4 0Z',1,'#fff');
  }},
  82:{hit:1.2,draw({disc}){disc(2.05,'#8a7c86b0');disc(1.75,'#fff')}},
  83:{hit:1.7,tint:{0:['#ec2028','#ffc8b4'],5:['#8c8a10','#fbf7a8']},draw({c,p,k,disc,fade}){
    if(k===5){disc(3.9,c);disc(3.45,'#e8e24e');disc(2.9,p);disc(2.2,'#fff');return}
    fade(4,[[0,'#fff'],[.54,'#fff'],[.64,p],[.74,c],[.86,c+'b0'],[1,c+'00']]);
  }},
  84:{hit:4.4,tint:{5:['#3a3a18','#f4f08c'],7:['#421a52','#f6d8fc']},draw({c,p,disc,fade}){
    disc(6.6,c);fade(6,[[0,'#fffefa'],[.72,'#fffefa'],[1,p]]);
  }},
  85:{hit:0,tint:{5:['#e6da4c','#fff6a0']},draw({c,p,fade}){
    fade(16,[[0,'#fffff0'],[.4,'#fffdd6fa'],[.58,p+'dc'],[.72,p+'70'],[1,c+'00']]);
  }},
  87:{hit:0,tint:{0:['#f4302c','#ff9a8c']},draw({c,p,fade}){
    fade(16,[[0,'#ffe6dcf4'],[.3,'#ffd6caec'],[.42,p+'c0'],[.54,c+'98'],[.74,c+'4c'],[1,c+'00']]);
  }},
  86:{hit:1.8,tint:{0:['#d83c40','#ffd4c8'],1:['#5038b0','#dcd0ff']},draw({c,p,disc,fade}){
    fade(6.6,[[0,p+'d8'],[.62,p+'b8'],[1,p+'00']]);disc(3.3,c);fade(2.1,[[0,'#fff'],[.8,'#fff'],[1,p]]);
  }},
};

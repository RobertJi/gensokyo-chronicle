import {dark,type Families} from '../family.ts';
// 4 pellet. Thin beams (14) are drawn in art.ts
// 34 spindle: a short laser in flight, 35 units long. The beam inside it carries the hit.
//    342 and 343 the ring a grain leaves when it goes out
// 35 swallow: a bright seed held in a dark, thinly rimmed bow, 352 and 353 a small dark kunai
// 36 long grain, 37 lit ring: a coloured ring on white in a soft glow, 376 a plain white bubble
export const history:Families={
  4:{hit:1.2,draw({c,p,disc}){disc(2.1,c);disc(1.5,p);disc(1.05,'#fff')}},
  34:{hit:0,turn:true,tint:{2:['#5a5ee0','#a8a8ff'],3:['#e06a50','#ffb49c']},draw({g,c,p,k,path}){
    if(k>1){g.beginPath();g.arc(0,0,3.9,0,6.2832);g.lineWidth=2;g.strokeStyle=c+'b0';g.stroke();g.lineWidth=.8;g.strokeStyle=p;g.stroke();return}
    path('M17.5 0Q5 -2.3 -5 -1.9Q-13 -1.6 -17.5 0Q-13 1.6 -5 1.9Q5 2.3 17.5 0Z',1,c+'b0');
    path('M16 0Q5 -1.6 -5 -1.35Q-12 -1.1 -16 0Q-12 1.1 -5 1.35Q5 1.6 16 0Z',1,p);
    path('M13 0Q4 -1 -5 -.9L-13 0L-5 .9Q4 1 13 0Z',1,'#ffffffd8');
  }},
  35:{hit:1.4,turn:true,tint:{0:['#e23a3c','#ffc2b4'],1:['#4a5ed0','#e0e8ff'],2:['#3a34b8','#a9a6ff'],3:['#c8283a','#ffb0a8']},draw({g,c,p,k,path}){
    if(k>1){
      // Small kunai of Keine's: a dark shaft in her colour, only the blade is bright
      path('M4.6 0L.6 -1.7L-3 -.75H-4.6V.75H-3L.6 1.7Z',1,c,dark+'90',.6);path('M4 0L.8 -1L-1 0L.8 1Z',1,'#fff');
      path('M-1.6 -.35H-3.6V.35H-1.6Z',1,p);return;
    }
    path('M-2.4 -2.3Q3.4 -3.3 3.6 0Q3.4 3.3 -2.4 2.3Q-1.2 0 -2.4 -2.3Z',1,dark+'d8');
    g.lineCap='round';g.beginPath();g.moveTo(-2.3,-2.2);g.quadraticCurveTo(3.3,-3.1,3.4,0);g.quadraticCurveTo(3.3,3.1,-2.3,2.2);
    g.lineWidth=1;g.strokeStyle=c;g.stroke();g.lineWidth=.5;g.strokeStyle=p;g.stroke();
    path('M1.7 0Q.2 -1.35 -2.7 -1Q-3.5 0 -2.7 1Q.2 1.35 1.7 0Z',1,'#fff',c,.9);
  }},
  36:{hit:1.9,turn:true,tint:{8:['#8a4a34','#ffd8c0']},draw({c,p,path}){
    path('M5.6 0Q4.6 -2.9 0 -3Q-4.6 -2.9 -5.6 0Q-4.6 2.9 0 3Q4.6 2.9 5.6 0Z',1,p,c,.8);
    path('M4 0Q3 -1.6 0 -1.7Q-3 -1.6 -4 0Q-3 1.6 0 1.7Q3 1.6 4 0Z',1,'#fff6ec80');
  }},
  37:{hit:1.8,tint:{0:['#e0502c','#ffd9c4'],1:['#2c3a9c','#ccd6ff']},draw({g,c,p,k,disc,fade}){
    if(k===6){disc(5.1,'#4a4552');disc(4.75,'#fff');return}
    fade(8.4,[[0,p+'c8'],[.5,p+'90'],[1,p+'00']]);
    disc(4,'#ffffffd8');disc(3.1,c);disc(1.75,'#fff');void g;
  }},
};

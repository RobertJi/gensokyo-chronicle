import {dark,star,type Families} from '../family.ts';
void star;
// 58 ball in a haze, 59 long oval, 60 cloud a knife comes out of, 61 doll's orb, both without a hitbox
// 7 great ball, 10 long knife, 11 throwing knife, 16 butterfly
export const returns:Families={
  7:{hit:9.5,lighter:true,tint:{0:['#c8141f','#ffc4c0'],3:['#2aa032','#c6fab8'],4:['#7a2cf0','#dcc6ff']},draw({c,p,fade}){fade(15.6,[[0,c+'00'],[.2,c+'30'],[.34,c+'b0'],[.48,c+'fa'],[.6,p],[.65,'#fff'],[.9,'#fff'],[.96,p+'d0'],[1,p+'00']])}},
  10:{hit:1.8,turn:true,tint:{6:['#14121c','#6a6878']},draw({c,p,path}){
    path('M7.7 0Q3.8 -2.1 .6 -2.4L-1.9 -1.6V1.6L.6 2.4Q3.8 2.1 7.7 0Z',1,'#fff','#9397c0',.5);
    path('M7 .1Q3 .5 -1.7 .4V1.3L.6 2Q3.6 1.7 7 .1Z',1,'#ccd1e8');
    path('M-1.5 -2.6H-2.9V-1.4Q-4.3 -1.9 -4.9 -1.2Q-7.1 -2 -7.1 0Q-7.1 2 -4.9 1.2Q-4.3 1.9 -2.9 1.4V2.6H-1.5Z',1,c,dark+'90',.4);path('M-3 -.8H-4.3V0H-3ZM-5.2 -.8H-6.3V0H-5.2Z',1,p);
  }},
  11:{hit:1.8,turn:true,tint:{5:['#a6c400','#eaf67c']},draw({c,p,path}){
    path('M7 0Q4 -2.5 1.2 -2.5Q-.4 -2.3 -1 -1.5V1.5Q-.4 2.3 1.2 2.5Q4 2.5 7 0Z',1,'#fff','#8f93bc',.5);
    path('M6.4 .2Q3.6 2 1.2 2.1Q0 2 -.8 1.3V.7Q3 1 6.4 .2Z',1,'#ccd1e8');
    path('M1.6 0L-.6 -1.5L-1 -2.8H-2.1L-2.3 -1.1H-4.8Q-5.6 0 -4.8 1.1H-2.3L-2.1 2.8H-1L-.6 1.5Z',1,c,dark+'a0',.4);path('M.4 -.2L-1 -.9H-4.4V-.2Z',1,p);
  }},
  58:{hit:1.6,tint:{0:['#e2452e','#ffd2c2'],1:['#2f3fc4','#cfdaff'],4:['#8b3fa6','#e6dcff'],9:['#4a46d6','#9ca6ff']},draw({c,p,k,fade,disc}){
    // The dark-red slot holds the blue of the last night watch, in a thinner haze
    if(k===9)fade(5.8,[[0,p+'a0'],[.55,p+'60'],[1,p+'00']]);else fade(7.4,[[0,p+'d8'],[.62,p+'b0'],[1,p+'00']]);
    disc(2.5,c);disc(1.45,'#fff');
  }},
  59:{hit:1.9,turn:true,draw({g,c,p}){
    const oval=(a:number,b:number,f:string)=>{g.beginPath();g.ellipse(0,0,a,b,0,0,6.2832);g.fillStyle=f;g.fill()};
    oval(5.1,2.65,dark+'90');oval(4.8,2.4,c);oval(4.35,1.95,p);oval(3.6,1.5,'#fff');
  }},
  60:{hit:0,draw({k,fade}){k===6?fade(14,[[0,'#ffffff'],[.4,'#fff6f4f0'],[.75,'#ffe4e060'],[1,'#ffd8d000']]):fade(14,[[0,'#ffb4a8'],[.5,'#f8766a'],[.8,'#ea4a40e0'],[1,'#e0342c00']])}},
  61:{hit:0,tint:{4:['#5a3cc8','#c9b8ff']},draw({c,p,fade}){fade(11,[[0,'#ffffffe0'],[.3,p+'c0'],[.7,c+'70'],[.9,p+'90'],[1,c+'00']])}},
  16:{hit:2,turn:true,draw({g,c,p,fade}){
    // Two folded wings either side of a dark body, in a coloured haze
    fade(5.8,[[0,p+'90'],[.5,p+'70'],[1,c+'00']]);
    for(const q of [-1,1]){
      const wing=(a:number,b:number,f:string)=>{g.beginPath();g.ellipse(.1,q*2.05,a,b,q*.2,0,6.2832);g.fillStyle=f;g.fill()};
      wing(4.7,2,dark+'70');wing(4.45,1.75,c+'b0');wing(4.2,1.55,p);wing(3.2,.95,'#fff');
    }
  }},
};

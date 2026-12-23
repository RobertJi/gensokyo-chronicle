import {dark,type Families} from '../family.ts';
// 22 bird: wings swept back from the beak round a bright body
// 30 familiar: a bright drop with its tail behind, 31 the grey ring a small ball leaves when it goes out. Neither can hit
// 33 the great white bird that Mystia sends out, also harmless
// 32 the plain little ball of Wriggle's swarms, without a coloured rim
export const firefly:Families={
  22:{hit:1.4,turn:true,tint:{0:['#e23a4a','#ff9c98'],1:['#5a62d8','#b4bcff'],4:['#a050d8','#e2b2fc'],2:['#3cb4c4','#b0f2f2']},draw({g,c,p,path}){
    const wings='M-2.6 -2.9Q1 -3 3.4 0Q1 3 -2.6 2.9';
    g.lineCap='round';
    path(wings+'L-1.6 0Z',1,p+'d8');
    for(const [w,ink] of [[2.1,dark+'90'],[1.4,c],[.6,p]] as const){g.lineWidth=w;g.strokeStyle=ink;g.stroke(new Path2D(wings))}
    path('M2 0Q-.4 -2.3 -3.4 0Q-.4 2.3 2 0Z',1,'#fff',c+'b0',.6);
  }},
  30:{hit:0,turn:true,draw({g,c,p}){
    const tail=g.createLinearGradient(4,0,-13,0);
    tail.addColorStop(0,'#fff');tail.addColorStop(.45,p+'c0');tail.addColorStop(1,c+'00');
    g.fillStyle=tail;g.beginPath();g.moveTo(-13,0);g.quadraticCurveTo(-4,-1.6,.5,-4.6);g.arc(1.5,0,4.6,-1.8,1.8);g.quadraticCurveTo(-4,1.6,-13,0);g.fill();
    const q=g.createRadialGradient(1.5,0,0,1.5,0,9);
    q.addColorStop(0,'#fff');q.addColorStop(.42,'#fffffff0');q.addColorStop(.6,p+'70');q.addColorStop(1,c+'00');
    g.fillStyle=q;g.beginPath();g.arc(1.5,0,9,0,6.2832);g.fill();
  }},
  31:{hit:0,draw({g}){g.lineWidth=1;g.strokeStyle='#b9b4c4';g.beginPath();g.arc(0,0,3.6,0,6.2832);g.stroke();g.lineWidth=.6;g.strokeStyle=dark;g.beginPath();g.arc(0,0,4.4,0,6.2832);g.stroke()}},
  32:{hit:1.4,draw({c,p,k,disc}){disc(2.5,dark+'90');disc(2.25,k===5?'#d8cf96':'#d5d2dc');disc(1.75,k===5?'#fffde2':'#fff');void c;void p}},
  33:{hit:0,turn:true,draw({g,path}){
    const body='M-13 0Q-4 -1.4 .8 -4.6L5.6 -7.2Q6.6 -3.6 8.4 0Q6.6 3.6 5.6 7.2L.8 4.6Q-4 1.4 -13 0Z';
    g.globalAlpha=.45;path(body,1.06,'#e9e6ff','#c9c4f2',1.6);g.globalAlpha=1;path(body,.94,'#f6f4ff');
    path('M-6 0Q0 -1.4 4 -3.6Q5.4 0 4 3.6Q0 1.4 -6 0Z',1,'#fff');
  }},
};

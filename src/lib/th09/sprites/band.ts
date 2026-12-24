import type {Families} from '../../th08/rule/family.ts';
// Bullets of the three Prismrivers
export const band:Families={
  // Drop with an open barbed rim that points ahead: red, blue, yellow
  70:{hit:1.4,turn:true,tint:{0:['#f0402f','#ffb9a6'],1:['#4a66f0','#b9c8ff'],5:['#d2cc1e','#f8f39a']},draw({path,g,c,p}){
    path('M3.7 0Q1.8 2.6 -2.7 2.7Q-1.9 1.5 -2.4 0Q-1.9 -1.5 -2.7 -2.7Q1.8 -2.6 3.7 0Z',1,p+'90');
    path('M1.9 0Q.9 1.75 -1.1 1.65Q-2.8 1.2 -2.9 0Q-2.8 -1.2 -1.1 -1.65Q.9 -1.75 1.9 0Z',1,c);
    path('M1.3 0Q.4 1.25 -1.1 1.2Q-2.4 .9 -2.4 0Q-2.4 -.9 -1.1 -1.2Q.4 -1.25 1.3 0Z',1,'#fff8ee');
    g.lineCap='round';g.strokeStyle=c;g.lineWidth=.65;g.stroke(new Path2D('M-2.8 2.6Q1.6 2.6 3.5 0Q1.6 -2.6 -2.8 -2.6'));
  }},
  // Pair of beamed notes: two round heads on one side, a wavy beam on the other. The cards spin it.
  71:{hit:3,turn:true,tint:{0:['#de241c','#fff2e0'],5:['#e2da22','#fff6ee'],6:['#93a6cc','#ffffff']},draw({g,c,p,k}){
    const body=new Path2D('M3.9 -4.2Q2.6 -1.9 4 0Q5.2 2.2 3.7 4.3Q1.2 2.7 -3.4 3.3Q-2 0 -3.4 -3.3Q1.2 -2.7 3.9 -4.2Z');
    g.strokeStyle=k===6?'#c8506078':k===0?'#90101090':'#8a840a80';g.lineWidth=2.4;g.stroke(body);
    for(const y of [-3.5,3.5]){g.beginPath();g.arc(-3.8,y,2.05,0,7);g.stroke()}
    g.strokeStyle=c;g.lineWidth=1.9;g.stroke(body);
    g.fillStyle=p;g.fill(body);
    g.strokeStyle=c;g.lineWidth=1.3;g.lineCap='round';g.stroke(new Path2D('M2.6 -3Q1.4 -1.2 2.5 .2Q3.6 1.7 2.6 3'));
    for(const y of [-3.5,3.5]){g.fillStyle=c;g.beginPath();g.arc(-3.8,y,1.9,0,7);g.fill();g.fillStyle=k===6?'#fff':p+'70';g.beginPath();g.arc(-3.9,y-.3,k===6?1.35:.8,0,7);g.fill()}
  }},
  // Rice with a white heart and a thin rim: 721 blue, 727 rose
  72:{hit:1.4,turn:true,tint:{1:['#4a5cd0','#c8d2ff'],7:['#d0847a','#ffd9cc']},draw({path,c,p}){
    path('M3.3 0Q0 3.5 -3.3 0Q0 -3.5 3.3 0Z',1,p,c,.6);
    path('M2.8 0Q0 2.7 -2.8 0Q0 -2.7 2.8 0Z',1,'#fff');
  }},
  // Small white round
  73:{hit:1.4,draw({fade}){fade(2.15,[[0,'#fff'],[.66,'#fff'],[.8,'#e9dcf4'],[.9,'#a792bcb0'],[1,'#a792bc00']])}},
};

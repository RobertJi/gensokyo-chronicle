import type {Families} from '../../../th08/rule/family.ts';
// 60 lightning arrow, its tail is drawn by the card, 61 thunder ball, 62 plump grain, 63 arrow in steady flight, 64 plate, 65 shard, 66 flame
export const tao:Families={
  60:{hit:1.3,turn:true,tint:{5:['#aaa03c','#f6f3c4'],0:['#b8404a','#ffcdc6']},draw({c,p,path}){
    path('M2.4 0L-1.6 -2.1L-.9 0L-1.6 2.1Z',.92,p,c,.95);path('M1.9 0L-1 -1.35L-.4 0L-1 1.35Z',.92,'#fff');
  }},
  61:{hit:2.4,tint:{5:['#e2cf10','#fdf79a']},draw({c,p,fade}){
    fade(5.6,[[0,'#fff'],[.46,'#fff'],[.58,p],[.7,c],[.8,c+'e0'],[.88,c+'50'],[1,c+'00']]);
  }},
  62:{hit:1.4,turn:true,tint:{6:['#c9a4f0','#fbf2ff'],2:['#5cc8bc','#e6fffa']},draw({g,c,p}){
    const seed=(l:number,w:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.moveTo(l,0);g.bezierCurveTo(l*.5,-w*1.3,-l*.5,-w*1.3,-l,0);g.bezierCurveTo(-l*.5,w*1.3,l*.5,w*1.3,l,0);g.fill()};
    seed(3.35,1.95,c);seed(2.95,1.65,p);seed(2.4,1.25,'#fff');
  }},
  63:{hit:1.3,turn:true,tint:{5:['#c0a83c','#fbf3c0']},draw({g,c,p,path}){
    const tail=g.createLinearGradient(-9,0,0,0);
    tail.addColorStop(0,c+'20');tail.addColorStop(.6,c+'c0');tail.addColorStop(1,p);
    g.fillStyle=tail;g.fillRect(-9,-.45,9,.9);
    path('M2.4 0L-1.6 -2.1L-.9 0L-1.6 2.1Z',.95,p,c,.95);path('M1.9 0L-1 -1.35L-.4 0L-1 1.35Z',.95,'#fff');
  }},
  64:{hit:4.2,tint:{1:['#4a55b4','#c4ccf4']},draw({c,p,fade}){
    fade(6.5,[[0,'#fff'],[.8,'#fff'],[.85,p],[.9,c],[.96,c+'c0'],[1,c+'00']]);
  }},
  65:{hit:1.1,turn:true,tint:{1:['#3a42d6','#d4d8ff']},draw({g,c,p}){
    for(const [l,w,fill] of [[3.1,1.6,c],[2.6,1.15,p],[2.25,.85,'#fff']] as const){g.fillStyle=fill;g.beginPath();g.ellipse(0,0,l,w,0,0,6.2832);g.fill()}
  }},
  66:{hit:2.6,turn:true,lighter:true,tint:{0:['#ec1c48','#ff9aa4'],8:['#f7a01c','#ffe48a']},draw({g,c,p,disc,fade}){
    // A white core, and the flame licks out behind it
    const lick=g.createLinearGradient(-9.5,0,0,0);
    lick.addColorStop(0,c+'00');lick.addColorStop(.45,c+'70');lick.addColorStop(1,c+'c0');
    g.fillStyle=lick;g.beginPath();g.moveTo(0,-4.6);g.quadraticCurveTo(-4.6,-4.8,-9.5,-1.6);g.quadraticCurveTo(-6.6,-.6,-8.2,2.2);g.quadraticCurveTo(-4.4,4.6,0,4.6);g.fill();
    fade(6.4,[[0,c],[.62,c+'e8'],[.8,c+'78'],[1,c+'00']]);
    disc(3.75,p);disc(3.2,'#fff');
  }},
};

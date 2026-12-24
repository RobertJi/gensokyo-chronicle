import {star,type Families} from '../../th08/rule/family.ts';
// 48 the big shots: 4 heart, 6 great pale ball, 5 facetted cube, 7 pale star
// 49 round shots with a soft rim: 4 the pellets a heart drops, 5 the cream grain of the deer hunt, 7 a ring in a pale blossom
// 50 slim shots: 4 knife with a violet hilt, 7 short arrow, 6 the long white arrow of the deer hunt
// 53 the puff of violet smoke a cube goes up in, harmless
// 51 capsule of the big data, 52 the small grain of the rubble data, both in every colour, 9 stands for mint
const heart='M7 0C4.6 1.6 1.6 6.6-2.6 6.7C-5.6 6.7-7.4 4.6-7 2.6C-6.7 1.1-5.5.4-4.6 0C-5.5-.4-6.7-1.1-7-2.6C-7.4-4.6-5.6-6.7-2.6-6.7C1.6-6.6 4.6-1.6 7.4 0Z';
export const deer:Families={
  48:{hit:3.4,turn:true,tint:{4:['#e88ae6','#fbd8fb'],5:['#9a38a8','#f8d8f8'],6:['#c070cc','#f6d0f8'],7:['#a89cac','#fdf8ff']},draw({g,p,c,k,path,fade}){
    if(k===6){fade(7.2,[[0,'#fff'],[.72,'#fffaff'],[.86,p],[.95,c],[1,c+'00']]);return}
    if(k===5){
      // Three faces of a small box, seen from above a corner
      path('M5.6 -.9L3.6 4.6L-3 5L-5.4 1L-3.4 -4.6L3 -5Z',1,p,'#7a2890b0',1.5);
      path('M5.6 -.9L3.6 4.6L-3 5L-.6 -.4Z',1,'#e8b0ea');path('M-3 5L-5.4 1L-3.4 -4.6L-.6 -.4Z',1,'#fff');
      path('M5.6 -.9L3 -5L-3.4 -4.6L-.6 -.4Z',1,'#fbe6fb');
      return;
    }
    if(k===7){
      path(star(8,8.2,5.4),1,'#f0e8f43c');path(star(8,7.2,4.8),1,'#f8f2fc58');
      fade(6.4,[[0,'#fff'],[.5,'#fff'],[.72,'#ffffffb0'],[1,'#ffffff00']]);
      return;
    }
    path(heart,1.03,'#3a184880');path(heart,.98,c);path(heart,.92,p);
    g.save();g.translate(-.3,0);path(heart,.76,'#fff');g.restore();
  }},
  49:{hit:1.8,tint:{4:['#c050d8','#f8d0fc'],5:['#b8ac50','#fdf6cc'],7:['#4a34a0','#ffffff']},draw({g,c,p,k,disc,fade}){
    if(k===7){
      g.fillStyle='#ece4f040';for(const [n,q,r] of [[5,4.2,4],[5,3.3,3.4]])for(let j=0;j<n;j++){const a=j*6.2832/n+q;g.beginPath();g.arc(q*Math.cos(a),q*Math.sin(a),r,0,6.2832);g.fill()}
      fade(6,[[0,'#fff'],[.5,'#fffaffd8'],[1,'#ffffff00']]);disc(3.1,c);disc(2.05,'#fff');return;
    }
    if(k===5)fade(4.4,[[0,'#fffdf0'],[.5,'#fffbe6'],[.72,p],[.82,c+'a0'],[1,c+'00']]);
    else fade(4.4,[[0,'#fff'],[.36,'#fff'],[.5,p],[.6,c+'f0'],[.76,c+'b0'],[1,c+'00']]);
  }},
  50:{hit:1.4,turn:true,tint:{4:['#a42cec','#fff6ff'],6:['#3c3a78','#e4ecff'],7:['#a02cd0','#fff2ff']},draw({g,c,p,k,path,fade}){
    const poly=(q:number[][],s:string)=>{g.fillStyle=s;g.beginPath();for(const [x,y] of q)g.lineTo(x,y);g.closePath();g.fill()};
    if(k===4){
      g.save();g.translate(2.4,0);g.scale(1,.62);fade(7,[[0,'#ffffffd0'],[.5,'#ffffff90'],[1,'#ffffff00']]);g.restore();
      path('M8.2 0Q4 -2.6 -2.2 -2V2Q4 2.6 8.2 0Z',1,p,'#d89ae080',.5);path('M7 0L-2.2 1.9V.7Z',1,'#e8b4ec');
      g.strokeStyle=c;g.lineWidth=1.5;g.lineCap='round';g.beginPath();g.moveTo(-2.6,-2.7);g.lineTo(-2.6,2.7);g.moveTo(-2.6,0);g.lineTo(-6.6,0);g.stroke();
      g.strokeStyle='#e6a0ff';g.lineWidth=.5;g.beginPath();g.moveTo(-3,0);g.lineTo(-6.4,0);g.stroke();return;
    }
    const l=k===6?5.8:4.4,w=k===6?1.7:2.3,r=k===6?3.4:3;
    g.lineCap='round';g.strokeStyle=c+(k===6?'':'90');g.lineWidth=k===6?2:1.5;g.beginPath();g.moveTo(-l,0);g.lineTo(l-r,0);g.stroke();
    if(k===7){g.save();g.translate(l-r/2,0);fade(3.6,[[0,c+'d0'],[.6,c+'90'],[1,c+'00']]);g.restore()}
    else poly([[l+.9,0],[l-r-.8,w+.8],[l-r+.2,0],[l-r-.8,-w-.8]],c);
    g.strokeStyle=p;g.lineWidth=.7;g.beginPath();g.moveTo(-l,0);g.lineTo(l-r,0);g.stroke();
    poly([[l,0],[l-r,w],[l-r+.7,0],[l-r,-w]],'#fff');
  }},
  51:{hit:1.8,turn:true,tint:{0:['#d04c5c','#ffb4b0'],1:['#4c38c4','#cfc4ff'],2:['#3cb4c0','#b4faf8'],3:['#4cac58','#ccfcc0'],4:['#a830b4','#fab8f8'],5:['#b0a83c','#fafcac'],6:['#a8a0b4','#ffffff'],9:['#48b494','#c4fce4']},draw({g,c,p}){
    const grain=(a:number,b:number,s:string)=>{g.fillStyle=s;g.beginPath();g.ellipse(0,0,a,b,0,0,6.2832);g.fill()};
    grain(6.6,3.35,'#1c102c70');grain(6.2,3,c+'c0');grain(5.7,2.55,p);grain(4.3,1.5,'#ffffffa0');
  }},
  52:{hit:1.2,turn:true,tint:{0:['#c08078','#fff0ea'],1:['#7c7cc8','#f2f0ff'],2:['#70b0b8','#ecffff'],3:['#80b078','#eeffe2'],4:['#b480b8','#fff0ff'],5:['#b0ac68','#ffffe0'],6:['#a49cac','#ffffff'],9:['#78b8a0','#eafff6']},draw({g,c,p}){
    const grain=(a:number,b:number,s:string)=>{g.fillStyle=s;g.beginPath();g.ellipse(0,0,a,b,0,0,6.2832);g.fill()};
    grain(3.7,2.2,'#1c102c60');grain(3.4,1.95,c+'c0');grain(3,1.6,p);
  }},
  53:{hit:0,draw({g}){
    for(let j=0;j<13;j++){const a=j*2.4,r=6+j%4,q=g.createRadialGradient(r*Math.cos(a),r*Math.sin(a),0,r*Math.cos(a),r*Math.sin(a),3.6);q.addColorStop(0,'#f060f0b0');q.addColorStop(1,'#a020c000');g.fillStyle=q;g.beginPath();g.arc(r*Math.cos(a),r*Math.sin(a),3.6,0,6.2832);g.fill()}
  }},
};

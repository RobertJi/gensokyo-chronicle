import type {Easel,Families} from '../../th08/rule/family.ts';
// 80 a scale: a bright chevron open at the back with a white grain in it
// 81 the slim white rice with a blue edge
// 82 a ball of fire, a white disc in a coloured flame that trails behind it
// 83 the yellow petal, pointed at both ends
// 84 the pale drop it turns into, blunt in front with a drawn-out tail
// 85 a bubble with a hard rim, in white the puff of light it leaves, both harmless
export const truth:Families={
  80:{hit:1.5,turn:true,tint:{3:['#1fae5c','#8dffb8'],5:['#b8a010','#fff36a']},draw({g,c,p,k}){
    const hull=()=>{g.beginPath();g.moveTo(-3,-1.7);g.quadraticCurveTo(-.4,-3.1,3.9,0);g.quadraticCurveTo(-.4,3.1,-3,1.7)};
    g.lineCap='round';
    hull();g.fillStyle=k===5?'#4a3c0890':'#0a3a2290';g.fill();
    for(const [w,s] of [[1.35,c+'e0'],[.6,p]] as const){hull();g.lineWidth=w;g.strokeStyle=s;g.stroke()}
    g.fillStyle=p+'b0';g.beginPath();g.ellipse(-.3,0,2.15,1.25,0,0,6.2832);g.fill();
    g.fillStyle='#fff';g.beginPath();g.ellipse(-.3,0,1.85,1,0,0,6.2832);g.fill();
  }},
  81:{hit:1.3,turn:true,tint:{1:['#4440e8','#9aa2ff']},draw({g,c,p}){
    const grain=(a:number,b:number,s:string)=>{g.fillStyle=s;g.beginPath();g.moveTo(a,0);g.quadraticCurveTo(a*.35,b*1.12,-a*.55,b*.92);g.quadraticCurveTo(-a*1.1,0,-a*.55,-b*.92);g.quadraticCurveTo(a*.35,-b*1.12,a,0);g.fill()};
    grain(4.3,2,c+'70');grain(3.9,1.7,c);grain(3.6,1.4,p);grain(3.2,1.05,'#f6f6ff');
  }},
  82:{hit:2.4,turn:true,tint:{0:['#d42a10','#ff6a3c'],4:['#7a14c8','#c03cf4']},draw({g,c,p,disc,fade}){
    fade(7.4,[[0,c+'90'],[.6,c+'70'],[1,c+'00']]);
    g.fillStyle=c+'d0';g.beginPath();g.moveTo(1,-5.1);g.quadraticCurveTo(-5,-4.8,-8,-1.6);g.quadraticCurveTo(-7.4,0,-7.9,1.8);g.quadraticCurveTo(-5,4.8,1,5.1);g.fill();
    fade(5.6,[[0,p],[.72,p],[.86,c],[.95,c+'d0'],[1,c+'00']]);
    disc(3.75,'#ffe9e2');disc(3.45,'#fff');
  }},
  83:{hit:1.5,turn:true,tint:{5:['#a08a30','#f6e478']},draw({g,c,p}){
    const petal=(a:number,b:number,s:string)=>{g.fillStyle=s;g.beginPath();g.moveTo(a,0);g.quadraticCurveTo(0,b*2,-a,0);g.quadraticCurveTo(0,-b*2,a,0);g.fill()};
    petal(3.8,2.2,c+'80');petal(3.4,1.95,p);petal(3,1.55,'#fff6bc');petal(2.4,1.05,'#fffef0');
  }},
  84:{hit:1.5,turn:true,tint:{2:['#2f8fb4','#a6ecff']},draw({g,c,p}){
    const drop=(s:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.moveTo(2.4*s,0);g.quadraticCurveTo(1.7*s,1.5*s,.2*s,2.4*s);g.quadraticCurveTo(-.7*s,1.1*s,-3.9*s,0);g.quadraticCurveTo(-.7*s,-1.1*s,.2*s,-2.4*s);g.quadraticCurveTo(1.7*s,-1.5*s,2.4*s,0);g.fill()};
    drop(1.22,c+'80');drop(1.04,p);drop(.82,'#f2fdff');drop(.55,'#fff');
  }},
  // Radius 19 for the bubble and 10 for the light at size 1
  85:{hit:0,lighter:true,tint:{3:['#0a7a26','#2ad452'],6:['#c8f0b0','#f4ffe4']},draw({c,p,k,fade}:Easel){
    if(k===6)fade(10,[[0,'#fff'],[.4,p+'f0'],[.7,c+'90'],[1,c+'00']]);
    else fade(19.4,[[0,c+'50'],[.35,c+'98'],[.75,p+'b0'],[.95,p+'d8'],[.985,'#74f090e0'],[1,'#74f09000']]);
  }},
};

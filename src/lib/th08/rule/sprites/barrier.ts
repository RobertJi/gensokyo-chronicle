import {dark,type Families} from '../family.ts';
// Only used by No. 206 and 222:
// 66 petal scale, 67 square charm, 68 butterfly with a ringed core (white: bare dot), 69 glow in which a charm is born
export const barrier:Families={
  66:{hit:1.5,turn:true,tint:{4:['#c81ea8','#ff9cf0'],1:['#1c46cc','#a4c8ff']},draw({g,c,p}){
    // An open petal: pale outline, coloured body, white seed
    const petal=(s:number)=>{g.beginPath();g.moveTo(4.3*s,0);g.quadraticCurveTo(1.7*s,-3.4*s,-3.1*s,-2.9*s);g.quadraticCurveTo(-1.7*s,0,-3.1*s,2.9*s);g.quadraticCurveTo(1.7*s,3.4*s,4.3*s,0);g.closePath()};
    petal(1.06);g.fillStyle=c+'a0';g.fill();petal(.97);g.fillStyle=p;g.fill();petal(.72);g.fillStyle=c;g.fill();
    g.fillStyle='#fff';g.beginPath();g.ellipse(.15,0,1.85,1.05,0,0,6.2832);g.fill();
  }},
  67:{hit:2.2,turn:true,tint:{0:['#ee5a38','#f48e6e'],1:['#4a5ce4','#a6b0f6'],4:['#8e50cc','#c794ea']},draw({g,c,p}){
    // Coloured rim, white line, tinted field and a dark crossed seal
    const box=(r:number,s:string)=>{g.fillStyle=s;g.fillRect(-r,-r,2*r,2*r)};
    box(3.7,c);box(3.05,'#fff2ee');box(2.55,p);
    g.fillStyle='#4a1430';g.strokeStyle='#4a1430';g.lineWidth=.75;
    g.beginPath();g.moveTo(-1.5,-1.5);g.lineTo(1.5,1.5);g.moveTo(1.5,-1.5);g.lineTo(-1.5,1.5);g.stroke();g.fillRect(-1.1,-1.1,2.2,2.2);
  }},
  68:{hit:1.8,turn:true,tint:{0:['#e04038','#ffb8ae'],1:['#3a44dc','#b8beff'],2:['#3a7cc8','#b0d8ff'],3:['#2ea84c','#b4eec0'],5:['#c8b03c','#fff2ae']},draw({g,c,p,k,disc}){
    if(k===6){disc(2.1,'#000000a0');disc(1.75,'#fff');return}
    // Four pale wings round the ringed core
    for(const [r,al] of [[3.6,'38'],[2.8,'60']] as const){
      g.fillStyle=p+al;
      for(const [x,y] of [[1.5,-2.1],[1.5,2.1],[-1.7,-1.8],[-1.7,1.8]]){g.beginPath();g.arc(x,y,r,0,6.2832);g.fill()}
    }
    disc(3,p+'c0');disc(2.65,c);disc(1.75,p);disc(1.45,'#fff');
  }},
  69:{hit:0,draw({c,p,fade}){fade(6,[[0,p+'d0'],[.7,p+'a0'],[1,c+'00']])}},
};

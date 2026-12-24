import {dark,type Families} from '../../../th08/rule/family.ts';
// Only used by Miko: 70 faint star, 71 lit star, 72 spark a scale is born from, 73 white ball,
// 74 and 75 scales in the twelve cap colours, 76 arrow, 77 cloud the arrows leave, 78 blue ring, 79 snow
export const prince:Families={
  70:{hit:0,lighter:true,draw({fade}){fade(6.6,[[0,'#ffffff7c'],[.5,'#f8f8ff7c'],[.62,'#9a9aff50'],[.75,'#4a40e824'],[1,'#4a40e800']])}},
  71:{hit:5,lighter:true,draw({fade}){fade(12.2,[[0,'#fff'],[.55,'#fff'],[.61,'#c4c0ff'],[.67,'#7468ffd8'],[.8,'#4838f088'],[1,'#3a28e000']])}},
  72:{hit:0,tint:{0:['#a0a0a0','#e8e8e8'],1:['#c0b4b4','#ffffff'],2:['#a8a838','#f4f4b0'],3:['#c04038','#ffc0b8'],4:['#4858c8','#ccd4ff'],5:['#c048c0','#ffd0ff']},
    draw({c,p,fade}){fade(11,[[0,p+'90'],[.5,p+'78'],[.75,c+'48'],[1,c+'00']])}},
  73:{hit:5,draw({fade}){fade(6.8,[[0,'#fff'],[.88,'#fff'],[1,'#ffffff00']])}},
  // From the ground up: black, white, yellow, red, blue and purple, each in a light and a deep shade
  74:{hit:1.5,turn:true,tint:{0:['#8c8c8c','#1a1a1c'],1:['#b4b4b4','#38383a'],2:['#ffffff','#a89c9c'],3:['#f4f0f0','#8c8484'],4:['#f4f060','#8c8a20'],5:['#d0cc60','#5c5a1c']},draw:scale},
  75:{hit:1.5,turn:true,tint:{0:['#ff6a5c','#a01c18'],1:['#c08878','#4c2018'],2:['#90aaff','#2c44b0'],3:['#7488d8','#202c70'],4:['#f884f8','#a020a8'],5:['#c8a0c8','#482050']},draw:scale},
  76:{hit:1.5,turn:true,draw({g,path}){
    // A bright barbed head on a dim shaft that ends in a small fletching
    const s=g.createLinearGradient(-7,0,5,0);s.addColorStop(0,'#2c5058');s.addColorStop(1,'#a8e0e8');
    g.strokeStyle='#0c1c20a0';g.lineWidth=2.4;g.beginPath();g.moveTo(-7,0);g.lineTo(4,0);g.stroke();
    g.strokeStyle=s;g.lineWidth=1.1;g.beginPath();g.moveTo(-7,0);g.lineTo(4,0);g.moveTo(-8.4,-1.7);g.lineTo(-6.4,0);g.lineTo(-8.4,1.7);g.stroke();
    path('M8 0L3.4 -2.8L4.3 0L3.4 2.8Z',1,'#f4ffff','#5cb8c8',1);
  }},
  77:{hit:0,draw({fade}){fade(20,[[0,'#ecfcff'],[.4,'#ccf2fc'],[.68,'#8adcf0f0'],[.84,'#40b4d8b0'],[1,'#1c90b800']])}},
  78:{hit:2.4,draw({fade}){fade(5.3,[[0,'#fff'],[.54,'#fff'],[.62,'#8c9cff'],[.7,'#2c38d8'],[.88,'#2028b8'],[1,'#2028b800']])}},
  79:{hit:0,lighter:true,tint:{0:['#808080','#c0c0c0'],1:['#d0d0d0','#ffffff'],2:['#c0b820','#ffff90'],3:['#c02818','#ff9080'],4:['#3848d0','#a0b0ff'],5:['#b030c0','#ff98ff']},draw({g,c,p}){
    g.strokeStyle=c;g.lineWidth=.8;g.fillStyle=p;
    for(let k=0;k<6;k++){
      const a=k*Math.PI/3,u=Math.cos(a),v=Math.sin(a);
      g.beginPath();g.moveTo(0,0);g.lineTo(5*u,5*v);g.stroke();
      g.beginPath();g.arc(3.4*u,3.4*v,.9,0,6.2832);g.arc(5.4*u,5.4*v,.6,0,6.2832);g.fill();
    }
  }},
};
function scale({g,c,p}:{g:CanvasRenderingContext2D,c:string,p:string}){
  // Closed and pointed in front, open behind, with a white drop inside
  const rim=()=>{g.beginPath();g.moveTo(-3.1,-2.7);g.quadraticCurveTo(1.8,-3.5,3.7,0);g.quadraticCurveTo(1.8,3.5,-3.1,2.7)};
  rim();g.quadraticCurveTo(-1.3,0,-3.1,-2.7);g.fillStyle=p;g.fill();
  rim();g.lineWidth=1.9;g.strokeStyle=dark+'70';g.stroke();
  rim();g.lineWidth=.85;g.strokeStyle=c;g.stroke();
  g.fillStyle='#fff';g.beginPath();g.ellipse(-.1,0,2,1.1,0,0,6.2832);g.fill();
}

import type {Easel,Families} from '../../th08/rule/family.ts';
const tau=Math.PI*2;
const tones:Record<number,[string,string]>={0:['#dc6464','#ffdcd4'],1:['#4454d4','#dce2ff'],3:['#3ca45c','#c0f4cc'],5:['#e0b43c','#fff4cc'],6:['#c8c6c6','#ffffff']};
// 66 cut stone, its rear corner in full colour    67 ball of light, two or more add up to plain yellow
// 68 light that gathers where a volley is about to start, harmless
// 69 what is left of a cancelled stone, harmless
// 70 small glowing ball    71 white ball
// colours: 0 red, 1 blue, 3 green, 5 yellow, 6 white
export const stone:Families={
  66:{hit:2.4,turn:true,tint:tones,draw({g,c,p}){
    const cut=()=>{g.beginPath();g.moveTo(5.6,0);g.lineTo(.3,4.9);g.lineTo(-5.5,0);g.lineTo(.3,-4.9);g.closePath()};
    g.lineJoin='round';cut();g.lineWidth=1.5;g.strokeStyle='#2c2c14d0';g.stroke();
    const s=g.createLinearGradient(-5.4,0,3.4,0);s.addColorStop(0,c);s.addColorStop(.62,p);s.addColorStop(1,p);
    g.fillStyle=s;g.fill();
    // The rim keeps a breath of the colour, the heart is almost white
    g.lineWidth=.9;g.strokeStyle=c+'70';g.stroke();
    const h=g.createRadialGradient(.6,0,0,.6,0,3.2);h.addColorStop(0,'#ffffffa0');h.addColorStop(1,'#ffffff00');g.fillStyle=h;g.beginPath();g.arc(.6,0,3.2,0,tau);g.fill();
    g.lineWidth=.5;g.strokeStyle='#ffffff70';g.beginPath();g.moveTo(-5,0);g.lineTo(-.4,4.4);g.moveTo(-5,0);g.lineTo(-.4,-4.4);g.stroke();
  }},
  67:{hit:3,lighter:true,draw({fade}){fade(17,[[0,'#fffff4'],[.3,'#fffce0'],[.42,'#f8e078'],[.55,'#b8a024c8'],[.74,'#8074108c'],[.9,'#5c540438'],[1,'#40380000']])}},
  68:{hit:0,lighter:true,tint:{0:['#a04038','#fff0ec'],1:['#3028d8','#f0f0ff'],3:['#40a058','#f0fff0'],5:['#e4c81c','#fffce0'],6:['#909090','#fff']},
    draw({c,p,fade}){fade(16,[[0,p],[.45,p],[.62,c+'d0'],[.8,c+'60'],[1,c+'00']])}},
  69:{hit:0,lighter:true,tint:{0:['#ff6a50','#ffc0a0'],1:['#6a3cf0','#c0a0ff'],3:['#38c828','#b0ff80'],5:['#ffe000','#ffff60'],6:['#d8d8e0','#ffffff']},draw:swirl},
  70:{hit:2.2,tint:{0:['#e4203c','#ffb8b4'],1:['#1c24e8','#a8b4ff'],3:['#18b878','#a0f4cc'],5:['#c8c050','#fbfac4']},draw({c,p,fade}){
    fade(4.7,[[0,'#fff'],[.5,'#fff'],[.64,p],[.78,c+'f0'],[.9,c+'70'],[1,c+'00']]);
  }},
  71:{hit:4.6,draw({disc}){disc(6.6,'#a8a0a090');disc(6.2,'#fff')}},
};
/** Four curling flames round a hollow */
function swirl({g,c,p}:Easel){
  g.lineCap='round';
  for(const [w,s] of [[2.4,c+'b0'],[1.1,p]] as const){
    g.lineWidth=w;g.strokeStyle=s;
    for(let k=0;k<4;k++){const a=k*tau/4;g.beginPath();g.arc(2.4*Math.cos(a),2.4*Math.sin(a),4.4,a-.4,a+1.9);g.stroke()}
  }
}

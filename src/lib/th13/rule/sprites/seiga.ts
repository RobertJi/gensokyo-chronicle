import type {Families} from '../../../th08/rule/family.ts';
// 50 link of a straight curved laser, 0 cyan 1 its pale tip 2 white
// 51 link of a bow of light, from the cyan tail 0 to the white head 7
// 52 ghost, 57 the dark halo round it    53 white ball with a thin rim, 0 red 3 green
// 54 small yellow kunai    55 white knife with a blue hilt    56 grain, 0 pale green 1 cyan
export const seiga:Families={
  50:{hit:2,turn:true,tint:{0:['#14c4ca','#30f3f1'],1:['#30d4d8','#a4faf8'],2:['#a8e4e8','#ffffff']},draw({g,c,p}){
    g.fillStyle=c+'60';g.beginPath();g.ellipse(0,0,3,2.4,0,0,6.2832);g.fill();
    g.fillStyle=p;g.beginPath();g.ellipse(0,0,3,2,0,0,6.2832);g.fill();
  }},
  51:{hit:1.6,turn:true,tint:{0:['#4ce6ec','#4ce6ec'],1:['#5ae9ee','#66ebef'],2:['#69ebf0','#80f0f3'],3:['#77eef1','#9af4f5'],4:['#85f1f3','#b4f7f8'],5:['#94f3f5','#cefafa'],6:['#a2f5f6','#e2fdfd'],7:['#b1f7f7','#f6ffff']},draw({g,c,p}){
    // Links overlap by half, so the rim has to stay faint
    g.fillStyle=c+'70';g.beginPath();g.ellipse(0,0,3.1,2.9,0,0,6.2832);g.fill();
    g.fillStyle=p;g.beginPath();g.ellipse(0,0,3.1,2.35,0,0,6.2832);g.fill();
  }},
  52:{hit:4,tint:{6:['#000000','#ffffff']},draw({disc}){
    disc(5.6,'#fff');
  }},
  57:{hit:0,draw({fade}){fade(12.4,[[0,'#000000f0'],[.6,'#000000e8'],[.86,'#000000b8'],[1,'#00000000']])}},
  53:{hit:3.6,tint:{3:['#2f8a4c','#e4ffdf'],0:['#a83c40','#ffece6']},draw({c,p,disc}){disc(6,c);disc(5.45,p);disc(4.1,'#fcfffa')}},
  54:{hit:1.2,turn:true,tint:{5:['#b09a1c','#f8f088']},draw({g,c,p}){
    const head=(l:number,w:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.moveTo(l,0);g.quadraticCurveTo(1.6,w,-.6,w);g.lineTo(-.6,-w);g.quadraticCurveTo(1.6,-w,l,0);g.fill()};
    g.lineCap='round';
    for(const [color,w] of [[c,1.5],[p,.8]] as const){g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(-.6,0);g.lineTo(-1.6,0);g.stroke();g.beginPath();g.arc(-2.5,0,.85,0,6.2832);g.stroke()}
    head(3.3,1.95,c);head(2.9,1.55,p);head(2.1,.8,'#fffde4');
  }},
  55:{hit:1.5,turn:true,tint:{1:['#3a34d4','#eceaff']},draw({g,c,p}){
    g.fillStyle=c;g.beginPath();g.ellipse(-2.9,0,1.8,1.5,0,0,6.2832);g.fill();
    const blade=(l:number,w:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.moveTo(l,0);g.quadraticCurveTo(.8,w,-2.3,w*.55);g.lineTo(-2.3,-w*.55);g.quadraticCurveTo(.8,-w,l,0);g.fill()};
    blade(4.9,3.5,'#a8a4e6');blade(4.4,2.9,p);blade(3.6,1.9,'#fff');
  }},
  56:{hit:1.1,turn:true,tint:{0:['#6cc48c','#dcffe0'],1:['#28bcc4','#c4fbfa']},draw({g,c,p}){
    for(const [l,w,fill] of [[3,1.35,c],[2.6,1,p]] as const){g.fillStyle=fill;g.beginPath();g.ellipse(0,0,l,w,0,0,6.2832);g.fill()}
  }},
};

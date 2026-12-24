import type {Families} from '../../th08/rule/family.ts';
// Families 30 and up belong to this group
// 30 slim solid grain    31 hollow grain    32 cloud from which a volley comes, without a hitbox
// 33 cream ball    34 plump grain
const straw:[string,string]=['#c9b45a','#fbf6cf'],mauve:[string,string]=['#c05aa8','#fbdcf2'];
export const dust:Families={
  30:{hit:1.2,turn:true,tint:{5:straw,6:['#9a927c','#fffce8'],7:mauve},draw({g,c,p}){
    for(const [l,w,fill] of [[3.5,1.65,c+'b0'],[3.15,1.4,p],[2.4,.9,'#fffffa']] as const){g.fillStyle=fill;g.beginPath();g.ellipse(0,0,l,w,0,0,6.2832);g.fill()}
  }},
  31:{hit:1.3,turn:true,tint:{5:['#a07c36','#f8e6bc'],7:['#c23a90','#fbd3e8']},draw({g,c,p}){
    g.beginPath();g.ellipse(0,0,3.25,1.75,0,0,6.2832);g.fillStyle='#1a081470';g.fill();
    g.lineWidth=1.7;g.strokeStyle=c;g.stroke();g.lineWidth=1.05;g.strokeStyle=p;g.stroke();
  }},
  32:{hit:0,tint:{6:['#a8a298','#d8d2c8'],5:['#d8b860','#f6e4a4'],7:['#e04cb0','#f48ad4']},draw({c,p,fade}){fade(11,[[0,p+'e0'],[.45,p+'b8'],[.75,c+'60'],[1,c+'00']])}},
  33:{hit:4,tint:{6:['#8c8a68','#f4f2cc']},draw({c,p,disc}){disc(6.3,c+'d0');disc(5.8,p);disc(4.8,'#fdfce6')}},
  34:{hit:1.2,turn:true,tint:{6:['#9a927c','#fffdf2']},draw({g,c,p}){
    for(const [l,w,fill] of [[2.45,1.7,c+'c0'],[2.15,1.4,p]] as const){g.fillStyle=fill;g.beginPath();g.ellipse(0,0,l,w,0,0,6.2832);g.fill()}
  }},
};

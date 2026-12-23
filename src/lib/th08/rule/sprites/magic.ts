import {star,type Families} from '../family.ts';
// 17 small star, 18 great star. A star is a thin pale outline round a tinted, half
// clear body with a bright white glow at its heart. Both turn as they fly.
// 42 Marisa's familiar: two rings round a dark hub, 43 the light of a volley at her hands,
// 44 the head of a falling light
const body=star(5,7.3,3.7),small=star(5,3.4,1.7);
export const magic:Families={
  17:{hit:1.5,turn:true,draw({c,p,path,fade}){
    path(small,1,p,c+'b0',.6);fade(2.4,[[0,'#fff'],[.55,'#fff'],[1,'#ffffff00']]);
  }},
  18:{hit:2.6,turn:true,draw({c,p,path,fade}){
    path(body,1,c+'58',p+'e0',.65);
    fade(6.4,[[0,'#ffffff'],[.44,'#ffffff'],[.66,p+'b0'],[1,p+'00']]);
  }},
  42:{hit:0,tint:{0:['#c03a56','#ffd0d6'],1:['#5a4ac8','#d8d0ff'],5:['#a9b82c','#f4ffb0'],6:['#8c8a92','#f6f4f6'],8:['#c0702c','#ffd9a0']},draw({g,c,p,fade}){
    fade(7.6,[[0,'#1c0c14e0'],[.32,'#1c0c14d0'],[.8,c+'50'],[1,c+'00']]);
    for(const [r,w] of [[6.1,1.5],[3.2,1.3]]){
      g.beginPath();g.arc(0,0,r,0,6.2832);g.lineWidth=w;g.strokeStyle=c;g.stroke();g.lineWidth=w*.55;g.strokeStyle=p;g.stroke();
    }
  }},
  43:{hit:0,tint:{3:['#2fdc2a','#b4ffa0']},draw({c,p,fade}){fade(19,[[0,'#fff'],[.42,'#fffffff4'],[.56,p+'f0'],[.72,c+'e0'],[.86,c+'70'],[1,c+'00']])}},
  44:{hit:0,draw({c,p,fade}){fade(6,[[0,'#fff'],[.5,'#fff'],[.72,p],[1,c+'00']])}},
};

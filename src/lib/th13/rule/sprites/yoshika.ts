import type {Families} from '../../../th08/rule/family.ts';
// 40 small ball and 41 grain of the umbrella, white with a thin tinted rim
// 42 the haze of rounds being born
// 43 desire spirit, 44 its round, 45 long grain, 46 red cloud the grains burst from
// 47 arrowhead with a ring for a tail, 48 the cloud it is born from, 49 a link of a bending beam
export const yoshika:Families={
  40:{hit:2,tint:{1:['#6a66d8','#d6d6ff'],2:['#3cb4ac','#d2f8f2'],5:['#cfa860','#fff4d2']},draw({c,p,fade}){
    fade(3.8,[[0,'#fff'],[.62,'#fff'],[.78,p],[.9,c+'90'],[1,c+'00']])}},
  41:{hit:1.2,turn:true,tint:{6:['#c080b0','#ffeaf6']},draw({g,c,p}){
    for(const [rx,ry,s] of [[3.3,1.65,c+'90'],[3,1.4,p],[2.7,1.1,'#fff']] as [number,number,string][]){g.fillStyle=s;g.beginPath();g.ellipse(0,0,rx,ry,0,0,6.2832);g.fill()}}},
  42:{hit:0,draw({fade}){fade(20,[[0,'#ffffffe0'],[.6,'#ffffffc0'],[.8,'#e4fff870'],[1,'#c8fff000']])}},
  43:{hit:0,draw({g,fade}){
    fade(6.4,[[0,'#fff'],[.6,'#fff'],[.78,'#f0f2ffc0'],[1,'#b8c0ff00']]);g.fillStyle='#f4f4ff';
    for(const [x,y,r] of [[-3.4,-3.6,1.7],[-4.8,-6,.9],[-1.8,-7.2,.7]]){g.beginPath();g.arc(x,y,r,0,6.2832);g.fill()}}},
  44:{hit:1.8,tint:{0:['#e03030','#ffd8d0'],1:['#3a38e0','#c4ccff']},draw({k,fade,c,p}){
    if(k)fade(4,[[0,'#fff'],[.46,'#fff'],[.62,p+'e0'],[.78,c+'90'],[1,c+'00']]);
    else fade(4.8,[[0,'#fff'],[.56,'#fff6f2'],[.66,p],[.76,c],[.88,c+'c0'],[1,c+'00']])}},
  45:{hit:1.8,turn:true,draw({g}){
    for(const [rx,ry,s] of [[6.2,3,'#a81c1870'],[5.7,2.55,'#e0503c'],[5.2,2.05,'#ffa890'],[4.6,1.5,'#ffe4d8']] as [number,number,string][]){g.fillStyle=s;g.beginPath();g.ellipse(0,0,rx,ry,0,0,6.2832);g.fill()}}},
  46:{hit:0,draw({fade}){fade(19.5,[[0,'#ffe6de'],[.5,'#ffd6cc'],[.58,'#f06a58'],[.8,'#e03428'],[.92,'#d0282890'],[1,'#c0202000']])}},
  47:{hit:1.1,turn:true,tint:{0:['#d42a24','#ffb8ac'],7:['#cc58d8','#fcb0f6'],1:['#2c3ad8','#a8bcff'],8:['#ea4c28','#ffc49c']},draw({g,c,p,path}){
    g.strokeStyle=c+'b0';g.lineWidth=1.3;g.beginPath();g.arc(-2.9,0,.9,0,6.2832);g.stroke();
    g.strokeStyle=p;g.lineWidth=.5;g.stroke();
    path('M2 0L-1.5 1.65Q-1 0 -1.5 -1.65Z',1.18,p,c,.6);path('M1.5 0L-1.1 1.15Q-.7 0 -1.1 -1.15Z',.98,'#fff');}},
  48:{hit:0,tint:{7:['#e87ac0','#ffdff2'],1:['#8c94d8','#eceeff'],8:['#f08850','#ffe2c8']},draw({fade,c,p}){
    fade(7,[[0,'#fffffff0'],[.42,'#fffffff0'],[.6,p+'e0'],[.78,c+'90'],[1,c+'00']])}},
  49:{hit:1.3,turn:true,tint:{7:['#d238dc','#ff9cf6']},draw({g,c,p}){
    for(const [w,s] of [[4.6,c+'30'],[3.7,c],[3,p],[2.1,'#ffe2ff'],[1.2,'#fff']] as [number,string][]){g.fillStyle=s;g.fillRect(-2.3,-w/2,4.6,w)}}},
};

import type {Families} from '../../th08/rule/family.ts';
// 50 bullet with a flat base, 51 grain, 52 little ball, 53 Tewi's great ball
export const lunar:Families={
  50:{hit:1.3,turn:true,tint:{0:['#a8424e','#ffd6d2'],6:['#7f9c94','#e6f6ee']},draw({c,p,path}){
    const shell='M-3 -1.35Q-3.7 -1.2 -3.7 0Q-3.7 1.2 -3 1.35Q-.4 1.65 1.4 1.4Q3 1 3.8 0Q3 -1 1.4 -1.4Q-.4 -1.65 -3 -1.35Z';
    path(shell,1,c+'50',c+'48',.9);path(shell,.92,p);path(shell,.7,'#fff');
  }},
  51:{hit:1.4,turn:true,tint:{0:['#c0404a','#ffcfc8']},draw({c,p,path}){
    const grain='M3.8 0Q1.9 -1.95 0 -1.95Q-1.9 -1.95 -3.8 0Q-1.9 1.95 0 1.95Q1.9 1.95 3.8 0Z';
    path(grain,1,c+'50',c+'48',.9);path(grain,.9,p);path(grain,.66,'#fff');
  }},
  52:{hit:1.4,tint:{0:['#c84850','#ffd8d4']},draw({c,p,fade}){fade(2.8,[[0,'#fff'],[.6,'#fff'],[.72,p],[.84,c+'a0'],[1,c+'00']])}},
  53:{hit:5,tint:{0:['#d8283c','#ffc8c4']},draw({c,p,fade}){fade(7.1,[[0,'#fff'],[.72,'#fff8f4'],[.8,p],[.87,c],[.93,c+'c0'],[1,c+'00']])}},
};

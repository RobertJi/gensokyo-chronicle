import {glow} from '../icicleFall';
import {figure} from '../th06/figures.ts';
import {windFigure} from '../th10/figures.ts';
import {earthFigure} from '../th11/figures.ts';
import {shipFigure} from '../th12/figures.ts';
import {spiritFigure} from '../th13/figures.ts';
import {lunarFigure} from '../th15/figures.ts';
import {seasonFigure} from '../th16/figures.ts';
import {beastFigure} from '../th17/figures.ts';
import {doll,ear,halo,ink,marketFigure,type Kit,type Look} from '../th18/figures.ts';
type Pen=CanvasRenderingContext2D;

// Old acquaintances keep the figure of the work they come from. The newcomers,
// Ran, Suika and Yuuma follow their portraits in the "Warning" band.
const white='#fff9ef',gold='#ffd45b',red='#ee3449',skin='#ffe1bf';
const old:Record<string,(ctx:Pen,owner:string,t:number,poster:boolean)=>void>={
  sanae:windFigure,rin:earthFigure,nazrin:shipFigure,mamizou:spiritFigure,seiran:lunarFigure,aunn:seasonFigure,yachie:beastFigure,saki:beastFigure,tsukasa:marketFigure,
};
const grapes=(k:Kit)=>{for(const [x,y] of [[-1.7,0],[1.7,0],[0,.4],[-.9,2.5],[.9,2.5],[0,4.6]]){k.oval(x,y,1.35,1.35,'#8b4fd0',.4);k.oval(x-.4,y-.4,.4,.4,'#e6ccff')}};
const leaf=(k:Kit,fill='#4fa552')=>k.paint('M0 3L-3.4 3.4L-3 .8L-5 -1L-2.2 -1.8L0 -5L2.2 -1.8L5 -1L3 .8L3.4 3.4Z',fill,.6);
/** Open bear trap: two toothed jaws */
const trap=(k:Kit)=>{
  const {ctx}=k,bite=.16+.06*k.lift;
  for(const s of [-1,1]){
    ctx.save();ctx.scale(1,s);ctx.rotate(-bite);
    k.paint('M-1 -.4Q0 -8.4 7 -8.4Q14 -8 14.4 -1L11.6 -1Q11 -5.2 7 -5.4Q2.6 -5.2 2 -.6Z','#b0342c',.8);
    k.paint('M2.2 -3L4.2 -1.7L4 -4.6ZM5 -5.3L6.4 -2L7.4 -5.4ZM8.8 -5.2L9.4 -1.9L11 -3.8Z','#f3ece6',.35);
    ctx.restore();
  }
  k.oval(0,0,1.7,1.7,'#5a2a26',.5);
};
const cast:Record<string,Look>={
  // 八云蓝: nine tails, white cap over the ears, blue tabard
  ran:{hair:'#ffe257',shade:'#c98c25',eye:'#b5741c',dress:'#33509f',skirt:white,sleeve:white,shoe:ink,arms:[.62,.62],
    behind:k=>{for(const j of [-4,4,-3,3,-2,2,-1,1,0]){
      k.at(0,6,j*.41+.04*Math.sin(k.t*3-j*.56),()=>{k.paint('M0 2Q-6.4 -9 -4.4 -17Q-2.6 -23 .6 -25.6Q3.6 -21 4.4 -17Q6.4 -9 0 2Z','#ffcf42',.85);k.paint('M-4 -18.4Q-2.4 -23 .6 -25.6Q3.4 -21.6 4.1 -18.2L2 -19.6L.2 -16.8L-1.6 -19.6Z',white,0)})}},
    dressed:k=>{k.paint('M-4.6 -.6H4.6L6.4 12.6Q0 14.6 -6.4 12.6Z','#33509f',.7);k.paint('M-6.2 11Q0 13 6.2 11L6.4 12.8Q0 14.8 -6.4 12.8Z',gold,.3);k.oval(0,6.6,2.2,2.2,white,.4);k.paint('M0 4.4A2.2 2.2 0 0 1 0 8.8A1.1 1.1 0 0 1 0 6.6A1.1 1.1 0 0 0 0 4.4Z','#33509f',0)},
    crown:k=>{
      k.paint('M-11.2 -4.6Q-12 -13.6 -8.6 -18.4Q-5.4 -16.4 -3.6 -13.6H3.6Q5.4 -16.4 8.6 -18.4Q12 -13.6 11.2 -4.6Q0 -11 -11.2 -4.6Z',white);
      k.pair(()=>k.paint('M5.8 -12.2L7.8 -9.6L6.4 -7.4L4.4 -10Z',red,.4));
      k.paint('M-11.8 -4.2Q0 -10.8 11.8 -4.2L11.2 -2.4Q0 -8.4 -11.2 -2.4Z','#e9e2f0',.5);
    }},
  // 伊吹萃香: long horns with a ribbon, gourd, chains with the three weights
  suika:{hair:'#f3b04c',shade:'#b9702a',eye:'#a8452a',dress:white,skirt:'#4657b4',hem:'#e9e4ff',sleeve:white,shoe:'#6d3a2a',arms:[.4,-.66],long:true,
    ears:k=>{k.pair(()=>k.paint('M8 -5.6Q13.6 -6.6 16.6 -10.8Q18 -14.4 16.6 -19.4Q21.6 -14 20.4 -8.6Q17.6 -1.6 9 -1.4Z','#c08a52'));
      k.at(-17.4,-9.2,-.7,()=>k.pair(()=>k.paint('M0 0L4.8 -3.2V2.8Z','#7a4fd0',.6)))},
    dressed:k=>{k.pair(()=>k.paint('M0 1.8L4.8 -1V4.4Z',red,.5));k.oval(0,1.8,1.1,1.1,red,.4)},
    crown:k=>k.at(0,-10.6,0,()=>k.pair(()=>k.paint('M0 0Q4 -5.6 8.2 -4.4Q7.8 0 0 0Z',red,.7))),
    front:k=>{
      k.oval(-8.8,1.2,2.2,.9,'#ff7a6a');k.oval(8.8,1.2,2.2,.9,'#ff7a6a');
      k.hand(1,()=>{k.oval(1.2,-1.2,4.9,4.6,'#9a63c8',.6);k.oval(1.2,-7.4,3.2,3.1,'#9a63c8',.6);k.paint('M-1.7 -4.8H4.1V-3H-1.7Z',red,.4);k.paint('M.1 -12.4H2.3V-10H.1Z','#e8c98c',.5);k.oval(-.4,-2.6,1.2,1.6,'#d3aef0');k.oval(0,0,2,1.8,skin,.5)},.28);
      k.hand(-1,()=>{k.oval(0,0,2.4,2.2,skin,.5);k.cord('M-.6 1.6Q-4 4 -3.4 8',"#d8dce8",1.1,.7);k.at(-3.4,10.6,.2*k.wave,()=>k.paint('M0 -3.4L3.3 2.4H-3.3Z',red,.7))});
      k.cord('M9 7.6Q14.6 9 15.6 11.6','#d8dce8',1.1,.7);k.oval(16,13.8,2.5,2.5,gold,.6);
    }},
  // 饕餮尤魔: ram's horns, woolly hair, blue bows, red coat, a spork taller than herself
  yuuma:{hair:'#fbf3f0',shade:'#c9b4c0',eye:'#c8262e',dress:'#3f8fc8',skirt:'#3f8fc8',hem:'#ffc0c4',sleeve:'#e0322e',shoe:'#8a2a2a',arms:[-.2,.4],
    behind:k=>k.pair(()=>k.paint('M4 -.6L12.4 6.6L15 14L9 13L5 9Z','#e0322e')),
    dressed:k=>{k.pair(()=>k.paint('M2.6 -.8H6L10.6 12.4L6.4 13.4Z','#e0322e',.6));for(const y of [2.4,5.4,8.4])k.oval(0,y,.85,.85,gold,.35)},
    crown:k=>{
      for(const [x,y,r] of [[-10.8,-3.4,3.2],[-9.4,-8,3.4],[-5.2,-10.8,3.3],[0,-11.6,3.4],[5.2,-10.8,3.3],[9.4,-8,3.4],[10.8,-3.4,3.2]])k.oval(x,y,r,r*.94,'#fbf3f0',.5);
      for(const [x,y,r] of [[-7,-6.6,3.4],[-2.4,-8.4,3.6],[2.6,-8.4,3.6],[7,-6.6,3.4]])k.oval(x,y,r,r,'#fbf3f0');
      k.pair(()=>{
        k.paint('M5.6 -10.4Q9.6 -17.4 15 -14.4Q20.4 -10.4 17.4 -4.6Q14.4 -1 11 -3.4Q9.4 -6.4 12.2 -7.4Q14.6 -7.2 13.8 -5.4Q16.4 -7 14.4 -10Q11.6 -12 9.4 -7.6Z','#c8662e');
        k.cord('M9 -13.6L10.6 -10.4M13 -15L12.8 -11.4M17 -12.4L14.8 -10M18.2 -7.6L15.4 -7.6','#8c3d18',.8,0);
        k.at(11.6,2.4,.3,()=>{k.paint('M0 0L6.6 -3.8L7 3.6Z','#3aa0dc',.6);k.oval(.2,0,1.3,1.4,'#3aa0dc',.4)});
      });
    },
    front:k=>k.hand(-1,()=>{k.cord('M0 17V-10','#b9c0cc',1.7);k.paint('M-4.2 -21.4L-2.4 -17.6L-1.5 -22.2L0 -17.8L1.5 -22.2L2.4 -17.6L4.2 -21.4Q5.6 -11.4 0 -9.4Q-5.6 -11.4 -4.2 -21.4Z','#dfe4ec',.85);k.oval(-1.4,-14,.9,2.2,'#ffffff');k.oval(0,0,2.2,2,skin,.5)},-.12)},
  // 孙美天: golden circlet, green top, staff behind the shoulders, monkey's tail
  biten:{hair:'#b9703a',shade:'#74401f',eye:'#a13a2a',dress:'#5fae4c',skirt:'#2f62c0',hem:white,sleeve:white,shoe:'#c8452e',arms:[-.22,-.62],
    behind:k=>{k.at(5,9,.14*k.wave,()=>k.cord('M0 0Q11 6 14.4 -2Q16.6 -9 11.4 -10.4Q8 -10 9.4 -7',"#a5673a",2.3));
      k.at(0,-1.4,-.34,()=>{k.cord('M-24 0H24','#efe6d4',2.2);for(const s of [-1,1])k.cord(`M${s*24} 0H${s*19}`,gold,2.5)})},
    ears:k=>k.pair(()=>{k.oval(11.6,1.6,3.6,3.8,'#b9703a',.6);k.oval(12,1.8,2.2,2.5,skin)}),
    dressed:k=>{k.paint('M-6.8 5.8Q0 7.4 6.8 5.8V8Q0 9.6 -6.8 8Z',gold,.45);k.paint('M-5 -.6L5.4 4.6L6 6L-5.8 1.6Z','#8bd070',.4)},
    crown:k=>{k.cord('M-10.9 -3.6Q0 -10.2 10.9 -3.6',gold,1.5);k.cord('M-.2 -7.2Q-3.6 -7.4 -3.4 -10.2Q-2.4 -12 -1 -10.4M.2 -7.2Q3.6 -7.4 3.4 -10.2Q2.4 -12 1 -10.4',gold,1.1,.7);
      k.pair(()=>k.paint('M9.4 -3Q14.6 -1 12.6 5.4L9.8 4Z','#b9703a',.6))}},
  // 三头慧之子: white hair, wolf's ears, both hands are bear traps
  enoko:{hair:'#fbf8ff',shade:'#b9b2cc',eye:'#d2553a',dress:white,skirt:'#574089',hem:'#c9b8f0',sleeve:white,shoe:'#b0342c',arms:[.12,-.5],
    behind:k=>k.at(3,8,.13*k.wave,()=>k.paint('M0 1Q10 8 17 2Q21 -4 15.4 -9Q15 -3 9 -3.6L10.4 -1Q5 -2 0 -3Z','#a9a0c4')),
    ears:k=>k.pair(()=>ear(k,'#a9a0c4','#efe6ff',1.2)),
    dressed:k=>{k.paint('M-6 2.6L6 2.6L7 8Q0 9.4 -7 8Z','#574089',.55);k.paint('M-5.4 -.4Q0 3.6 5.4 -.4L5.6 1.6Q0 5.4 -5.6 1.6Z',red,.5);k.oval(0,3.4,1.2,1.2,gold,.4)},
    front:k=>{k.hand(-1,()=>{k.ctx.scale(-1,1);k.ctx.rotate(.3);k.ctx.scale(.84,.84);trap(k)});k.hand(1,()=>{k.ctx.scale(.84,.84);trap(k)},-.5)}},
  // 天火人血枪: violet hair, pointed ears, pale green shirt, a sucking tube of a tail and a red lance
  chiyari:{hair:'#7440b4',shade:'#432070',eye:'#d8262e',dress:'#a8d79a',skirt:'#8cc585',hem:'#4e8a58',sleeve:'#a8d79a',shoe:'#4a2a6a',leg:'#6a3f94',arms:[.5,-.3],long:true,
    behind:k=>k.at(5,9,.1*k.wave,()=>{k.cord('M0 0Q14 5 16 -4Q17 -11 11.4 -13.4Q9 -16 13 -19.6','#b04ec0',2.5);k.paint('M11.4 -18.4L14.6 -23.6L15 -18.6Z','#f6d8ff',.6)}),
    ears:k=>k.pair(()=>k.paint('M9 -.6L17.6 -5L11.6 4.6Z',skin,.8)),
    dressed:k=>{k.paint('M-3 -.7L0 2.6L3 -.7Z',white,.4);k.cord('M0 3V7.6','#4e8a58',.7,0);for(const [x,y] of [[-6,11],[0,12],[6,11]])k.at(x,y,0,()=>k.paint('M0 -2.6Q2.4 .6 0 1.8Q-2.4 .6 0 -2.6Z',red,.3))},
    crown:k=>{k.paint('M-1 -10.6Q-.6 -16 4.6 -17Q3 -13.6 4.4 -10.4Z','#7440b4',.7);k.paint('M.1 5.4L.8 7L1.4 5.3Z',white,.25)},
    front:k=>k.hand(-1,()=>{k.cord('M0 14V-13','#a8202e',1.6);k.paint('M0 -23L3.4 -14.6L0 -11.6L-3.4 -14.6Z','#f0384a',.85);k.paint('M0 -20.4L1.2 -14.8L0 -13.4Z','#ffc0c0',0);k.oval(0,0,2.2,2,skin,.5);
      // Blood drops by the point
      for(const [x,y] of [[-4,-16],[4.4,-19]])k.at(x,y+.8*k.lift,0,()=>k.paint('M0 -2.6Q2.4 .6 0 1.8Q-2.4 .6 0 -2.6Z','#f0384a',.4))},-.2)},
  // 豫母都日狭美: dark dress and hair, vine leaves, grapes, thorny tendrils
  hisami:{hair:'#5b3f98',shade:'#2e1c58',eye:'#9a3fd0',dress:'#3a2350',skirt:'#2c1a3e',hem:'#7a4fa8',sleeve:'#4a2d66',shoe:ink,arms:[.36,-.36],long:true,
    behind:k=>k.pair(side=>k.at(5,7,.07*k.wave*side,()=>{
      k.cord('M0 2Q13 9 15.4 -1Q16.4 -10 10.6 -13.4Q8 -18 13 -19.6','#5fae5a',1.5);
      for(const [x,y,a] of [[9,4.6,2.5],[14.4,1.6,1.2],[15.2,-5,.2],[12.6,-11.4,-.6],[9.8,-16,-1.4]])k.at(x,y,a,()=>k.paint('M-1 0L0 -3L1 0Z','#dff0cc',.35));
      k.at(15.6,-1.4,1,()=>leaf(k),.72);
    })),
    dressed:k=>{k.paint('M-3.4 -.7Q0 2.6 3.4 -.7L2.4 3.4H-2.4Z','#8a5fc0',.4);k.cord('M-6.6 6.6Q0 8.8 6.6 6.6','#5fae5a',1.3,.6);k.at(-4.8,10,0,()=>grapes(k),.62);k.at(4.8,10,0,()=>grapes(k),.62)},
    crown:k=>{k.cord('M-10.8 -4.6Q0 -11.4 10.8 -4.6','#4c8a48',1.3,.7);k.at(-8,-8,-.5,()=>leaf(k));k.at(7.8,-8.4,.5,()=>leaf(k,'#69be62'));k.at(0,-10.6,0,()=>leaf(k,'#69be62'),.86);k.at(11,-2.6,-.1,()=>grapes(k),.78);k.at(-11,-2.6,.1,()=>grapes(k),.78)}},
  // 日白残无: straight black hair, small horns, green robe trimmed with red and gold, monk's staff
  zanmu:{hair:'#39343f',shade:'#17131f',eye:'#c0342a',dress:'#2f8f55',skirt:'#2f8f55',hem:'#d23a32',sleeve:'#2f8f55',shoe:'#7a3a26',arms:[.36,-.3],long:true,
    behind:k=>{glow(k.ctx,30,'#ffd98ac0');k.ctx.strokeStyle='#ffe9ac';k.ctx.lineWidth=1.1;k.ctx.beginPath();k.ctx.arc(0,-5,17.4,0,2*Math.PI);k.ctx.stroke();k.pair(()=>k.paint('M7.6 -10Q13 0 11.6 13L6 12Z','#39343f',.7))},
    ears:k=>k.pair(()=>{k.paint('M4.6 -8Q6 -14.6 10.8 -17.6Q11.4 -11.6 9.8 -6.6Z','#e8d6a8',.8);k.cord('M6.4 -10.4L9.8 -10M7.8 -13L10.4 -12.8','#a5803c',.6,0)}),
    dressed:k=>{
      k.paint('M-5.4 -.7L.6 6.4L5.4 -.7L3.4 -.7L.4 3.6L-3.2 -.7Z','#d23a32',.45);k.paint('M-7 5.8Q0 7.4 7 5.8V8.2Q0 9.8 -7 8.2Z','#33489a',.45);
      k.paint('M-1.6 8.6H1.6L2.4 13.8H-2.4Z',gold,.45);k.pair(()=>k.paint('M8 9L10 10L10.6 12L8.8 12.6Z',gold,.3));
    },
    crown:k=>{k.pair(()=>{k.paint('M9.6 -3Q12.8 3 11 10L8.4 8.6Q10 2 8 -1.4Z','#39343f',.6);k.oval(10.4,-2.6,1.3,1.3,red,.4);k.cord('M10.6 -1.4V2.4',red,.8,.4)})},
    front:k=>{
      k.hand(1,()=>{
        k.cord('M0 16V-11','#8d5a34',1.6);k.paint('M-.9 -10.6H.9V-13H-.9Z',gold,.5);k.cord('M0 -12.6Q-5.6 -15 -4.2 -19Q-2.8 -21.6 0 -23.4Q2.8 -21.6 4.2 -19Q5.6 -15 0 -12.6Z',gold,1.3);
        for(const x of [-4.6,4.6])k.at(x,-14.6,.24*k.wave,()=>k.cord('M0 0A1.9 1.9 0 1 1 .1 3.8A1.9 1.9 0 0 1 0 0Z','#fff0b0',.8,.7));
        k.oval(0,0,2.2,2,skin,.5);
      },.1);
    }},
};
export function versusFigure(ctx:Pen,owner:string,t:number,poster:boolean){
  if(cast[owner])return doll(ctx,cast[owner],t,poster);
  if(owner==='tsukasa')return marketFigure(ctx,owner,t,poster);
  // Each work enlarges its posters by a factor of its own. Here all share one.
  if(poster)ctx.scale(1.39,1.39);
  if(old[owner])return old[owner](ctx,owner,t,false);
  halo(ctx,t);
  ctx.scale(1.1,1.1);
  figure(ctx,owner,t);
}

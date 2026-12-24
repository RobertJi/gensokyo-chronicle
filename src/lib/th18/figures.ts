import {glow} from '../icicleFall';
import {tau} from '../th17/field.ts';
type Pen=CanvasRenderingContext2D;

// Small figures in the manner of the other works. Hair, clothes and belongings
// follow the characters as they appear on their spell cards.
export const ink='#241734',white='#fff9ef',skin='#ffe1bf',gold='#ffd45b',red='#ee3449';
export const rainbow=['#f2454f','#ff9a3a','#ffe04c','#4cc96a','#3fb2ef','#8a62e0'];
export type Kit={
  ctx:Pen,t:number,wave:number,lift:number,
  paint:(d:string,fill:string,line?:number,edge?:string)=>void,
  /** A cord: coloured stroke with a dark outline */
  cord:(d:string,colour:string,width:number,outline?:number)=>void,
  oval:(x:number,y:number,r:number,h:number,fill:string,outline?:number)=>void,
  pair:(fn:(side:number)=>void)=>void,
  at:(x:number,y:number,turn:number,fn:()=>void,scale?:number)=>void,
  /** Draw in the hand on that side, along the arm */
  hand:(side:number,fn:()=>void,turn?:number)=>void,
};
export type Look={
  hair:string,shade:string,eye:string,dress:string,skirt:string,
  hem?:string,sleeve?:string,shoe?:string,leg?:string,
  long?:boolean,        // hair down the back
  squint?:boolean,      // eyes narrowed in a smile
  arms?:[number,number],// lift of the left and the right arm in radians, up is negative
  behind?:(k:Kit)=>void,// behind the body
  ears?:(k:Kit)=>void,  // behind the head, in head coordinates
  dressed?:(k:Kit)=>void,// on the clothes, under the arms
  crown?:(k:Kit)=>void, // on the hair, in head coordinates
  front?:(k:Kit)=>void, // before everything
};
const paths=new Map<string,Path2D>();
const outline=(d:string)=>{let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}return p};

/** Light and turning rings behind every figure */
export function halo(ctx:Pen,t:number){
  ctx.lineJoin='round';ctx.lineCap='round';
  glow(ctx,34,'#78d5ffac');
  ctx.save();ctx.rotate(t*.87);ctx.strokeStyle='#adf0ffbb';ctx.lineWidth=.9;
  ctx.beginPath();ctx.arc(0,0,21,0,tau);ctx.stroke();ctx.setLineDash([3,7]);
  ctx.beginPath();ctx.arc(0,0,18,0,tau);ctx.stroke();ctx.restore();
}
export function doll(ctx:Pen,look:Look,t:number,poster:boolean){
  if(poster)ctx.scale(1.39,1.39);
  halo(ctx,t);
  const wave=Math.sin(t*3.7),lift=Math.cos(t*3),arms=look.arms??[.28,.28];
  const paint:Kit['paint']=(d,fill,line=.9,edge=ink)=>{
    const p=outline(d);
    if(line){ctx.strokeStyle=edge;ctx.lineWidth=line;ctx.stroke(p)}
    ctx.fillStyle=fill;ctx.fill(p);
  };
  const cord:Kit['cord']=(d,colour,width,line=.9)=>{
    const p=outline(d);
    if(line){ctx.strokeStyle=ink;ctx.lineWidth=width+line;ctx.stroke(p)}
    ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke(p);
  };
  const oval:Kit['oval']=(x,y,r,h,fill,line=0)=>{
    ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,tau);
    if(line){ctx.strokeStyle=ink;ctx.lineWidth=line*1.6;ctx.stroke()}
    ctx.fillStyle=fill;ctx.fill();
  };
  const pair:Kit['pair']=fn=>{for(const s of [-1,1]){ctx.save();ctx.scale(s,1);fn(s);ctx.restore()}};
  const at:Kit['at']=(x,y,turn,fn,scale=1)=>{ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(scale,scale);fn();ctx.restore()};
  const reach=(side:number)=>arms[side<0?0:1]+.07*wave*side;
  const hand:Kit['hand']=(side,fn,turn=0)=>{
    const a=reach(side);
    ctx.save();ctx.translate(side*(5+9*Math.cos(a)),2.6+9*Math.sin(a));ctx.rotate(turn);fn();ctx.restore();
  };
  const k:Kit={ctx,t,wave,lift,paint,cord,oval,pair,at,hand};
  ctx.save();ctx.translate(0,1.12*wave);
  look.behind?.(k);
  if(look.long){
    paint('M-10 -10Q-17 4 -14 13L-10 11L-7 14L0 11L7 14L10 11L14 13Q17 4 10 -10Z',look.shade);
    pair(()=>paint('M9.5 -6Q14 3 12 10L10.6 9Q12 2 8.6 -5Z',look.hair,0));
  }
  pair(()=>{
    paint('M2.4 11H6.2L5.9 15.6H2.9Z',look.leg??skin,.75);
    oval(4.7,16,2.5,1.5,look.shoe??ink,.6);
  });
  paint('M-6 4H6L12.6 12.6Q0 16.6 -12.6 12.6Z',look.skirt);
  if(look.hem)paint('M-11.6 11.2Q0 15 11.6 11.2L12.6 12.8Q0 16.8 -12.6 12.8Z',look.hem,.45);
  paint('M-5.6 -.6H5.6L7 7.6Q0 9 -7 7.6Z',look.dress);
  look.dressed?.(k);
  pair(side=>{
    ctx.translate(5,2.6);ctx.rotate(reach(side));
    paint('M-1.4 -2.1Q4 -3 6.8 -2.3L7.4 2.3Q3.4 3 -1 2.1Z',look.sleeve??look.dress);
    oval(8.8,0,2.2,2.05,skin,.5);
  });
  ctx.save();ctx.rotate(.045*lift);ctx.translate(0,-5);
  look.ears?.(k);
  oval(0,0,11.6,9.86,look.shade,.65);oval(0,1.44,9.54,7.17,skin,.6);
  paint('M-10 5Q-16 -5 -6 -10Q6 -15 12 -4L11 6L8 1L6 -4L3 0L2 -5L-3 0L-4 -5L-7 -1Z',look.hair,.96);
  paint('M-8 -6Q-4 -11 4 -9L-2 -7L-2 -8Z','#ffffffa8',0);
  pair(()=>{
    const open=look.squint?0:Math.min(1,Math.abs(t%3.37-3)*15);
    if(look.squint)cord('M2.9 2.9Q4.6 .9 6.3 2.7',ink,.95,0);
    else oval(4.6,2.2,1.55,2.35*open+.19,ink);
    if(open>.51){oval(4.6,2.7,1.15,1.47,look.eye);oval(4.25,1.55,.55,.65,white)}
    oval(7,4.6,1.5,.64,'#ee998c');
  });
  if(look.squint)cord('M-1.5 4.8Q0 6.3 1.5 4.8','#a33247',.7,0);else oval(0,5,.88,.54,'#a33247');
  look.crown?.(k);
  ctx.restore();
  look.front?.(k);
  ctx.restore();
}

export const magatama=(k:Kit,colour:string)=>{
  k.paint('M0 -2.6A2.6 2.6 0 0 1 2.4 1Q1.6 4 -1.8 4.4Q.4 2.8 0 2.4A2.5 2.5 0 0 1 0 -2.6Z',colour,.55);
  k.oval(.1,-.2,.6,.6,ink);
};
const yinyang=(k:Kit,r:number)=>{
  const {ctx}=k;k.oval(0,0,r,r,white,.6);
  ctx.fillStyle=red;ctx.beginPath();ctx.arc(0,0,r,-tau/4,tau/4);ctx.arc(0,r/2,r/2,tau/4,-tau/4,true);ctx.arc(0,-r/2,r/2,tau/4,-tau/4);ctx.fill();
  k.oval(0,-r/2,r*.17,r*.17,white);k.oval(0,r/2,r*.17,r*.17,red);
};
/** Fox ear or cat ear standing on the right side of the head */
export const ear=(k:Kit,outer:string,inner:string,tall=1)=>k.at(7.2,-6.5,.3,()=>{
  k.paint(tall>1?'M-4.4 1.5Q-3.4 -7 1 -12.4Q5 -6 4.4 2Z':'M-4.6 1.4L0 -9L4.8 2Z',outer);
  k.paint(tall>1?'M-1.9 .6Q-1.4 -5 1 -8.6Q3 -4 2.5 .8Z':'M-2 .6L.1 -5.4L2.6 1Z',inner,0);
});

const cast:Record<string,Look>={
  // 豪德寺三花: calico patches, bell, one paw beckoning, an old gold coin in the other
  mike:{hair:'#fdf8f0',shade:'#cfc0b4',eye:'#a85a1c',dress:white,skirt:white,hem:'#ef7a34',sleeve:white,shoe:'#c2452c',arms:[.5,-.86],
    behind:k=>k.at(6,9,.16*k.wave,()=>{k.cord('M0 0Q10 5 14 -1Q16 -5 13 -7',white,2.7);k.cord('M13.9 -1.2Q16 -5 13 -7','#3a2b33',2.7,0)}),
    ears:k=>{k.pair(side=>ear(k,side<0?'#f08a35':'#3a2b33','#f0555a'))},
    dressed:k=>{k.paint('M-5.4 0H-.4V5.4H-6.2Z','#ef7a34',.5);k.paint('M1.6 5L6.4 6L11 12L4 13.6Z','#ef7a34',.5);k.paint('M-6.8 6.6Q0 8 6.8 6.6V8.4Q0 9.8 -6.8 8.4Z','#c2452c',.45)},
    crown:k=>{k.paint('M-10.6 1Q-13.4 -6 -5.8 -10Q-3 -11.2 -1.4 -11.2L-5 -4.6L-7 -1.4Z','#f08a35',0);k.paint('M4.6 -11Q11 -9.2 11.9 -4L11.2 4L8 1L6.1 -4.2Z','#3a2b33',0)},
    front:k=>{
      k.paint('M-4.6 2.2Q0 4.6 4.6 2.2L4.2 4Q0 6 -4.2 4Z',red,.5);k.oval(0,5.4,2.1,2.1,gold,.5);k.cord('M-1.4 5.5H1.4M0 5.6V7',ink,.45,0);
      k.hand(-1,()=>{k.oval(-1.5,-1.5,4.2,6.2,'#f6b91f',.6);k.oval(-1.5,-1.5,3.1,5,'#ffe27a');for(const y of [-4.6,-2.6,-.6,1.4])k.cord(`M-3.4 ${y}H.4`,'#c8860f',.6,0)},-.3);
      k.hand(1,()=>{k.oval(0,-.4,2.9,2.8,white,.6);k.oval(0,.3,1.2,1,'#f59a9a');for(const x of [-1.5,0,1.5])k.oval(x,-1.5,.5,.55,'#f59a9a')});
    }},
  // 山城高岭: curly green hair under a dark cap, leaf-green dress, mountain pack, a hand of cards
  takane:{hair:'#a4d6ac',shade:'#548d69',eye:'#2f7a4c',dress:'#2f8442',skirt:'#256f38',hem:white,shoe:'#4a3524',leg:'#5b4a38',arms:[.42,-.5],
    behind:k=>{
      k.paint('M-14 11V-7Q-14 -15 -7 -16H7Q14 -15 14 -7V11Q0 15 -14 11Z','#a9713a',1);
      k.paint('M-12.4 -8H12.4V-5.4H-12.4Z','#6d4322',.5);
      k.cord('M-10 -18.4H10','#d8c08c',4.6);k.oval(-10,-18.4,1.5,2.2,'#f0e0b4',.4);k.oval(10,-18.4,1.5,2.2,'#f0e0b4',.4);
      k.pair(()=>k.paint('M12 0Q18 -1 18 4V9Q15 11 12 10Z','#8c5a2c'));
    },
    dressed:k=>{
      for(const [x,y,r] of [[-7,11,2.4],[-1,9.6,1.9],[5,12.2,2.5],[8.6,9.6,1.4],[-3,4,1.4],[3.4,2.2,1.5]])k.oval(x,y,r,r*.6,x%2?'#1c5429':'#5aa45c');
      k.pair(()=>k.cord('M3.4 -1V7','#7a4a22',1.3,.5));k.paint('M-6.9 6.2Q0 7.8 6.9 6.2V8Q0 9.4 -6.9 8Z','#7a4a22',.45);k.oval(0,7.6,1.4,1.2,gold,.4);
    },
    crown:k=>{
      k.pair(()=>{for(const [x,y] of [[10.8,-1],[11.6,3],[10.2,6.4]])k.oval(x,y,2.6,2.5,'#a4d6ac',.5)});
      k.paint('M-11.4 -6Q-11 -15.6 0 -15.8Q11 -15.6 11.4 -6Q0 -10 -11.4 -6Z','#27506a');k.paint('M-12.2 -5.2Q0 -11.4 12.2 -5.2L11.6 -3.6Q0 -8.8 -11.6 -3.6Z','#1b3a50',.6);
      k.oval(0,-11.4,2,2,gold,.45);
    },
    front:k=>k.hand(1,()=>[-.62,-.12,.38].forEach((a,i)=>k.at(1,-1,a,()=>{k.paint('M-2.6 -9.6H2.6V-1.4H-2.6Z',white,.65);k.paint('M0 -7.8L1.6 -5.5L0 -3.2L-1.6 -5.5Z',['#3b78d8',red,'#ef8f28'][i],0)})),.15)},
  // 驹草山如: lilac hair with a leaf-shaped ribbon, patterned jacket, long pipe
  sannyo:{hair:'#e29be8',shade:'#9a55a8',eye:'#b8324a',dress:'#d92c34',skirt:'#7d2b96',hem:'#f3d9ff',sleeve:'#f0862a',shoe:'#2c1b22',arms:[-.42,.5],
    behind:k=>{
      // Smoke from the bowl of the pipe
      for(let j=0;j<6;j++){const u=(j+k.t*1.1)%6/6;k.ctx.globalAlpha=.62*(1-u);k.oval(-20+3.2*Math.sin(u*7+1),-10-13*u,1.6+3.6*u,1.4+2.8*u,'#f2e8f8')}
      k.ctx.globalAlpha=1;
    },
    dressed:k=>{
      k.pair(()=>k.paint('M1.6 -.8H6L8.6 8.4L4 9Z','#f0862a',.6));
      for(const [x,y] of [[-5,2.4],[-5.8,6.4],[5,3],[6,6.8]])k.oval(x,y,.85,.85,'#ffd85a');
      k.paint('M-3.8 6.4H3.8V8.6H-3.8Z','#4d9a4c',.45);
    },
    crown:k=>{
      k.at(8.6,-8.4,.5,()=>{k.paint('M0 0Q2 -6.4 9 -6Q7.4 -.8 0 0Z','#ffd83a',.7);k.paint('M0 0Q6.6 -1.2 9 3.4Q3.4 4.6 0 0Z','#f2b91c',.7)});
      // A komakusa flower
      k.at(-8.8,-8,-.4,()=>k.pair(()=>k.paint('M0 3.4Q-.6 -.6 1.8 -2.4Q4.4 -4 4 -.8Q2.6 0 0 3.4Z','#ff8fc0',.6)));
    },
    front:k=>k.hand(-1,()=>{k.cord('M10.4 5.4L-6.6 -3.2','#5a3524',1.5);k.cord('M9.4 4.9L7 3.7M-3.8 -1.8L-6.8 -3.3',gold,1.6,0);k.paint('M-8.8 -6.4H-5L-5.8 -2.6H-8Z',gold,.6);k.oval(-6.9,-6.3,1.8,.6,'#ff7a32')})},
  // 玉造魅须丸: fair curls, white cap, swirling orange skirt fringed with magatama, two orbs
  misumaru:{hair:'#f3dfa8',shade:'#b99455',eye:'#c03a4a',dress:'#e2353f',skirt:'#f4a620',sleeve:white,shoe:'#b23a30',arms:[.05,.05],
    behind:k=>{for(let j=0;j<9;j++){const a=(j-4)*.29;k.at(13.8*Math.sin(a),8.6+7*Math.cos(a)-1.2*Math.abs(a),-a*1.1,()=>magatama(k,rainbow[j%6]),.85)}},
    dressed:k=>{
      k.paint('M-6 5Q-13.4 6 -13 11.4Q-11 15.6 0 15.6Q11 15.6 13 11.4Q13.4 6 6 5Z','#f4a620',.9);
      for(const [x,s] of [[-7.6,1],[7.6,-1]])k.at(x,10.4,0,()=>{k.ctx.scale(s,1);k.cord('M3.4 2.6Q-2.4 4.4 -2.8 .4Q-2.4 -3 .6 -2.4Q2.6 -1.2 .8 .4M-2 -2.6Q-1 -4 .8 -4','#1f9a98',1.15,0)});
      k.paint('M-3 6.4L0 7.6L3 6.4L3.8 12.6L1 10.4L-1 10.4L-3.8 12.6Z','#51358c',.55);
      k.pair(()=>{k.paint('M1.2 1.4Q2.2 -1 4.6 -1',"#e2353f",0)});
      [-3.6,-1.8,0,1.8,3.6].forEach((x,i)=>k.at(x,1.9-.13*x*x+1.2,0,()=>magatama(k,rainbow[(i+2)%6]),.5));
    },
    crown:k=>{
      k.pair(()=>{for(const [x,y,r] of [[11,.4,3],[11.6,5,2.8],[9.8,8.6,2.3]]){k.oval(x,y,r,r,'#f3dfa8',.5);k.oval(x,y,r*.45,r*.45,'#cfae6c')}k.oval(8.8,6.6,1.1,1.1,white,.4)});
      k.paint('M-9.2 -7Q-10.6 -10.6 -7 -10.8Q-6 -13.6 -2.9 -12.6Q0 -15.2 2.9 -12.6Q6 -13.6 7 -10.8Q10.6 -10.6 9.2 -7Q0 -11.4 -9.2 -7Z',white);
      k.oval(0,-11,1.5,1.4,'#f08ac0',.4);
      rainbow.slice(0,5).forEach((c,i)=>k.paint(`M${-8.2+3.3*i} ${[-6.6,-8.1,-8.7,-8.2,-7][i]}l3.2 ${[-1.4,-.6,.4,1.2,1.5][i]}v2.2l-3.2 ${[1.4,.6,-.4,-1.2,-1.5][i]}Z`,c,.3));
    },
    front:k=>k.pair(side=>k.at(16.6,-1.6+1.4*k.lift*side,side*k.t*1.3,()=>yinyang(k,4.1)))},
  // 饭纲丸龙: short black hair, tokin, black wings, blue tunic, tripod on her shoulder
  megumu:{hair:'#3c4468',shade:'#1b1e38',eye:'#c23a3a',dress:'#3f7fae',skirt:'#3f7fae',hem:'#1c2c50',shoe:'#1c1c2c',leg:'#2a2438',arms:[-.1,.5],
    behind:k=>{
      k.pair(side=>{k.ctx.rotate(-.1+.1*k.lift*side);
        k.paint('M4 1Q10 -13 24 -14Q23 -8 21 -6L25 -5Q22 0 19 1L21 4Q14 10 5 7Z','#1f1d30',.95,'#8f9ad8');
        k.paint('M9 0Q14 -7 20 -9L16 -3L20 -3L13 2L16 4L9 5Z','#44446a',0)});
      k.at(-3,-1,-.36,()=>{for(const [y,c] of [[-1.9,'#4d5470'],[1.9,'#4d5470'],[0,'#8990ab']] as const)k.cord(`M-22 ${y*1.35}L17 ${y*.5}`,c,1.7,.8);k.paint('M14 -3.2H20.5V3.2H14Z','#5b6078',.8);k.oval(20.8,0,1.4,2.1,'#cfd6ea',.4);k.pair(()=>k.cord('M3 -2V2','#cfd6ea',.9,0))});
    },
    dressed:k=>{
      k.paint('M-3.4 -.6L0 3L3.4 -.6Z',white,.5);k.paint('M-7 6.4Q0 8 7 6.4V7.8Q0 9.4 -7 7.8Z',gold,.4);
      for(const [x,y] of [[-7,11],[-2.6,10.4],[2.8,12.2],[7.6,10.6],[-3.6,4],[4,4.4]])k.at(x,y,0,()=>k.paint('M0 -1.5L.4 -.4L1.5 0L.4 .4L0 1.5L-.4 .4L-1.5 0L-.4 -.4Z','#fff6c0',0));
    },
    crown:k=>{k.paint('M-4.4 -9.4L-3.6 -14.6L0 -17L3.6 -14.6L4.4 -9.4Q0 -11 -4.4 -9.4Z','#23232f',.9,'#c2c8ea');k.paint('M-3.6 -10.6L0 -15.6L3.6 -10.6Z',red,.3);
      k.pair(()=>{k.cord('M4.2 -10Q9.8 -8 11 -2.6',white,.8,.5);k.oval(11.3,-1.4,1.7,1.7,white,.5)})},
    front:k=>k.pair(()=>k.oval(4.7,14.4,2.1,1.9,white,.5))},
  // 天弓千亦: violet hair, dress sewn from patches, blue cloak lined with sky, a rainbow behind
  chimata:{hair:'#7a68d8',shade:'#3d2f8c',eye:'#5b45c4',dress:white,skirt:'#4a2fae',sleeve:'#ffab2e',shoe:'#a43bc0',leg:'#b04acc',arms:[-.36,-.36],
    behind:k=>{
      rainbow.forEach((c,i)=>{k.ctx.strokeStyle=c;k.ctx.lineWidth=1.75;k.ctx.beginPath();k.ctx.arc(0,8.4,26-1.7*i,tau*.545,tau*.955);k.ctx.stroke()});
      k.ctx.save();k.ctx.rotate(.03*k.wave);
      k.paint('M-4 -2Q-19 -6 -21 1Q-17 7 -18 15Q-13 12 -10 16Q-4 12 0 15Q4 12 10 16Q13 12 18 15Q17 7 21 1Q19 -6 4 -2Z','#4a7ae0',1);
      k.pair(side=>{
        [['M7 1L13 -1.4L15 4L9 6Z',0],['M13 -1.4L19.4 -.4L16.6 5L15 4Z',2],['M9 6L15 4L16 9.6L10.4 10.6Z',3],['M10.4 10.6L16 9.6L16.6 13.6L11.4 14.4Z',1]].forEach(([d,c])=>k.paint(d as string,rainbow[((c as number)+(side<0?2:0))%6],.45,'#ffffffb0'));
      });
      k.ctx.restore();
    },
    dressed:k=>{
      k.paint('M-6.6 4.4L-1 5L-.6 8.8L-7.6 8Z','#36bd5e',.4);k.paint('M-1 5L6.6 4.4L7.6 8L-.6 8.8Z','#35aee8',.4);
      k.paint('M-7.6 8L-2.4 8.8L-3.6 14L-12.2 12.4Z','#8138d2',.4);k.paint('M-2.4 8.8L3 8.8L4 14L-3.6 14Z','#3b52cf',.4);k.paint('M3 8.8L7.6 8L12.2 12.4L4 14Z','#e23b9c',.4);
      for(const [x,y] of [[-1,5],[-2.4,8.8],[3,8.8]])k.oval(x,y,.75,.75,gold,.3);
      k.paint('M-4.6 -.8Q0 3 4.6 -.8L5.2 2.4Q0 5.4 -5.2 2.4Z',white,.55);
    },
    crown:k=>rainbow.forEach((c,i)=>{const at=(q:number,r:number)=>`${(r*Math.cos(q)).toFixed(2)} ${(-1.4+.86*r*Math.sin(q)).toFixed(2)}`,a=tau*(.575+.0583*i),b=a+tau*.0583;k.paint(`M${at(a,11.6)}L${at(b,11.6)}L${at(b,8.9)}L${at(a,8.9)}Z`,c,.35)})},
  // 菅牧典: sandy hair, fox ears and tail, narrowed eyes, white dress with green ribbon, a glass tube
  tsukasa:{hair:'#ebc188',shade:'#b07f45',eye:'#c0862a',dress:white,skirt:white,hem:'#dfeee6',shoe:'#7a5030',squint:true,arms:[.5,-.42],
    behind:k=>k.at(-3,8,-.08+.12*k.wave,()=>{k.paint('M2 3Q-9 9 -17 3Q-26 -5 -19 -17Q-19 -8 -13 -7Q-5 -5 3 -1Z','#ecc48e',1);k.paint('M-21.6 -7Q-22.4 -13 -19 -17Q-19 -8 -14 -7L-16 -4L-17.6 -6.4L-19 -3.6Z',white,.4)}),
    ears:k=>k.pair(()=>ear(k,'#ebc188',white,1.4)),
    dressed:k=>{k.pair(()=>k.paint('M0 1.6L4 -.4L4.4 3.6Z','#2f9a68',.5));k.paint('M-.8 2L-2.2 7L0 5.4L2.2 7L.8 2Z','#2f9a68',.5);k.cord('M-9.6 10.4Q0 13.6 9.6 10.4','#2f9a68',.8,0)},
    front:k=>k.hand(1,()=>{
      k.ctx.globalAlpha=.94;k.paint('M-1.9 -13H1.9V2.6A1.9 1.9 0 0 1 -1.9 2.6Z','#e8fbffd8',.75);k.ctx.globalAlpha=1;
      k.paint('M-1.3 -6.6H1.3V2.6A1.3 1.3 0 0 1 -1.3 2.6Z','#6fe0b0',0);k.cord('M-2.7 -13.2H2.7',white,1.1,.8);
      // The pipe fox looks out of the tube
      k.paint('M-1.7 -7.6L-2 -11.4L-.5 -10H.5L2 -11.4L1.7 -7.6Q0 -5.6 -1.7 -7.6Z',white,.4);k.oval(-.6,-8.6,.28,.4,ink);k.oval(.6,-8.6,.28,.4,ink);
    },.26)},
  // 姬虫百百世: long slate hair, dark dress with green curls, orange bands, pickaxe and shovel
  momoyo:{hair:'#8fa6bd',shade:'#4c6280',eye:'#2d5140',dress:'#1f2b27',skirt:'#1f2b27',hem:'#2f8f5a',sleeve:'#1f2b27',shoe:'#c0632a',arms:[.34,-.72],long:true,
    behind:k=>{
      k.at(2,4,-.5,()=>{k.cord('M-22 0H15','#8d7f78',1.8);k.paint('M-23.4 -13Q-15 -6 -16.4 1Q-15.6 7 -21 13Q-23 5 -21.6 0Q-24 -6 -23.4 -13Z','#d9e23a',.9);k.paint('M-22.2 -9.6Q-18 -5 -18.6 0Q-20.6 -4 -22.2 -9.6Z','#f8ffa0',0)});
    },
    dressed:k=>{
      k.pair(()=>{k.paint('M6 6.4L12.4 5L13 10.4L7 9.4Z','#ef8a2c',.6);for(const [x,y] of [[3.4,11.2],[8.6,11.6]])k.at(x,y,.4,()=>k.cord('M1.4 .8A1.5 1.5 0 1 1 .6 -1.2','#f0e23c',.8,0))});
      k.paint('M-7 5.8Q0 7.4 7 5.8V8Q0 9.6 -7 8Z','#ef8a2c',.5);k.cord('M-2.8 1.4A1.6 1.6 0 1 1 -1.2 3M2 2A1.4 1.4 0 1 0 3.6 3.4','#f0e23c',.8,0);
      k.pair(()=>k.cord('M2.9 12.8H6M2.9 14.4H6','#c0632a',.9,0));
    },
    crown:k=>{
      k.paint('M-3 -10Q-4 -17 3 -18.6Q0 -15 3.4 -11Z','#8fa6bd',.8);
      k.pair(()=>{for(let j=0;j<4;j++)k.at(6.4+1.7*j,-9.4+2.1*j,.5+.24*j+.05*k.wave,()=>k.cord('M0 0Q2.2 -3.4 5.6 -3.2','#c4342e',1,.7))});
    },
    front:k=>{
      k.hand(1,()=>{
        k.cord('M0 9V-6','#a89c94',1.5);k.cord('M-2.9 -10.6H2.9L0 -5.8Z','#e6d532',1.2);
        k.paint('M-3.6 9H3.6V13Q2.6 17.4 0 18.8Q-2.6 17.4 -3.6 13Z','#cfd6dc',.8);k.cord('M0 10V15','#8d979f',.7,0);
      },.42);
      k.pair(side=>k.hand(side,()=>k.oval(0,0,2.1,1.95,skin,.5)));
    }},
};
export function marketFigure(ctx:Pen,owner:string,t:number,poster:boolean){doll(ctx,cast[owner],t,poster)}

import {Barrage,rad,type Step} from '../../../th10/shots.ts';
import {cs,sn,tau,type Ink} from '../field.ts';
import type {Table} from './index.ts';

// No. 222. Yukari sits still. Familiars run round her in pairs, half a turn
// apart, `step` degrees to the slot. In slot k each of them shoots at her with
// the aim drawn aside by lean[0] + lean[1] k degrees. The bullet runs far[0] +
// far[1] k at an even speed, so each stops a little deeper than the one before.
// There it waits for the end of the wave, then flies on along the same line.
// Of every `of` slots the first `on` shoot. The familiar also drops a slow
// bullet outward in every slot, a few frames before the shot.
type Row={
  id:[number,number],               // sprites of the two familiars
  R:number,a:number,step:number,    // circle, bearing at slot 0, turn per slot
  lean:[number,number],
  far:[number,number],v:number,     // distance and speed of the way in
  at:number,slot:number,            // frame of slot 0, frames per slot
  from?:number,to:number,on?:number,of?:number,
  go:number,wait?:number,           // release frame, and extra per slot
  gain:number,top:number,           // rate and top speed of the way out
  trail?:number[],                  // aims of the slow bullets, degrees off the outward line
  ring?:number,lead?:number,        // their circle, if not R, and head start
};
const pink=664,blue=661,red=670,violet=674,navy=671;
const waves:Row[]=[
  // Scales: six of ten, then fifteen of twenty-two
  {id:[pink,blue],R:98.5,a:53.8,step:5.99,lean:[1.1,.1633],far:[5.8,1.2255],v:2.5,at:84.8,slot:2,from:-9,to:126,on:6,of:10,go:334,wait:.529,gain:.065,top:2,trail:[-10,8]},
  {id:[pink,blue],R:92.5,a:58.7,step:-2.984,lean:[31.6,-.4702],far:[1.3,.4998],v:2,at:467.4,slot:1.5,to:169,on:15,of:22,go:744.6,wait:.255,gain:.066,top:3,trail:[-1],ring:82},
  // Two pairs against each other, three of nine
  {id:[pink,blue],R:100,a:.3,step:4.474,lean:[1.4,.1204],far:[9.6,.528],v:2,at:886,slot:1.5,to:155,on:3,of:9,go:1172,wait:.2,gain:.074,top:2,trail:[-4],ring:86,lead:2},
  {id:[pink,blue],R:108.9,a:60,step:-2.998,lean:[.2,-.1537],far:[1.9,.5592],v:2,at:880,slot:1.5,to:155,on:3,of:9,go:1166,wait:.27,gain:.074,top:2,trail:[-4],ring:102},
  // Three pairs, three of eleven
  {id:[pink,blue],R:96.3,a:0,step:4.5,lean:[-45.9,.6011],far:[5.2,.5487],v:2,at:1351,slot:1.5,to:165,on:3,of:11,go:1615,wait:.29,gain:.037,top:1.7,trail:[-4],ring:86,lead:3},
  {id:[pink,blue],R:108.8,a:-55.5,step:2.931,lean:[-41.5,.5394],far:[1.2,.5544],v:2,at:1334,slot:1.5,to:165,on:3,of:11,go:1599,wait:.27,gain:.037,top:1.7,trail:[-4],ring:102},
  {id:[pink,blue],R:102,a:-37.3,step:-5.362,lean:[46.4,-.6067],far:[2.2,.5547],v:2,at:1343,slot:1.5,to:143,on:3,of:11,go:1606,wait:.28,gain:.037,top:1.7,trail:[-4],ring:92},
  // Every slot twice, at two speeds
  {id:[pink,blue],R:98.5,a:-35,step:-3.71,lean:[-3.3,-.2754],far:[-7.9,1.0468],v:2,at:1806,slot:1,to:217,go:2065,gain:.054,top:2.4,trail:[-5]},
  {id:[pink,blue],R:98.5,a:-37.6,step:-3.65,lean:[-2.8,-.27],far:[-8.5,.755],v:1.5,at:1807.5,slot:1,to:217,go:2065,gain:.054,top:2.4},
  // Square charms the same way, a third pair turns against them
  {id:[red,violet],R:98.5,a:128,step:3.62,lean:[-3.6,.284],far:[-4.9,1.2393],v:2.5,at:2248,slot:1,to:217,go:2490,gain:.082,top:2,trail:[-4]},
  {id:[red,violet],R:98.5,a:127.9,step:3.576,lean:[-.3,.277],far:[.3,1.9989],v:4,at:2248,slot:1,to:217,go:2490,gain:.082,top:2},
  {id:[navy,navy],R:99.6,a:53.5,step:-5.458,lean:[4,.297],far:[-5.7,.5335],v:2,at:2246,slot:1.5,to:176,on:3,of:11,go:2500,wait:.39,gain:.07,top:3,trail:[-4]},
  {id:[red,violet],R:98.6,a:128.9,step:3.3675,lean:[.4,.1917],far:[8.2,2.8191],v:6,at:2607,slot:1,to:225,go:2853,gain:.075,top:3.2,trail:[-4]},
  {id:[navy,navy],R:98.7,a:143.6,step:-5.403,lean:[3.6,.1015],far:[-6.7,.532],v:2,at:2610,slot:1.5,to:174,on:5,of:13,go:2865,wait:.32,gain:.083,top:3.7,trail:[-5]},
  // Straight at her, first without a gap
  {id:[red,violet],R:98.5,a:130,step:3.602,lean:[-3.5,0],far:[4.3,1.2411],v:5,at:2955,slot:1,to:136,go:3097,wait:.24,gain:.083,top:3,trail:[-6]},
  {id:[red,violet],R:98.5,a:129.9,step:3.607,lean:[-3.5,0],far:[-.4,.8528],v:3.5,at:2955,slot:1,to:136,go:3097,wait:.24,gain:.083,top:3},
  {id:[red,violet],R:98.5,a:129.6,step:3.607,lean:[-.6,0],far:[4.2,1.2677],v:5,at:3200.5,slot:1,to:136,on:31,of:34,go:3342,wait:.25,gain:.037,top:1.7,trail:[-6]},
  {id:[red,violet],R:98.5,a:129.6,step:3.607,lean:[-.6,0],far:[-2.9,.766],v:3,at:3200.5,slot:1,to:136,on:31,of:34,go:3342,wait:.25,gain:.037,top:1.7},
];
/** The game's own 16-bit generator, drawn twice for one number in 0–1 */
function die(seed:number){
  const next=()=>{const t=(seed^0x9630)-0x6553&0xffff;return seed=((t&0xc000)>>14)+t*4&0xffff};
  return Object.assign(()=>(next()*65536+next())/4294967296,{skip(n:number){while(n--)next()}});
}
function dream(end:number){
  const b=new Barrage(end,40),X=96,Y=112;
  for(const w of waves)for(let k=w.from??0;k<w.to;k++)for(const side of [0,180]){
    const a=(w.a+w.step*k+side)*rad,t=w.at+w.slot*k,id=w.id[side?1:0],of=w.of??1;
    for(const off of w.trail??[]){
      const r=w.ring??w.R;
      b.fire(t-(w.lead??7),X+r*cs(a),Y+r*sn(a),a+off*rad,id,.5,1,2);
    }
    if(((k<0?k-1:k)%of+of)%of>=(w.on??1))continue;
    const far=Math.max(.1,w.far[0]+w.far[1]*k),d=far/w.v,out:Step[]=[{v:0,a:w.gain,d:w.top/w.gain},{v:w.top}];
    b.fire(t,X+w.R*cs(a),Y+w.R*sn(a),a+(w.lean[0]+w.lean[1]*k)*rad+tau/2,id,
      [{v:w.v,d},{v:0,d:Math.max(1,w.go+(w.wait??0)*k-t-d)},...out],1,2);
  }
  // The last wave fills the whole field, 24 charms every other frame at places
  // drawn by the generator. Two seconds later they begin to creep to the centre.
  const r=die(13311);
  for(let j=0;j<30;j++){
    const t=3523+2*j;
    for(let i=0;i<24;i++){
      const x=192*r(),y=224*r(),a=Math.atan2(Y-y,X-x);
      b.fire(t,x,y,a,690,0,1,2,8);
      b.fire(t+7,x,y,a,red,[{v:0,d:113},{v:.1}],1,3);
    }
    r.skip(j?104:134);
  }
  return {visit:b.visit.bind(b),boss:()=>({x:X,y:Y})};
}

// No. 206. Wriggle keeps to one spot. From frame 136 on a ring of 24 leaves
// her every two and a half frames, thirteen of one colour bending one way and
// thirteen of the other bending back. Every 151 frames six arms of 48 dots are
// spun out as well: a dot runs out along its bearing, slides sideways to its
// place on a wide circle, waits, and there turns into a butterfly. Every third
// dot takes the same colour, course and speed, so an arm opens into three wings,
// and as the arms alternate in turn the yellow and the cyan wing change places.
const wings:[number,number,number][]=[[685,-60,2.8],[683,0,1.9],[682,60,2]];
/** The original runs slow for a moment here and there: frames lost up to f */
const drag=[[187,191,.125],[226,296,.3429],[347,351,.125],[356,412,.3393],[442,448,-.1667]];
const pace=(f:number)=>drag.reduce((u,[s,e,k])=>u-k*Math.max(0,Math.min(f,e)-s),f);
function storm(end:number){
  const b=new Barrage(pace(end)),X=96,Y=64;
  // Small offsets of the rings, in degrees
  const skew=[-1.6,-2,-4.9,-5.4,-.8,-1.2,5.3,4.9,-.3,-.7];
  for(let k=0;136.5+2.5*k<end;k++){
    const n=Math.floor(k/13),bend=(n%2?-1:1)*1.6*rad;
    const steps:Step[]=[{v:4.5,d:1}];
    for(let i=0;i<24;i++)steps.push({v:4.5,d:2,turn:bend});
    steps.push({v:4.5});
    b.ring(136.5+2.5*k,X,Y,24,skew[n%10]*rad,n%2?681:680,steps);
  }
  for(let w=0;151*w<end;w++){
    const way=w%2?-1:1,base=[0,52,-3.2,53][w%4];
    b.fire(151*w-4,X,Y,0,86,0,.95,6,60);
    let a=42;
    for(let j=0;j<48;j++){
      const t=151*w+j*7/6,R=93.1-.25*j,off=way*21.9*rad;
      const near=16.5-.055*j,run=R*cs(off),side=R*Math.abs(sn(off));
      const v=(run-near)/32;
      for(let i=0;i<6;i++){
        const h=(base+way*a+60*i)*rad,cut=way*tau/4;
        b.fire(t,X+near*cs(h),Y+near*sn(h),h,686,
          [{v,d:23.5},{v,a:-v/17,d:17},{v:side/15,a:-side/450,d:30,turn:cut},{v:0}],1,3,81);
        const [id,open,speed]=wings[j%3],q=h+off;
        b.fire(t+81,X+R*cs(q),Y+R*sn(q),q+(way*68+open)*rad,id,speed,1,4);
      }
      a+=j<26?2.2+.073*j:3.97-.072*(j-26);
    }
  }
  return {visit:(f:number,ink:Ink)=>b.visit(pace(f),ink),boss:()=>({x:X,y:Y})};
}
export const barrier:Table=[[[222],(_no,_d,end)=>dream(end)],[[206],(_no,_d,end)=>storm(end)]];

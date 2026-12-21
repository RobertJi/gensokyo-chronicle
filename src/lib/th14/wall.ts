import {type Ink,dot,clip,rad,ease} from '../th12/field.ts';

// Sparse turns of the baited orb in source time. A colour change is a
// state change, never the death and respawn of a projectile.
type Turn=[number,number,number];
type Pursuit=[number,number[],Turn[]];
const turns:Pursuit[][]=[
  [
    [63,[110,433],[[151,96,127],[165,96,134],[194,85,163],[211,70,173],[228,56,171],[245,50,161],[262,56,149],[280,72,142],[307,105,147],[330,127,171],[349,136,197],[365,130,204],[384,114,206],[414,109,179],[434,135,197],[463,135,197],[505,44,265]]],
    [62,[187,438],[[232,80,124],[246,82,132],[263,92,149],[282,100,177],[310,100,201],[331,96,204],[351,88,192],[369,82,168],[390,91,141],[415,117,125],[437,132,121],[472,132,121],[527,-38,222]]],
    [78,[285,439],[[334,96,142],[352,89,152],[376,83,180],[398,101,195],[419,112,175],[441,96,125],[472,96,125],[530,-48,230]]],
    [78,[365,450],[[409,116,139],[425,106,142],[453,76,166],[484,21,217],[514,-48,281]]],
    [60,[423,449],[[468,96,124],[507,74,179],[556,133,278]]]
  ],
  [
    [80,[164],[[207,96,144],[223,91,147],[246,66,154],[267,40,169],[294,-4,202],[322,-55,238]]],
    [59,[227,262,304,409],[[352,71,117],[370,77,125],[391,99,143],[411,107,148],[438,107,148],[497,230,282]]],
    [59,[306,420],[[352,96,123],[375,99,139],[402,119,165],[426,159,195],[454,224,226]]],
    [61,[387,419],[[459,121,119],[496,126,177],[548,112,278]]],
    [60,[461],[[506,96,124],[539,107,169],[600,47,276]]]
  ],
  [53,53,55,61,53,56].map((r,i):Pursuit=>[r,
    [90,104,149,176,225,254,285,327,358,391,412,445,475,516].filter(t=>t>=[90,149,225,285,358,412][i]),
    i===2?[[388,96,119],[411,96,125],[432,93,138],[449,82,153],[488,32,212],[523,-41,277]]:[]]),
  [23,23,23,34,26,34,31].map((r,i):Pursuit=>[r,
    [72,104,134,152,192,222,249,273,298,336,353,379,412,443,461,503].filter(t=>t>=[72,134,192,249,298,353,412][i]),[]])
];

export function launch(no:number,d:Uint16Array,i:number){
  const last=d.length/2-2;
  if(i<=last)return {h:d[2+i*2]/50,angle:d[3+i*2]/500-45};
  const extra=i-last;
  const interval=[76,74,60,51][no-101];
  return {h:d[d.length-2]/50+extra*(interval-extra+1),angle:Math.sin(i*Math.PI/2)*[15,25,25,27.5][no-101]};
}
function anchor(no:number,d:Uint16Array,i:number){
  const {h,angle}=launch(no,d,i);
  const target=turns[no-101][i],r=target?.[0]??(61+9*Math.cos(2*i));
  const when=h+r*1e4/d[0];
  return {when,r,angle,changes:target?.[1],track:target?.[2]};
}
export function redness(no:number,d:Uint16Array,key:number,f:number){
  if(key%256!==204)return 0;
  const {when,changes}=anchor(no,d,Math.floor(key/256));
  let red=0;
  for(const change of changes??[when+d[1],when+d[1]+79]){
    red+=(red>.5?-1:1)*ease((f+d[1]-change+2.5)/5);
    if(f+d[1]<change+2.5)break;
  }
  return clip(red);
}

function hinge(t:number){
  return t<=-3?0:t>=3?t:(t+3)**2/12;
}

function pursuit(no:number,d:Uint16Array,i:number,f:number,ink:Ink){
  const {when,r,angle,track}=anchor(no,d,i);
  const a=(90+angle)*rad;
  const k=i*256+204;
  const x0=96+r*Math.cos(a),y0=64+r*Math.sin(a);
  const speed=d[0]/1e4;
  const t=f-when;
  let x=x0-hinge(-t)*Math.cos(a)*speed,y=y0-hinge(-t)*Math.sin(a)*speed;
  let u=speed*Math.cos(a)*clip((3-t)/6),v=speed*Math.sin(a)*clip((3-t)/6);
  let last=when,px=x0,py=y0;
  function turn(h:number,bx:number,by:number){
    if(h<=last)return;
    const dx=(bx-px)/(h-last),dy=(by-py)/(h-last);
    const age=hinge(f-last)-hinge(f-h);
    const change=clip((f-last+3)/6)-clip((f-h+3)/6);
    x+=dx*age;y+=dy*age;u+=dx*change;v+=dy*change;
    last=h;px=bx;py=by;
  }
  if(track?.length){
    for(const [h,bx,by]of track)turn(h-d[1],bx,by);
  }else{
    const pause=track?Math.max(when+36,(no===103?517:503)-d[1]):when+39;
    turn(pause,x0,y0);
    const offset=47*Math.sin(1.75*i);
    turn(pause+25,96+offset*.45,y0+16);
    turn(pause+53,96+offset,Math.max(160,y0+58));
    turn(pause+109,96+offset*2,278);
  }
  dot(ink,241,k,x,y,u,v,clip((t+r/speed)/5));
}

export function wall(no:number,f:number,ink:Ink,d:Uint16Array){
  for(let i=0;i<21;i++){
    const {h,angle}=launch(no,d,i);
    const age=f-h;
    if(age<=0)break;
    const speed=d[0]/1e4,r=age*speed;
    const key=i*256,alpha=clip(age/6);
    if(r<222){
      for(let side=0;side<4;side++){
        const start=angle+90*side;
        if(r<190){
          for(let j=0;j<48;j++){
            const a=(start+360*(2.5+j)/208)*rad;
            const c=Math.cos(a),s=Math.sin(a);
            dot(ink,240,key+1+48*side+j,96+r*c,64+r*s,speed*c,speed*s,alpha);
          }
        }
        if(side!==1){
          const c=Math.cos(start*rad),s=Math.sin(start*rad);
          dot(ink,241,key+203+side,96+r*c,64+r*s,speed*c,speed*s,alpha);
        }
      }
    }
    pursuit(no,d,i,f,ink);
  }
}

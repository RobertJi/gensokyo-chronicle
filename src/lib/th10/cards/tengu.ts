import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,roam,route,swell,toward,type Card,type Step} from '../shots.ts';

// 岐符. One volley of six nested arcs, open towards the player. On Easy and
// Normal every sphere halts at a crossroads and drops. Above that the outer
// arcs first rebound from the walls and come to rest where their paths cross.
export function crossroads(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*3),hard=no>=45;
  const [start,n,base,add]=[[45,12,.46,.745],[43,33,.5,.745],[50,36,1.02,1.01],[51.3,48,1,.975]][no-43];
  const boss=()=>({x:96,y:64});
  for(let t=start;t<end;t+=150){
    const aim=toward(boss(),lane(t));
    for(let k=0;k<6;k++)for(let j=0;j<n;j++){
      const a=aim+(22.5+315*j/(n-1))*rad,v=base+add*k;
      const fall:Step[]=[{v:0,face:(90+r.span(-16,16))*rad,a:.0185,d:r.span(62,96)},{v:0,keep:true}];
      if(!hard){
        const late=t+45,x=96+v*45*cs(a),y=64+v*45*sn(a);
        // Two sprites hand over so the shell can change colour at the halt.
        const first=b.fire(t,96,64,a,6,v,1,3,45);
        if(first.e>=late-1&&x>-10&&x<202&&y>-10&&y<234)b.fire(late,x,y,a,1,fall,1,0);
        continue;
      }
      // Find the first wall. The lower edge lets everything through.
      const u=cs(a),w=sn(a);
      const side=u>0?(192-96)/u:u<0?-96/u:1e9,top=w<0?-64/w:1e9,d=Math.min(side,top),hit=d/v;
      if(64+d*w>224||hit>72){b.fire(t,96,64,a,6,v);continue}
      b.fire(t,96,64,a,6,v,1,3,hit);
      const back=side<top?tau/2-a:-a,rest=Math.max(12,Math.min(30,96-hit+r.span(-3,3)));
      const x=96+d*u,y=64+d*w,at=t+hit;
      const turned=b.fire(at,x,y,back,6,[{v,a:-v/rest,d:rest},...fall],1,0,rest);
      const l=turned.legs[1];
      b.fire(at+rest,l.x,l.y,back,4,fall,1,0);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 風神. Pairs leave on mirrored curves, turn once full circle within two
// seconds while slowing down, and then run on straight.
export function foliage(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no),ways=no===47?10:16,last=no===50?2.5:1.5;
  const bend=(side:number,loose:number):Step[]=>[...Array.from({length:30},(_,i)=>({
    v:6-(6-last)*(i+.5)/30,d:2,turn:side*(i?12:6)*rad})),{v:last*(1+.05*loose),turn:side*6*rad+loose*.045}];
  for(let k=0;51+120*k<end;k++){
    const start=(k?r()*36:[7,0,11.25,2.5][no-47])*rad;
    for(let s=0;s<57;s+=2){
      const t=51+120*k+s,id=no<=48?13:no===49?12:s/2%2?17:13;
      for(const side of [1,-1])for(let j=0;j<ways;j++)b.fire(t,96,64,start+j*tau/ways,id,bend(side,r.span(-1,1)),1,2);
    }
    b.span(49+120*k,109+120*k,(age,ink)=>ink(no<=48?87:no===49?88:82,96,64,0,0,.8*clip(age/6)*clip((60-age)/6),1.1));
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:64})};
}

// 「幻想風靡」 and 「無双風神」. Aya crosses the field too fast to be hit. Leaves
// torn loose on her way whirl up before falling, ever more often towards the end.
export function gale(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*23);
  const [count,g,lift,top]=[[48,.05,40,1.4],[52,.062,36,1.7],[60,.084,30,2.05]][no-51];
  type Dash={t:number,d:number,x:number,y:number,u:number,v:number};
  const runs:Dash[]=[];
  let side=no===53?1:-1,y=80;
  for(let t=58;t<end-8;){
    // About one crossing a second at first, five at the end.
    const late=clip((t-190)/300),d=9-5*late,to=r.span(14,100);
    runs.push({t,d,x:side>0?-34:226,y,u:side*260,v:to-y});
    y=r()<.4+.4*late?r.span(14,104):to;
    if(r()<.86)side=-side;
    t+=25-18.5*Math.sqrt(late);
  }
  for(const run of runs){
    const n=Math.round(count*(1-.3*clip((run.t-190)/300)));
    for(let i=0;i<n;i++){
      const s=(i+r())/n,x=run.x+run.u*s,h=run.y+run.v*s,a=r()*tau,v=r.span(.1,1.25);
      if(x<-6||x>198)continue;
      const fall=top*r.span(.86,1.16),need=(fall-v*sn(a))/g;
      b.fire(run.t+run.d*s,x+r.span(-6,6),h+r.span(-13,13),a,13,[{v,g:[(-.75*v*cs(a)+r.span(-.3,.3))/lift,g],d:need},{v:0,keep:true}]);
    }
    // Her slipstream becomes a streak of light once she is at full speed.
    if(run.t>232)b.span(run.t,run.t+19,(age,ink)=>{
      const head=clip(age/run.d),w=clip((19-age)/9);
      ink(145,run.x,run.y,run.u*head,run.v*head,w,1.5*w);
    });
  }
  const boss=(f:number)=>{
    let i=0;
    while(i<runs.length-1&&runs[i+1].t<=f)i++;
    const q=runs[i],s=(f-q.t)/q.d;
    if(f<q.t)return {x:96+(q.x-96)*clip((f-40)/18),y:64+(q.y-64)*clip((f-40)/18)};
    return s>1?{x:q.x+q.u*1.3,y:q.y+q.v}:{x:q.x+q.u*s,y:q.y+q.v*s};
  };
  return {visit:b.visit.bind(b),boss};
}

// 塞符. Twin shots go out in fixed directions and drift a little further apart
// with every ring. Slow plain rings cross them once in a while.
export function procession(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*29);
  const [ways,v,gap,part,start]=[[8,2,10.95,2.5,52.5],[16,2,6.5,1.42,52],[16,3,5.5,1.36,49],[16,4,4.5,1.34,53]][no-54];
  const id=no<=55?11:no===56?21:25;
  for(let k=0;start+k*gap<end;k++)for(const s of [1,-1])
    b.ring(start+k*gap,96,64,ways,(180/ways+s*part*(k+1))*rad,id,v);
  let step=no===57?40:58.7;
  for(let t=no===56?49:52.5,k=0;t<end;k++){
    const n=[32,48,48,64][no-54],phase=k?r()*360/n:0;
    b.ring(t,96,64,n,phase*rad,no===57?15:123,no===57?[{v:1.9,a:.012,d:40},{v:2.4}]:1);
    t+=step;
    if(no===57)step=Math.max(30,step-2.4);
  }
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:64})};
}

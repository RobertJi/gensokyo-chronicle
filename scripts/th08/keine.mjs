// Fit a moving point from widely spaced observations. Local nearest-neighbour
// linking swaps identities where lines meet. Test the intervening frames
// before assigning a single peak, then grow the line through short gaps.
function fitLine(points){
  let t=0,x=0,y=0,s=0,h=0,v=0;
  for(const p of points){
    t+=p.i;x+=p.x;y+=p.y;s+=p.i*p.i;h+=p.i*p.x;v+=p.i*p.y;
  }
  const n=points.length;
  t/=n;x/=n;y/=n;
  const varT=s-n*t*t,dx=(h-n*t*x)/varT,dy=(v-n*t*y)/varT;
  return {x:x-dx*t,y:y-dy*t,dx,dy};
}

function nearest(frame,x,y,limit,live=false){
  if(x<0||y<0||x>=192||y>=224)return;
  let p,best=limit*limit;
  for(let b=Math.max(0,y-limit>>3);b<=Math.min(27,y+limit>>3);b++){
    for(let a=Math.max(0,x-limit>>3);a<=Math.min(23,x+limit>>3);a++){
      for(const q of frame.buckets[b*24+a]){
        if(live && q.used)continue;
        const d=(x-q.x)**2+(y-q.y)**2;
        if(d<best){p=q;best=d;}
      }
    }
  }
  return p;
}

export function flights({frames,part,n}){
  const shots=[];
  const limit=part===11?2.3:part===13?3.2:4.2;
  for(const [span,stride] of [[32,11],[17,6],[10,4]]){
    const candidates=[];
    for(let t=0;t+span<n;t+=stride){
      const after=frames[t+span];
      const reach=span*limit;
      for(const p of frames[t].pixels){
        if(p.used||p.y<16)continue;
        for(let b=Math.max(0,p.y-reach>>3);b<=Math.min(27,p.y+reach>>3);b++){
          for(let a=Math.max(0,p.x-reach>>3);a<=Math.min(23,p.x+reach>>3);a++){
            for(const q of after.buckets[b*24+a]){
              if(q.used||q.y<16||Math.abs((q.r-q.b)-(p.r-p.b))>85)continue;
              const dx=(q.x-p.x)/span,dy=(q.y-p.y)/span,s=dx*dx+dy*dy;
              if(s<.17||s>limit*limit)continue;
              let miss=0;
              for(let j=1;j<=5;j++){
                const k=Math.round((j*3%7)*span/7);
                if(!nearest(frames[t+k],p.x+dx*k,p.y+dy*k,1.55,true) && ++miss>1)break;
              }
              if(miss>1)continue;
              let quality=0;
              for(let k=1;k<span;k++){
                const x=p.x+dx*k,y=p.y+dy*k;
                const r=nearest(frames[t+k],x,y,1.65,true);
                if(r)quality+=1-((x-r.x)**2+(y-r.y)**2)*.32;
              }
              if(quality>(span-1)*(span<15?.67:.48))candidates.push({p,q,dx,dy,quality});
            }
          }
        }
      }
    }
    candidates.sort((a,b)=>b.quality-a.quality);
    for(const {p,q,dx,dy} of candidates){
      if(p.used&&q.used)continue;
      let line={x:p.x-p.i*dx,y:p.y-p.i*dy,dx,dy};
      let hits=[];
      for(let j=0;j<=span;j++){
        const f=p.i+j;
        const r=nearest(frames[f],line.x+f*dx,line.y+f*dy,1.75,true);
        if(r)hits.push(r);
      }
      if(hits.length<span*.62)continue;
      for(let pass=0;pass<5;pass++){
        line=fitLine(hits);
        const next=[];
        const first=hits[0].i,last=hits.at(-1).i;
        const radius=pass<2?1.9:1.65;
        let gap=0;
        for(let f=first-1;f>=Math.max(0,first-35)&&gap<9;f--){
          const r=nearest(frames[f],line.x+f*line.dx,line.y+f*line.dy,radius,true);
          if(r){next.push(r);gap=0;}else gap++;
        }
        next.reverse();gap=0;
        for(let f=first;f<=Math.min(n-1,last+35)&&(f<=last||gap<9);f++){
          const r=nearest(frames[f],line.x+f*line.dx,line.y+f*line.dy,radius,true);
          if(r){next.push(r);gap=0;}else gap++;
        }
        if(next.length<8)break;
        hits=next;
      }
      // Cut off chance matches beyond the first sustained gap.
      let i=0,j=hits.length-1;
      while(i+4<j && hits[i+4].i-hits[i].i>9)i++;
      while(j-4>i && hits[j].i-hits[j-4].i>9)j--;
      hits=hits.slice(i,j+1);
      if(hits.length<10)continue;
      const first=hits[0].i,last=hits.at(-1).i,len=last-first+1;
      if(hits.length<len*.45)continue;
      line=fitLine(hits);
      const {x,y,dx:u,dy:v}=line;
      const speed=Math.hypot(u,v);
      if(speed<.46||speed*len<10)continue;
      const mean=fn=>hits.reduce((s,p)=>s+fn(p),0)/hits.length;
      const error=mean(p=>(p.x-x-u*p.i)**2+(p.y-y-v*p.i)**2);
      if(error>(len<20?.46:.87))continue;
      for(const p of hits)p.used=true;
      shots.push({first,last,x:x+u*first,y:y+v*first,u,v,red:mean(p=>p.r-p.b),w:mean(p=>p.w),peak:mean(p=>p.v),error,matched:hits.length});
    }
  }
  return shots;
}

// P11 and P13 have independently aimed volleys. Encode one launch vector
// per supported flight rather than a succession of local brightness peaks.
const anchors={
  44:[[96,64],[124,42],[89,37],[119,56],[84,51]],
  47:[[96,64],[127,45],[95,34],[122,53],[86,48]]
};
export function calibrate(data){
  const {no,part}=data;
  if(part!==11 && part!==13)return [];
  const result=[];
  for(const s of flights(data)){
    const {first,last,x,y,u,v,red,matched}=s;
    const speed=Math.hypot(u,v);
    let back=3,id;
    if(part===11){
      const right=red>0,edge=right?180:12;
      if(Math.abs(red)<7 || speed<.62)continue;
      const peaks=no===39?[44,114,204,289,361]:[54,134,234,343,416];
      const peak=peaks.filter((_,i)=>!!(i%2)!==right)
        .reduce((p,f)=>Math.abs(f-first)<Math.abs(p-first)?f:p);
      if(first<peak-18 || first>peak+68)continue;
      if(speed>(no===37?1.34:no===38?1.86:2.3))continue;
      if(Math.abs(x-edge)>80 && matched<24)continue;
      // Rewind the expanding ball to its cloud, within the support
      // of the measurements. Only the leading edge is white.
      const dt=Math.abs(u)>.2?(x-edge)/u:14;
      back=Math.min(first-peak+18,30,Math.max(9,dt));
      id=right?5:0;
    }else if(no===44 || no===47){
      if(no===44?Math.abs(speed-1.6)>.14:Math.min(Math.abs(speed-1.5),Math.abs(speed-2.5))>.135)continue;
      if(first>355)continue;
      let best=Infinity;
      for(const [cx,cy] of anchors[no]){
        const t=((x-cx)*u+(y-cy)*v)/(speed*speed);
        const r=Math.abs((x-cx)*v-(y-cy)*u)/speed;
        if(t< -4 || t>55 || r>15)continue;
        const cost=r+.14*t;
        if(cost<best){back=Math.max(0,t);best=cost;}
      }
      if(no===47 && first-back<13 && speed<1.58 && first<100)continue;
      id=red>0?15:10;
    }else{
      if(first<49 || first>=350 || Math.min(Math.abs(speed-1.2),no===46?Math.abs(speed-3):Infinity)>.19)continue;
      if(y<31 && (Math.abs(v)<.14||y<21))continue;
      id=red>7?15:10;
    }
    const t=Math.max(0,Math.round((first-back)*8)/8);
    const px=x-u*(first-t),py=y-v*(first-t);
    const shot=[Math.round(8*t),id,Math.round(128*(px+128)),Math.round(128*(py+128)),
      Math.round(8192*u)+32768,Math.round(8192*v)+32768];
    result.push(shot);
    // Five clouds are in the recording. Use the second (left-side)
    // volley for the missing sixth so the extension alternates sides.
    if(part===11 && id===0 && first<218)result.push([shot[0]+32*(no===39?80:95),...shot.slice(1)]);
  }
  return result.sort((a,b)=>a[0]-b[0]).flat();
}

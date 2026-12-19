// Work in the 192 × 224 measurement grid, before rounding and decimation.
// Each input is [frame, x, y]. A gap has no observation, not a zero velocity.
function denoise(p, times) {
  const n=p.length;
  if(n<3)return p;
  // Penalise changes in velocity, not displacement. A point moving at constant
  // velocity (also across a missing observation) has exactly zero penalty.
  // A = I + D' W D is pentadiagonal. Factor it once for the two coordinates.
  const diag=new Float64Array(n).fill(1);
  const sub=new Float64Array(n), second=new Float64Array(n);
  const x=new Float64Array(n), y=new Float64Array(n);
  const at=i=>times[p[i][0]]*3e-5; // 30 fps units, PTS in microseconds
  for(let i=1;i<n-1;i++){
    const l=1/(at(i)-at(i-1)), r=1/(at(i+1)-at(i)), c=-l-r;
    // Loosen the penalty at a sustained change of direction. A single
    // displaced centre does not change the direction on both sides.
    let weight=15;
    if(i>=3 && i+3<n) {
      const left=p[i-3],right=p[i+3];
      const a=at(i-1)-at(i-3), b=at(i+3)-at(i+1);
      const u=(p[i-1][1]-left[1])/a, v=(p[i-1][2]-left[2])/a;
      const du=u-(right[1]-p[i+1][1])/b, dv=v-(right[2]-p[i+1][2])/b;
      const turn=du*du+dv*dv;
      if(turn>3)weight=15/(1+turn*turn*.11);
    }
    const w=weight*2*l*r/(l+r);
    diag[i-1]+=l*l*w; diag[i]+=c*c*w; diag[i+1]+=r*r*w;
    sub[i]+=l*c*w; sub[i+1]+=c*r*w; second[i+1]=l*r*w;
  }
  for(let i=0;i<n;i++){
    if(i>=2){
      second[i]/=diag[i-2];
      sub[i]-=second[i]*sub[i-1];
    }
    if(i)sub[i]/=diag[i-1];
    diag[i]=Math.sqrt(diag[i]-sub[i]**2-second[i]**2);
    const u=sub[i],v=second[i];
    x[i]=(p[i][1]-(i?u*x[i-1]:0)-(i>1?v*x[i-2]:0))/diag[i];
    y[i]=(p[i][2]-(i?u*y[i-1]:0)-(i>1?v*y[i-2]:0))/diag[i];
  }
  const result=new Array(n);
  for(let i=n-1;i>=0;i--){
    if(i+1<n){x[i]-=sub[i+1]*x[i+1];y[i]-=sub[i+1]*y[i+1];}
    if(i+2<n){x[i]-=second[i+2]*x[i+2];y[i]-=second[i+2]*y[i+2];}
    x[i]/=diag[i];y[i]/=diag[i];
    const [f,px,py]=p[i], dx=x[i]-px, dy=y[i]-py;
    const amount=Math.min(1,1.16/Math.sqrt(dx*dx+dy*dy));
    result[i]=[f,px+dx*amount,py+dy*amount];
  }
  return result;
}

export function curve(points,times) {
  const p=denoise(points,times);
  const out=[];
  const put=i=>out.push(p[i][0],Math.max(0,Math.round(p[i][1]*4)),Math.max(0,Math.round(p[i][2]*4)));
  put(0);
  function reduce(a,b){
    const [first,x,y]=p[a],[last,u,v]=p[b];
    let split=0,limit=.42**2;
    for(let j=a+1;j<b;j++){
      const f=(times[p[j][0]]-times[first])/(times[last]-times[first]);
      const error=(p[j][1]-x-f*(u-x))**2+(p[j][2]-y-f*(v-y))**2;
      if(error>limit){limit=error;split=j;}
    }
    if(split){reduce(a,split);reduce(split,b);}
    else put(b);
  }
  reduce(0,p.length-1);
  return out;
}

// Reconnect a split trajectory only when both ends predict one another.
// Each track can have at most one predecessor and one successor. Retain
// gaps caused by deliberate erasure or a change of type/colour.
export function reconnect(tracks,frameCount) {
  const starts=Array.from({length:frameCount},()=>[]);
  for(const track of tracks){
    const p=track.p, first=p[0], last=p.at(-1);
    const a=p[Math.min(4,p.length-1)], b=p[Math.max(0,p.length-5)];
    track.vx=(a[1]-first[1])/(a[0]-first[0]);
    track.vy=(a[2]-first[2])/(a[0]-first[0]);
    track.ex=(last[1]-b[1])/(last[0]-b[0]);
    track.ey=(last[2]-b[2])/(last[0]-b[0]);
    starts[first[0]].push(track);
  }
  const matches=[];
  for(const left of tracks){
    const a=left.p.at(-1);
    for(let dt=1;dt<=3 && a[0]+dt<frameCount;dt++){
      for(const right of starts[a[0]+dt]){
        if(left.id!==right.id)continue;
        const b=right.p[0],dx=b[1]-a[1],dy=b[2]-a[2];
        const gap=(dx-dt*left.ex)**2+(dy-dt*left.ey)**2;
        const rev=(dx-dt*right.vx)**2+(dy-dt*right.vy)**2;
        if(Math.max(gap,rev)>(1.45+.31*dt)**2)continue;
        const change=(left.ex-right.vx)**2+(left.ey-right.vy)**2;
        if(change>2.25)continue;
        matches.push({left,right,cost:gap+rev+2*change+dt*.8});
      }
    }
  }
  matches.sort((a,b)=>a.cost-b.cost);
  for(const {left,right} of matches){
    if(left.next || right.previous)continue;
    left.next=right;right.previous=true;
  }
  const result=[];
  for(const track of tracks)if(!track.previous){
    for(let q=track.next;q;q=q.next)track.p.push(...q.p);
    result.push(track);
  }
  return result;
}

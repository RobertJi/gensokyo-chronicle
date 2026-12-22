// Join the measured laser segments and annulus centres separately from the
// white cores. A short interruption at a crossing is common in the 4-up source.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { curve, reconnect } from './curves.mjs';
import { sample } from './observations.mjs';
import { calibrateWord } from './words.mjs';
import { calibrateExtra } from './extra.mjs';
import { calibrateSix } from './six.mjs';
import { calibrateReisen } from './reisen.mjs';
import { calibrateFour } from './four.mjs';
import { calibrate } from './keine.mjs';
import { bugField, sparks } from '../../src/lib/th08/wriggle.ts';
const root=process.argv[2];
const read=file=>JSON.parse(readFileSync(join(root,file),'utf8'));
// Candidate cyan rays need support on multiple frames, including through
// an overlap. Store only origin, velocity, and time of release.
function fitSpray(frames,no){
  const dots=frames.map(({pixels})=>pixels.filter(p=>p.b-p.r>8 && p.g-p.r>5 && p.b>115 && p.g>115));
  const options=[];
  for(let i=264;i<307;i++)for(const span of [13,27,43]){
    for(const a of dots[i])for(const b of dots[i+span]){
      const u=(b.x-a.x)/span,v=(b.y-a.y)/span;
      const speed=Math.hypot(u,v);
      if(speed<.42||speed>2.1)continue;
      let start,score=Infinity;
      for(const [k,[sx,sy]] of sparks[no-7].entries()){
        const age=((a.x-sx)*u+(a.y-sy)*v)/(speed*speed);
        const birth=262+4*k;
        const t=Math.round(Math.max(birth-3,Math.min(birth+14,i-age,i)));
        const cost=(a.x+u*(t-i)-sx)**2+(a.y+v*(t-i)-sy)**2+.24*(t-birth)**2;
        if(cost<score){score=cost;start=t;}
      }
      if(score>225)continue;
      const hits=[];
      for(let f=start;f<dots.length;f++){
        const x=a.x+u*(f-i),y=a.y+v*(f-i);
        let best=2.1**2,near;
        for(const p of dots[f]){
          if(Math.abs(p.x-x)>2.1)continue;
          const d=(p.x-x)**2+(p.y-y)**2;
          if(d<best){best=d;near=p;}
        }
        if(near)hits.push(near);
      }
      if(hits.length>=8)options.push({start,hits,score:hits.length-.02*score});
    }
  }
  const taken=new Set(),result=[];
  for(const {start,hits} of options.sort((a,b)=>b.score-a.score)){
    const points=hits.filter(p=>!taken.has(p));
    if(points.length<8 || points.length<hits.length*.7)continue;
    const mean=fn=>points.reduce((sum,p)=>sum+fn(p),0)/points.length;
    const t=mean(p=>p.i),variance=mean(p=>(p.i-t)**2);
    const u=mean(p=>p.x*(p.i-t))/variance,v=mean(p=>p.y*(p.i-t))/variance;
    const x=mean(p=>p.x)+u*(start-t),y=mean(p=>p.y)+v*(start-t);
    if(result.some(([f,a,b,dx,dy])=>Math.hypot(x-a+dx*(f-start),y-b+dy*(f-start),25*(u-dx),25*(v-dy))<5))continue;
    for(const p of points)taken.add(p);
    result.push([start,x,y,u,v]);
  }
  return result;
}

// Fit one lateral acceleration per P1 bead. Evaluate whole trajectories
// against blue cores, never snap individual positions to a nearby peak.
function drift(no) {
  const {frames}=sample(readFileSync(join(root,no+'.raw')));
  const count=3*13*36, fit=new Uint16Array(count), best=new Float32Array(count).fill(4);
  const trial=new Uint16Array(count), scores=new Float32Array(count);
  for(let code=1;code<=81;code+=2){
    trial.fill(code);
    scores.fill(0);
    for(let i=70;i<frames.length;i++){
      const {buckets}=frames[i];
      bugField(no,i/30,(id,x,y,u,v,h,key)=>{
        if(id!==0||h<.5||x<0||x>=192||y<0||y>=224)return;
        let dist=4;
        for(let b=Math.max(0,(y-2)>>3);b<=Math.min(27,(y+2)>>3);b++){
          for(let a=Math.max(0,(x-2)>>3);a<=Math.min(23,(x+2)>>3);a++){
            for(const p of buckets[b*24+a]){
              if(p.b>p.g+12 && p.g<190)dist=Math.min(dist,(p.x-x)**2+(p.y-y)**2);
            }
          }
        }
        scores[key]+=1-dist/4;
      },trial);
    }
    for(let i=0;i<count;i++)if(scores[i]>best[i]){
      best[i]=scores[i];fit[i]=code;
    }
  }
  return fit;
}
const sq=x=>x*x;
function geometry(geo,part,line,times) {
  let active=[];
  const out=[];
  for(let frame=0;frame<=geo.length;frame++) {
    const points=(geo[frame]?.[line?0:1]??[]).map(([x,y,a,d])=>{
      if(!line)return [x,y];
      const u=x+d*Math.cos(a),v=y+d*Math.sin(a);
      return [x,y,u,v];
    });
    const next=[];
    for(const track of active){
      const [,x,y,u,v]=track.at(-1);
      let low=line?2*22**2:7**2,which=-1,flip=false;
      for(let j=0;j<points.length;j++){
        const q=points[j];if(!q)continue;
        const [xx,yy,uu,vv]=q;
        const cost=sq(x-xx)+sq(y-yy)+(line?sq(u-uu)+sq(v-vv):0);
        const reverse=line?sq(x-uu)+sq(y-vv)+sq(u-xx)+sq(v-yy):Infinity;
        if(Math.min(cost,reverse)<low){which=j;flip=cost>reverse;low=Math.min(cost,reverse);}
      }
      if(which!==-1) {
        const [xx,yy,uu,vv]=points[which];
        track.push([frame,...(flip?[uu,vv,xx,yy]:points[which])]);
        points[which]=null;
        next.push(track);
      }else if(frame<geo.length && frame-track.at(-1)[0]<3)next.push(track);
      else if(track.length>=(line?3:4)){
        if(!line && part===38 && Math.hypot(track[0][1]-x,track[0][2]-y)<6)continue;
        const hue=part===26||part===43||part===72||part===14?5:part===41?track[0][1]%7:0;
        const kind=line?140+hue:130+([10,38,52,73].includes(part)?7:5);
        if(!line){out.push({id:kind,p:track});continue;}
        const fit=[kind];
        for(let i=0;i<track.length;i++){
          if(i%2 && i!==track.length-1)continue;
          const p=track[i];fit.push(p[0]);
          for(let j=1;j<p.length;j++){
            const smooth=i && i+1<track.length ? p[j]*.5+track[i-1][j]*.25+track[i+1][j]*.25:p[j];
            fit.push(Math.max(0,Math.round(4*smooth)));
          }
        }
        out.push(fit);
      }
    }
    for(const p of points)if(p)next.push([[frame,...p]]);
    active=next;
  }
  return line?out:reconnect(out,geo.length).map(({id,p})=>[id,...curve(p,times)]);
}
const outDir=join(root,'compiled');
mkdirSync(outDir,{recursive:true});
for(const key of process.argv.slice(3)){
  const {part,no,times,hist,result}=read('fits/'+key+'.json');
  const geo=read(key+'.geo');
  const n=times.length;
  if(geo.length!==n)throw Error('remeasure '+key);
  // Half-resolution field. Store positions in quarter cells. Separate clips
  // keep other characters and other difficulties out of the initial bundle.
  const ms=times.map(t=>Math.round((t-times[0])/1000));
  const analytic=no>=33 && no!==206;
  const start=times[0], geom=analytic?[]:geometry(geo,part,false,times);
  if(!analytic && ![58,67,72].includes(part))geom.push(...geometry(geo,part,true,times));
  const aperture=[];
  for(let i=0;i<n;i+=4){
    const near=geo.slice(Math.max(0,i-3),i+4).map(p=>p[2]).filter(p=>p.length);
    if(!near.length)continue;
    aperture.push(i,...[0,1,2].map(k=>Math.round(near.reduce((s,p)=>s+p[k],0)/near.length)));
  }
  const anchors=no===222?[0,96,112]:read(key+'.emitter').flatMap(([frame,x,y])=>[frame,x,Math.max(0,y)]);
  const data=[9,no,part,n,start&65535,start>>>16,...ms,aperture.length,...aperture,anchors.length,...anchors];
  if(no===222){
    // The one-pass recording exceeds both the millisecond and knot-count
    // limits of v10. Store frame intervals and let the curves run to EOF.
    data[0]=11;
    for(let i=n-1;i>0;i--)data[6+i]=ms[i]-ms[i-1];
    const curves=readFileSync(join(root,key+'.braids'));
    for(const v of new Uint16Array(curves.buffer,curves.byteOffset,curves.length/2))data.push(v);
  }else if(analytic){
    const source=sample(readFileSync(join(root,no+'.raw')));
    const curves=num=>{
      const bytes=readFileSync(join(root,num+'.braids'));
      return new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.length/2);
    };
    const launches=no<=54?calibrate(source):no<=100?calibrateFour(source,read):
      no<=119?calibrateReisen(source):no<=191?calibrateSix(source,read):
      no<=205?calibrateExtra(source,curves):calibrateWord(source,read,curves);
    data[0]=10;
    data.push(launches.length,...launches);
  }else if(no<=2 || (no>=7 && no<=10)){
    const coefficients=no<=2?drift(no):fitSpray(sample(readFileSync(join(root,no+'.raw'))).frames,no)
      .flatMap(([f,x,y,u,v])=>[f,Math.round(256*x),Math.round(256*y),32768+Math.round(4096*u),32768+Math.round(4096*v)]);
    data[0]=10;
    data.push(coefficients.length,...coefficients);
  }
  for(const path of result.concat(geom))data.push(path.length,...path);
  if(data.some(x=>x<0||x>65535||!Number.isInteger(x)))throw Error('invalid measurements '+key);
  writeFileSync(join(outDir,key+'.bin'),new Uint16Array(data));
  writeFileSync(join(outDir,key+'.csv'),hist.map((h,j)=>[times[j],...h].join(',')).join('\n'));
}

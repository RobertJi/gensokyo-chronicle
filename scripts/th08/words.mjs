import { flights } from './keine.mjs';
import { add,encode } from './extra.mjs';

function web(geo){
  // In each flash a ray leaves several overlapping line segments. Fold
  // opposite detections onto one normal and retain repeated observations.
  const records=[];
  for(let wave=0;wave<3;wave++){
    const list=[];
    for(let f=120*wave+41;f<120*wave+118;f++){
      for(const [x,y,a,d] of geo[f][0]){
        if(d<61)continue;
        const h=a<-.08?a+Math.PI:a;
        const off=(x-96)*Math.sin(h)-(y-112)*Math.cos(h);
        const q=list.find(p=>Math.abs(p.a-h)<.043&&Math.abs(p.off-off)<3.6);
        if(!q)list.push({a:h,off,first:f,last:f,count:1});
        else if(q.last!==f){
          q.a+=(h-q.a)/++q.count;
          q.off+=(off-q.off)/q.count;
          q.last=f;
        }
      }
    }
    for(const p of list.filter(p=>p.count>=7).sort((a,b)=>b.count-a.count).slice(0,34)){
      records.push(wave,Math.round((p.a+.1)*10000),Math.round((p.off+170)*128),p.first,p.last);
    }
  }
  return records;
}

export function calibrateWord(data,read,curves){
  const n=data.no;
  if(n===209)return [];
  if([215,219,220,221,222].includes(n))return curves(n);
  if([216,217,218].includes(n))return [];
  const shots=[],list=flights(data);
  for(const p of list.sort((a,b)=>b.matched-a.matched)){
    const {first,last,u,v,x,y,red,matched,w}=p;
    const speed=Math.hypot(u,v);
    const entering=Math.max(0,Math.min((u>0?x+4:x-196)/u,(v>0?y+4:y-228)/v));
    let dt=4,life=0,id=0;
    if(n===207){
      if(red> -16||matched<12)continue;
      const cx=first<117?96.4:first<303?66.4:94;
      dt=Math.min(entering,Math.max(0,((x-cx)*u+(y-64)*v)/speed**2));
      id=first<90?1:2;
    }else if(n===208){
      if(speed<.54 || matched<20 || first<135 || first%180>74 && first%180<160)continue;
      if(Math.abs((x-96)*v-(y-64)*u)<2*speed || w<113)continue;
      id=red>0?5:0;
    }else if(n===210){
      if(first<134||matched<22||speed<.52||red> -17)continue;
      id=0;
    }else if(n===211){
      if(matched<13||speed<1.27||speed>3.56)continue;
      id=(first>=296&&speed<1.75?0:speed>2.25?10:100)+(red>25?5:red>6?4:red< -21?1:2);
      dt=Math.min(entering,12);
      if((x-96)*u+(y-155)*v<0)life=last-first+dt+8;
    }else if(n===212){
      if(matched<12||speed<1.74 || red< -5)continue;
      dt=Math.min(entering,6);
      id=15;
    }else if(n===213){
      if(matched<13||speed<2.8 || red>5)continue;
      dt=Math.min(entering,7);id=0;
    }else if(n===214){
      if(matched<13 || Math.abs(speed-3)>.14 && !(first>230&&Math.abs(speed-2)<.17))continue;
      dt=Math.min(entering,first>230?12:first+14);
      if((x-96)*u+(y-64)*v<0)life=last-first+dt+7;
      id=red< -10?10:16;
    }
    add(shots,{t:first-dt,x:x-u*dt,y:y-v*dt,u,v,id,life});
  }
  const field=encode(shots);
  if(n===210)return [field.length,...field,...web(read(n+'.geo'))];
  return field;
}

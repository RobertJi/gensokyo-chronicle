import {clip,cs,sn,tau} from '../../th17/field.ts';
import {sample} from '../../th10/field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Card,type Step} from '../../th10/shots.ts';
import type {Sprites} from '../art.ts';
import type {Table} from '../engine.ts';

type Pen=CanvasRenderingContext2D;
type Stops=(readonly [number,string])[];
const glare=(r:number,stops:Stops)=>(g:Pen)=>{
  const s=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,c] of stops)s.addColorStop(at,c);
  g.fillStyle=s;g.beginPath();g.arc(0,0,r,0,tau);g.fill();
};
// Sparks from purple to red: 200–206 keep their colour in a crowd, 210–216 add up to white
const hues=['#b03cff','#4a58ff','#22bcd8','#2ccc88','#f0c830','#ff9a30','#ff5040'];
export const sprites:Sprites={
  // 207: great coin, a broad cream rim round a golden hollow
  207:{radius:9,half:17,light:true,turn:'none',draw:glare(15.9,[[0,'#6a240010'],[.12,'#7a340030'],[.24,'#a8680490'],[.36,'#e0ac10f0'],[.47,'#fce63c'],[.6,'#fff9b0'],[.7,'#fffdec'],[.95,'#fffef4'],[1,'#fff6c000']])},
  208:{radius:0,light:true,turn:'none',draw:glare(15,[[0,'#fff'],[.62,'#fff'],[.8,'#ffffff90'],[1,'#ffffff00']])},
};
// Halo of the small bullets, pale as measured, with the colour the video compression
// takes out of single bullets put back
const pale=['#cb70f6','#8584f9','#73d6e5','#6ae1aa','#f6d975','#ffbc76','#ff8b7e'];
const warm=['#b03cff','#5a50ff','#2cc8a8','#c8dc38','#ffc030','#ff9430','#ff5a40'];
const haze=[82,81,209,217,218,219,80];
hues.forEach((h,i)=>{
  sprites[200+i]={radius:1.7,half:6,turn:'none',draw:glare(4.7,[[0,'#fff'],[.34,'#fff'],[.5,pale[i]+'f0'],[.66,pale[i]+'98'],[.84,pale[i]+'34'],[1,pale[i]+'00']])};
  sprites[210+i]={radius:1.7,half:6,light:true,turn:'none',draw:glare(5,[[0,'#fff'],[.5,'#fff'],[.64,warm[i]+'d0'],[.8,warm[i]+'60'],[1,warm[i]+'00']])};
  if(haze[i]>=200)sprites[haze[i]]={radius:0,light:true,turn:'none',draw:glare(15,[[0,'#ffffffe0'],[.3,h+'ff'],[.66,h+'d8'],[.85,h+'50'],[1,h+'00']])};
});

const beckonStops:Record<number,number[][]>={
  1:[[0,96,64],[66,107,71],[155.5,120,69],[238,107,64],[320.5,93,58],[403,78,54],[485.5,93,55],[568,107,59],[650.5,120,54],[733,106,58],[815.5,118,65]],
  2:[[0,96,64],[66,82,65],[155.5,95,70],[238,81,75],[320.5,95,70],[403,84,60],[485.5,98,63],[568,83,63],[650.5,94,73],[733,108,68],[815.5,121,62]],
  3:[[0,96,64],[66,110,63],[155.5,97,69],[238,84,62],[320.5,98,65],[403,110,75],[485.5,95,72],[568,106,62],[650.5,93,55],[733,79,58],[815.5,93,55]],
  4:[[0,96,64],[66,82,63],[155.5,95,60],[238,109,55],[320.5,99,65],[403,113,63],[485.5,102,71],[568,116,76],[650.5,101,73],[733,90,80],[815.5,101,72]],
};
// Colour of the light round her, every six frames: it runs ahead of the bullets at first
const tones=[0,0,.8,2,3,3.6,4.1,4.5,5,5.5,6,6];
// 招符「弾幕万来」. Twenty-one fans in seven colours leave Mike, one every five game
// frames: the first volley downwards, all later ones upwards. Almost at once each fan
// is pushed the other way as a whole for a second, every one with a strength and a
// slant of its own, so the layers fall apart into a cloud round her.
function beckon(no:number,end:number):Card{
  const b=new Barrage(end),light=new Barrage(end),r=dice([222,300,4,100][no-1]),n=[2,5,10,16][no-1];
  const boss=route(roam(no,beckonStops[no],82.5,end),24);
  for(let c=0,t0=52.3;t0<end;t0=52.3+82.5*++c){
    const up=c?-90:90;
    for(let k=0;k<21;k++){
      const t=t0+2.5*k,p=boss(t),mid=(up+r.span(-30,30))*rad,to=(r.span(-30,30)-up)*rad,g=r.span(.105,.23);
      for(let j=0;j<n;j++)b.fire(t,p.x,p.y,mid+(j-(n-1)/2)*10.2*rad,200+Math.floor(k/3),[{v:3,d:5},{v:3,g:[g*cs(to),g*sn(to)],d:28.5},{v:0,keep:true}],1,4);
    }
    light.span(t0-5,t0+58,(age,ink)=>{
      const p=boss(t0-5+age),k=sample(tones,age/6),i=Math.floor(k),a=.75*clip(age/5)*clip((63-age)/6),s=.55+.055*n;
      ink(haze[i],p.x,p.y,0,0,a*(1-(k-i)),s);
      if(i<6)ink(haze[i+1],p.x,p.y,0,0,a*(k-i),s);
    });
  }
  return {visit:(f,ink)=>{b.visit(f,ink);light.visit(f,ink)},boss};
}

// Period, bullets per ring, rings and coins of 招符「弾災招福」, first and later boss
// stops, and the sideways offsets of the rings in the measured rounds
const windfallData=[
  {T:147,n:12,rings:3,coins:0,stops:[[0,95,64],[124,105,65],[271,95,65],[418,105,65],[565,95,65],[712,84,65],[859,75,70]],off:[[31,-26,31],[37,-31,5],[26,-41,29]]},
  {T:137,n:16,rings:3,coins:3,stops:[[0,96,64],[122,88,57],[259,98,58],[396,89,63],[533,78,60],[670,87,66],[807,78,71]],off:[[29,-17,-8],[37,-26,-15]]},
  {T:134,n:16,rings:6,coins:5,stops:[[0,95,64],[155,103,57],[289,96,64],[423,87,69],[557,97,70],[691,105,65],[825,115,69]],off:[[28,-18,23,-11,-25,3]]},
  {T:148,n:16,rings:8,coins:7,stops:[[0,96,64],[191,105,67],[339,95,65],[487,104,59],[635,114,61],[783,123,57]],off:[[28,-44,23,-25,-31,13,-1,-23],[21,-32,9,-27,-11,31,7,13],[null,null,23,-1,25,-29,9,25]]},
];
// 招符「弾災招福」. Rings open right, left and below her at nine-frame steps. Every
// spoke is seven sparks that halt together and then leave at seven speeds, so each
// dot draws out into a rainbow line. From Normal up a slow fan of great coins follows.
function windfall(no:number,end:number):Card{
  const b=new Barrage(end,18),r=dice(no*223+1),{T,n,rings,coins,stops,off}=windfallData[no-5];
  const boss=route(roam(no,stops,T,end),20);
  for(let c=0,t0=78;t0<end;t0=78+T*++c){
    for(let i=0;i<rings;i++){
      const at=t0+9*i,p=boss(at),x=p.x+(off[c]?.[i]??(i===0?r.span(18,44):i===1?r.span(-44,-18):r.span(-31,31))),y=p.y+(i<2?0:30.5),from=r()*tau;
      for(let k=0;k<7;k++){
        const v=1.17+.49*k,steps:Step[]=[{v:2.2,a:-.1,d:20},{v:.2,d:4},{v:.2,a:(v-.2)/40,d:40},{v}];
        b.ring(at+1.33*k,x,y,n,from,210+k,steps);
      }
      b.span(at-4,at+10,(age,ink)=>ink(208,x,y,0,0,clip((age+1)/2)*clip((14-age)/4),.72));
    }
    if(!coins)continue;
    const at=t0+23,p=boss(at),aim=toward(p,lane(at)),gap=(coins===7?20:30)*rad;
    for(let j=0;j<coins;j++){
      const a=aim+(j-(coins-1)/2)*gap;
      b.fire(at,p.x+5*cs(a),p.y+5*sn(a),a,207,.538,1,5);
    }
    b.span(at-1,at+7,(age,ink)=>ink(208,p.x,p.y,0,0,.9*clip(age/2)*clip((8-age)/5),2-.13*age));
  }
  return {visit:b.visit.bind(b),boss};
}

export const table:Table=[[1,4,beckon],[5,8,windfall]];

import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,rad,route,type Card} from '../../th10/shots.ts';
import type {Sprites} from '../art.ts';
import type {Table} from '../engine.ts';

type Orb={id:number,s:number,path:Float32Array,spin:number,face:number,size:number};
/** Draw an orb along its table of places, one entry a frame. */
function roll(b:Barrage,{id,s,path,spin,face,size}:Orb){
  const n=path.length/2-1;
  b.span(s,s+n,(age,ink)=>{
    const i=Math.min(n-1,Math.floor(age)),q=age-i,a=face+spin*age;
    ink(id,path[2*i]+(path[2*i+2]-path[2*i])*q,path[2*i+1]+(path[2*i+3]-path[2*i+1])*q,cs(a),sn(a),clip((age+1)/4),size*(.7+.3*clip(age/5)));
  });
}
/** Fly on under a pull that ends, thrown back by the top and both sides. */
function bounce(out:number[],x:number,y:number,vx:number,vy:number,pull:number,long:number,left:number){
  for(let s=0;s<left&&y<246;s++){
    if(s<long)vy+=pull;
    x+=vx;y+=vy;
    if(x<0&&vx<0||x>192&&vx>0){vx=-vx;x=x<0?-x:384-x}
    if(y<0&&vy<0){vy=-vy;y=-y}
    out.push(x,y);
  }
}

/** Places in a wreath with their colours, the red ones last and so on top. */
const layers=(n:number,shift:number)=>Array.from({length:n},(_,k)=>[k,(k+shift)%7]).sort((a,b)=>b[1]-a[1]);

// 玉符「虹龍陰陽玉」 and 「陰陽神玉」. Two wreaths of orbs in the seven colours leave her
// together and wind round her in opposite senses, out to fifty units and back a
// little. Then both let go at once, one fast and one slow. The orbs sink a
// little and are thrown back by the top and by both sides. Lunatic adds twelve
// great orbs on the way of the fast wreath.
const wreaths=[
  {n:7,beat:120,seat:[[95.5,64],[84,73],[69,76],[79,65.5],[93,60],[103.5,50.2],[118,51.3],[107,60.5]],turn:[11.6,1.2,40.6,49.3,25.7,45.9,30.2]},
  {n:21,beat:120,seat:[[95.8,64],[83,56.2],[97.2,58.8],[85.8,49.6],[100,51],[112,59],[97.8,58.6],[108.6,49.2]]},
  {n:21,beat:105,seat:[[95.4,64],[81,66],[91.4,74.8],[77.4,71],[89.8,77.8],[102,70.8],[89,65],[76.2,72],[90,69.8]]},
  {n:21,beat:120,great:12,seat:[[95.8,64],[107,72.8],[94.4,79.8],[80,80],[92.6,73],[104,64],[93,73],[106,67]]},
];
function wreath(no:number,end:number):Card{
  const {n,beat,seat,turn,great}=wreaths[no-33] as {n:number,beat:number,seat:number[][],turn?:number[],great?:number},b=new Barrage(end),r=dice(no*139);
  const first=77.9,boss=route(seat.map(([x,y],i)=>[i?first+beat*(i-1)+44:0,x,y]),30);
  for(let m=0;first+beat*m<end;m++){
    const t=first+beat*m,p=boss(t),from=(turn?.[m]??r()*360)*rad,face=r()*tau;
    const send=(k:number,of:number,side:number,id:number,far:number,spin:number)=>{
      const path=[p.x,p.y-.5],start=from+k*tau/of;
      let x=p.x,y=p.y-.5,h=start;
      for(let s=0;s<65;s++){
        // Four steps a frame keep the arc smooth
        for(let q=0;q<4;q++){const a=s+(q+.5)/4,v=(1.172+.0162*a)/4;h=start+side*.0692*Math.max(0,a-9.4);x+=v*cs(h);y+=v*sn(h)}
        path.push(x,y);
      }
      bounce(path,x,y,far*cs(h),far*sn(h)+.13,.0156,67,end-t-65);
      roll(b,{id,s:t,path:Float32Array.from(path),spin:side*spin*rad,face,size:1});
    };
    if(great)for(let k=0;k<great;k++)send(k,great,1,267+k%4,2.5,6);
    // The colours of both wreaths lie on each other when they let go
    for(const side of [-1,1])for(const [k,tint] of layers(n,side>0?6:n===7?9:8))send(k,n,side,260+tint,side>0?2.62:1.6,4);
    b.span(t-5,t+5,(age,ink)=>ink(271,p.x,p.y,0,0,clip(age/3)*clip((10-age)/3),1.3));
  }
  return {visit:b.visit.bind(b),boss};
}

// 玉将「クイーンオブインヤンスフィア」 and 女王珠「虹の扉の向こうに」. A ring of great red orbs
// flies out and leaves a pair of small orbs behind every ten frames, one colour to
// a step. The two of a pair creep apart across the spoke. Seventy-two frames
// after it was laid, each pair sets off to both sides, bent a little inwards, so
// the rings turn through one another and widen.
const queens=[
  {n:6,turn:[98.8,4.5,50.7],seat:[[95.6,64],[108.4,70],[98,59.6],[86.9,56],[101,59.2],[116,60]]},
  {n:14,turn:[7.5,8.5,3.5],seat:[[95.8,64],[110,68.4],[98.6,58.6],[112.8,62],[99.5,68.3],[113.3,64]]},
  {n:20,turn:[11.1,13.7,16.8],seat:[[95.6,64],[110,64],[100.6,56],[85.6,56],[71.8,56],[86,58]]},
  {n:27,turn:[.9,2.6,.5],seat:[[95.8,64],[82.5,69.8],[94.2,61],[109,59],[94.3,64],[106,56]]},
];
function queen(no:number,end:number):Card{
  const {n,turn,seat}=queens[no-37],b=new Barrage(end),r=dice(no*149),round=215,first=49.7;
  const boss=route(seat.map(([x,y],i)=>[i?first+round*i-10:0,x,y]),30);
  for(let m=0;first+round*m<end;m++){
    const t=first+round*m,p=boss(t),x=p.x,y=p.y-.4,from=(turn[m]??r()*360)*rad,face=r()*tau;
    b.span(t-8,t+4,(age,ink)=>ink(271,x,y,0,0,clip(age/6)*clip((12-age)/3),1.4));
    // Where two rings pass, the older one lies on top
    for(let i=7;i>=0;i--)for(let k=0;k<n;k++){
      const a=from+k*tau/n,d=27.1+25*i,px=x+d*cs(a),py=y+d*sn(a),at=t+10.5+10*i,tint=[261,263,265,260][i%4];
      if(px< -8||px>200||py< -8||py>232)continue;
      for(const side of [-1,1]){
        // Thirteen frames of rest, 59 of creeping, then the long glide
        const h=a+side*93.8*rad,g=a+side*112.4*rad,qx=px+7*cs(h),qy=py+7*sn(h),turned=face+side*i;
        let last=at+92;
        for(let s=0;s<700;s+=5)if(qx+cs(g)*.99*s> -9&&qx+cs(g)*.99*s<201&&qy+sn(g)*.99*s> -9&&qy+sn(g)*.99*s<233)last=at+87+s;else if(s>40)break;
        b.span(at,last,(age,ink)=>{
          const s=.119*Math.max(0,Math.min(72,age)-13),q=Math.max(0,age-72),e=q<20.5?.0241*q*q:.99*(q-10.25),f=turned+side*4*rad*age;
          ink(tint,px+s*cs(h)+e*cs(g),py+s*sn(h)+e*sn(g),cs(f),sn(f),clip(age/7),.6+.4*clip(age/7));
        });
      }
    }
    for(let k=0;k<n;k++){
      const a=from+k*tau/n,u=cs(a),w=sn(a);
      let far=0;
      while(far<250&&x+u*far> -15&&x+u*far<207&&y+w*far> -15&&y+w*far<239)far+=2.5;
      b.span(t,t+far/2.5,(age,ink)=>{const f=face+6*rad*age;ink(267,x+u*2.5*age,y+w*2.5*age,cs(f),sn(f),clip((age+1)/3),1)});
    }
    // Each step is laid in a burst of light over the great orbs
    for(let k=0;k<n;k++)for(let i=0;i<8;i++){
      const a=from+k*tau/n,px=x+(27.1+25*i)*cs(a),py=y+(27.1+25*i)*sn(a),at=t+10.5+10*i;
      if(px> -8&&px<200&&py> -8&&py<232)b.span(at-2,at+8,(age,ink)=>ink(272+i%4,px+age*cs(a),py+age*sn(a),0,0,(n>10?.55:.9)*clip(age/3)*clip((10-age)/5),1.1));
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 「陰陽サフォケイション」. Great orbs fall in one steady stream. Each starts 0.618 field
// widths to the right of the last, so they never bunch up. Now and then she
// sends out a wreath of small orbs. It winds up for fifty-two frames, once to
// the right, once to the left, and then flies apart and bounces off the top and
// both sides. The wreaths gain seven orbs at a time.
const floods=[
  {beat:22,fall:1,ring:[7,7,7,14],turn:[15.2,47.4,48.5,22.1,3.9,22],seat:[[95.5,64],[110,61.2],[123.1,54.9],[108.3,58.2],[122.4,54.2],[109.4,61.4],[122.4,54.6]]},
  {beat:15,fall:1,ring:[21,21,21,28,28,35],seat:[[95.9,64],[108.4,56.2],[118.7,48.2],[103.4,48.2],[118.1,49],[106.6,58.2],[93.2,51.4]]},
  {beat:12,fall:1.5,ring:[28,28,28,35,35,42],seat:[[95.5,64],[80.9,59.6],[95,62],[106,71.4],[118.1,63],[132.3,65.8],[119.9,56.6]]},
  {beat:8.5,fall:2,ring:[35,35,35,42],seat:[[95.9,64],[81,61.6],[95,58.3],[109.2,60],[121,68.4],[106.2,70.4],[118.9,63.4]]},
];
function flood(no:number,end:number):Card{
  const {beat,fall,ring,turn,seat}=floods[no-41] as {beat:number,fall:number,ring:number[],turn?:number[],seat:number[][]},b=new Barrage(end),r=dice(no*151);
  const launch=(m:number)=>m?39+145*m:89,boss=route(seat.map(([x,y],i)=>[i?launch(i)-56:0,x,y]),36);
  for(let k=0;64.5+beat*k-16/fall<end;k++){
    const x0=22.3+118.66*k,x=x0-192*Math.floor(x0/192),t=64.5+beat*k-16/fall,h=(90+r.span(-6,6))*rad,face=r()*tau;
    b.span(t,t+262/fall,(age,ink)=>{const a=face-6*rad*age;ink([268,270,267,268][k%4],x+(fall*age-16)*cs(h),-16+fall*age*sn(h),cs(a),sn(a),1,1)});
  }
  for(let m=0;launch(m)<end;m++){
    const t=launch(m),p=boss(t),n=ring[Math.min(m,ring.length-1)],from=(turn?.[m]??r()*360)*rad,side=m%2?-1:1,face=r()*tau;
    for(const [k,tint] of layers(n,0)){
      const path=[p.x,p.y+.3],start=from+k*tau/n;
      let x=p.x,y=p.y+.3,h=start;
      for(let s=0;s<52;s++){
        for(let q=0;q<4;q++){h=start+side*.0669*(s+(q+.5)/4);x+=1.522/4*cs(h);y+=1.522/4*sn(h)}
        path.push(x,y);
      }
      bounce(path,x,y,1.522*cs(h),1.522*sn(h),0,0,end-t-56);
      roll(b,{id:260+tint,s:t+4.5,path:Float32Array.from(path),spin:side*4*rad,face,size:1});
    }
    b.span(t-4,t+7,(age,ink)=>ink(271,p.x,p.y,0,0,clip(age/4)*clip((11-age)/4),1));
  }
  return {visit:b.visit.bind(b),boss};
}

// One half of the orb is white, the other coloured, both with a dot of the other
const orb=(tint:string,deep:string,pale:string,R:number,hit:number)=>({radius:hit,half:R+1.5,draw(g:CanvasRenderingContext2D){
  const disc=(x:number,y:number,r:number,c:string|CanvasGradient)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
  const e=R*.93;
  disc(0,0,R+.35,'#0a0a18a0');disc(0,0,R,deep);disc(0,0,e,pale);
  g.fillStyle=tint;g.beginPath();g.arc(0,0,e,-tau/4,tau/4);g.arc(0,e/2,e/2,tau/4,-tau/4,false);g.arc(0,-e/2,e/2,tau/4,-tau/4,true);g.fill();
  disc(0,-e/2,R*.13,deep);disc(0,e/2,R*.13,'#ffffffd0');
  // Shade towards the rim and a light on top
  const s=g.createRadialGradient(-R*.25,-R*.3,R*.2,0,0,R);
  for(const [f,c] of [[0,'#ffffff70'],[.4,'#ffffff18'],[.7,'#00000018'],[.9,'#00000058'],[1,'#000000a0']] as const)s.addColorStop(f,c);
  disc(0,0,R,s);
}});
const flash=(mid:string,rim:string,R:number)=>({radius:0,half:R+2,light:true,draw(g:CanvasRenderingContext2D){
  const c=g.createRadialGradient(0,0,0,0,0,R);
  for(const [f,q] of [[0,'#fff'],[.4,mid],[.7,rim+'b0'],[1,rim+'00']] as const)c.addColorStop(f,q);
  g.fillStyle=c;g.beginPath();g.arc(0,0,R,0,tau);g.fill();
}});
const hues=[['#c8181c','#58080c','#ffd9cc'],['#a82062','#4a0c30','#ffd2ee'],['#48629c','#18264c','#e2e8ff'],['#237f84','#0a3a3e','#d2f4f4'],['#5a8428','#26400c','#eef6c8'],['#948a30','#443e0e','#fbf4c4'],['#686874','#2c2c36','#f4f4fa']];
const greats=[['#bc3430','#54100e','#ffe6de'],['#4238b4','#181450','#eeeaff'],['#22a444','#08481c','#eefff0'],['#a49834','#4c440e','#fffbe0']];
export const sprites:Sprites={
  ...Object.fromEntries(hues.map(([a,b,c],i)=>[260+i,orb(a,b,c,6.6,4.4)])),
  ...Object.fromEntries(greats.map(([a,b,c],i)=>[267+i,orb(a,b,c,13.6,9.6)])),
  // Flash as she lets a wreath go, and the glow in which small orbs appear
  271:flash('#ffd8dc','#e05868',15),272:flash('#ffc0ec','#e040a8',11),273:flash('#d4fbff','#40c8d8',11),274:flash('#fff8c8','#d8c040',11),275:flash('#ffd0c8','#e84038',11),
};
export const table:Table=[[33,36,wreath],[37,40,queen],[41,44,flood]];

import {clip,ease,cs,sn,tau,type Field,type Point} from './field.ts';

// The forks are vertices shared by three neighbouring hexagons. Travelling
// tips branch at the vertices and the previous edge drains behind them.
export function carapace(m:Field){
  const {rank:d,add,run,centre}=m;
  const unit=45,dt=[1.01,1.02,1.15,1.04][d];
  const starts=[
    [[96,64],[109,70],[121,75]],
    [[96,64],[107,69],[119,74]],
    [[96,64],[108,68],[118,74]],
    [[96,64],[84,54],[72,63]],
  ][d];
  run([1.33,1.51,1.64,1.5][d],5.88,(t,i)=>{
    const [x0,y0]=starts[i%starts.length];
    function streak(time:number,x:number,y:number,dx:number,dy:number,length:number){
      const tailLength=1.53;
      add(time,(length+tailLength)*dt,(s,ink)=>{
        const head=Math.min(length,s/dt),tail=Math.max(0,s/dt-tailLength);
        ink(141,x+dx*tail,y+dy*tail,dx*(head-tail),dy*(head-tail),clip((head-tail)*7),.96);
        if(head<length)ink(42,x+dx*head,y+dy*head,dx,dy,1,.95);
      });
    }
    // The first fork is one edge below the emitter. Each incoming
    // beam continues past the fork while the two new branches grow.
    streak(t,x0,y0,0,unit,4.15);
    let vertices=[[x0,y0+unit,Math.PI/2]];
    const seen=new Set<string>();
    for(let wave=1;wave<=5;wave++){
      const next:number[][]=[];
      for(const [x,y,axis]of vertices){
        const key=Math.round(x)+'/'+Math.round(y);
        if(seen.has(key)||x< -14||x>206||y< -18||y>239)continue;
        seen.add(key);
        for(const side of [-1,1]){
          const a=axis+side*tau/3,u=unit*cs(a),v=unit*sn(a);
          next.push([x+u,y+v,a]);
          streak(t+wave*dt,x,y,u,v,wave===1?2.86:1.97);
        }
      }
      vertices=next;
    }
  });
  if(d)run(2.05,[2,1.34,1.05,.77][d],(t,i)=>{
    const p=centre(t),x=96+46*sn(t*.9);
    add(t,5.1,(s,ink)=>{
      const q=clip(s/3.65);
      ink(30,p.x+(x-p.x)*q+17*sn(2.4*s+i)*sn(q*Math.PI),p.y+47*s,x-p.x,139,clip(8*s),1.18);
    });
  });
}

// Each loop expands from the boss while its centre travels outwards.
// Red/green, gold/blue, and the tighter cyan/pink groups overlap in flight.
export function dragon(m:Field){
  const {rank:d,ring,add,centre,run}=m;
  const interval=[.57,.435,.32,.251][d],duration=d<2?7.8:5.5;
  run(1.94,interval,(birth,k)=>{
    const phase=Math.floor((birth-1.94)/duration)%3;
    const pair=[[40,43],[44,41],[45,46]][phase];
    const count=[12,16,21,26][d];
    for(const side of [0,1]){
      const p=centre(birth),a=1.57+(k*2.4+side*Math.PI)*(phase===1?-.94:1);
      const size=phase===2?12:d<2?26:23;
      const speed=(phase===2?46:34)+2*d;
      const angle=phase===1?Math.PI/2+1.65*sn(a)*.92:a;
      ring(count,a,(theta,j)=>{
        add(birth,7.2,(s,ink)=>{
          const r=size*(1-Math.exp(-s*3.1))*(1+.68*sn(1.59*s+.4*side)),spin=theta+s*(side?-1:1)*.68;
          const forward=speed*s;
          ink(pair[side],p.x+cs(angle)*forward+cs(spin)*r,p.y+sn(angle)*forward+sn(spin)*r,
            cs(spin),sn(spin),clip(s*7),.9);
        });
      });
    }
  });
}

export function haniwa(m:Field){
  const {no,rank:d,add,centre,ring,run,random,ray}=m;
  const army=no>=57&&no<=60, idol=no>=73;
  const arrows=(p:Point,t:number,a:number,red:boolean,length=13)=>{
    const speed=red?77+5*d:96+6*d;
    for(let k=0;k<length;k++)ray(t+k*4.46/speed,red?50:51,p,a,speed,3.35,.86);
  };
  const first=[1.65,1.7,1.99,1.54][d];
  if(no<=48||army){
    const slots=army?[23,169]:[23,66,126,169];
    slots.forEach((x,j)=>{
      run(first,army?9.8:6.17,(t,i)=>{
        const p=centre(t),q={x:x+4*sn(i*1.7+j),y:army?51:91-19*sn(Math.PI*j/3)};
        add(t,army?9.8:6.17,(s,ink)=>{
          const u=ease(s/.74);
          ink(80,p.x+(q.x-p.x)*u,p.y+(q.y-p.y)*u,0,1,clip(s*4),.81);
        });
        for(let k=0;k<(army?6:7);k++){
          const red=k%2===1,at=t+.93+k*(army?1.38:.9);
          const aim=Math.atan2(149-q.y,96+15*sn(at*.7)-q.x);
          const n=red?[2,3,4,5][d]:[1,2,3,4][d];
          for(let z=0;z<n;z++)arrows(q,at,(red?Math.PI/2:aim)+(z-(n-1)/2)*(red?.37:.42),red,11+d);
        }
      });
    });
  }
  if(no>=49&&no<=52||army){
    run(first,army?9.8:5.82,(t,i)=>{
      const p=centre(t);
      for(const side of [-1,1]){
        const agent=(s:number)=>{
          const q=ease(s/.8),b=ease((s-1)/3.9);
          return {x:p.x+(96+72*side-p.x)*q-55*side*b,y:p.y+24*q+62*b};
        };
        add(t,5.82,(s,ink)=>{const e=agent(s);ink(81,e.x,e.y,0,1,clip(s*4)*clip((5.82-s)*4),.85)});
        for(let k=0;k<2;k++){
          const start=1.22+k*2.18,q=agent(start),at=t+start;
          const count=[20,29,35,41][d];
          for(let j=0;j<count;j++){
            const angle=1.6+side*(j*tau/count+.33*i);
            const delay=.64*j/count;
            add(at+delay,5.4,(s,ink)=>{
              const r=4+34*s,a=angle+side*1.1*ease(s/.79);
              ink(52,q.x+r*cs(a),q.y+r*sn(a),cs(a),sn(a),clip(s*9),1.11);
            });
          }
          const a=Math.atan2(186-q.y,96+24*cs(i)-q.x);
          for(let z=0;z<15;z++)ray(at+.23+z*.039,53,q,a,125,2.5);
        }
      }
    });
  }
  if(no>=53){
    const count=idol?[7,10,11,12][d]:[4,6,7,7][d];
    run(idol?[1.72,1.86,2.07,1.66][d]:army?first+4.6:[2.87,1.98,3.36,2.91][d],idol?4.84:army?10.6:3.18,(at,i)=>{
      for(let j=0;j<count;j++){
        const birth=at+(idol?0:j*.39),x=(j+.5)*192/count+(i?(random()-.5)*12:0);
        const speed=idol?86:105;
        const y0=idol?71:9,hold=idol?1.39:.8;
        const height=(s:number)=>y0+speed*Math.max(0,s-hold);
        add(birth,hold+2.4,(s,ink)=>ink(82,x,height(s),0,1,clip(s*5),.72));
        // A fast rider leaves slow strings behind it. Each string splits
        // at its source, then the tips curl out as the lower fan catches up.
        for(let k=0;k<(idol?14:11);k++){
          const age=hold+(idol?.081:.059)*k,y=height(age);
          const spread=idol?.145:.225;
          for(let arm=0;arm<(d<2?2:3);arm++){
            const side=d<2?2*arm-1:arm-1;
            const drift=(j%2?1:-1)*.16*sn(.8*i+.7);
            const a=Math.PI/2+drift+side*spread;
            add(birth+age,5.05,(s,ink)=>{
              const turn=side*(idol?.13:.65)*ease((s-.86)/1.39);
              const r=(idol?24:34)*s+(idol?3:5)*s*s;
              ink(54,x+r*cs(a+turn),y+r*sn(a+turn),cs(a+turn),sn(a+turn),clip(11*s),.87);
            });
          }
        }
        if(idol){
          for(let k=0;k<8;k++){
            const age=hold+.85+.071*k;
            for(const side of [-1,1]){
              ray(birth+age,54,{x,y:height(age)},-Math.PI/2+side*.19,25,3.54,.79);
            }
          }
        }
        if(idol&&d>0){
          for(let k=0;k<3;k++){
            const age=hold+.11+.57*k;
            for(let z=-4;z<=4;z++)ray(birth+age,55,{x,y:height(age)},-Math.PI/2+.195*z,54,5.1,.74);
          }
        }
      }
    });
  }
  if(!idol)run(no<49?8.81:5.17,5.87,(t,i)=>{
    const p=centre(t);
    ring(36+9*d,1.4+i*.77,a=>ray(t,56,p,a,42+d*3));
  });
}

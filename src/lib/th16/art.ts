type Pen=CanvasRenderingContext2D;
// Supersampled local stamps are rotated at the analytical tangent, without
// rounding the coordinates or quantizing the angle.
const stamps=new Map<number,HTMLCanvasElement>();
function stamp(id:number){
  let tile=stamps.get(id);
  if(tile)return tile;
  tile=document.createElement('canvas');tile.width=tile.height=96;
  const g=tile.getContext('2d')!;
  g.scale(3,3);g.translate(16,16);g.lineJoin='round';
  const oval=(r:number,h:number,c:string)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(0,0,r,h,0,0,2*Math.PI);g.fill();
  };
  if(id===63||id===66){
    const red=id===66;
    const wedge=(size:number,color:string)=>{
      g.save();g.scale(size,size);g.fillStyle=color;
      g.fill(new Path2D('M7 0Q3 5 -4 5.8L-6 3.8L-4 0L-6 -3.8L-4 -5.8Q3 -5 7 0Z'));g.restore();
    };
    wedge(1.22,red?'#ff433c38':'#ef5ffb43');wedge(1,red?'#c93642':'#af35cd');
    wedge(.81,red?'#fa8174':'#ea94fd');wedge(.53,'#fff');
    g.fillStyle=red?'#ed4836':'#c657d9';g.fill(new Path2D('M0 0L-4 1.9L-4 -1.9Z'));
  }else if(id===64||id===65){
    const snow=id===64;
    const r=snow?13.5:9.4;
    const halo=g.createRadialGradient(0,0,0,0,0,r);
    halo.addColorStop(0,'#fff');halo.addColorStop(snow?.72:.42,'#fff');
    halo.addColorStop(snow?.81:.56,snow?'#fff':'#ffb9b5');
    halo.addColorStop(snow?.88:.69,snow?'#fffaff69':'#ff364eae');
    halo.addColorStop(1,snow?'#fffaff00':'#fd003500');
    g.fillStyle=halo;g.fillRect(-r,-r,2*r,2*r);
  }else if(id===62){
    oval(6.8,4.4,'#325bde59');oval(6,3.73,'#496cdf');oval(5.58,3.2,'#9bb4ff');oval(4.7,2.69,'#fff');
  }else if(id===60){
    const tear=(size:number,color:string)=>{
      g.save();g.scale(size,size);g.fillStyle=color;
      g.fill(new Path2D('M-7 0Q1 -5.6 4 -3.5C9 0 5 4.6 2 4Q-2 4 -7 0Z'));g.restore();
    };
    tear(1.17,'#6a69e947');tear(1,'#786de7');tear(.89,'#b6c4ff');tear(.7,'#fff');
  }else if(id===61){
    oval(14.5,14.5,'#2ae36d30');oval(9.8,9.8,'#073629');
    for(let i=0;i<5;i++){
      g.rotate(2*Math.PI/5);g.save();g.translate(10,0);
      oval(5,4,'#40b26e');oval(4.45,3.45,'#adffa9');oval(3.9,3,'#fff');g.restore();
    }
    oval(6.8,6.8,'#062215');g.fillStyle='#98fa93';
    g.fill(new Path2D('M0 -6A6 6 0 0 1 0 6A3 3 0 0 1 0 0A3 3 0 0 0 0 -6'));
    g.translate(0,-3);oval(1.25,1.25,'#d3ffc6');g.translate(0,6);oval(1.3,1.3,'#154329');
  }else if(id===58){
    const crystal=(size:number,color:string)=>{
      g.save();g.scale(size,size);g.fillStyle=color;
      g.fill(new Path2D('M9 0L2 4.7H-3L-8 0L-3 -4.7H2Z'));g.restore();
    };
    crystal(1.16,'#e8445661');crystal(1,'#dc4c66');crystal(.86,'#ffb9b0');
    crystal(.72,'#ffe5cc');crystal(.5,'#fff');
  }else if(id===57){
    oval(8,5.6,'#ff405942');oval(6,4.3,'#f97680');oval(5.5,3.65,'#ffcebb');
    oval(4.8,3.22,'#fff7e1');
  }else if(id===56){
    const flame=g.createRadialGradient(0,0,0,0,0,14);
    flame.addColorStop(0,'#fff');flame.addColorStop(.46,'#fff9f5');flame.addColorStop(.58,'#ff8581');
    flame.addColorStop(.7,'#ff30488c');flame.addColorStop(1,'#ff1c4600');
    g.fillStyle='#ff23387b';g.fill(new Path2D('M7 0Q6 -9 -14 -5L-12 0L-15 5Q6 10 7 0Z'));
    g.fillStyle=flame;g.fillRect(-14,-14,28,28);
  }else if(id===54){
    oval(7.6,7.6,'#8bee9357');oval(6.4,6.4,'#86d483');oval(5.68,5.68,'#cdfbb6');
    oval(4.83,4.83,'#e5ffda');oval(3.6,3.6,'#f9fff8');
  }else if(id===55){
    oval(9,9,'#edc53d3e');oval(8,8,'#f5cd4c');oval(7,7,'#ffe799');oval(5.5,5.5,'#fffde0');
  }else if(id===52||id===53){
    const red=id===52;
    oval(6.9,4.6,red?'#e5253a6a':'#476afa6a');
    oval(5.96,3.9,red?'#ff5c4e':'#5276ef');oval(5.44,3.4,red?'#ffcead':'#b9cdff');
    oval(4.85,2.95,'#fff');
  }else if(id===50){
    oval(7.4,6,'#7748909c');oval(6.7,4.9,'#1b0c1c');oval(5.9,4.5,'#07000b');
  }else if(id===51){
    oval(8.6,8.6,'#584afe28');oval(6.9,6.9,'#7365ff99');oval(5.9,5.9,'#b1baff');
    oval(5.25,5.25,'#ebefff');oval(4.42,4.42,'#fff');
  }else if(id===49){
    g.scale(.68,.68);
    oval(14.5,14.5,'#ff636536');oval(10.5,10.5,'#47152a');
    for(let i=0;i<5;i++){
      g.rotate(2*Math.PI/5);
      g.save();g.translate(10,0);
      oval(5,3.9,'#b94c5f');oval(4.5,3.4,'#f69e9c');oval(3.9,2.82,'#fff3da');oval(2.9,2,'#fff');
      g.restore();
    }
    oval(6.8,6.8,'#211220');
    g.fillStyle='#fbaba1';g.fill(new Path2D('M0 -6A6 6 0 0 1 0 6A3 3 0 0 1 0 0A3 3 0 0 0 0 -6'));
    g.translate(0,-3);oval(1.25,1.25,'#fff0cf');
    g.translate(0,6);oval(1.25,1.25,'#290b18');
  }else if(id===45||id===46||id===47){
    const blue=id===47;
    if(id===45)g.scale(.92,.92);
    oval(7,5.6,blue?'#5757f054':'#5ee3f44d');
    g.fillStyle=blue?'#5958fa':'#4cdbc9';
    g.fill(new Path2D('M-6 0Q5 -9 6 0Q5 9 -6 0Z'));
    g.fillStyle=blue?'#b1bdff':'#aefbff';
    g.fill(new Path2D('M-5 0Q4 -7 5 0Q4 7 -5 0Z'));
    oval(3.9,2.84,'#fff');
  }else if(id===48){
    const g1=g.createRadialGradient(0,0,0,0,0,16);
    for(const [k,c] of [[0,'#fff'],[.37,'#fff'],[.47,'#f1eaff'],[.57,'#b9a5ff'],[.7,'#7159ff75'],[1,'#4c46fb00']] as const)g1.addColorStop(k,c);
    g.fillStyle=g1;g.fillRect(-16,-16,32,32);
  }else if(id===42||id===44){
    const gold=id===44;
    const scale=(s:number,color:string)=>{
      g.save();g.scale(s,s);g.fillStyle=color;
      g.fill(new Path2D('M8 0Q6 5 -4 6.2L-3 3.5L-5 0L-3 -3.5L-4 -6.2Q6 -5 8 0Z'));
      g.restore();
    };
    scale(1.18,gold?'#ff8e3f47':'#f4254350');
    scale(1,gold?'#fc841c':'#ea223b');scale(.86,gold?'#ffca61':'#ff7d87');
    scale(.69,gold?'#f79527':'#c91238');
    oval(4.5,1.7,gold?'#ffefd3':'#ffe5ec');oval(3.5,1.1,'#fff');
  }else if(id===43){
    oval(8.2,4.6,'#ed19354d');oval(7.2,4,'#fc6b75');oval(6.53,3.5,'#ffa1ab');
    oval(5.56,2.95,'#fff2ee');oval(4.93,2.58,'#fff');
  }else if(id===39||id===40||id===41){
    if(id===40)g.scale(.54,.56);
    if(id===41)g.scale(.56,.68);
    const sky=id===41;
    oval(15.4,8.3,sky?'#23b6ed42':'#492aff3d');
    oval(14.1,7.45,sky?'#0b9ddc':'#4737eb');
    oval(13.2,6.8,sky?'#41ebfa':'#554eff');
    oval(12,6.2,sky?'#97ffff':'#b5abff');
    oval(10,5.04,sky?'#e1ffff':'#dad8ff');oval(8.05,4.22,'#fff');
    g.fillStyle=sky?'#a4ddff88':'#9186ff9e';
    g.fill(new Path2D('M-6 0L-14 -3L-11 0L-14 3Z'));
  }else if(id===38){
    oval(8.4,5.6,'#ff46c82c');oval(6.45,4.4,'#fc65c982');
    oval(5.87,3.8,'#ec75bf');oval(5.35,3.26,'#ffcafa');oval(4.4,2.81,'#fff9ff');
  }else if(id===37){
    const light=g.createRadialGradient(0,0,0,0,0,15.8);
    for(const [k,c] of [[0,'#fff'],[.39,'#fff'],[.46,'#fff4ee'],[.51,'#ff9aa7'],[.59,'#ff3459'],[.74,'#ff1b486a'],[1,'#fa173100']] as const)light.addColorStop(k,c);
    g.fillStyle=light;g.fillRect(-16,-16,32,32);
  }else if(id===35){
    oval(7.1,4.2,'#bf51bd70');oval(6.3,3.65,'#fa8ee6');
    oval(5.45,3.05,'#ffeafd');oval(4.85,2.65,'#fff');
  }else if(id===36){
    oval(7.6,7.6,'#dd36d93d');oval(6.5,6.5,'#db49cb');
    oval(5.75,5.75,'#ffbcfa');oval(4.9,4.9,'#fff4ff');oval(4.35,4.35,'#fff');
  }else if(id===33){
    oval(14.7,14.7,'#24213992');
    oval(13.9,13.9,'#161323');oval(13.36,13.36,'#03020a');
  }else if(id===34){
    oval(15,15,'#747cff21');oval(13.2,13.2,'#7971fa4f');
    oval(11.8,11.8,'#8077fa80');oval(10.55,10.55,'#7874f4');
    oval(9.85,9.85,'#c9cbff');oval(9.12,9.12,'#eeeaff');
    oval(8.5,8.5,'#fff');
  }else if(id===32){
    const heat=g.createRadialGradient(0,0,0,0,0,14);
    heat.addColorStop(0,'#fff');heat.addColorStop(.38,'#fff');
    heat.addColorStop(.5,'#ffe68e');heat.addColorStop(.57,'#ed9a28');
    heat.addColorStop(.74,'#d5701858');heat.addColorStop(1,'#e2a53100');
    g.fillStyle=heat;g.fillRect(-14,-14,28,28);
    g.fillStyle='#eeae42a5';g.fill(new Path2D('M-3 6L-12 4L-8 1L-15 0L-11 -4L-4 -6Z'));
    oval(5.63,5.63,'#fff');
  }else if(id===31){
    const heat=g.createRadialGradient(0,0,0,0,0,15);
    heat.addColorStop(0,'#fff');heat.addColorStop(.37,'#fffde5');heat.addColorStop(.44,'#ffcf9a');
    heat.addColorStop(.51,'#ff6854');heat.addColorStop(.61,'#fe2f24de');heat.addColorStop(.8,'#fa202966');
    heat.addColorStop(1,'#ff172400');g.fillStyle=heat;g.fillRect(-15,-15,30,30);
    g.fillStyle='#ff9b6c88';g.fill(new Path2D('M-3 5Q-10 6 -14 2L-8 2L-15 -3L-5 -5Z'));
    oval(5.95,6.1,'#fffdf6');
  }else if(id===29||id===30){
    const hot=id===30;
    oval(9.7,9.7,hot?'#fb21462a':'#7c8dff38');
    oval(7.3,7.3,hot?'#ff213d8a':'#6075f9ac');
    oval(6.6,6.6,hot?'#f0183c':'#465bca');
    oval(5.85,5.85,hot?'#ff848e':'#a6a9ff');
    oval(4.7,4.7,'#fffeff');
  }else if(id===26||id===27){
    const blue=id===27;
    const tip=(d:string,c:string)=>{g.fillStyle=c;g.fill(new Path2D(d))};
    oval(8.4,7.3,blue?'#5f96ff47':'#53ff8150');
    tip('M-6 -6L1 -6L8 0L1 6L-6 6L-4 0Z',blue?'#303a9e':'#0b6b47');
    tip('M-5.4 -5L1 -5L7 0L1 5L-5.4 5L-3 0Z',blue?'#708fff':'#41dc70');
    tip('M-5 -4L0 -4L5.5 0L0 4L-5 4L-2 0Z',blue?'#c2d1ff':'#ccffd6');
    tip('M-3 -2.4L0 -2.4L4.25 0L0 2.4L-3 2.4L-1 0Z','#fff');
  }else if(id===25||id===28||id===59||id===67){
    const star=(r:number,ratio:number,c:string)=>{
      g.fillStyle=c;g.beginPath();
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5-Math.PI/2,d=i%2?r*ratio:r;
        g.lineTo(Math.cos(a)*d,Math.sin(a)*d);
      }
      g.closePath();g.fill();
    };
    if(id===67){
      g.scale(.88,.88);
      oval(8.3,8.3,'#fd56ff47');oval(6.45,6.45,'#ed84ff5c');
      star(6.9,.61,'#eb65ec');star(5.96,.64,'#fbb3ff');
      star(5.1,.65,'#ffecff');star(4.13,.65,'#fff');
    }else if(id===28||id===59){
      if(id===59){
        oval(9.7,9.7,'#4244ed33');oval(7.2,7.2,'#5550fd52');
        g.scale(.75,.75);
      }
      g.scale(.86,.86);
      oval(8.7,8.7,'#719dff4d');
      star(8.5,.53,'#546aff');star(7.7,.57,'#9bbcff');
      star(6.55,.57,'#d6e3ff');star(5.25,.59,'#fff');
    }else{
    oval(8.2,8.2,'#78ffd51a');
    star(8.35,.5,'#1bab87');star(7.5,.53,'#82ffb2');
    star(6.2,.55,'#c6fce0');star(5.25,.55,'#fff');
    }
  }else if(id===23||id===24){
    const green=id===24;
    const rect=(r:number,color:string)=>{
      g.fillStyle=color;g.beginPath();g.roundRect(-r,-r,2*r,2*r,r*.21);g.fill();
    };
    rect(8.8,green?'#68ec6647':'#e094ff47');
    rect(7.05,green?'#78d45f':'#9e54c4');
    rect(6.45,green?'#c1ffa1':'#faddff');
    rect(5.2,green?'#f0ffde':'#f9ecff');
    rect(4.1,green?'#c9ffb6':'#daa5ed');
    rect(3.35,green?'#82c660':'#a860ba');
    rect(2.21,green?'#a5e385':'#b683d9');
    oval(1.48,1.48,green?'#edffce':'#fcdfff');
  }else if(id===22){
    oval(13.8,12.7,'#ff132017');oval(11.1,10.2,'#f20b1e38');
    oval(9.8,8.9,'#ed071558');oval(8.5,7.7,'#e722268a');
    oval(7.1,6.7,'#ff6964');oval(6.3,6.1,'#ffe9d4');oval(5.65,5.65,'#fff');
  }else if(id===19){
    const orb=g.createRadialGradient(0,0,0,0,0,16);
    for(const [k,c] of [[0,'#fff'],[.4,'#fffaf9'],[.58,'#ffe1e3'],[.66,'#ffcacf'],[.69,'#ff8f96'],[.76,'#ed333cf9'],[.82,'#ed1824eb'],[.91,'#eb142781'],[1,'#d5002200']] as const)orb.addColorStop(k,c);
    g.fillStyle=orb;g.fillRect(-16,-16,32,32);
  }else if(id===20||id===21){
    const red=id===20;
    oval(13,13,red?'#ff373c14':'#ff22fc16');oval(10,10,red?'#ff41453d':'#ff15e938');
    oval(8.8,8.8,red?'#ff333376':'#ec00ff8c');oval(7.8,7.8,red?'#ff4047':'#ed39ee');
    oval(6.8,6.8,red?'#ffadad':'#ffafff');oval(6.2,6.2,'#fff');
  }else if(id===18){
    g.fillStyle='#6b5a365e';g.fillRect(-7.5,-7,15,14);
    g.fillStyle='#fcef60';g.fillRect(-7,-6.55,14,13.1);
    g.fillStyle='#fffd9e';g.fillRect(-6.25,-5.85,12.5,11.7);
    g.fillStyle='#fffbd9';g.fillRect(-5.25,-4.8,10.5,9.6);
    oval(3.7,3.7,'#fff362');oval(2.45,2.45,'#cfbb3b');oval(1.4,1.4,'#efdb66');
  }else if(id===16){
    oval(6.6,4,'#280f32cf');oval(6.1,3.65,'#c059ac');oval(5.62,3.2,'#ffb7f6');oval(4.7,2.74,'#fff3ff');oval(3.6,2,'#fff');
  }else if(id===17){
    oval(13.5,13.5,'#221336d9');oval(12.5,12.5,'#b84c9d');oval(11.7,11.7,'#f597e7');oval(10.4,10.4,'#ffe4fd');oval(9.45,9.45,'#fff');
  }else if(id===15){
    oval(6.71,3.98,'#331931bc');oval(6.1,3.5,'#d5a541');oval(5.6,3.04,'#ffff99');oval(4.72,2.6,'#fffdeb');
  }else if(id===13||id===14){
    const warm=id===14;
    oval(13,6.45,'#26092b9a');oval(12.25,6.03,warm?'#de1539':'#e2cb16');
    oval(11.12,5.45,warm?'#ff6981':'#fff24d');oval(10.1,4.55,warm?'#ff8ca0':'#ffff84');
    oval(8.85,3.8,warm?'#fff2f7':'#ffffce');oval(7.32,3,'#fff');
  }else if(id>=9&&id<=12){
    const [rim,band]=[
      ['#af65bd','#ffc3fa'],['#4ab4d0','#a8faff'],
      ['#44b654','#baff99'],['#c5a432','#fffa83'],
    ][id-9];
    oval(6.6,4.1,'#1f0b2cbd');oval(6.1,3.7,rim);oval(5.58,3.37,band);
    oval(4.8,2.77,'#fffef4');oval(4,2.25,'#fff');
  }else if(id===7){
    const haze=g.createRadialGradient(-3,0,0,-3,0,13);
    haze.addColorStop(0,'#ff624fce');haze.addColorStop(.53,'#ff303542');haze.addColorStop(1,'#e31e3600');
    g.fillStyle=haze;g.fillRect(-16,-13,26,26);g.scale(1,1.16);
    const blade=(d:string,c:string)=>{
      g.fillStyle=c;g.fill(new Path2D(d));
    };
    blade('M-14 -2L-8 -3L-8 -5L-5 -5L-4 -4Q6 -5 15 0Q7 5 -5 4L-7 5L-8 5L-8 3L-14 2Z','#320c29');
    blade('M-13 -1.5L-6 -2L-6 2L-13 1.5Z','#925357');
    blade('M-5 -3.6Q5 -4 13 0Q5 4 -5 3.6Z','#d12b4c');
    blade('M-3 -3.1L2 -3.1L12.5 0L1 3.1L-3 3.1Z','#f96c6d');
    blade('M-1 -2.8Q7 -2.6 13 0L1 2.8Z','#fff8ee');
    blade('M-7 -4.4L-5 -4.4V4.4H-7Z','#ffa890');
    blade('M-6 -1L13 0L-6 1Z','#fff');
  }else if(id===8){
    oval(14.7,14.7,'#f11a3928');oval(13.1,13.1,'#d9224566');
    oval(12.3,12.3,'#eb7784');oval(11.65,11.65,'#ffc4cd');
    oval(10.5,10.5,'#fff8ff');oval(9.4,9.4,'#fff');
  }else if(id===6){
    oval(7.4,4.9,'#f489461f');oval(6.5,4.2,'#fff6a299');
    oval(5.9,3.7,'#fff2b5');oval(5.35,3.36,'#fffef3');oval(4.3,2.6,'#fff');
  }else if(id===5){
    oval(6.6,3.87,'#0b142bb5');
    oval(6,3.55,'#7076cf');oval(5.4,3.1,'#b6c2ff');
    oval(4.8,2.68,'#f2f4ff');oval(3.9,2,'#fff');
  }else if(id===2){
    oval(8.2,8.2,'#0b052c');
    oval(7.4,7.4,'#4533c3');
    oval(6.4,6.4,'#6d89fb');
    oval(5.45,5.45,'#e4f7ff');
    oval(4.6,4.6,'#fff');
  }else if(id===4){
    oval(14,6.5,'#481734');
    oval(13.1,5.9,'#d3123d');
    oval(12,5.1,'#ff607c');
    oval(10.4,3.9,'#ffcfdd');
    oval(9,3.15,'#fff');
  }else{
    const lime=id===1;
    oval(6.68,3.92,'#0f152fa6');
    oval(6.05,3.5,lime?'#64ab71':'#be912b');
    oval(5.4,3.02,lime?'#b0fdaf':'#ffe984');
    oval(4.6,2.53,lime?'#eeffef':'#ffffea');
    oval(3.8,2.1,'#fff');
  }
  stamps.set(id,tile);
  return tile;
}
export function mark(ctx:Pen,id:number,x:number,y:number,u:number,v:number,alpha:number,t:number,k:number){
  ctx.save();ctx.translate(x,y);
  ctx.globalAlpha*=alpha;
  if(id===61)ctx.scale(1.23,1.23);
  if(id===49)ctx.scale(1.8,1.8);
  if(id===48)ctx.scale(1.57,1.57);
  if(id===37)ctx.scale(1.65,1.65);
  if(id===33)ctx.scale(1.42,1.42);
  if(id===19)ctx.scale(3.5,3.5);
  if(id===18)ctx.scale(.8,.8);
  if(id===60)ctx.scale(.8,.8);
  if(id===49||id===61)ctx.rotate(5.7*t+k*2.1);
  else if(id===25||id===28||id===67)ctx.rotate(k*3.61+t*(k%2?-3.6:3.6));
  else if(id!==64&&id!==65&&id!==22&&id!==2&&id!==8&&id!==17&&!(id>=19&&id<=21))ctx.rotate(Math.atan2(v,u));
  if(id===57&&Math.hypot(u,v)<.118){
    ctx.save();ctx.globalAlpha*=Math.min(1,(.118-Math.hypot(u,v))/.047);
    const bloom=ctx.createRadialGradient(0,0,1,0,0,24);
    bloom.addColorStop(0,'#ffb399');bloom.addColorStop(.46,'#ff3033b5');bloom.addColorStop(1,'#ff1a2400');
    ctx.fillStyle=bloom;ctx.fillRect(-24,-24,48,48);ctx.restore();
  }
  if(id===7&&alpha<1){
    const q=1-alpha;
    ctx.save();ctx.globalAlpha*=q;
    const flash=ctx.createRadialGradient(0,0,2,0,0,24);
    flash.addColorStop(0,'#fff5e2');flash.addColorStop(.43,'#ff472d');flash.addColorStop(1,'#ae072900');
    ctx.fillStyle=flash;ctx.fillRect(-24,-24,48,48);ctx.restore();
  }
  if(id===13||id===32||id===33||id===35||id===50){
    const color=Math.max(0,Math.min(1,Math.hypot(u,v)-1));
    if(color<1)ctx.drawImage(stamp(id),-16,-16,32,32);
    ctx.globalAlpha*=color;
    if(color>0)ctx.drawImage(stamp(id===50?51:id===35?36:id===33?34:id===32?31:14),-16,-16,32,32);
  }else ctx.drawImage(stamp(id),-16,-16,32,32);
  ctx.restore();
}

export function ribbons(ctx:Pen,lines:Path2D){
  ctx.save();
  ctx.lineJoin='round';ctx.lineCap='round';
  function light(width:number,tone:string){
    ctx.lineWidth=width;ctx.strokeStyle=tone;ctx.stroke(lines);
  }
  light(15,'#ed254b26');light(11.5,'#ee294546');light(9,'#fd435c69');
  light(7,'#ff75899f');light(5.5,'#ffadb8');light(4.1,'#ffdee0');light(3.4,'#fff');
  ctx.restore();
}
// 游戏里的激光是一张梭形贴图拉长，两头收尖，不是等宽的长条。
export type Streak=number[];
function spindle(lines:Streak[],width:number){
  const path=new Path2D();
  for(const p of lines){
    const n=p.length/2-1,steps=n===1?10:n;
    const left:number[]=[],right:number[]=[];
    for(let i=0;i<=steps;i++){
      const s=i/steps,q=s*n,j=Math.min(n-1,Math.floor(q)),r=q-j;
      const x=p[2*j]+(p[2*j+2]-p[2*j])*r,y=p[2*j+1]+(p[2*j+3]-p[2*j+1])*r;
      const l=Math.max(0,j-(r?0:1)),m=Math.min(n,j+1);
      const dx=p[2*m]-p[2*l],dy=p[2*m+1]-p[2*l+1],d=Math.hypot(dx,dy)||1;
      const w=width*(.09+.41*(4*s*(1-s))**.62);
      left.push(x-dy/d*w,y+dx/d*w);right.push(x+dy/d*w,y-dx/d*w);
    }
    path.moveTo(left[0],left[1]);
    for(let i=2;i<left.length;i+=2)path.lineTo(left[i],left[i+1]);
    for(let i=right.length-2;i>=0;i-=2)path.lineTo(right[i],right[i+1]);
    path.closePath();
  }
  return path;
}
export function blades(ctx:Pen,lines:Streak[],curved:boolean,alpha:number){
  ctx.save();ctx.globalAlpha*=alpha;
  const light=(width:number,color:string)=>{ctx.fillStyle=color;ctx.fill(spindle(lines,width))};
  if(curved){
    light(17,'#ff42df20');light(12.5,'#ff32e140');light(10,'#ed28eacc');
    light(8.2,'#ff75fb');light(6.4,'#ffd7ff');light(4.6,'#fff');
  }else{
    light(16,'#86ffbc22');light(12,'#86ffbc42');light(9.6,'#73ff86a6');
    light(8,'#afffcd');light(6,'#f4fff6');light(4,'#fff');
  }
  ctx.restore();
}
export function reflected(ctx:Pen,x:number,y:number,u:number,v:number,a:number){
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
  ctx.globalAlpha*=a;
  const d=Math.hypot(u,v),line=[[0,0,d,0]];
  const light=(width:number,c:string)=>{ctx.fillStyle=c;ctx.fill(spindle(line,width))};
  light(13,'#685eff35');light(10,'#898af780');light(8,'#bcb7f7');light(5.4,'#fff');
  const g=ctx.createRadialGradient(d,0,0,d,0,9);
  g.addColorStop(0,'#fff');g.addColorStop(.3,'#cadbff');
  g.addColorStop(.52,'#8c7aea');g.addColorStop(1,'#6e69fb00');
  ctx.fillStyle=g;ctx.fillRect(d-10,-10,20,20);ctx.restore();
}

export function curtain(ctx:Pen,x:number,y:number,u:number,v:number,a:number,sword=false){
  ctx.save();
  ctx.translate(x,y);ctx.rotate(-Math.atan2(u,v));
  const h=Math.hypot(u,v),w=Math.max(.035,(a-.16)/.84);
  ctx.globalAlpha*=Math.min(1,a*5)*(.55+.45*w);
  ctx.scale(w*(sword?.8:1),1);
  const edge=ctx.createLinearGradient(-11,0,11,0);
  for(const [d,c] of [[0,'#4937ff00'],[.16,'#5037fa39'],[.22,'#7970ff96'],[.26,'#b8c6ff'],[.32,'#f3f6ff'],[.39,'#fff'],[.61,'#fff'],[.68,'#f3f6ff'],[.74,'#b8c6ff'],[.78,'#7970ff96'],[.84,'#5037fa39'],[1,'#4937ff00']] as const)edge.addColorStop(d,c);
  ctx.fillStyle=edge;ctx.fillRect(-11,0,22,h);
  const blue=ctx.createLinearGradient(0,0,0,133);
  blue.addColorStop(0,'#3134ff');blue.addColorStop(.43,'#5e46fdcc');blue.addColorStop(.82,'#86a6ff6a');blue.addColorStop(1,'#c7e4ff00');
  ctx.fillStyle=blue;ctx.fillRect(-5.3,0,10.6,133);
  ctx.restore();
  if(!u||sword){
    ctx.save();ctx.globalAlpha*=Math.min(1,a*7);
    const core=ctx.createRadialGradient(x,y,0,x,y,21);
    core.addColorStop(0,'#fff');core.addColorStop(.39,'#fff');
    core.addColorStop(.54,'#e3dbff');core.addColorStop(.7,'#8c62fa77');core.addColorStop(1,'#8763fb00');
    ctx.fillStyle=core;ctx.fillRect(x-21,y-21,42,42);ctx.restore();
  }
}

export function sweepLight(ctx:Pen,x:number,y:number,u:number,v:number,alpha:number){
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
  ctx.scale(1,Math.max(.02,alpha));ctx.globalAlpha*=Math.min(1,alpha*4);
  const g=ctx.createLinearGradient(0,-23,0,23);
  for(const [d,c] of [[0,'#3943ff00'],[.14,'#2f41ff60'],[.26,'#4d71ffcf'],[.35,'#93aaff'],[.44,'#fff'],[.56,'#fff'],[.65,'#93aaff'],[.74,'#4d71ffcf'],[.86,'#2f41ff60'],[1,'#3943ff00']] as const)g.addColorStop(d,c);
  ctx.fillStyle=g;ctx.fillRect(-8,-23,Math.hypot(u,v)+8,46);
  ctx.restore();
}

// Source frame numbers refer to the beginning of the registered crop,
// including the 47 frames preceding the old P118 sample.
export function trinityLaunches(d:Uint16Array,lead:number){
  const result:number[]=[];
  const add=(g:number,f:number,x:number,y:number,angle:number)=>{
    result.push(g,Math.round((f-lead*30)*10),Math.round(100*x),Math.round(100*y),Math.round(angle)%36000);
  };
  const copy=(i:number,offset:number)=>add(d[i],d[i+1]/10+offset,d[i+2]/100,d[i+3]/100,d[i+4]);
  for(let i=0;i<30;i+=5)copy(i,lead*30);
  // 蓝阵的后五轮，每 90 帧一轮，三处一组，最后一轮是四个角。
  const blue=[[96,31,16,184,176,184],[16,39,176,39,96,192],[24,112,168,21,168,203],
    [24,21,168,112,24,203],[24,21,168,21,24,203,168,203]];
  for(const [j,at] of blue.entries())for(let k=0;k<at.length;k+=2)
    add(0,352+90*j,at[k],at[k+1],d[5*((j+k/2)%6)+4]);
  // 绿阵每次都落在自机刚待过的位置，间隔从 45 帧缩到 10 帧。
  const green=[[850,119,137],[896,30,26],[939,127,25],[979,163,71],[1018,179,125],
    [1055,168,195],[1090,126,214]];
  for(const [j,[f,x,y]] of green.entries())add(1,f,x,y,d[34+5*j]);
  for(let i=30;i<80;i+=5)copy(i,856-69+lead*30);
  const end=[[1384,90,189],[1405,16,151],[1424,10,87],[1443,28,22],[1461,56,29],[1477,119,24],
    [1494,142,29],[1509,150,45],[1523,144,68],[1535,178,112],[1547,188,155],[1558,181,177],[1570,168,207],
    [1582,135,212],[1592,97,208],[1603,68,203],[1613,54,210],[1622,40,178],[1631,32,164],[1641,36,138],
    [1652,32,158],[1663,20,90],[1672,18,58],[1683,27,38]];
  for(const [j,[f,x,y]] of end.entries())add(1,f,x,y,d[34+5*(j%10)]);
  const red=[1833,1893,1949,2002,2051,2098,2141,2181,2220,2256,2289,2322,2353];
  for(const [j,f] of red.entries())for(let k=0;k<3;k++){
    const a=(15*(j-red.length-1)+120*k)*Math.PI/180;
    add(2,f,96.15+96*Math.cos(a),112.25+96*Math.sin(a),d[84+5*(j*3+k)]);
  }
  for(let i=80;i<d.length;i+=5)copy(i,1838-69+lead*30);
  return Uint16Array.from(result);
}

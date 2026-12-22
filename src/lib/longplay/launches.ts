// Source frame numbers refer to the beginning of the registered crop,
// including the 47 frames preceding the old P118 sample.
export function trinityLaunches(d:Uint16Array,lead:number){
  const result:number[]=[];
  const add=(g:number,f:number,x:number,y:number,angle:number)=>{
    result.push(g,Math.round((f-lead*30)*10),Math.round(100*x),Math.round(100*y),Math.round(angle)%36000);
  };
  const copy=(i:number,offset:number)=>add(d[i],d[i+1]/10+offset,d[i+2]/100,d[i+3]/100,d[i+4]);
  for(let i=0;i<30;i+=5)copy(i,lead*30);
  for(const [j,f] of [300,345,390,435,480,525,570,615,660,705,750].entries()){
    for(let k=0;k<2;k++){
      const a=Math.PI*(k+j/4);
      add(0,f,96+68*Math.cos(a),112+68*Math.sin(a),d[5*(j%6)+4]);
    }
  }
  const green=[[846,131,157],[890,94,102],[933,56,21],[976,152,40],[1014,174,84],
    [1054,180,166],[1089,136,203],[1124,93,202]];
  for(const [j,[f,x,y]] of green.entries())add(1,f,x,y,d[34+5*j]);
  for(let i=30;i<80;i+=5)copy(i,856-69+lead*30);
  const end=[[1399,54,171],[1418,34,128],[1443,24,87],[1460,58,39],[1493,101,21],
    [1510,148,45],[1527,172,82],[1544,173,124],[1559,153,159],[1573,129,185],
    [1587,96,196],[1601,63,185],[1615,38,157],[1628,22,119],[1641,23,82],[1654,45,49]];
  for(const [j,[f,x,y]] of end.entries())add(1,f,x,y,d[34+5*(j%10)]);
  const red=[1790,1850,1908,1963,2015,2064,2111,2154,2195,2233,2269,2302,2334,2364];
  for(const [j,f] of red.entries())for(let k=0;k<3;k++){
    const a=(15*(j-red.length-1)+120*k)*Math.PI/180;
    add(2,f,96.15+96*Math.cos(a),112.25+96*Math.sin(a),d[84+5*(j*3+k)]);
  }
  for(let i=80;i<d.length;i+=5)copy(i,1838-69+lead*30);
  return Uint16Array.from(result);
}

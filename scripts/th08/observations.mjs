import { keep } from './palette.mjs';
export function sample(buffer) {
  const a=new Int32Array(buffer.buffer,buffer.byteOffset,buffer.length/4);
  const f=new Float32Array(a.buffer,a.byteOffset,a.length);
  const [part,no,n]=a, times=Array.from(a.slice(3,3+n));
  let pos=3+2*n;
  const frames=[], hist=[];
  for(let i=0;i<n;i++){
    const pixels=[], buckets=Array.from({length:28*24},()=>[]);
    const density=[0,0,0,0];
    for(let k=a[3+n+i];k--;pos+=9){
      const x=f[pos],y=f[pos+1],b=f[pos+2],g=f[pos+3],r=f[pos+4],v=f[pos+5],w=f[pos+6],base=f[pos+7],diff=f[pos+8];
      if(x<0 || x>=192 || y<0 || y>=224 || !keep(part,x,y,b,g,r,v,w,base,diff,i))continue;
      const cell=buckets[(y>>3)*24+(x>>3)];
      if(cell.some(p=>Math.abs(p.x-x)<1.65 && Math.abs(p.y-y)<1.65))continue;
      const p={i,x,y,b,g,r,v,w,base,diff,used:false};
      pixels.push(p);
      cell.push(p);
      density[Math.min(3,Math.floor(y/56))]++;
    }
    frames.push({pixels,buckets});
    hist.push(density);
  }
  if(pos!==a.length)throw Error('truncated');
  return {part,no,n,times,frames,hist};
}

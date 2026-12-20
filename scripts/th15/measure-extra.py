"""Cross-check the shifted entrances late in the last two Extra cards."""
import json
from pathlib import Path
import subprocess
import sys
import numpy as np
from scipy.spatial import cKDTree
from hecatia import starlight,needles

root=Path(__file__).resolve().parents[2]
draw="""
import {field} from './src/lib/th15/engine.ts';
import {readFileSync} from 'node:fs';
const [no,lo,hi]=process.argv.slice(1).map(Number);
const b=readFileSync('public/danmaku/th15/'+no+'.bin');
const raw=new Uint16Array(b.buffer,b.byteOffset,b.byteLength/2);
const m=field(no,raw.subarray(4+2*raw[2]+raw[3]));
for(let f=lo;f<hi;f++){
  const points=[];
  m.visit(f/30,(id,x,y,u,v,a)=>{
    if(x>=3 && x<189 && y>=14 && y<218 && a>.4)points.push([x,y]);
  });
  console.log(JSON.stringify(points));
}
"""

def compare(folder,no,start,end,delta):
 raw=subprocess.check_output(['node','--input-type=module','-e',draw,str(no),str(start),str(end)],cwd=root)
 model=[np.array(json.loads(line)).reshape(-1,2) for line in raw.splitlines()]
 images=np.load(folder/f'field{no}.npy',mmap_mode='r')
 score=np.zeros(3)
 count=0
 for f,points in enumerate(model,start):
  if not len(points):continue
  count+=len(points)
  for i,s in enumerate([0,21,-21]):
   im=images[f+delta+s]
   z=starlight(im)
   real=np.c_[z.real,z.imag]
   if no==119:real=np.vstack([real,needles(im)[:,:2]])
   score[i]+=np.sum(cKDTree(real).query(points,distance_upper_bound=3)[0]<3)
 print(no,start,end,delta,count,'model centres near bright peaks, aligned / +21 / -21',np.round(score/count,4))

if __name__=='__main__':
 folder=Path(sys.argv[1])
 compare(folder,118,330,531,856)
 compare(folder,118,610,814,1838)
 compare(folder,119,684,825,1327)

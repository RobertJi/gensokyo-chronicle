"""Every sampled frame contributes to a spatial comparison. Also compare
against a shifted copy to expose matches caused solely by high density."""
import sys,json
import numpy as np
from scipy.spatial import cKDTree
from pathlib import Path
from calibrate import sample,detect

def align(folder,n):
 images,_=sample(folder,n)
 model=json.loads((folder/('model%d.json'%n)).read_text())
 assert len(images)==len(model)
 real=[detect(n,im,i) for i,im in enumerate(images)]
 score=np.zeros(3)
 sizes=[];counts=[]
 for i,points in enumerate(model):
  targets=[]
  for id,x,y,u,v,a in points:
   if a<.32:continue
   if 140<=id<200:
    m=max(1,int(np.hypot(u,v)/2))
    targets.extend((x+u*j/m,y+v*j/m)for j in range(m))
   elif 0<x<192 and 12<y<218:
    targets.append((x,y))
  sizes.append(len(real[i]))
  counts.append(len(targets))
  if not targets:continue
  tree=cKDTree(targets)
  for j,delta in enumerate([0,-21,21]):
   p=real[(i+delta)%len(model)]
   if len(p):score[j]+=np.sum(tree.query(p,distance_upper_bound=3.0)[0]<3)
 hits,early,late=score/max(1,sum(sizes))
 return dict(frames=len(model),points=sum(sizes),coverage=round(float(hits),4),shift=round(float(max(early,late)),4))

if __name__=='__main__':
 folder=Path(sys.argv[1])
 for n in map(int,sys.argv[2:]):
  data=align(folder,n)
  print(n,*data.values(),flush=True)
  (folder/('score%d.json'%n)).write_text(json.dumps(data))

"""Separate the round scatter from the two zigzag families and estimate
the moving source from circular fits at the predicted radius."""
import numpy as np
from measure import peaks
from duet import ring
def thunder(im):
 p=peaks(0,im)
 x,y,b,g,r,v,w,z,d=p.T
 light=(g>b+14)&(r>b+20)&(w>111)&(v>130)&(d>32)
 big=light&(b>145)&(v>220)&(d>76)
 red=(r>b+36)&(r>g+45)&(v>145)&(w>129)&(d>54)
 return [x[mask]+1j*y[mask] for mask in (big,light&~big,red)]

def calibrate(n,ims):
 k={60:1.196,61:.995}.get(n,1)
 speed={60:1,61:1.4}.get(n,2)
 z=[thunder(im)[0]for im in ims]
 rows=[]
 for j in range(14):
  g=[]
  for f in range(round((j*30+3+17/speed)/k),min(len(ims),round((j*30+3+74/speed)/k)),2):
   h=(f*k-j*30-3)*speed
   a=ring(z[f],16,h-7,h+7)
   if not a or a[-1]<6:continue
   x,y,r,theta,count=a
   g.append([x,y,f*k-r/speed,theta])
  if not g:break
  x,y,t,_=np.median(g,0)
  phase=np.angle(np.mean(np.exp(16j*np.deg2rad(np.array(g)[:,3]))),deg=True)/16
  rows.extend([round(128*x),round(128*y),round(64*t),round(128*(phase%360))])
 return rows

import numpy as np
import cv2 as cv
from measure import peaks
def grains(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(g>b+5)&(v>212)&(w>198)&(r>b+6)&(y>12)]
def landXY(im):
 z=grains(im)
 return np.c_[z.real,z.imag]

from scales import table,nearest
# The field moves during the two impacts. Estimate radial rates against
# the fixed field, never applying a screen translation to the drawing.
def percussion(images,t):
 obs=[landXY(im)for im in images]
 cells=table(obs)
 out=[]
 for i,(x,y,phase) in enumerate([(96.4,72.75,.97),(96.35,62.8,1.24),(101.8,72.45,.59),(106,60.2,1.08),(116.4,67,-1.12),(87.9,82.8,.64),(93.3,81.6,.52)]):
  h=5.24+45*i
  k=[89.5,209.5,329.5][0 if i<2 else 1 if i<5 else 2]
  ii=np.where((t>k+10)&(t<k+114))[0]
  z=x+1j*y
  def fit(heading):
   angles=heading+np.arange(140)*360/140
   axis=np.exp(1j*np.deg2rad(angles))
   offsets=np.linspace(-.51,.51,69)
   total=np.zeros((140,len(offsets)))
   for j in ii[::2]:
    q=z+axis[:,None]*(t[j]-h+(t[j]-k)*offsets)
    total+=np.maximum(0,1-(abs(q-nearest(cells,j,q))/2.5)**2)
   best=total.max(1)
   rng=np.random.default_rng(401+i)
   v=np.where(best>2.2,offsets[total.argmax(1)],rng.uniform(-.49,.49,140))
   return best.sum(),v
  options=[(*fit(phase+a),phase+a)for a in (-.2,0,.2)]
  score,v,angle=max(options,key=lambda p:p[0])
  out.extend([round(x*100),round(y*100),round((angle+3)*1000),*np.round(1000*(1+v))])
 return out

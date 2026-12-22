from measure import peaks
import numpy as np
import cv2 as cv
def white(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 ok=(w>177)&(v>174)&(b>144)&(b>r+23)&(g>92)&(d>50)&(g<204)
 return (x+1j*y)[ok]
def sweep(im):
 b,g,r=im.astype('int16').transpose(2,0,1)
 y,x=np.where((b>224)&(g>132)&(r>125))
 if len(x)<140:return np.nan,0,0
 w=x+.5-96+1j*(y+.5-224)
 q=-np.angle(w,deg=True)
 p=np.argmax(np.histogram(q,np.arange(182))[0])
 z=w[(abs(q-p)<10)&(abs(w)>22)]
 if len(z)<65:return np.nan,0,0
 a=-np.angle(z.mean())
 for _ in range(5):
  u=z*np.exp(1j*a)
  i=abs(u.imag-np.median(u.imag))<7
  if i.sum()<30:break
  b,d=np.polyfit(u.real[i],u.imag[i],1)
  a-=np.arctan(b)
 return np.degrees(a),np.median((z*np.exp(1j*a)).imag),len(z)

def dance(n,im):
 z=white(im)
 # Isolate the mirrored streams from the player's options and the laser.
 z=z[(z.imag>11)&(z.real>1)&(z.real<191)]
 if len(z):
  d=abs(z[:,None]+z.conj()-192.2)
  z=z[np.min(d,axis=1)<2.5]
 return np.c_[z.real,z.imag]

def sarugaku(n,images,t):
 for lo,hi in [(350,530),(625,800)]:
  i=np.arange(lo,hi)
  theta=np.array([sweep(images[k])[0]for k in i])
  keep=np.isfinite(theta)
  x=t[i][keep]-lo
  v,a=np.polyfit(x,theta[keep],1)
  yield from (round(a*300),round((1+v)*30000))

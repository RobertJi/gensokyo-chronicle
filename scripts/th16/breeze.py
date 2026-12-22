import numpy as np
from measure import peaks
def blossomPoints(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(b>88)&(r>113)&(g<b+7)&(g<r+4)&(v>139)&(w>147)&(d>49)]

turns={91:(11,110),92:(23,110),93:(31,115),94:(29,120)}
def fitAngle(obs,t,c,s,spin):
 vs=[]
 for ti,row in zip(t,obs):
  if not 28<ti-s<60:continue
  z=row-c
  r=abs(z);k=np.rint((r-.099*(ti-s))/1.936)
  a=np.angle(z,deg=True)-spin*(360/21-.37)*k
  vs.extend(a[(r>17)&(r<121)])
 m=np.mean(np.exp(1j*7*np.deg2rad(vs)))
 return np.angle(m,deg=True)/7,abs(m)

def cherryXY(n,im):
 z=blossomPoints(im)
 z=z[(z.imag<216)&(abs(z-96-64j)>13)&((abs(z.real-96)>9)|(z.imag<70))]
 return np.c_[z.real,z.imag]

def winders(n,images,t):
 obs=[blossomPoints(im)for im in images]
 _,p=turns[n]
 for s,c,spin in [(0,96.25+64.75j,1),(p,128+48.9j,-1)]:
  ang,score=fitAngle(obs,t,c,s,spin)
  assert score>.75,(n,ang,score)
  yield round((30+ang)*1000)

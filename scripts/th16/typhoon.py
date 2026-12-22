"""Isolate each colour before measuring the 24-fold phase."""
import cv2 as cv
import numpy as np
from fans import paper,form
from scales import table,nearest

def paired(n,im):
 p=paper(im)
 b,g,r=im.astype('f').transpose(2,0,1)
 u=p.real.astype(int);v=p.imag.astype(int)
 level=cv.blur(np.minimum(r,b),(7,7))[v,u]
 edge=cv.blur(g,(7,7))[v,u]-g[v,u]
 # Discard pale text, the dancer's purple aura, and the top HUD.
 z=np.r_[p[(level>166)&(level<221)&(edge>25)&(v>9)],paper(im,True)]
 return np.c_[z.real,z.imag]

def typhoon(n,images,t):
 for green in [False,True]:
  yield from fit_group(images,t,green)

def fit_group(images,t,green):
 n=51 if green else 50
 o=[paper(im,green) for im in images]
 c=(120 if green else 72)+.15+80.15j
 cells=table([np.c_[z.real,z.imag]for z in o])
 init=np.array([5.,10,34,60,0,30,46,2.36,-5.,-2,-3.6,.97,0] if green else
               [5.,10,34,60,34,30,46,2.5,0.,-2.,30,-30,0])
 u=np.exp(2j*np.pi*np.arange(24)/24)
 scale=np.array([1,.1,1,1,1,1,1,.04,1,.1,1,1 if n<51 else .02,0])
 cur=init.copy()
 for it in range(20):
  h,p=form(n,cur,t)
  j,i=np.where((h>=6)&(h<([37,56,83,120][it//5])))
  def model(par):return c+form(n,par,t)[1][j,i,None]*u
  pred=model(cur)
  d=nearest(cells,i[:,None],pred)-pred
  weight=np.exp(-.5*(abs(d)/max(1.5,3-it*.08))**2)
  jac=np.stack([((model(cur+v)-pred)*weight).ravel()*200 for v in np.diag(scale*.005)],axis=1)
  vec=(d*weight).ravel()
  delta=np.linalg.lstsq(np.vstack((jac.real,jac.imag,np.eye(len(cur))*9)),np.r_[vec.real,vec.imag,np.divide(init-cur,scale,out=0.*scale,where=scale>0)*9],rcond=None)[0]
  cur+=scale*delta.clip(-1,1)


 return np.rint((cur[:12]+[0,0,0,0,5,0,0,0,30,5,45,45])*[1000,1000,500,500,500,500,500,5000,500,500,500,1000])

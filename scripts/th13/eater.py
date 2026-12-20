"""Fit each radial burst by searching the position of its centre on the
16-unit orbit. The angular Fourier component gives an initial phase;
refine it over the slow and accelerated parts of the path together.
"""
import numpy as np
import cv2 as cv
from scipy.optimize import minimize

def power(n,ims):
 from scipy.ndimage import gaussian_filter
 b,g,r=np.asarray(ims).astype('f').transpose(3,0,1,2)
 z=np.minimum(np.maximum((r-b-15)/45,0),1)*np.clip((np.minimum(np.minimum(r,g),b)-85)/120,0,1)
 return np.array([cv.GaussianBlur(a,(5,5),.93)for a in z])
def aura(n,P,h,k,boss=96.25+80.25j):
 v=[.2,.2,.6,.9][n-41]
 # Scan a 16-unit circle around the caster. Search radial offset separately.
 m=np.arange(0,360,4);r=np.arange(18.5,25.6,1.)
 origins=boss+16*np.exp(np.deg2rad(m)*1j)
 a=np.exp(np.deg2rad(np.arange(360))*1j)
 A=np.zeros((len(origins),len(r),len(a)),'f')
 for f in range(max(0,int(h)+9),min(len(P),int(h+84/k)),7):
  dt=(f-h)*k
  radius=r+v*dt+.016667*max(0,dt-40)**2
  z=origins[:,None,None]+radius[None,:,None]*a
  A+=cv.remap(P[f],(z.real.reshape(-1,360)-.5).astype('f'),(z.imag.reshape(-1,360)-.5).astype('f'),cv.INTER_LINEAR).reshape(A.shape)
 sig=np.fft.rfft(A,axis=-1)
 return np.abs(sig),np.angle(sig,deg=True),m,r

def refine(n,P,t,k,count,boss):
 w,phase,q,offsets=aura(n,P,t,k,boss)
 peak=w[:,:,count]+.45*w[:,:,2*count]
 i,j=np.unravel_index(peak.argmax(),peak.shape)
 v=[.2,.2,.6,.9][n-41]
 dt=np.arange(9,103,2)
 ii=np.round(t+dt/k).astype(int);h=((ii-t)*k)[:,None]
 unit=np.exp(2j*np.pi*np.arange(count)/count)[None,:]
 init=[q[i],-phase[i,j,count]/count,offsets[j],v]
 def objective(params):
  angle,phi,offset,speed=params
  pos=boss+16*np.exp(1j*np.deg2rad(angle))
  d=offset+speed*h+np.maximum(0,h-40)**2/60
  z=pos+unit*np.exp(1j*np.deg2rad(phi))*d
  x=z.real-.5;y=z.imag-.5
  X=np.floor(x).astype(int);Y=np.floor(y).astype(int)
  u=x-X;b=y-Y
  inside=(X>=1)&(X<=189)&(Y>=12)&(Y<=222)
  X=X.clip(0,190);Y=Y.clip(0,222)
  score=np.zeros_like(x)
  for j in range(2):
   for i in range(2):
    score+=P[ii[:,None],Y+j,X+i]*(u if i else 1-u)*(b if j else 1-b)
  return -np.sum(score*inside)/inside.sum()+.001*(offset-22)**2+.34*(speed-v)**2
 a,b,r,s=minimize(objective,init,method='Powell',bounds=[(init[0]-5,init[0]+5),
   (init[1]-2,init[1]+2),(max(16,init[2]-2),min(28,init[2]+2)),(v-.13,v+.13)],
   options=dict(xtol=.004,ftol=1e-4)).x
 return [round((a%360)*128),round((b%360)*128),round(512*r),round(8192*s)]

def eater(n,im):
 P=power(n,im)
 k=[1,1.19,.995,1][n-41]
 nextBoss=[113.75+70.25j,80.25+80.25j,76.5+80.25j,77.5+80.25j][n-41]
 out=[]
 for i,x in enumerate([96.25+80.25j,nextBoss]):
  for j in range(9):
   t=[.8,0,.1,.3][n-41]+((200 if n==44 else 220)*i+5*j)/k
   count=[4,10,10,14][n-41]+(1 if n==41 else 2)*j
   out+=refine(n,P,t,k,count,x)
 return out

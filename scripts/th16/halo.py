"""Estimate the spin of each fan from consecutive radial tracks.
For rays clipped by the upper edge, also include the light after
specular reflection in the angle estimate."""
import numpy as np
import cv2 as cv
from scales import nearest,table
def beads(im,red=False):
 b,g,r=im.astype('float32').transpose(2,0,1)
 diff=r-b if red else b-r
 signal=cv.GaussianBlur(np.minimum(g,np.minimum(r,b)),(3,3),.7)
 y,x=np.where((signal>175)&(signal==cv.dilate(signal,np.ones((5,5),'uint8')))&(cv.blur(diff,(7,7))>37))
 return x+.5+1j*(y+.5)
def hot(im):return beads(im,True)

def light(im):
 b,g,r=im.astype('float32').transpose(2,0,1)
 return (np.minimum(b,g)-168).clip(0,72)*(b-r+10).clip(0,40)/2880

def shine(n,im):
 p=beads(im,n==74)
 l=light(im)
 y,x=np.where((l>.25)&(cv.blur(l,(9,9))<.42))
 p=np.r_[p,x[::4]+.5+1j*(y[::4]+.5)]
 p=p[(abs(p-96-64j)>21)&(p.imag>9)&(p.imag<220)]
 return np.c_[p.real,p.imag]

def halos(n,images,t):
 k=n-71
 cells=table([np.c_[p.real,p.imag]for p in [beads(im,k==3) for im in images]])
 laser=np.stack([cv.GaussianBlur(light(im),(3,3),.83)for im in images])
 base,dt,speed,step=[[4.4,3.11,1.447,7],[3.75,3,1.5,7],[3.1,2.5,1.5,6.85],[3.78,3,1.5,7.15]][k]
 shifts=[[0],[-15,15],[-15,15],[-30,0,30]][k]
 out=[round(base*100),round(dt*1000),round(speed*10000),len(shifts)]
 c=96.25+64.25j
 costs=[];angles=[]
 for j in range(round(360/step)):
  bias=[1.6-2*np.cos(j*.083),2*np.sin(j*.077),5*min(1,j/14),0][k]
  delta=np.arange(-4,4.01,.1)
  u=np.exp(1j*np.radians(-step*j+bias+delta[:,None]+np.array(shifts)))
  r=np.minimum(np.where(u.real>0,192-c.real,-c.real)/u.real,np.where(u.imag>0,224-c.imag,-c.imag)/np.where(abs(u.imag)<1e-8,1e-8,u.imag))
  hit=c+u*r
  reflected=np.where((hit.real<.01)|(hit.real>191.99),-1,1)*u.conj()
  h=t-(base+dt*j)
  i=np.where((h>13)&(h<110))[0]
  d=h[i]*speed
  p=c+u[:,:,None]*d
  error=abs(nearest(cells,i,p)-p)
  score=np.sum((d<r[:,:,None])*np.exp(-.5*(error/1.55)**2),axis=(1,2))
  i=np.where((h>43)&(h<177))[0][::3]
  age=h[i]-r[:,:,None]/speed
  front=speed*age+1.95*(age-30).clip(0)
  for offset in [8,20,32]:
   p=hit[:,:,None]+reflected[:,:,None]*(front-offset)
   x,y=p.real.astype(int),p.imag.astype(int)
   good=(x>0)&(x<192)&(y>0)&(y<224)&(front>offset)
   peak=laser[i,y.clip(0,223),x.clip(0,191)]
   score+=.93*np.sum(peak*good,axis=(1,2))
  angles.append(-step*j+bias+delta)
  costs.append(score-len(shifts)*.33*delta**2)
 # A dense reflection may be mistaken for the adjacent spoke.
 # Resolve competing candidates jointly using the angular cadence.
 trace=[]
 for i in range(1,len(costs)):
  change=angles[i-1][:,None]-angles[i]-step
  choice=costs[i-1][:,None]-2*change**2-90*(abs(change)>1.32)
  trace.append(choice.argmax(0))
  costs[i]+=choice.max(0)
 ix=costs[-1].argmax()
 picks=[ix]
 for prev in trace[::-1]:
  ix=prev[ix];picks.append(ix)
 for a,i in zip(angles,picks[::-1]):
  out.append(round((a[i]+400)*100))
 return out

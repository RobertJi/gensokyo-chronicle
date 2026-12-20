"""Tune the first two moving circular reflection fields against red cone observations.
The forward pass follows soundPaths' half-tick impacts, without interpolation.
"""
import numpy as np
from measure import cones
from night import neighbours,fetch

def ease(h):
 h=np.clip(h,0,1)
 return h*h*(3-2*h)

def calibrate(n,ims,times):
 obs=[cones(n,im)for im in ims]
 wall=neighbours([x+1j*y for x,y in (p.T for p in obs)])
 if n==27:
  pts=np.array([[96.25+80.25j,100+144j],[76.7+80j,114+133j],[96+79j,57+134j]])
  angle=np.array([94,140.3,163.9,10.5,54.8,110.7,-64.9,120.2,29.6,71.1,141.7,6.5,12.1,-78.8,47.5,91.6,86.6,-149.5,84,162,32,66,
      -53,36,-59,111,-107,138,141,0,170,-56,72,17,113,98,107,-97,-34,74,25,-85,84,53])
  clock=1
 else:
  pts=np.array([[96.25+80.25j,122+139j],[76.5+77j,55+140j],[96+75j,124+130j]])
  angle=np.array([-45.5,135.5,158.2,170.7,-79.9,109.7,-178.4,84.2,-87.6,119,11.3,6.4,77.3,49.4,-39.1,80.3,-19,-158,174,-110,-46,116,
      -172,-81.5,68,-123.5,-93,168.5,-36,132,101,153,120.5,120.5,134.5,-150,-6,-82.5,65.5,169,-179,100])
  clock=.987
 f=30*(times-times[0])
 t=f*clock+(.2 if n==27 else .35-5.2*ease((f-146)/45))
 count=1 if n==27 else 3
 rows=1+int((t[-1]-20)//9)
 start=np.repeat(np.arange(rows)*9,count)
 phase=np.repeat(angle[:rows],count)+np.tile([0] if n==27 else [-15,0,15],rows)
 a,b=pts[start//200,0],pts[start//200+1,0]
 source=a+(b-a)*ease((start%200-155)/28)
 grid=np.arange(0,t[-1]+1,.5)
 y=grid%200
 q=pts[(grid//200).astype(int)]
 centre=q[:,0]+(q[:,1]-q[:,0])*ease((y-5)/155)
 steps=np.round(t*2).astype(int)
 which=dict(zip(steps,np.arange(len(steps))))
 gap=4 if n==27 else 3.5

 def simulate(phi,edge):
  z=np.broadcast_to(source[:,None],phi.shape).copy()
  v=1.8*np.exp(1j*np.deg2rad(phi))
  score=np.zeros(phi.shape)
  inside=np.zeros(phi.shape,bool)
  alive=np.ones(phi.shape,bool)
  for i,time in enumerate(grid):
   m=np.searchsorted(start,time)
   z[:m]+=.5*v[:m]
   p=z[:m]
   alive[:m]&=(p.real>=-36)&(p.real<=228)&(p.imag>=-36)&(p.imag<=260)
   if 4<=y[i]<159.5:
    delta=p-centre[i]
    ok=abs(delta)<131.5-.65*y[i]-edge[:m]
    j,k=np.where(inside[:m]&~ok)
    if len(j):
     d=delta[j,k]
     v[j,k]-=2*np.maximum(0,(v[j,k]/d).real)*d
    inside[:m]=ok
   else:inside.fill(False)
   if i in which:
    ix=which[i]
    predicted=p+v[:m]*(t[ix]-time)
    err=abs(fetch(wall,ix,predicted)-predicted)
    score[:m]+=alive[:m]*np.maximum(0,1-(err/3.2)**2)
  return score
 combination=np.array(np.meshgrid(np.arange(-3.6,3.61,.24),np.arange(-2.4,2.41,.4))).reshape(2,-1)
 phi=phase[:,None]+combination[0]
 edge=np.broadcast_to(gap+combination[1],phi.shape)
 def pick(phi,edge):
  score=simulate(phi,edge)-.35*abs(phi-phase[:,None])-.55*abs(edge-gap)
  idx=np.arange(len(score)),score.argmax(1)
  return phi[idx],edge[idx]
 a,r=pick(phi,edge)
 combination=np.array(np.meshgrid(np.arange(-.3,.31,.05),np.arange(-.4,.41,.1))).reshape(2,-1)
 a,r=pick(a[:,None]+combination[0],r[:,None]+combination[1])
 return np.rint(np.c_[(a-phase+6)*1000,r*1000]).astype(int).ravel().tolist()

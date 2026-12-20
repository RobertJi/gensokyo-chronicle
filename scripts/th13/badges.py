"""Measure the six colour bands and the faster, high rays."""
import numpy as np
import sys
from pathlib import Path
from measure import peaks
from night import fetch,neighbours
sys.path.append(str(Path(__file__).resolve().parents[1]/'th08'))
from braids import trace
columns=[[ -4,48,144,196],[-4,28,56,136,164,196],[-4,28,56,136,164,196],[-4,18,40,63,129,152,174,196]]
def badges(im):
 p=peaks(0,im)
 x,y,b,g,r,v,w,z,d=p.T
 return p[(w>114)&(v>143)&(d>40)]
def fit(n,ims):
 k=[1,1.195,.995,1][n-79]
 obs=[badges(im) for im in ims[:round(251/k)]]
 table=neighbours([p[:,0]+1j*p[:,1]for p in obs])
 seeds=[]
 for row in trace(0,obs,lambda *p:0):
  r=np.array(row)
  for j in range(0,len(r)-10,12):
   f,x,y,_=r[j:j+24].T;t=f*k
   if t.mean()<69:continue
   dt=t-t.mean()
   v=dt@(x+1j*y)/(dt@dt)
   if not .34<abs(v)<1.37:continue
   p=(x+1j*y).mean()-v*t.mean()
   seeds.append([t.mean(),p,v])
 f,p,v=np.array(seeds).T[:,:,None]
 f=f.real
 for span in [14,23,38,62,104,156,189]:
  frame=np.rint((f+np.arange(-span,span+1,2))/k).astype(int)
  t=frame*k
  z=p+v*t
  a=fetch(table,frame.clip(0,len(obs)-1),z)
  w=np.maximum(0,1-abs(a-z)**2/12)*((frame>=0)&(frame<len(obs))&(t>=59+(220-z.imag)/7))
  h=w.sum(1,keepdims=True)+1e-5
  u=t-(t*w).sum(1,keepdims=True)/h
  v=(u*a*w).sum(1,keepdims=True)/((u*u*w).sum(1,keepdims=True)+1e-5)
  p=(w*(a-t*v)).sum(1,keepdims=True)/h
 speeds=np.array([.5,.6,.7,.8,.9,1.,1.2])
 labels=abs(abs(v)-speeds).argmin(1)
 birth=(640-p.imag)/(7+v.imag)
 origin=p+v*birth
 err=abs(abs(v[:,0])-speeds[labels])
 angle=np.angle(v)
 fixed=speeds[labels,None]*np.exp(1j*angle)
 p=p+(v-fixed)*(t*w).sum(1,keepdims=True)/h
 v=fixed
 birth=(640-p.imag)/(7+v.imag)
 origin=p+v*birth
 near=np.min(abs(origin.real-np.array(columns[n-79])),axis=1)
 lo=np.array([183,146,108,70,32,4,-24])[labels]
 hi=np.array([234,198,166,136,100,65,42])[labels]
 valid=(near<17)&(err<.043)&(h[:,0]>8)&(origin.imag[:,0]>lo)&(origin.imag[:,0]<hi)
 times=np.arange(len(obs))*k
 out=[]
 paths=np.full((len(seeds),len(obs)),1e3j)
 for idx in np.argsort(-h[:,0]):
  if not valid[idx]:continue
  b=birth[idx,0];V=v[idx,0];z=p[idx,0]+times*V
  sel=(z.real>1)&(z.real<191)&(z.imag>13)&(z.imag<220)&(times>b)
  if sel.sum()<14:continue
  hit=abs(fetch(table,np.arange(len(obs)),z)-z)<2.25
  if (sel&hit).sum()<max(13,.275*sel.sum()):continue
  if out:
   d=abs(paths[:len(out),:][:,sel]-z[sel])
   if ((d<3).mean(1)>.49).any() or (d.min(0)<2.8).mean()>.68:continue
  paths[len(out)]=z
  out.append([b,origin[idx,0],V,labels[idx]])
 return out
def calibrate(n,ims):
 result=[]
 for b,p,v,i in fit(n,ims):
  result.extend([round(128*b),round(192*(p.real+64)),round(192*(p.imag+64)),round(np.angle(v)%(2*np.pi)*10000),int(i)])
 assert min(result)>=0 and max(result)<65536
 return result

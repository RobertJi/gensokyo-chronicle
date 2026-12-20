import sys
from pathlib import Path
import numpy as np
from measure import peaks
sys.path.append(str(Path(__file__).resolve().parents[1]/'th08'))
from braids import trace,join
X=[96,93,86,75,57,35,13,-6,-20,-29,-33,-28,-8,20,61,104,146,181,205,220,225,219,201,160,120,78,38,8,-13,-29,-34]
Y=[[62,63,62,61,57,54,50,47,44,43,42,41,40,38,34,29,24,20,18,16,16,16,16,16,16,16,16,16,16,16,16],
 [62,64,65,66,67,67,69,70,71,71,71,71,67,62,56,50,44,39,35,34,34,35,36,37,39,41,42,43,44,45,46],
 [62,64,65,67,70,73,76,77,78,79,79,78,73,66,56,44,32,24,18,16,16,16,16,16,16,16,16,16,16,16,16],
 [61,63,61,57,51,42,34,26,20,16,14,14,15,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16]]
def hull(n,h):
 return np.interp(h/12,np.arange(len(X)),X)+1j*np.interp(h/12,np.arange(len(X)),Y[n-63])

def grains(im):
 p=peaks(0,im)
 x,y,b,g,r,v,w,z,d=p.T
 return p[(b>r-13)&(b>g-10)&(b>143)&(w>184)&(d>42)&(v>202)&(y<211)&(y>24)]

def golden(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return np.c_[x,y][(np.minimum(r,g)>b+6)&(w>96)&(r>95)&(g>87)&(d>32)&(r<b+115)]

def predict(t,b,p,v,a):
 h=(t-b).clip(0)
 g=h.clip(0,60)
 return p+h*v+a*g*(h-.5*g)

def solve(n,t,z):
 b=np.arange(max(0,round(t[0])-94),round(t[0])+2)[:,None]
 p=hull(n,b)+32j+np.where(b//120==1,32,-32)
 h=(t-b).clip(0)
 g=h.clip(0,60)
 A=np.stack([h**0,h,g*(h-.5*g)],axis=1)
 At=A.transpose(0,2,1)
 W=np.array([.24,5.2,63.])
 reg=W**2*np.eye(3)
 rhs=(A@(z-p)[:,:,None])
 d,v,a=np.linalg.solve(A@At+reg,rhs)[:,:,0].T
 q=p[:,0]+d
 err=abs(predict(t,b,q[:,None],v[:,None],a[:,None])-z)
 loss=np.mean(np.minimum(err,3)**2,1)+(.025*abs(d))**2+(.78*abs(v))**2+(40*(abs(a)-1/30))**2+.003*(t[0]-b[:,0])
 i=loss.argmin()
 return (loss[i],b[i,0],q[i],v[i],a[i])

def collect(n,ims):
 k=[1,1.195,.995,1][n-63]
 obs=[grains(im) for im in ims]
 seq=join(trace(0,obs,lambda *p:0))
 candidates=[]
 for row in seq:
  f,x,y,_=np.array(row).T
  if np.ptp(x)+np.ptp(y)<6:continue
  e,b,p,v,a=solve(n,f*k,x+1j*y)
  if e>2.65 or abs(v)>1.25 or abs(a)>.049 or not 1.05<abs(v+a*60)<3.04:continue
  if n<65 and a.imag<.012:continue
  candidates.append((len(f)/(1+e),b,p,v,a))
 times=np.arange(len(ims))*k
 paths=np.full((len(candidates),len(ims)),1e3j)
 out=[]
 for _,b,p,v,a in sorted(candidates,reverse=True,key=lambda x:x[0]):
  z=predict(times,b,p,v,a)
  sel=(times>b+8)&(z.real>1)&(z.real<191)&(z.imag>18)&(z.imag<219)
  if sel.sum()<7:continue
  if len(out)>0 and ((abs(paths[:len(out),:][:,sel]-z[sel])<2.65).mean(1)>.46).any():continue
  paths[len(out)]=np.where(times>b,z,1e3j)
  out.append((b,p,v,a))
 return out

def calibrate(n,ims):
 result=[]
 for b,p,v,a in collect(n,ims):
  cyan=n>=65 and abs(np.angle(a,deg=True)-(110 if 120<=b<240 else 70))>20
  result.extend([int(b)*2+int(cyan),round((128+p.real)*128),round((128+p.imag)*128),
                 round((2+v.real)*15000),round((2+v.imag)*15000),
                 round((.05+a.real)*600000),round((.05+a.imag)*600000)])
 assert min(result)>=0 and max(result)<65536
 return result

"""Infer the red placements and the delayed blue talisman runs."""
from beasts import *
def tags(im,k):
 b,g,r=im.astype('f').transpose(2,0,1)
 m= [(b>165)&(b-r>31)&(b-g>40)&(r>88)&(g>75), (b<199)&(g>170)&(g>b+27)&(r>b+35)&(r>185)][k]
 m[:11]=0
 _,_,a,p=cv.connectedComponentsWithStats(cv.dilate(m.astype('uint8'),np.ones((2,2),'uint8')))
 x,y,w,h,s=a.T
 t=(w>4)&(w<12)&(h>4)&(h<12)&(s>=22)
 return p[t]
def frogs(im):
 x,y,w,h,k=beast(im,3).T
 return np.c_[x,y][(w>9)&(h>9)&(k>85)]

from night import neighbours,fetch

def scroll(im):
 x,y,b,g,r,m,w,_,d=peaks(117,im).T
 ok=(b>185)&(r<b-10)&(m>142)&(d>47)&(r>85)&(g<b-10)
 return np.c_[x[ok],y[ok]]

def source(j):
 # j=5+6k is the k-th pair of frogs. Reflection times are fractional.
 x=np.interp(j,[-2,11.63,36.8,61.75,86.85,111.9,137,162,187,212,237],[103.9,3.65,188,3.8,188,3.8,188,3.8,188,3.8,188])
 y=np.interp(j,[-2,50.25,121.1,191.95,262.8],[60.8,220.3,3.1,220.3,3.1])
 return x+1j*y
def origin(j,side):
 z=source(j)
 a=(1 if 12<=j<=36 or 62<=j<=86 or 112<=j<=137 or 163<=j<=187 else -1)
 b=1 if j<51 or 121<=j<191 else -1
 return z+side*37.25*(np.cos(np.pi/8)+1j*a*b*np.sin(np.pi/8))*1j
def lookup(ims):
 obs=[]
 for im in ims:
  z=np.r_[tags(im,0),scroll(im)]
  obs.append(z[:,0]+1j*z[:,1])
 return neighbours(obs)
def angle(d,p,t):
 f=np.arange(max(int(t),0),min(int(t+107),len(d)),2)
 def test(angles,acc,delays):
  a,b,h=[u.ravel()for u in np.meshgrid(angles,acc,delays)]
  dt=np.maximum(0,f-t-h[:,None])
  z=p+np.exp(1j*a[:,None])*b[:,None]*dt**2
  err=abs(fetch(d,f,z)-z)
  w=((dt>1)*np.maximum(0,1-(err/3.1)**2)).sum(1)
  j=w.argmax()
  return a[j],b[j],h[j],w[j]
 a,b,h,w=test(np.arange(0,6.28,.049),[.032,.035,.038,.041],[-5,-3,-1])
 return test(np.arange(a-.08,a+.081,.01),b+np.arange(-.004,.0041,.001),h+np.arange(-1,1.1,.5))

def golden(d,p,t):
 f=np.arange(t+8,min(len(d),t+181),3)
 a=np.arange(0,np.pi/2,.01)
 z=p+np.exp(1j*(a[:,None,None]+np.arange(4)[:,None]*np.pi/2))*(f-t)*.95
 score=np.maximum(0,1-(abs(fetch(d,f,z)-z)/3.2)**2).sum((1,2))
 return a[score.argmax()],score.max()

def calibrate(n,ims):
 d=lookup(ims)
 z=[tags(im,1)for im in ims]
 y=neighbours([p[:,0]+1j*p[:,1] for p in z])
 data=[]
 for j in range(210):
  # Encode the moving centre only once for both sides.
  start=source(j)
  extent=origin(j,1)-start
  data.extend([round(start.real*256),round(start.imag*256),1 if extent.real>0 else 0])
  for side in [-1,1]:
   p=start+side*extent
   if j%6==5:
    birth=4*j+483
    pos=source(j+118)-p
    a=np.angle(pos);b,h=0,0
    if birth+20<len(d):
     x,w=golden(y,p,birth)
     if w>8:a=x
   else:
    t=j*4+32
    a,b,h,w=angle(d,p,t)
    if w<6:
     a=np.angle(97+184j-p)
     b,h=.036,-3
   data.extend([round((a%(2*np.pi))*10000),round(b*1e6),round(1000*(10+h))])
 return data

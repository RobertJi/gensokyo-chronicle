"""Three excerpts of the endurance spell, each starting at the phase reset."""
from beasts import *
from night import neighbours,fetch
from swarm import sensor
offsets=[0,440,840]

def frames(n):
 return np.arange(n)+np.array(offsets)[np.minimum(np.arange(n)//240,2)]
def dogs(table,start,i):
 side=1 if i<18 else -1
 j=i%9
 y=112+(1 if (i//9)%2 else -1)*(7.5+13*j)
 t=start+18+5*j
 f=np.arange(t+3,min(len(table),start+240,t+112),2)
 if len(f)<6:return 0,.015,0
 def sweep(a,b,h):
  a,b,h=[x.ravel()for x in np.meshgrid(a,b,h)]
  r=np.maximum(0,f-t-h[:,None])**2*b[:,None]
  z=96-72*side+1j*y+r*(side+1j*a[:,None])
  score=np.maximum(0,1-(abs(fetch(table,f,z)-z)/3.25)**2).sum(1)
  p=score.argmax()
  return a[p],b[p],h[p],score[p]
 a,b,h,w=sweep(np.arange(-.26,.261,.02),[.014,.015,.016],[-2,0,2])
 a,b,h,w=sweep(a+np.arange(-.025,.026,.005),b+np.arange(-.001,.0011,.00025),h+np.arange(-1.5,1.6,.5))
 if w<4:return .12*np.cos(i*28),.015,0
 return a,b,h

def flock(d,green,t,corner):
 x=24 if corner%2==0 else 168
 y=24 if corner<2 else 200
 p=x+1j*y
 f=np.arange(t+39,min(len(d),t+127),3)
 a=np.arange(0,2*np.pi,.009)
 # Measured fan offsets. The birds converge toward the same target.
 theta=a[:,None]+np.deg2rad(np.arange(6)-2.5)*19.5
 z=p+34.5*np.exp(1j*theta)
 u=np.arange(13,33,2)
 s=p+np.exp(1j*theta[:,:,None])*34.5*(1-(1-u/35)**2)
 w=np.maximum(0,1-(abs(fetch(green,t+u,s)-s)/3.5)**2).sum((1,2))
 valid=np.cos(a-np.angle(96+112j-p))>.7
 i=np.where(valid,w,-1).argmax()
 start=z[i]
 result=[round(a[i]*10000)]
 for origin,base in zip(start,theta[i]):
  angles,b=[q.ravel()for q in np.meshgrid(np.arange(base-.78,base+.79,.012),np.arange(.011,.0151,.00025))]
  shots=origin+np.exp(1j*angles[:,None])*b[:,None]*(f-t-35)**2
  score=np.maximum(0,1-(abs(fetch(d,f,shots)-shots)/3.15)**2).sum(1)
  best=score.argmax()
  if score[best]<4:
   direction=np.angle(p+115*np.exp(1j*a[i])-origin)
   acc=.013
  else:
   direction=angles[best];acc=b[best]
  result.extend([round((direction%(2*np.pi))*10000),round(acc*1e6)])
 return result
def balls(im):
 x,y,b,g,r,m,w,_,d=peaks(118,im).T
 return (x+1j*y)[(g>190)&(g>r+4)&(m>195)&(d>33)]

def calibrate(n,ims):
 data=[]
 d=neighbours([sensor(im,1) for im in ims])
 green=neighbours([balls(im)for im in ims])
 red=neighbours([sensor(im,2) for im in ims])
 for start in [0,240,480]:
  for k in ([0,120] if start<480 else [10,130,230]):
   for i in range(36):
    a,b,h=dogs(d,start+k,i)
    data.extend([round((a+1)*1e4),round(b*1e6),round((h+5)*1000)])
 for g in [240,480]:
  for t in ([23,103] if g==240 else [8,88,168,248]):
   for corner in range(4):
    data.extend(flock(red,green,g+t,corner))
 return data

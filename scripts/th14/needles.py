def ruby(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(r>b+36)&(r>g+34)&(r>171)&(v>187)&(w>105)&(d>49)&(y>7)]
import numpy as np
from measure import peaks
from scales import table,nearest
def points(im):
 p=ruby(im)
 return np.c_[p.real,p.imag]

def launch(t,cells,b,dt,v,x,y):
 j=np.arange(22)
 a=np.deg2rad(30*np.minimum(1,(20-j)/7))
 v0=v*(-1j)*np.exp(1j*np.r_[a,-a])
 at0=np.repeat(b[:,None],44,axis=1)+np.tile(j,2)*dt
 i=np.searchsorted(t,at0[:,:,None]+np.arange(4,128,5)).clip(0,len(t)-1)
 z=x[:,None,None]+1j*y[:,None,None]+v0[None,:,None]*(t[i]-at0[:,:,None])
 p=z+240j*(z.imag<-8)-208*np.sign(z.real-96)*(abs(z.real-96)>104)
 e=abs(nearest(cells,i,p)-p)
 return (np.maximum(0,1-e**2/8)*(t[i]>at0[:,:,None]+3)).sum((1,2))

attacks={
 65:(2.99,3,2,30,[(5.0,96,80),(145.6,81,79)]),
 66:(2.92,3.115,2,60,[(4.45,96,80),(141.4,111,80)]),
 67:(3,3,3,30,[(4.5,96,80),(137.5,111,77)]),
 68:(3,3,4,30,[(4.3,96,80),(140.3,110,75)])
}
def reversals(n,images,t):
 cells=table([points(im)for im in images])
 speed,dt,limit,amount,waves=attacks[n]
 out=[round(speed*10000),round(dt*1000),limit,amount]
 for start,sx,sy in waves:
  dx,dy,b=np.mgrid[-2:2.1:.5,-2:2.1:.5,-1.5:1.6:.15].reshape(3,-1)
  b+=start;x=sx+dx;y=sy+dy
  k=launch(t,cells,b,dt,speed,x,y).argmax()
  base=b[k];o=x[k]+1j*y[k]
  out.extend([round(base*100),round(x[k]*100),round(y[k]*100)])
  assigned=[]
  # Search on both sides of the first wrap. Subtract matches with
  # an already selected neighbour in the overlapping random fan.
  for j in range(amount):
   birth=base+(66+30*j/amount)*dt/3
   delta,angle=np.mgrid[-.9:.91:.3,-30:30.01:.24].reshape(2,-1)
   i=np.searchsorted(t,birth+np.arange(7,112,3))
   i=i[i<len(t)]
   p=o-1j*np.exp(1j*np.deg2rad(angle[:,None]))*speed*(t[i]-birth-delta[:,None])
   p+=240j*(p.imag<-8)-208*np.sign(p.real-96)*(abs(p.real-96)>104)
   err=abs(nearest(cells,i,p)-p)
   val=np.maximum(0,1-(err/2.9)**2).sum(1)-1.6*abs(delta)
   for b0,a0 in assigned[-5:]:
    val-=np.maximum(0,1-((birth+delta-b0)/1.5)**2-((angle-a0)/1.8)**2)*14
   k=val.argmax()
   assigned.append((birth+delta[k],angle[k]))
   out.extend([round((birth+delta[k]-base)*100),round((32+angle[k])*1000)])
 return out

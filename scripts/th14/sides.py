import numpy as np
from scales import table,nearest
from measure import peaks
from surge import gold
def sparks(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(g>b+24)&(r>b+24)&(v>219)&(w>196)&(d>56)&(y>10)]

def stickXY(im):
 z=np.r_[gold(im),sparks(im)]
 return np.c_[z.real,z.imag]
def sticks(images,t):
 out=[]
 cells=[]
 for get in (gold,sparks):
  obs=[get(im) for im in images]
  cells.append(table([np.c_[z.real,z.imag] for z in obs]))
 for i in range(2):
  for k in range(1,32):
   h=28+140*i+abs(k-16)*1.5
   ii=np.where((t>=h)&(t<h+185))[0]
   dt=t[ii,None]-h
   edge=0 if i else 192
   side=1 if i else -1
   y=k*7
   def loss(cell,z):
    return np.maximum(0,1-(abs(nearest(cell,ii[:,None],z)-z)/2.65)**2).sum(0)
   # Odd rows brake inside the field. Even rows turn around offscreen.
   best=(0,30 if k%2 else -25,.007,32)
   for stop in [24,29,34,39,44]:
    d,g=np.meshgrid(np.arange(12,49,2)if k%2 else np.arange(-46,-9,2),np.arange(.002,.0151,.0005))
    d=d.ravel();g=g.ravel()
    x=d*(1-np.maximum(0,1-dt/stop)**2)+g*np.maximum(0,dt-stop)**2
    z=edge+side*x+1j*y
    score=loss(cells[0],z)
    j=score.argmax()
    if score[j]>best[0]:best=score[j],d[j],g[j],stop
   score,d,g,stop=best
   out.extend([round(h*10),int(d+50),round(g*1e5),stop])
   for sign in [-1,1]:
    theta=np.arange(.10,1.32,.011)*sign
    best=(0,.63*sign,0)
    for delay in range(-6,10,2):
     z=edge+1j*y+.00625*np.maximum(0,dt-delay)**2*(side*np.cos(theta)+1j*np.sin(theta))
     sc=loss(cells[1],z)
     j=sc.argmax()
     if sc[j]>best[0]:best=sc[j],theta[j],delay
    hits,angle,delay=best
    out.extend([round(2000+angle*1000),delay+6,1 if hits>14 else 0])
 return out

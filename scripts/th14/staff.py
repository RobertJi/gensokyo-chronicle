import cv2 as cv
import numpy as np
from measure import peaks
def marks(im,color=0):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 m=(y>15)&(v>134)&(d>42)
 if color==2:m&=(b>g+16)&(b>r+19)&(w>73)
 elif color==1:m&=(r>g+14)&(r>b+17)&(w>145)
 else:m&=(w>100)
 return (x+1j*y)[m]
xg=np.array([0,30,60,90,120,150,180,192])
def guide(n):
 return np.array([[132,126,118,108,93,75,51,40],[162,157,150,140,128,112,92,83],[192,188,182,174,163,148,130,122],[224,220,215,207,196,181,163,154],[254,250,245,237,226,210,189,181]] if n==49 else [[134,124,113,97,77,50,18,2],[164,155,146,132,115,93,65,52],[195,187,179,167,152,133,106,94],[226,222,212,201,186,166,143,132],[257,250,244,231,217,198,176,165]])
from scales import table,nearest
def bars(n,images,t,side):
 # Trace the returning staff in eight vertical sections, averaging only
 # during passage. Follow the ridge independently on each of five lines.
 rows=[]
 for j,p in enumerate(guide(n)):
  xx=[];yy=[]
  for x in range(3,191,4):
   ts=69+(192-x)*.19+(0 if n<51 else 3)
   col=x if side==0 else 191-x
   im=images[(t>ts+5)&(t<ts+35),:,col-2:col+2]
   if not len(im):continue
   lum=im.min(3).mean((0,2))
   y=np.interp(x,xg,p)
   if y>220:continue
   ix=np.arange(max(0,int(y-9)),min(224,int(y+10)))
   best=ix[(lum[ix]-abs(ix-y)*4).argmax()]
   if lum[best]<87:continue
   xx.append(x);yy.append(best+.5)
  co=np.polyfit(np.r_[xx,xg]/192,np.r_[yy,p],3)
  rows.extend(np.round((np.polyval(co,np.arange(13)/12)+32)*128).astype(int))
 return rows
def glyphs(im):
 v=marks(im)
 b,g,r=im.astype('f').transpose(2,0,1)
 # Thin staff ridges, sampled at 1/6 width.
 m=(g>135)&(r>141)&(b>106)&(g>cv.blur(g,(5,13))+40)
 y,x=np.where(m[:,::6])
 return np.vstack([np.c_[v.real,v.imag],np.c_[x*6+.5,y+.5][y>15]])

def positions(b,a,v,h,t,z):
 age=t-b
 cap=72-.54*(b-22)
 r=np.maximum(0,age)-np.maximum(0,age-cap+16)**2/64+np.maximum(0,age-cap-16)**2/64
 fall=np.maximum(0,age-cap-16)
 return z+v*np.exp(1j*a)*r+1j*h*fall

def streams(n,images,t,z,c,limit):
 cells=table([np.c_[p.real,p.imag]for p in (marks(im,c)for im in images)])
 # Vote on launch time, bearing and speed. Refine with the falling
 # column after braking. Score only the portion inside the playfield.
 i=np.searchsorted(t,np.arange(31,154,3)).clip(0,len(t)-1)
 def score(b,a,v,h):
  p=positions(b[:,None],a[:,None],v[:,None],h[:,None],t[i],z)
  e=abs(nearest(cells,i,p)-p)
  m=(p.real>1)&(p.real<191)&(p.imag>18)&(p.imag<219)&(t[i]-b[:,None]>6)
  return ((np.maximum(0,1-(e/3.35)**2)-.14)*m).sum(1)/(8+m.sum(1))**.57
 bins=[]
 for birth in range(18,60,4):
  b,a,v=np.mgrid[birth:birth+4:2,0:360:1,1.44:3.02:.09].reshape(3,-1)
  h=np.full(len(v),1.27 if c==1 else .74)
  a=np.deg2rad(a)
  val=score(b,a,v,h)
  grid=val.reshape(2,18,-1)
  q=(np.argsort(grid,axis=2)[:,:,-19:]+np.arange(36).reshape(2,18,1)*grid.shape[2]).ravel()
  bins.extend(np.c_[val,b,a,v,h][q])
 arr=np.array(bins);b,a,v,h=arr[:,1:].T
 for gain in [1,.55,.28]:
  for dv,db,da,dh in [(.064,0,0,0),(0,1,0,0),(0,0,.012,0),(0,0,0,.093)]:
   for sign in [1,-1]:
    g=sign*gain
    test=score(b+db*g,a+da*g,v+dv*g,h+dh*g)
    q=test>arr[:,0]
    arr[q,0]=test[q]
    arr[q,1:]+=np.array([db,da,dv,dh])*g
 # Suppress duplicate fits on the outbound leg and in the falling column.
 points=positions(b[:,None],a[:,None],v[:,None],h[:,None],np.array([61,78,97,119,146]),z)
 selected=[];out=[]
 # A single laser edge can attract a series of false music notes.
 # Reserve sectors around the source, including the short upward strokes.
 for s in range(18):
  region=np.flatnonzero(np.floor((a%(np.pi*2))*9/np.pi)==s)
  taken=0
  quota=round((limit/13)*(1 if s<9 else .74))
  for q in region[(-arr[region,0]).argsort()]:
   if taken>=quota or arr[q,0]<.19:break
   if selected:
    diff=abs(points[selected]-points[q])
    if np.any((diff<4.5).sum(1)>=2) or np.any((diff[:,3]<5)&(diff[:,4]<5)):continue
    if np.any((abs(np.exp(1j*a[selected])-np.exp(1j*a[q]))<.038)&(abs(b[selected]-b[q])<11)):continue
   selected.append(q);taken+=1
   out.extend([round(b[q]*100),round((a[q]%(2*np.pi))*10000),round(v[q]*10000),round(h[q]*10000)])
 return [len(selected),*out]
def staff(n,images,t):
 x,y,period,limit=[(107,56,145,66),(96,46,110,84),(96,46,105,91),(96,46,100,110)][n-49]
 result=[x,y,period]
 for side in range(2 if n==52 else 1):result.extend(bars(n,images,t,side))
 for c in (1,2):
  result.extend(streams(n,images,t,x+1j*y,c,limit))
 return result

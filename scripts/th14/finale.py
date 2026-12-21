import numpy as np
from measure import peaks
def drops(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(b>g+23)&(b>r+22)&(v>220)&(w>171)&(d>66)]
def amber(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(r>b+15)&(g>b+14)&(v>140)&(w>149)&(d>46)]
def magenta(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(r>g+17)&(b>g+6)&(v>188)&(w>166)&(d>57)]
def red(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(r>b+20)&(r>g+20)&(v>188)&(w>169)&(d>63)]
def sunshine(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(g>b+23)&(r>b+18)&(v>215)&(w>184)&(d>50)]

from scales import table,nearest
def group(cells,t,h,z0,n,steps,speed=2):
 j=np.where((t>=h+10)&(t<h+75))[0][::2]
 if len(j)<3:return h,0,0
 z=cells[j,::4,::4]
 # Coarse phase from the periodicity of the radius-filtered peaks
 # followed by a robust score of both concentric rings.
 u=z-z0
 q=(abs(abs(u)-(t[j,None,None]-h)*speed)<12)&(abs(u)>10)
 phase=np.angle(np.exp(1j*n*np.angle(u[q])).sum(),deg=True)/n
 dh,da=np.meshgrid(steps,np.linspace(-180/n,180/n,15))
 dt=t[j,None]-h-dh.ravel()
 total=np.zeros_like(dt)
 for k in range(n):
  axis=np.exp(1j*np.deg2rad(phase+da.ravel()+k*360/n))
  for v in [speed,speed-.125]:
   p=z0+dt*v*axis
   total+=np.maximum(0,1-(abs(nearest(cells,j[:,None],p)-p)/2.2)**2)
 score=total.mean(0)
 best=score.argmax()
 return h+dh.ravel()[best],(phase+da.ravel()[best])%(360/n),score[best]

def pristineXY(im):
 z=np.r_[drops(im),amber(im)]
 return np.c_[z.real,z.imag]

# Columns are local frame, candidate source (before offsets), and movement.
# Coefficients from later parts are used for the condensed coda. Only the
# initial consecutive comparison window contributes to the published score.
bars=[
 (129.3,96,72,0),(219.3,103,77,0),
 (477.3,120.5,75,1),(567.3,112.6,79,1),
 (855.5,97,76,2),(900.5,105,74,2),(945.5,105,74,2),(990.5,101,76,2),
 (1257.2,110,59,3),(1302.2,119,60,3),(1347.2,103,61,3),(1392.2,111,62,3),
 (1617.2,96,65,3),(1662.2,108,65,3),(1707.2,96,62,3)]
sources=[
 [(0,0,0),(26,-16,0),(26,16,0),(48.5,0,16)],
 [(0,0,0),(26,-16,0),(26,16,0),(43,0,-16),(48.5,0,16)],
 [(0,0,0),(15,16,0),(26,-16,0),(31.5,32,-16),(37.5,-32,-16),(43,0,16)],
 [(0,0,0),(13.8,32,0),(19.5,-32,0),(31,16,-16),(34,-16,-16),(48,0,16)]]
def pristine(folder):
 images=np.load(folder/'field120.npy',mmap_mode='r')
 ts=np.load(folder/'ts120.npy')
 t=(ts-666.017)*30
 assert len(t)==len(images) and abs(t[0])<.04 and t[-1]>1800
 out=[]
 for i,(h,x,y,m) in enumerate(bars):
  which=np.where((t>=h-4)&(t<h+122))[0]
  def make(fn):
   obs=[fn(images[j])for j in which]
   return table([np.c_[z.real,z.imag]for z in obs])
  cells=make([drops,magenta,red,sunshine][m])
  local=t[which]
  if m>=2:
   # Estimate moving origin from consensus of the five sub-rings.
   base=local[:,None]
   u,v=np.mgrid[-16:17,-12:13].reshape(2,-1)
   proposals=x+u+1j*(y+v)
   score=0
   for delay,dx,dy in sources[m][1:]:
    idx=np.where((local>h+delay+11)&(local<h+delay+44))[0][::4]
    for a in range(0,360,24):
     p=proposals+dx+1j*dy+(base[idx]-h-delay)*1.94*np.exp(1j*np.deg2rad(a))
     score+=np.maximum(0,1-(abs(p-nearest(cells,idx[:,None],p))/4)**2).sum(0)
   q=proposals[score.argmax()]
   x=q.real;y=q.imag
  out.extend([round(x*100),round(y*100)])
  for j,(delay,dx,dy)in enumerate(sources[m]):
   pos=x+dx+1j*(y+dy)
   if j:
    when,a,score=group(cells,local,h+delay,pos,25 if m==3 else 32,np.arange(-2,2.1,.25))
   else:
    when=h
    pts=[]
    for k in np.where((local>h+5)&(local<h+32))[0]:
     z=amber(images[which[k]])-pos
     pts.extend(z[abs(abs(z)-4.5*(local[k]-h))<5])
    a=(np.angle(np.exp(52j*np.angle(pts)).sum(),deg=True)/52)%(360/52)
   out.extend([round(100*(when-h)),round(100*a)])
  out.extend([0]*(14*int(i+1)-len(out)))
 return out

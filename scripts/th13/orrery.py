"""Estimate angular velocities of individual lights from the two sweeps."""
import numpy as np
import cv2 as cv
def stars(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 q=cv.GaussianBlur(.55*b+.45*np.minimum(g,r),(11,11),1.7)
 m=(q==cv.dilate(q,np.ones((11,11),'f')))&(q>199)&(cv.blur(b-r,(19,19))>18)
 y,x=np.where(m)
 return x+.5+1j*(y+.5)


def paths(n,images,j):
 k={92:1.194,93:.995}.get(n,1)
 starts={91:[87,242],92:[86,241],93:[87,243],94:[86,241],126:[86,241]}[n]
 rows=[]
 for i,im in enumerate(images):
  t=k*i-starts[j]
  if -1<t<58:
   z=stars(im)-96-100j
   z=z[abs(z)>24]
   rows.extend(zip(z,[t-29]*len(z)))
 z,t=np.array(rows).T;t=t.real
 sign=1-2*j
 means={91:[.86,1.09],92:[2.55,2.71],93:[2.87,2.97],94:[3.25,3.25],126:[2.5,2.4]}
 # Sweep candidate angular velocities, vote for each object's position
 # at the midpoint and refine against its visible arc.
 groups=[(means[n][j]*sign,.85 if n!=91 else .5)]
 if n==126:groups.append(((-1 if not j else .87),.41))
 peaks=[]
 for w,d in groups:
  for a in np.arange(w-d,w+d,.09):
   r=z*np.exp(-1j*np.deg2rad(a*t))
   x,y=(r.real+170).astype(int),(r.imag+170).astype(int)
   image=np.bincount(x+y*340,minlength=340*340).reshape(340,340).astype('f')
   score=cv.GaussianBlur(image,(11,11),1.25)*10
   yy,xx=np.where((score>5)&(score==cv.dilate(score,np.ones((7,7),'f'))))
   for u,v in zip(xx,yy):
    peaks.append((score[v,u],u-169.5+1j*(v-169.5),a))
 used=np.zeros(len(t),bool)
 out=[]
 for _,p,w in sorted(peaks,key=lambda v:-v[0]):
  if any(abs(p-q)+abs(a-w)*abs(p)*.23<6 for q,a,_ in out):continue
  for h in [3.8,2.95,2.6]:
   pt=z*np.exp(-1j*np.deg2rad(w*t))
   good=abs(pt-p)<h
   if good.sum()<6:break
   dt=t[good];q=pt[good]
   u=dt-dt.mean()
   dw=np.rad2deg(np.angle(1+np.sum(u*q)/(np.sum(u*u)+.001)/p))
   w+=np.clip(dw,-.26,.26)
   p=np.mean(q*np.exp(-1j*np.deg2rad(dw*dt)))
  if good.sum()<7 or abs(p)>150 or abs(p)<26:continue
  if any(abs(p-q)+abs(a-w)*abs(p)*.23<8 for q,a,_ in out):continue
  if (good&~used).sum()<max(7,.5*good.sum()):continue
  used|=good
  out.append((p,w,good.sum()))
 return out

def calibrate(n,field):
 rows=[]
 for j in range(2):
  for p,w,_ in paths(n,field,j):
   rows.extend([j,round(abs(p)*256),round((np.angle(p,deg=True)%360)*128),round((w+5)*6000)])
 return rows

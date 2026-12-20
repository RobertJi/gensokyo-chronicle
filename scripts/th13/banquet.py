import numpy as np
import cv2 as cv
from night import fetch,neighbours
def amulets(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 m=(b>r+40)&(b>143)&(g>65)
 count,t,st,p=cv.connectedComponentsWithStats(m.astype('uint8'))
 return p[(st[:,4]>12)&(st[:,4]<64)&(st[:,2]<11)&(st[:,3]<12)]+.5

def parts(h):
 t=h.clip(-121,0)
 r=90-1.065*t-.005*t*t-.145*h.clip(0,12)
 d=(h-11).clip(0)
 j=d.clip(0,36)
 return r,.7*j*(d-j*.5)/36

def find(n,ims):
 m=5 if n==125 else 3;unit=np.exp(2j*np.pi*np.arange(m)/m)
 k=1.195 if n==76 else .995 if n==77 else 1
 times=np.arange(len(ims))*k
 obs=[amulets(im) for im in ims]
 z=[a[:,0]-96.25+1j*(a[:,1]-152.25) for a in obs]
 window=np.zeros((int(times[-1])+1,720//m),'f')
 for f,p in zip(times,z):
  r=abs(p);a=np.angle(p,deg=True)%(360/m)
  mask=(abs(r-88.5)<2.55)
  np.add.at(window,(np.full(mask.sum(),int(f)),np.floor(a[mask]*2).astype(int)),1)
 stripe=np.tile(window,(1,3))
 dist=cv.GaussianBlur(stripe,(13,41),1.8,sigmaY=8)
 peaks=(dist==cv.dilate(dist,np.ones((29,11),'f')))&(dist>.034)
 t,q=np.where(peaks[:,720//m:2*(720//m)])

 # Fold the superposed copies into a single plane.
 lut=np.zeros((len(ims),320,320),np.uint8)
 for j,p in enumerate(z):
  w=(p[:,None]*unit).ravel()+160+160j
  w=w[(w.real>0)&(w.imag>0)&(w.real<320)&(w.imag<320)]
  mask=np.ones((320,320),np.uint8)
  if len(w)==0:continue
  mask[w.imag.astype(int),w.real.astype(int)]=0
  lut[j]=np.maximum(0,245-55*cv.distanceTransform(mask,cv.DIST_L2,3)).astype('uint8')
 def score(b,a,phi,ii):
  r,d=parts(times[ii]-b[:,None])
  p=r*np.exp(1j*a[:,None])+d*np.exp(1j*phi[:,None])
  strength=lut[ii,(p.imag+160).astype(int).clip(0,319),(p.real+160).astype(int).clip(0,319)]
  return np.sum(strength.astype('f')**1.6/245**1.6,1)
 candidates=[]
 for h,w in zip(t,q):
  if h<185:continue
  a=np.deg2rad(.5*w+.25)
  ii=np.where((times>=h-48)&(times<h+151))[0][::3]
  B,V=np.meshgrid(h+np.arange(-36,7,3),np.deg2rad(np.arange(0,360,4)))
  b,phi=B.ravel(),V.ravel()
  scores=score(b,np.full(len(phi),a),phi,ii)-.02*abs(b-h+14)
  j=scores.argmax()
  if scores[j]<3:continue
  b,phi=b[j],phi[j]
  ii=np.where((times>=b-72)&(times<b+211))[0][::2]
  for step in [1,.35]:
   B,A,V=np.meshgrid(b+step*np.arange(-4,4.1,1),a+np.deg2rad(np.arange(-1.6,1.7,.4))*step,phi+np.deg2rad(np.arange(-4,4.1,1))*step)
   bb,aa,pp=B.ravel(),A.ravel(),V.ravel()
   scores=score(bb,aa,pp,ii)-.01*abs(bb-h+14)
   j=scores.argmax()
   b,a,phi=bb[j],aa[j],pp[j]
  score1=scores[j]/len(ii)
  if score1<.145:continue
  candidates.append([score1,b,np.rad2deg(a)%(360/m),np.rad2deg(phi)%360])
 out=[]
 for e,h,a,p in sorted(candidates,reverse=True):
  if any(abs(h-b)<30 and abs((a-y+180/m)%(360/m)-180/m)<6 for _,b,y,q in out):continue
  out.append([e,h,a,p])
 return np.array(sorted(out,key=lambda row:row[1]))

def sparks(im):
 from measure import peaks
 p=peaks(125,im)
 x,y,b,g,r,v,w,z,d=p.T
 return p[(np.minimum(r,g)>b+9)&(d>51)&(g>146)&(y>20)]
def ember(h):
 q=(h-72).clip(0,46)
 return .098*h+.40*q*(h-72-q*.5)/46
def fragments(ims):
 import sys
 from pathlib import Path
 sys.path.append(str(Path(__file__).resolve().parents[1]/'th08'))
 from braids import trace,join
 obs=[sparks(im) for im in ims]
 table=neighbours([p[:,0]+1j*p[:,1]for p in obs])
 seq=join(trace(0,obs,lambda *p:0))
 frames=np.arange(len(ims))
 out=[]
 for r in seq:
  f,x,y,_=np.array(r).T
  sel=(f>=126)&(f<=463)
  t=f[sel];z=x[sel]+1j*y[sel]
  if len(t)<24 or t[0]>343:continue
  for j in range(0,len(t)-21,42):
   a=t[j:j+74];q=z[j:j+74]
   b=np.arange(max(120,int(a[0])-186),min(234,int(a[0])+2),2)[:,None]
   if not len(b):continue
   d=ember(a-b)
   c=d-d.mean(1)[:,None]
   v=np.exp(1j*np.angle(c@q))
   p=(q-d*v[:,None]).mean(1)
   err=abs(p[:,None]+v[:,None]*d-q)
   radius=abs(p-96-152j)
   birth=154+np.where(b[:,0]<154,-.52*radius,.39*radius)
   costs=np.minimum(err,4).mean(1)+.018*abs(birth-b[:,0])+.07*np.maximum(0,radius-95)
   i=costs.argmin()
   if costs[i]>1.9 or radius[i]>98:continue
   u=b[i,0];dx=ember(frames-u)
   pt=p[i];direction=v[i]
   for limit in [3.8,3,2.65]:
    loc=pt+direction*dx
    dest=fetch(table,frames,loc)
    mask=(frames>u)&(abs(dest-loc)<limit)
    if mask.sum()<19:break
    direction=np.exp(1j*np.angle((dx[mask]-dx[mask].mean())@dest[mask]))
    pt=(dest[mask]-dx[mask]*direction).mean()
   if mask.sum()>34:out.append((mask.sum(),u,pt,direction,loc,mask))
 accepted=[]
 paths=[]
 for _,b,p,v,z,mask in sorted(out,key=lambda r:-r[0]):
  if paths and (abs(np.array(paths)[:,mask]-z[mask]).min(0)<3.45).mean()>.56:continue
  accepted.append((b,p,v))
  paths.append(z)
 return accepted

def calibrate(n,ims):
 events=find(n,ims)
 result=[len(events)]
 for _,b,angle,phi in events:
  result.extend([round(64*b),round(angle*128),round(phi*128)])
 if n==125:
  for b,p,v in fragments(ims):
   result.extend([int(b),round((p.real+64)*192),round((p.imag+64)*192),round((np.angle(v,deg=True)%360)*128)])
 assert min(result)>=0 and max(result)<65536
 return result

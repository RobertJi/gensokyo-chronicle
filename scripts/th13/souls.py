"""Separate the descent, stationary and aimed phases of the last spell.
The late wave is observed in a separate window and advanced for the study.
"""
import numpy as np
import cv2 as cv
def souls(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 q=cv.GaussianBlur(np.minimum(np.minimum(b,r),g),(13,13),2.2)
 y,x=np.where((q==cv.dilate(q,np.ones((11,11),'f')))&(q>191)&(cv.blur(q,(23,23))<149))
 tone=cv.blur(np.minimum(b,r)-g,(21,21))[y,x]
 wave=cv.blur(b-r,(21,21))[y,x]
 z=x+.5+(y+.5)*1j;m=(abs(z-96-96j)>23)&(y>11)
 return np.c_[x+.5,y+.5,tone,wave][m]

from night import neighbours,fetch
from scipy.spatial import cKDTree
def falling(n,ims,late=False):
 k={104:1.194,105:.995}.get(n,1)
 v=2.49 if n<=104 else 3.19
 obs=[souls(im) for im in ims]
 lut=neighbours([p[:,0]+1j*p[:,1]for p in obs])
 f=np.repeat(np.arange(len(obs)),[len(p)for p in obs])
 x,y,clr,blue=np.vstack(obs).T
 use=((clr>42)&(blue<42)) if not late or n==103 else ((clr>15)|(blue>12))
 f,x,y=f[use],x[use],y[use]
 # The approach has no lateral component. Index by x and the inferred
 # time of crossing the top edge of the observation field.
 z=x+1j*(y-f*k*v)
 tree=cKDTree(np.c_[z.real,z.imag])
 ii=tree.query_ball_point(np.c_[z.real,z.imag],2.9)
 used=np.zeros(len(x),bool)
 rows=[]
 for i in np.argsort(-np.array(list(map(len,ii)))):
  if len(ii[i])<4:break
  g=np.array(ii[i])
  if used[i] or np.sum(~used[g])<4:continue
  if not np.any(y[g]<53) or np.ptp(y[g])<16:continue
  u=np.median(x[g]);b=np.median(z[g].imag);t=-b/v
  if t< -10 or abs(u-96)<11:continue
  if any(abs(a-u)<4 and abs(t-b)<2.4 for a,b,_ in rows):continue
  if np.ptp(y[g])<(26 if late and n>=104 else 39) and (late or not any(abs(t+y[g].max()/v-p)<10 for p in [185,443])):continue
  if len(g)<(6 if late and n>=104 else 10):continue
  used[g]=1
  mask=(abs(x-u)<2.9)&(abs(z.imag-b)<4.3)
  last=np.percentile(y[mask],99)
  rows.append([u,t,last])
 # Recover stars hidden by the red flash from the stationary section.
 if not late:
  for pulse in ([188.5,446],[179,438.6],[185,442],[185.3,442.8])[n-103]:
   pts=np.vstack(obs[round((pulse+4)/k):round((pulse+37)/k)])
   pts=pts[(pts[:,2]<47)&(pts[:,1]<218),:2]
   near=cKDTree(pts).query_ball_tree(cKDTree(pts),2.8)
   for i in np.argsort([-len(u) for u in near]):
    if len(near[i])<10:break
    a,b=np.median(pts[near[i]],0)
    if abs(a-96)<11:continue
    time=pulse-b/v
    if any(abs(a-u)<5 and abs(time-h)<3.8 for u,h,_ in rows):continue
    rows.append([a,time,b])
 if late:
  points=np.vstack(obs)
  frames=np.repeat(np.arange(len(obs)),[len(p)for p in obs])
  coords=np.c_[points[:,:2],frames*.045]
  tree=cKDTree(coords)
  near=tree.query_ball_tree(tree,2.65)
  stops=[]
  for i in np.argsort([-len(u) for u in near]):
   if len(near[i])<11:break
   js=near[i]
   a,b=np.median(points[js,:2],0)
   if abs(a-96)<11 or b>220 or b<40:continue
   all_times=frames[(np.hypot(points[:,0]-a,points[:,1]-b)<3.3)&(abs(frames-frames[i])*k<44)]
   h=np.percentile(all_times,4)*k-1.2-b/v
   if h< -12 or h>220:continue
   if any(abs(a-u)<5 and abs(h-life)<44 and abs(b-z)<6 for u,life,z in stops):continue
   if abs(np.median(points[js,3]))>40:continue
   stops.append((a,h,b))
  for a,h,b in stops:
   rows=[(u,life,top) for u,life,top in rows if abs(u-a)>4 or abs(life-h)>4]
   rows.append((a,h,b))
 x,t,y=np.array(sorted(rows,key=lambda u:u[1])).T
 # Find stable lights on the vertical line during the pause.
 offset=np.arange(-8,34)
 h=np.rint((t+y/v)/k)[:,None]+offset
 p=fetch(lut,h.astype(int).clip(0,len(lut)-1),x[:,None]+1j*(y[:,None]+5))
 same=(abs(p.real-x[:,None])<3)&(abs(p.imag-y[:,None]-5)<23)&(h>=0)&(h<len(lut))
 freeze=[]
 for i in range(len(x)):
  q=p[i].imag[same[i]]
  if len(q)<7:
   freeze.append(265)
   continue
  m=abs(q[:,None]-q[None,:])<2.4
  a=m.sum(1).argmax()
  freeze.append(np.median(q[m[a]]) if m[a].sum()>=7 else 265)
 return v,k,lut,x,t,np.array(freeze),y

def pursuit(k,lut,x,t,y,v):
 dt=np.arange(7,145,2)
 j=np.round((t+y/v+dt)/k).astype(int)
 age=j*k-t-y/v
 p=x+1j*y
 # Coarse-to-fine polar search. The angular parameter is frozen at launch.
 def trial(a,delay,speed):
  q=np.maximum(0,age-delay[:,None])
  r=speed[:,None]*q*q
  z=p+r*np.exp(1j*a[:,None])
  err=abs(fetch(lut,j.clip(0,len(lut)-1),z)-z)
  valid=(j<len(lut))&(q>4)
  return np.sum(valid*np.maximum(0,1-(err/4)**2),1)
 aa,dd,ss=np.meshgrid(np.arange(0,360,3)*np.pi/180,np.arange(16,53,4),np.array([.013,.017,.021,.026]))
 a,d,s=aa.ravel(),dd.ravel(),ss.ravel()
 for dr,dt,ds in [(3,3,.004),(.8,1,.0014),(.25,.3,.0004),(0,0,0)]:
  score=trial(a,d,s)
  i=score.argmax()
  if dr==0:return round(score[i],1),round(a[i]*180/np.pi,2),round(d[i],2),round(s[i],5)
  aa,dd,ss=np.meshgrid(a[i]+np.linspace(-dr,dr,7)*np.pi/180,d[i]+np.linspace(-dt,dt,7),s[i]+np.linspace(-ds,ds,7))
  a,d,s=aa.ravel(),dd.ravel(),ss.ravel()

lateStart={103:2440,104:1080,105:1250,106:1120}
def calibrate(n,field,full):
 start=lateStart[n];result=[]
 for late,ims in enumerate([field,full[start:start+275]]):
  v,k,lut,x,t,y,tail=falling(n,ims,bool(late))
  pulse=[188.5,179,185,185.2][n-103]
  for i,(u,h,height) in enumerate(zip(x,t,y)):
   if late and h< -11.99:continue
   if late and h>=216:continue
   begin=(605 if late else 0)+h
   stop=height
   if stop>219:stop=265
   if late and n==103 and any(abs(a-u)<4 and abs(h-b)<8 for a,b in zip(x[:i],t[:i])):continue
   if not late:
    for tick in [pulse,pulse+[257.4,259.5,257,257.6][n-103]]:
     r=(tick-h)*v
     if 8<r<217 and abs(tail[i]-r)<22 and stop==265:stop=r
   speed,angle,hold=.019,0,38
   if stop<240:
    score,a,delay,q=pursuit(k,lut,u,h,stop,v)
    if score>7 and 31<delay<46 and .015<q<.023:
     speed,angle,hold=q,a,delay
    else:
     angle=np.angle(96-u+1j*(178-stop),deg=True)
   result.extend([round(64*(begin+12)),int(u*128),int(stop*128),round((angle%360)*128),int(hold*256),round(speed*1e6)])
 return result

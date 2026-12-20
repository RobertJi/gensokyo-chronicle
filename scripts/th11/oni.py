"""Suika recollections. Fit centres of releases, lines and clouds."""
import cv2 as cv
import numpy as np
from measure import disk,peaks
from capital import ball
from braids import trace,join
from scipy.ndimage import gaussian_filter1d
from scipy.interpolate import PchipInterpolator

def extra_lines(obs,times,centres):
 # A large orb is detectable in short intervals between neighbouring
 # white rims. Pair five-frame chords, then vote over the entire ray.
 from scipy.spatial import cKDTree
 choices=[]
 for t in range(0,len(obs)-7,3):
  a=obs[t];b=obs[t+7]
  if not len(a)*len(b):continue
  c=a[:,0]+1j*a[:,1];d=b[:,0]+1j*b[:,1]
  for k in np.where((times<t)&(times>t-140))[0]:
   v=(d[:,None]-c)/7
   start=c+v*(times[k]-t)-centres[k]
   i,j=np.where((abs(start)<33)&(abs(v)>.88)&(abs(v)<4.8))
   choices.extend(zip(start[i,j],v[i,j],[k]*len(i)))
 if not choices:return []
 a,b,k=np.array(choices).T;k=k.real.astype(int)
 a=a+centres[k]
 frames=[cKDTree(q)for q in obs]
 for span in (38,86,151):
  sx=np.zeros(len(k),complex);st=np.zeros(len(k));sx2=sx.copy();st2=st.copy();weight=st.copy()
  for t in range(0,len(obs),2):
   mask=np.where((times[k]<t)&(times[k]>t-span))[0]
   if len(mask)==0 or not len(obs[t]):continue
   age=t-times[k[mask]]
   q=a[mask]+b[mask]*age
   err,idx=frames[t].query(np.stack([q.real,q.imag],1))
   w=np.maximum(0,1-(err/3.9)**2)
   r=obs[t][idx,0]+1j*obs[t][idx,1]
   sx[mask]+=w*r;st[mask]+=w*age;sx2[mask]+=w*r*age;st2[mask]+=w*age**2;weight[mask]+=w
  b2=(sx2*weight-sx*st)/(weight*st2-st*st+1e-8)
  a2=(sx-b2*st)/(weight+1e-8)
  a=np.where(weight>5,a2,a);b=np.where(weight>5,b2,b)
 out=[]
 for i in np.argsort(-weight):
  if weight[i]<4 or abs(a[i]-centres[k[i]])>31 or not .91<abs(b[i])<4.5:continue
  if any(l==k[i] and abs(a[i]-x+27*(b[i]-v))+22*abs(b[i]-v)<9 for x,v,l in out):continue
  out.append((a[i],b[i],k[i]))
 return [(x-times[l]*v,v,times[l]+17) for x,v,l in out]

def throw(n,field):
 # Release estimates from intersections of outgoing medium and large shots.
 releases=[
 [(201,96,63),(317,80,52),(429,47,62),(540,76,52),(647,50,62),(754,72,61)],
 [(203,97,64),(318,124,80),(429,143,56),(539,117,64),(647,116,81),(752,105,57)],
 [(173,94,65),(257,61,72),(341,32,75),(420,59,65),(499,88,57),(575,105,72),(644,126,61),(718,119,84),(786,102,68)],
 [(177,97,64),(234,98,52),(293,104,60),(359,118,72),(414,107,58),(474,113,64),(533,104,72),(594,98,64),(653,91,70),(716,103,67),(775,109,77)]][n-59]
 flights=[[] for _ in releases]
 times=np.array([t-142 for t,x,y in releases])
 centres=np.array([x+1j*y for t,x,y in releases])
 def turquoise(im):
  p=peaks(n,im);b,g,r,h=p[:,2:6].T
  return p[(np.minimum(b,g)>r+34)&(h>159),:2]
 for kind,fn in [(61,disk),(137,ball),(1,turquoise)]:
  obs=[fn(im)for im in field]
  for p,v,t in extra_lines(obs,times,centres):
   cost=abs(p+v*times-centres)+np.maximum(0,times-t+4)*5
   i=np.argmin(cost)
   if cost[i]>31:continue
   start=p+v*times[i]-centres[i]
   if kind==1 and (v.imag<.5 or abs(v)<1.7):continue
   if kind==61 and len(flights[i])>=96:continue
   flights[i].append([kind,round(32*(start.real+48)),round(32*(start.imag+48)),
                      round(2000*(v.real+8)),round(2000*(v.imag+8))])
 out=[len(times)]
 for t,c,paths in zip(times,centres,flights):
  # Aim of the compact turquoise volley within the pale spray.
  vote=[]
  for j in range(15,48):
   p=peaks(n,field[t+j]);x,y,b,g,r,h,w,_,d=p.T
   z=x+1j*y-c
   ok=(np.minimum(g,b)>r+32)&(h>158)&(abs(z)/j>1.8)&(abs(z)/j<5)&(y>c.imag+13)
   vote.extend(np.degrees(np.angle(z[ok])))
  a=np.histogram(vote,np.arange(182))[0]
  peak=np.argmax(cv.GaussianBlur(a.astype('f').reshape(1,-1),(17,1),4))
  def accepted(row):
   typ,x,y,u,v=row
   speed=abs(u-16000+1j*(v-16000))/2000
   return typ!=1 or (abs(np.degrees(np.arctan2(v-16000,u-16000))-peak)<14 and speed<4.95)
  paths=[p for kind,limit in [(137,17),(61,[57,79,69,78][n-59]),(1,[32,49,35,34][n-59])]
         for p in [row for row in paths if row[0]==kind and accepted(row)][:limit]]
  out.extend([int(t),int(c.real),int(c.imag),int(peak) if sum(a)>6 else 90,len(paths)])
  for row in paths:out.extend(row)
 return out

def field_sample(m, t, c, way, speed,phase,span):
 # Evaluate rotated candidates simultaneously over several radii.
 a=np.exp(1j*(phase[...,None]+np.arange(way)*np.pi*2/way))
 center=c[...,None]
 score=np.zeros(a.shape[:-1]);count=score.copy()
 for dt in span:
  pos=center+a*(dt*speed)
  ix=np.clip(pos.real.astype(int),0,191);iy=np.clip(pos.imag.astype(int),0,223)
  valid=(pos.real>=2)&(pos.real<=190)&(pos.imag>16)&(pos.imag<220)
  score+=(m[round(t+dt),iy,ix]*valid).sum(-1)
  count+=valid.sum(-1)
 return score/np.maximum(count,1)
def study(m,init,way,speed,fs,span):
 pool=np.arange(-18,18.1,3)+1j*np.arange(-15,15.1,3)[:,None];pool=pool.ravel()
 ref=init
 out=[]
 for f in fs:
  c=(ref+pool).repeat(4)
  a=np.tile(np.arange(4)*np.pi/(2*way),len(pool))
  rank=field_sample(m,f,c,way,speed,a,span)-abs(c-ref)*.55
  j=rank.argmax()
  c0=c[j];a0=a[j]
  c=c0+(pool/7).repeat(5)
  a=a0+np.tile(np.arange(-2,3)*.25*np.pi/way,len(pool))
  rank=field_sample(m,f,c,way,speed,a,span)
  j=rank.argmax()
  ref=c[j]
  out.append((round(f,1),round(ref.real,1),round(ref.imag,1),round(np.degrees(a[j]),1),round(rank[j])))
 return np.array(out)

def march(n,field):
 b,g,r=np.moveaxis(field.astype('f'),3,0)
 q=g+np.minimum(b,r)*.25+(b-r)*.5
 for i,z in enumerate(q):q[i]=z-cv.blur(z,(19,19))
 k=16 if n==63 else 32
 fast=study(q,96+64j,k,2,np.arange(2,660,15),range(20,60,6))
 slow=study(q,96+64j,k,1,np.arange(32,660,30),range(44,122,9))
 out=[]
 for t,x,y,a,score in [*fast,*slow]:
  out.extend([round(x*16),round(y*16),round((a+90)*100)])
 # Search around the three rotating clusters, using the actual position
 # of the emitter for that volley and its two distinct flight speeds.
 w=np.minimum(np.minimum(b,g),r)
 for speed in [1,2]:
  init=([39,8,60,102] if speed==1 else [28,-10,4,-24])[n-63]
  base=init
  for j in range(55):
   t=12*j+2
   pos=fast[min(len(fast)-1,round(t/15))]
   a=(base+np.arange(-12,12.01,.5))*np.pi/180
   v=np.exp(1j*(a[:,None]+np.arange(3)*np.pi*2/3))
   score=np.zeros(len(a))
   for dt in range(32,153//speed,2):
    if dt+t>=len(w):break
    p=pos[1]+1j*pos[2]+speed*dt*v
    ix,iy=p.real.astype(int),p.imag.astype(int)
    ok=(ix>0)&(ix<192)&(iy>13)&(iy<224)
    c=w[t+dt,iy.clip(0,223),ix.clip(0,191)]
    score+=np.sum((np.clip(c-198,0,55)-13)*ok,axis=1)
   angle=a[np.argmax(cv.GaussianBlur(score.reshape(1,-1),(9,1),2).ravel()-40*abs(np.degrees(a)-base))]
   out.append(round((angle%(2*np.pi))*10000))
   base=base*.7+.3*np.degrees(angle)+17.8
 return out

def cloud(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 q=np.clip((np.minimum(b,g)-107)/90,0,1)*np.clip((b-r+58)/55,0,1)
 q[:13]=0
 m=cv.GaussianBlur(q,(53,53),11,borderType=cv.BORDER_CONSTANT)
 y,x=np.unravel_index(m.argmax(),m.shape)
 return x,y,round(float(m[y,x]),2)
def mist(im):
 p=peaks(67,im);x,y,b,g,r,h,w,_,d=p.T
 return p[(h>149)&(w>97)&(b>140)&(b>r+9)&(b>g+10)&(y>16)]

def mistpath(n,field):
 # Mask out the HUD when searching for the cyan centre. Bridge sections
 # where its core is hidden beyond the playfield by a smooth interpolant.
 count=660
 obs=[mist(im)for im in field[:count+80]]
 coarse=np.array([(i,*cloud(field[i]))for i in range(0,count+30,4)])
 use=coarse[coarse[:,3]>.32,:3]
 for _ in range(3):
  before=use[1:-1,:]-use[:-2,:]
  after=use[2:,:]-use[1:-1,:]
  bad=(np.linalg.norm(before[:,1:],axis=1)>before[:,0]*3.5)&(np.linalg.norm(after[:,1:],axis=1)>after[:,0]*3.5)
  use=use[~np.r_[False,bad,False]]
 t,x,y=use.T
 x=np.where(x<12,1.65*x-10,x);x=np.where(x>181,192-(192-x)*1.65+10,x)
 y=np.where(y>208,224-(224-y)*1.6+12,y)
 y=np.where(y<27,y*1.7-24,y)
 xy=np.stack((x,y),axis=1)
 path=PchipInterpolator(t,xy)(np.arange(0,count+1,6))
 path=gaussian_filter1d(path,1.75,axis=0,mode='nearest')
 out=np.rint((path+128)*64).astype(int).ravel().tolist()
 pieces=join(trace(n,obs,lambda n,t,p:10))
 grains=[]
 for row in sorted(pieces,key=lambda p:-len(p)):
  a=np.array(row)
  if len(a)<15:continue
  t,x,y,_=a.T
  z=x+1j*y
  v,p=np.polyfit(t,z,1)
  speed=.05 if n<69 else .2
  if abs(v)<.014 or abs(v)>speed*1.9 or np.std(p+v*t-z)>2.85:continue
  launch=max(0,int(t[0])-12);end=min(735,int(t[-1])+12)
  if launch>=660:continue
  if any(abs(p-q+(v-u)*((launch+end)/2))<3.5 and abs(v-u)<.053 and e>launch and l<end for l,e,q,u in grains):continue
  grains.append((launch,end,p,v))
 for t,e,p,v in grains:
  z=p+v*t
  out.extend([t,e,round((z.real+32)*64),round((z.imag+32)*64),round((v.real+1)*20000),round((v.imag+1)*20000)])
 return out

def calibrate(n,field):
 if n<=62:return throw(n,field)
 if n<=66:return march(n,field)
 return mistpath(n,field)

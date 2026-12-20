import cv2 as cv
import numpy as np
from measure import peaks

def ball(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 y,x=np.mgrid[-16:17,-16:17];rad=np.hypot(x,y)
 q=np.clip(16-rad,0,1)*np.clip(rad-8,0,1)
 target=cv.copyMakeBorder(g,16,16,16,16,cv.BORDER_CONSTANT)
 m=cv.matchTemplate(target,q.astype('f'),cv.TM_CCOEFF_NORMED)
 cc=cv.blur(b-g,(13,13))
 yy,xx=np.where((m>.35)&(m==cv.dilate(m,np.ones((13,13),'f')))&(cc>45))
 return np.stack([xx+.5,yy+.5],1)

def storm(n,images):
 # At speed 8, a centre and its field time determine both the angle and
 # the time of entry at either offscreen corner. Accumulate the votes.
 xs=[208] if n<=36 else [-16,208]
 p=[ball(z)for z in images]
 t=np.repeat(np.arange(len(images)),list(map(len,p)))
 xy=np.vstack(p)
 candidates=[]
 for x in xs:
  d=np.hypot(xy[:,0]-x,xy[:,1])
  a=np.arctan2(xy[:,1],abs(xy[:,0]-x))
  birth=t-d/8
  table=np.zeros((4*656,400),'f')
  valid=(birth>0)&(birth<650)
  np.add.at(table,(np.rint(4*birth[valid]).astype(int),np.rint(a[valid]*240).astype(int)),1)
  strength=cv.GaussianBlur(table,(9,9),1.35)
  ix,ia=np.where((strength>.32)&(strength==cv.dilate(strength,np.ones((11,11),'f'))))
  for f,i in zip(ix,ia):
   mask=(abs(birth-f/4)<.68)&(abs(a-i/240)<.027)
   if sum(mask)<6:continue
   b=np.median(birth[mask]);angle=np.median(a[mask])
   if b<0 or b>=600:continue
   candidates.append([round(b*64),round(10000*(np.pi-angle if x==208 else angle)),0,800])
  # A separate diagonal curtain comes in through the sides. Its lower
  # section is slower. Solve using the intercept of the 45 degree line.
  for velocity,low,high in [(4.5,-4,116),(3,110,209)]:
   dx=abs(xy[:,0]-x)
   birth=t-dx*np.sqrt(2)/velocity
   height=xy[:,1]-dx
   h=np.zeros((1300,220),'f')
   ok=(height>low)&(height<high)&(birth>=0)&(birth<604)
   np.add.at(h,(np.rint(birth[ok]*2).astype(int),np.rint(height[ok]+6).astype(int)),1)
   q=cv.GaussianBlur(h,(9,9),1.15)
   ix,iy=np.where((q>.57)&(q==cv.dilate(q,np.ones((9,7),'f'))))
   for i,j in zip(ix,iy):
    mask=(abs(birth-.5*i)<.72)&(abs(height-j+6)<3)
    if sum(mask)<6:continue
    b=np.median(birth[mask])
    if b<0 or b>=600:continue
    candidates.append([round(b*64),round(10000*np.pi*(.75 if x==208 else .25)),round(max(0,np.median(height[mask]))*64),round(100*velocity)])
 return [a for z in sorted(candidates)for a in z]

def shackles(n,imgs):
 interval=[25,5,2.5,2][n-31]
 count=[4,16,32,40][n-31]
 out=[]
 y,x=np.mgrid[:224,:192]+.5
 for wave in range(5):
  mid=128 if wave%2 else 64
  z=x-mid+1j*(y-64)
  mask=(abs(z)>18)&(abs(z)<77)
  theta=np.exp(24j*np.angle(z[mask]))
  for k in range(count):
   start=137.35+wave*105+interval*k
   fs=np.arange(round(start+3),round(start+13))
   ms=imgs[fs][:,mask].min(2)
   d=np.linspace(-1.3,1.3,15)
   t=fs-start-d[:,None]
   r=128*(1-(1-t/35.5)**2)
   s=(ms.astype('f')-150).clip(0)
   radial=np.rint(abs(z[mask])*2).astype(int)
   bins=np.zeros((len(fs),160),'complex128')
   for j,v in enumerate(s):np.add.at(bins[j],radial,v*theta)
   weights=np.exp(-.5*((np.arange(160)*.5-r[:,:,None])/1.55)**2)
   votes=(weights*bins).sum(2)
   i=abs(votes.sum(1)).argmax()
   out.extend([round((start+d[i])*64),round(10000*(np.angle(votes[i].sum())+np.pi))])
 return out

def force(n,imgs):
 # Roll the purple placement phase forward and fit an angle on an
 # accelerating ray through the moving red centres of that same wave.
 centres=[[(104,52),(102,55),(93,73),(110,55)],
          [(104,52),(112,68),(122,53),(115,70)],
          [(104,52),(121,49),(139,49),(121,51)],
          [(104,52),(88,60),(100,73),(112,59)]]
 out=[]
 for wave,(x0,y0) in enumerate(centres[n-27]):
  clip=imgs[wave*168:wave*168+289]
  pieces=[]
  for t in range(28,94,3):
   im=clip[t]
   p=peaks(n,im)
   for x,y,b,g,r,m,w,z,d in p:
    radius=np.hypot(x-x0,y-y0)
    if r<125 or b-g<8 or r-g<12 or y<15 or abs(t-26-radius/3)>17:continue
    pieces.append((x,y,t))
  spots=[]
  for x,y,t in pieces:
   match=next((a for a in spots if abs(a[0][0]-x)<3.25 and abs(a[0][1]-y)<3.25),None)
   if match is None:spots.append([(x,y)])
   else:match.append((x,y))
  spots=[np.mean(a,0)for a in spots if len(a)>=3]
  # Exclude accelerating red shots crossing a later, still purple wave.
  y,x=np.array(spots).astype(int).T[::-1]
  hold=np.zeros(len(x))
  for t in range(17,100,4):
   b,g,r=cv.blur(clip[t].astype('f'),(5,5))[y,x].T
   hold+=((b-g>21)&(b-r>-31)&(r>118))
  spots=[p for p,h in zip(spots,hold)if h>=4]
  out.extend([x0,y0,len(spots)])
  likelihood=[]
  for im in clip:
   b,g,r=np.moveaxis(im.astype('f'),2,0)
   h=np.minimum(np.minimum(r-124,r-g-16),g-57).clip(0,98)
   likelihood.append(cv.GaussianBlur(h,(7,7),1.2))
  likelihood=np.array(likelihood)
  unit=np.exp(2j*np.pi*np.arange(128)/128)
  for x,y in spots:
   lag=58+abs(complex(x-x0,y-y0))/3
   route=np.arange(22,min(151,len(clip)-lag-8),3)
   v=(x-x0)+1j*(y-y0)
   if len(route):
    d=.005*route**2
    z=x+1j*y+unit[:,None]*d
    q=(z.real>=1)&(z.real<191)&(z.imag>=15)&(z.imag<222)
    xx=z.real.astype(int).clip(0,191);yy=z.imag.astype(int).clip(0,223)
    score=[]
    for i in [-6,-3,0,3,6]:
     w=likelihood[np.rint(route+lag+i).astype(int),yy,xx]
     score.append(((w-11)*q).sum(1)/np.maximum(q.sum(1),12)**.62)
    ix,j=np.unravel_index(np.argmax(score),(5,128))
    if score[ix][j]>22:v=unit[j];lag+=(ix-2)*3
   out.extend([round(x*16),round(y*16),round(lag*32),round((np.angle(v)+np.pi)*10000)])
 return out

def steps(n,imgs):
 out=[]
 # In Hard and Lunatic the orderly spokes are replaced with a field
 # of crystals. Measure each of the two colour sets separately.
 for phase in [0,1]:
  p=peaks(n,imgs[106+phase*238])
  x,y,b,g,r=p[:,:5].T
  d=np.hypot(x-96,y-112)
  q=p[(d<75)&(d>4)&(np.maximum(b,r)>138)]
  out.extend([len(q),*np.rint(q[:,:2].flatten()*16).astype(int).tolist()])
 p=peaks(n,imgs[170])
 x,y,b,g,r=p[:,:5].T
 mask=(np.hypot(x-96,y-112)>78)&(y>12)&(p[:,6]>120)&(p[:,8]>38)
 if n==42:mask&=r-g>25
 out.extend(np.rint(p[mask,:2].flatten()*16).astype(int).tolist())
 return out

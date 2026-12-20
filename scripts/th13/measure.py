"""Spatial checks on locally sampled 192 x 224 fields in BGR order.
Frames are private calibration inputs and are never published. Camera
flashes, overlays and player fire can obscure or mimic bullet centres.
"""
from pathlib import Path
import json
import sys
import cv2 as cv
import numpy as np
from scipy.spatial import cKDTree

def disk(im):
 yy,xx=np.mgrid[-7:8,-7:8]
 R=np.hypot(yy,xx)
 t=np.clip((5.8-R),0,1).astype('f')
 g=im.min(2).astype('f')
 m=cv.matchTemplate(cv.copyMakeBorder(g,7,7,7,7,cv.BORDER_CONSTANT),t,cv.TM_CCOEFF_NORMED)
 y,x=np.where((m>.48)&(m==cv.dilate(m,np.ones((9,9),'f')))&(cv.blur(g,(7,7))>212))
 return np.stack([x+.5,y+.5],1)

def peaks(n,im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 w=im.astype('f').min(2)
 z=(.55*w+.45*im.astype('f').max(2))
 m=cv.GaussianBlur(z,(3,3),.62)
 diff=m-cv.blur(z,(9,9))
 mask=(m>114)&(m==cv.dilate(m,np.ones((5,5),'f')))&(diff>28)
 mask[:12]=False
 y,x=np.nonzero(mask)
 col=np.stack([cv.blur(a,(5,5))[y,x] for a in (b,g,r)],1)
 return np.column_stack([x+.5,y+.5,col,m[y,x],w[y,x],z[y,x],diff[y,x]])
def kind(n,t,p):
 x,y,b,g,r,v,w,z,d=p
 if n<=4:return (0 if b>r else 5) if abs(b-r)>26 and w>133 and d>36 else -1
 if n<=22:
  if r>136 and r>g+49 and b<162 and d>51 and w>147 and r>b+34:return 45
  if r>213 and b>133 and v>210 and w>191 and r>b+24 and d>44 and g>142:return 13
  return -1
 return 28 if w>147 and d>45 else -1


def dots(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 w=im.min(2).astype('f')
 p=cv.GaussianBlur(w,(3,3),.68)
 d=p-cv.blur(w,(7,7))
 col=cv.blur(b-r,(5,5))
 mask=(p>177)&(p==cv.dilate(p,np.ones((5,5),'f')))&(d>36)&(abs(col)>26)
 y,x=np.where(mask)
 return np.c_[x+.5,y+.5,col[y,x],p[y,x],d[y,x]]


def response(im):
 h=np.arange(-4,5);r=np.abs(h+1j*h[:,None])
 tpl=(np.clip(2.25-r,0,1)+.8*np.clip(r-2.97,0,1)).astype('f')
 b,g,r=im.astype('f').transpose(2,0,1);w=im.min(2).astype('f')
 score=cv.matchTemplate(cv.copyMakeBorder(w,4,4,4,4,0),tpl,cv.TM_CCOEFF_NORMED)
 return score*np.minimum(1,cv.blur(np.minimum(r-g,b-g),(6,6))/20).clip(0,1)
def bright(im):
 s=response(im)
 y,x=np.where((s>.42)&(s==cv.dilate(s,np.ones((3,3),'f'))))
 return x+.5+1j*(y+.5)

def read(folder,n):
 meta=json.loads((folder/(str(n)+'.json')).read_text())
 a=np.load(folder/('field%d.npy'%n),mmap_mode='r')
 t=np.load(folder/('ts%d.npy'%n))
 start=int(np.argmin(abs(t-meta['times'][0])))
 if 'index' in meta:
  ix=start+np.array(meta['index'])
  assert np.allclose(t[ix],meta['sourceTimes'],atol=.00001)
  return a[ix]
 images=a[start:start+len(meta['times'])]
 assert np.allclose(t[start:start+len(images)],meta['times'],atol=.00001)
 return images


def balls(im):
 b,g,r=im.astype('f').transpose(2,0,1);w=im.min(2).astype('f')
 y,x=np.mgrid[-17:18,-17:18]
 rr=np.hypot(x,y)
 template=np.clip(4-abs(rr-12),0,1).astype('f')
 s=cv.matchTemplate(cv.copyMakeBorder(w,17,17,17,17,cv.BORDER_REFLECT),template,cv.TM_CCOEFF_NORMED)
 j,i=np.where((s>.32)&(s==cv.dilate(s,np.ones((13,13),'f'))))
 return np.c_[i+.5,j+.5,s[j,i]]


def cones(n,im):
 p=peaks(n,im);x,y,b,g,r,v,w,z,d=p.T
 m=(w>122)&(d>41)&(r>129)&(r>g+30)&((r>165)&(r>b+17)&(v>178)&(w>165)&(d>53) if n<=28 else (b>121)&(b>g+28))
 return p[m,:2]


def lights(im):
 w=im.min(2).astype('f')
 g=cv.GaussianBlur(w,(5,5),.82)
 y,x=np.where((g==cv.dilate(g,np.ones((5,5),'f')))&(g>148)&(g-cv.blur(w,(9,9))>38))
 c=cv.blur(im.astype('f'),(7,7))[y,x]
 return np.c_[x+.5,y+.5,c,g[y,x],w[y,x],g[y,x]-cv.blur(w,(7,7))[y,x]]


def blades(n,im):
 p=peaks(n,im);x,y,b,g,r,v,w,z,d=p.T
 return p[(v>159)&(w>123)&(d>43)&(np.maximum(r,b)>g+29)&(np.minimum(b,r)<181)]


def red(n,im):
 p=peaks(n,im);x,y,b,g,r,v,w,z,d=p.T
 return p[(r>139)&(r>b+39)&(r>g+55)&(v>145)&(d>42)&(w>117)]


def curses(im):
 w=im.min(2).astype('f')
 y,x=np.mgrid[-12:13,-12:13]
 r=np.hypot(x,y)
 shape=np.clip(5.8-r,0,1)*205+45
 c=cv.matchTemplate(cv.copyMakeBorder(w,12,12,12,12,cv.BORDER_REFLECT),shape.astype('f'),cv.TM_CCOEFF_NORMED)
 m=cv.blur(w,(7,7));a=cv.blur(im.astype('f').max(2),(21,21))
 y,x=np.where((c>.38)&(c==cv.dilate(c,np.ones((7,7),'f')))&(m>186)&(a<188))
 return np.c_[x+.5,y+.5,c[y,x],a[y,x]]

def cyan(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 return (np.minimum(b,g)>185)&(g>r+68)&(b>r+64)

def knives(im):
 p=peaks(0,im)
 x,y,b,g,r,v,w,z,d=p.T
 return p[(b>r+6)&(b>g+22)&(b>100)&(d>31)&(v>96)&(w>85)&(y<218),:2]

def travelling(images):
 # Blue flecks in the background can outnumber the knives. Require a
 # downward, nearly straight track for at least nine video frames.
 pts=[knives(im) for im in images]
 trees=[cKDTree(row) for row in pts]
 out=[]
 for j,p in enumerate(pts):
  if not len(p) or j<4 or j+4>=len(pts):
   out.append(p[:0]);continue
  i,k=np.where(pts[j+2][None,:,1]>p[:,None,1]+1)
  d=(pts[j+2][k]-p[i])*.5
  good=(np.hypot(d[:,0],d[:,1])>1.2)&(np.hypot(d[:,0],d[:,1])<4.4)
  i=i[good];d=d[good]
  votes=sum(trees[j+h].query(p[i]+d*h,distance_upper_bound=2.45)[0]<2.45 for h in (-4,-3,-2,-1,1,3,4))
  out.append(p[np.unique(i[votes>=5])])
 return out

def align(folder,n):
 images=read(folder,n)
 model=json.loads((folder/('model%d.json'%n)).read_text())
 assert len(images)==len(model)
 real=[]
 if 52<=n<=55:blues=travelling(images)
 for i,im in enumerate(images):
  if n<=4:
   x,y,c,w,d=dots(im).T
   real.append(np.c_[x,y][(y<211)&(y>12)&(np.hypot(x-96,y-72)>18)])
   continue
  if n<=8:
   if i<135:
    x,y,c,w,d=dots(im).T
    pts=np.c_[x,y][(np.hypot(x-96,y-88)>13)&(y>15)&(y<211)]
   else:
    z=bright(im)
    pts=np.c_[z.real,z.imag][(z.imag>15)&(z.imag<211)]
   real.append(pts)
   continue
  if n<=12:
   x,y,b,g,r,v,w,z,d=peaks(n,im).T
   small=(np.minimum(b,r)>121)&(r>b-40)&(r>g+2)&(d>68)&(v>188)&(w>170)
   large=(b>r+35)&(w>172)&(b>148)&(d>41)
   pts=np.c_[x,y][(small|large)&(y>15)&(y<210)&(np.hypot(x-96,y-96)>23)]
   real.append(pts)
   continue
  if 23<=n<=26 or n==121:
   x,y,b,g,r,v,w,z,d=peaks(n,im).T
   small=(r>b+33)&(r>g+44)&(r>146)&(w>149)&(d>54)
   p,q,h=balls(im).T
   pts=[np.c_[x,y][small],np.c_[p,q][(h>.43)&(p>5)&(p<187)]]
   if n<=25:pts.append(disk(im))
   a,b=np.concatenate(pts).T
   real.append(np.c_[a,b][(b>12)&(b<217)])
   continue
  if 27<=n<=30:
   x,y=cones(n,im).T
   real.append(np.c_[x,y][(y>16)&(y<196)&(np.hypot(x-96,y-80)>34)])
   continue
  if 31<=n<=32:
   x,y,b,g,r,v,w,d=lights(im).T
   real.append(np.c_[x,y][(y>15)&(y<217)&(w>196)])
   continue
  if 33<=n<=36:
   from hunger import orbs
   x,y,b,g,r,v,w,z,d=orbs(n,im).T
   real.append(np.c_[x,y][(y>12)&(y<210)&(np.hypot(x-96,y-72)>17)])
   continue
  if 37<=n<=40 or n==122:
   x,y,b,g,r,v,w,z,d=blades(n,im).T
   real.append(np.c_[x,y][(y>16)&(y<209)&(np.hypot(x-96,y-72)>18)])
   continue
  if 41<=n<=44:
   pts=red(n,im)[:,:2]
   b,g,r=im.astype('f').transpose(2,0,1)
   y,x=np.where((np.minimum(r,b)>192)&(g>135)&(g<245)&(np.minimum(r,b)>g+17)&(np.abs(b-r)<56))
   mask=(y>14)&(y<211)&(np.hypot(x-96,y-80)>29)
   real.append(np.concatenate((pts,np.c_[x+.5,y+.5][mask][::6])))
   continue
  if 45<=n<=47:
   y,x=np.where(cyan(im))
   p=curses(im)
   real.append(np.concatenate([np.c_[x+.5,y+.5][::10],p[p[:,2]>.58,:2]]))
   continue
  if 48<=n<=51:
   from duet import yellow,green
   z=np.r_[yellow(im),green(im)]
   real.append(np.c_[z.real,z.imag])
   continue
  if 52<=n<=59 or n==123:
   y,x=np.where(cyan(im))
   p=curses(im)
   pts=[np.c_[x+.5,y+.5][::5],p[p[:,2]>.54,:2]]
   if n<=55:pts.append(blues[i])
   real.append(np.concatenate(pts))
   continue
  if 60<=n<=62 or n==124:
   from thunder import thunder
   big,arrows,red=thunder(im)
   z=np.r_[big,arrows,red] if n in (62,124) else np.r_[big,arrows]
   real.append(np.c_[z.real,z.imag])
   continue
  if 63<=n<=66:
   from ship import grains,golden
   real.append(np.concatenate([grains(im)[:,:2],golden(im)]))
   continue
  if 67<=n<=70:
   from plates import shards
   real.append(np.concatenate([shards(im)[:,:2],disk(im)]))
   continue
  if 71<=n<=74:
   from flames import fire
   real.append(fire(im)[:,:2])
   continue
  if 75<=n<=78 or n==125:
   from banquet import amulets
   b,g,r=im.astype('f').transpose(2,0,1)
   y,x=np.where((r>218)&(g>162)&(r>b-6))
   mask=(y>13)&(np.hypot(x-96,y-34)>13)
   real.append(np.concatenate([amulets(im),np.c_[x[mask]+.5,y[mask]+.5][::9]]))
   continue
  if 79<=n<=82:
   from badges import badges
   x,y,b,g,r,v,w,z,d=badges(im).T
   # Reject the fixed decorations at the bottom corners and the boss glow.
   clear=(y<215)&(np.hypot(x-96,y-54)>20)&(w>151)&(v>167)&(d>54)
   real.append(np.concatenate([np.c_[x,y][clear],disk(im)]))
   continue
  if 83<=n<=86:
   def suns(im):
    b,g,r=im.astype('f').transpose(2,0,1)
    a=cv.GaussianBlur(.6*np.minimum(g,r)+.4*b,(13,13),2.1)
    mask=(a==cv.dilate(a,np.ones((14,14),'f')))&(a>216)&(r>220)&(g>214)&(b>166)&(a-cv.blur(a,(23,23))>27)
    y,x=np.where(mask)
    return x+.5+1j*(y+.5)
   z=suns(im)
   z=z[(z.imag>14)&(z.imag<218)&(abs(z-96-72j)>32)]
   real.append(np.c_[z.real,z.imag])
   continue
  if 87<=n<=90:
   def arr(im):
    p=peaks(0,im)
    x,y,b,g,r,v,w,z,d=p.T
    return p[(b>r+12)&(g>r+8)&(w>138)&(d>58)&(v>152)&(y<218),:2]

   real.append(arr(im))
   continue
  if 91<=n<=94 or n==126:
   from orrery import stars
   z=stars(im)
   z=z[(abs(z-96-100j)>27)&(z.imag>13)&(z.imag<217)]
   if n==94:
    x,y,b,g,r,v,w,q,d=peaks(n,im).T
    blue=(b>r+58)&(b>g+44)&(v>160)&(d>38)
    z=np.r_[z,x[blue]+1j*y[blue]]
   real.append(np.c_[z.real,z.imag])
   continue
  if 95<=n<=98:
   from flash import lights
   z=lights(im)
   z=z[(z.imag<218)&(abs(z-96-64j)>46)]
   real.append(np.c_[z.real,z.imag])
   continue
  if 99<=n<=102:
   from orders import slips
   x,y,b,g,r,v,w,j,d=slips(im).T
   good=(y>14)&(y<219)&(np.hypot(x-96,y-24)>15)
   real.append(np.c_[x[good],y[good]])
   continue
  if 103<=n<=106:
   from souls import souls
   real.append(souls(im)[:,:2])
   continue
  if n==107:
   from flames import fire
   real.append(fire(im)[:,:2])
   continue
  if n==108:
   from skyfish import air
   real.append(air(im))
   continue
  if n==109:
   real.append(disk(im))
   continue
  if n==110:
   from beasts import beast,grain
   x,y,w,h,k=beast(im,0).T
   real.append(np.concatenate([grain(im),np.c_[x[k>36],y[k>36]]]))
   continue
  if n==111:
   from beasts import beast
   p=beast(im,1)
   real.append(p[p[:,4]>34,:2])
   continue
  if n==112:
   from wings import birds
   from beasts import beast
   x,y,w,h,k=beast(im,2).T
   real.append(np.concatenate([birds(im),np.c_[x,y][(k>=36)&(h<12)&(w<12)]]))
   continue
  if n==113:
   from beasts import beast,grain
   pts=[grain(im)]
   for tag in [3]:
    x,y,w,h,k=beast(im,tag).T
    pts.append(np.c_[x,y][k>40])
   real.append(np.concatenate(pts))
   continue
  if n in (114,116,127):
   from swarm import sensor,grain
   z=np.r_[sensor(im,1),sensor(im,2 if n==114 else 12)]
   p=np.c_[z.real,z.imag][z.imag>12]
   real.append(np.r_[p,grain(im)] if n==114 else p)
   continue
  if n==115:
   from beasts import grain,beast
   x,y,w,h,k=beast(im,0).T
   real.append(np.r_[grain(im),np.c_[x,y][(k>48)&(abs((y-i-7+45)%90-45)<5)]])
   continue
  if n==117:
   from decoy import tags,frogs,scroll
   real.append(np.r_[frogs(im),scroll(im),tags(im,0),tags(im,1)])
   continue
  if n==118:
   from contest import balls,sensor
   from beasts import beast
   z=np.r_[sensor(im,1),balls(im)]
   if i>=240:z=np.r_[z,sensor(im,2)]
   if i>=480:
    x,y,w,h,k=beast(im,0).T
    z=np.r_[z,(x+1j*y)[k>42]]
   real.append(np.c_[z.real,z.imag][z.imag>11])
   continue
  if n==119:
   from drum import candidates
   real.append(candidates(im))
   continue
  real.append(np.array([p[:2] for p in peaks(n,im) if kind(n,i,p)>=0 and
    (abs(p[0]-96)>22 or p[1]>110) and p[1]<218 and p[8]>34]).reshape(-1,2))
 score=np.zeros(3)
 sizes=[];counts=[]
 for i,points in enumerate(model):
  targets=[]
  for id,x,y,u,v,a in points:
   if a<.32:continue
   if 140<=id<200:
    m=max(1,int(np.hypot(u,v)/2))
    targets.extend((x+u*j/m,y+v*j/m)for j in range(m))
   elif 0<x<192 and 12<y<218:
    targets.append((x,y))
  sizes.append(len(real[i]))
  counts.append(len(targets))
  if not targets:continue
  tree=cKDTree(targets)
  for j,delta in enumerate([0,-21,21]):
   p=real[(i+delta)%len(model)]
   if len(p):score[j]+=np.sum(tree.query(p,distance_upper_bound=3.0)[0]<3)
 hits,early,late=score/max(1,sum(sizes))
 return dict(frames=len(model),points=sum(sizes),coverage=round(float(hits),4),shift=round(float(max(early,late)),4))

if __name__=='__main__':
 folder=Path(sys.argv[1])
 for n in map(int,sys.argv[2:]):
  data=align(folder,n)
  print(n,*data.values(),flush=True)
  (folder/('score%d.json'%n)).write_text(json.dumps(data))

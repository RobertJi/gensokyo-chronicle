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
 if n<=2:return 16 if w>164 and b>170 and r>180 and min(b,r)>g+12 else -1
 if n<=10:
  if n<=6 and d>65 and w>135 and r>b+26 and y>30:return 45
  if d>42 and b>133 and g>95 and w>162 and b>=r-6 and y>27:return 99
  return -1
 if 11<=n<=14:return 28 if w>173 and d>55 else -1
 if 15<=n<=18:return 28 if d>38 and w>144 and r>140 and g>97 else -1
 if 19<=n<=22:return 28 if w>172 and d>46 else -1
 if 23<=n<=26:return 15 if r>95 and w>127 and d>62 and r>g+13 else -1
 if 27<=n<=30:return 10 if b>132 and b>g+13 and w>127 and d>50 else -1
 if 31<=n<=34:return 13 if r>120 and g>135 and g>b+25 and d>45 else -1
 if 35<=n<=38:return 149 if b>132 and w>174 and d>37 and b>g+5 else -1
 return -1

def seals(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 a=np.maximum(b,r)
 avg=cv.blur(a,(5,5))
 gap=avg-a
 z=.8*(avg-cv.blur(a,(11,11)))+gap
 y,x=np.where((z==cv.dilate(z,np.ones((6,6),'f')))&(avg>149)&(z>69)&(gap>20)&(cv.blur(g,(5,5))>83))
 return np.c_[x+.5,y+.5]

def hollow(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 h=.55*b+.6*g+.32*r
 q=cv.blur(h,(5,5))
 z=q-cv.GaussianBlur(h,(3,3),.65)
 # A hollow rice grain has a dark core enclosed by a coloured rim.
 # Test opposing sides to reject letters, bright arcs and the life gauge.
 angles=np.arange(8)*np.pi/8
 response=np.zeros_like(h)
 for a in angles:
  u,v=int(round(2*np.cos(a))),int(round(2*np.sin(a)))
  x,y=int(round(3.5*np.sin(a))),int(round(-3.5*np.cos(a)))
  t=np.minimum(np.roll(h,(u,v),(0,1)),np.roll(h,(-u,-v),(0,1)))
  s=np.minimum(np.roll(h,(x,y),(0,1)),np.roll(h,(-x,-y),(0,1)))
  response=np.maximum(response,.67*t+.33*s-h)
 z=z+.48*response
 y,x=np.where((response>50)&(z>78)&(z==cv.dilate(z,np.ones((5,5),'f')))&(cv.blur(b-g,(5,5))>20)&(g<84))
 return np.c_[x+.5,y+.5]

def read(folder,n):
 meta=json.loads((folder/(str(n)+'.json')).read_text())
 a=np.load(folder/('field%d.npy'%n),mmap_mode='r')
 t=np.load(folder/('ts%d.npy'%n))
 start=int(np.argmin(abs(t-meta['times'][0])))
 images=a[start:start+len(meta['times'])]
 assert np.allclose(t[start:start+len(images)],meta['times'],atol=.00001)
 return images

def align(folder,n):
 images=read(folder,n)
 model=json.loads((folder/('model%d.json'%n)).read_text())
 assert len(images)==len(model)
 real=[]
 for i,im in enumerate(images):
  if 67<=n<=70:
   b,g,r=im.astype('f').transpose(2,0,1)
   y,x=np.where((g>166)&(b>135)&(r>220)&(cv.blur(r-g,(9,9))>18))
   real.append(np.c_[x+.5,y+.5][(y>17)&(y<217)&(np.hypot(x-96,y-72)>34)&((x+3*y)%7==0)])
   continue
  if 83<=n<=86:
   from junko import bud
   h=im.min(2).astype('f')
   y,x=np.where((h>213)&(cv.blur(h,(5,5))>196)&((np.indices(h.shape).sum(0)%9)==0))
   p=np.vstack([bud(im)[:,:2],np.c_[x+.5,y+.5]])
   x,y=p.T
   real.append(p[(y>19)&(y<218)&(np.hypot(x-96,y-64)>23)])
   continue
  if 87<=n<=90:
   from junko import balls
   p=balls(im)
   real.append(p[(p[:,1]<218)&(np.hypot(p[:,0]-96,p[:,1]-64)>20),:2])
   continue
  if 91<=n<=94:
   h=im.min(2).astype('f')
   y,x=np.where((h>195)&(cv.blur(h,(5,5))>153)&((np.indices(h.shape).sum(0)%5)==0))
   real.append(np.c_[x+.5,y+.5][(y>13)&(y<217)&(np.hypot(x-96,y-64)>21)])
   continue
  if 95<=n<=98:
   b,g,r=im.astype('f').transpose(2,0,1)
   y,x=np.where((np.minimum(b,r)>200)&(g>145)&(np.indices(g.shape).sum(0)%6==0))
   real.append(np.c_[x+.5,y+.5][(y>14)&(y<218)&(np.hypot(x-96,y-96)>16)])
   continue
  if 99<=n<=102:
   from junko import bud
   p=bud(im)
   if n==102:
    b,g,r=im.astype('f').transpose(2,0,1)
    q=cv.GaussianBlur(.65*b+.35*g+.4*(b-r),(5,5),.9)
    y,x=np.where((q>197)&(q==cv.dilate(q,np.ones((5,5),'f')))&(cv.blur(b-r,(6,6))>28))
    p=np.vstack([p,np.c_[x+.5,y+.5,q[y,x]]])
   real.append(p[(p[:,1]>14)&(p[:,1]<214)&(np.hypot(p[:,0]-96,p[:,1]-96)>16),:2])
   continue
  if 103<=n<=106:
   from junko import pearl
   p=pearl(im)
   real.append(p[(p[:,1]>15)&(p[:,1]<215)&(np.hypot(p[:,0]-96,p[:,1]-64)>29)&(abs(p[:,0]-96)>8),:2])
   continue
  if 107<=n<=109:
   from extra import wings,snow,rice
   if n==107:
    p=wings(im)
    real.append(p[(p[:,1]>14)&(p[:,1]<202)&(p[:,2]>66),:2])
   if n==108:
    h=snow(im)
    p=peaks(n,im)
    x,y,b,g,r,m,w,z,d=p.T
    hearts=p[(w>127)&(m<234)&(m>148)&(d>40)&(y>108)&(y<208)&(b>128)&(b-r>32)&(g>95),:2]
    real.append(np.vstack([np.c_[h.real,h.imag],hearts]))
   if n==109:
    p=rice(im)
    real.append(p[(p[:,1]>16)&(p[:,1]<218)&(np.hypot(p[:,0]-96,p[:,1]-72)>25),:2])
   continue
  if n==110:
   y,x=np.where((im.min(2)>206)&(np.indices(im.shape[:2]).sum(0)%5==0))
   real.append(np.c_[x+.5,y+.5][(y>12)&(y<217)&(np.hypot(x-96,y-96)>31)])
   continue
  if n==111:
   b,g,r=im.astype('f').transpose(2,0,1)
   y,x=np.where((b>201)&(g>153)&(b>=r-15)&(np.indices(b.shape).sum(0)%4==0))
   real.append(np.c_[x+.5,y+.5][(y>14)&(y<219)&(np.hypot(x-96,y-64)>26)&(abs(x-96)>11)])
   continue
  if n==112:
   from hecatia import stars
   b,g,r=im.astype('f').transpose(2,0,1)
   y,x=np.where((b>210)&(g>150)&(b>=r+6)&(np.indices(b.shape).sum(0)%5==0))
   p=np.vstack([stars(im)[:,:2],np.c_[x+.5,y+.5]])
   real.append(p[(p[:,1]>13)&(p[:,1]<218)&(abs(p[:,0]-96)>11)])
   continue
  if n==113:
   from hecatia import beans
   p=beans(im)
   real.append(p[(p[:,1]>14)&(p[:,1]<218),:2])
   continue
  if n==114:
   y,x=np.where((im.min(2)>206)&(np.indices(im.shape[:2]).sum(0)%5==0))
   real.append(np.c_[x+.5,y+.5][(y>12)&(y<217)&(np.hypot(x-96,y-64)>31)])
   continue
  if n==115:
   b,g,r=im.astype('f').transpose(2,0,1)
   y,x=np.where((b>201)&(g>153)&(b>=r-15)&(np.indices(b.shape).sum(0)%4==0))
   real.append(np.c_[x+.5,y+.5][(y>14)&(y<219)&(np.hypot(x-96,y-64)>26)])
   continue
  if n==116:
   from hecatia import stars
   p=stars(im)
   real.append(p[(p[:,1]>14)&(p[:,1]<218),:2])
   continue
  if n==117:
   from hecatia import deathshell
   q=deathshell(im)
   real.append(np.c_[q.real,q.imag][(q.imag>14)&(q.imag<218)])
   continue
  if n==118:
   from hecatia import starlight
   p=starlight(im)
   real.append(np.c_[p.real,p.imag][(p.imag>14)&(p.imag<218)])
   continue
  if n==119:
   from hecatia import needles,starlight
   z=starlight(im)
   p=np.vstack([np.c_[z.real,z.imag],needles(im)[:,:2]])
   real.append(p[(p[:,1]>14)&(p[:,1]<218)])
   continue
  if 79<=n<=82:
   b,g,r=im.astype('f').transpose(2,0,1)
   y,x=np.where((np.minimum(g,b)>170)&(r>151)&(np.maximum(b,r)>209))
   real.append(np.c_[x+.5,y+.5][(y>15)&(y<215)&(np.hypot(x-96,y-64)>36)&((x+3*y)%5==0)])
   continue
  if 75<=n<=78:
   from clownpiece import violet
   p=violet(im)
   p=p[(p.imag>16)&(p.imag<216)]
   real.append(np.c_[p.real,p.imag])
   continue
  if 71<=n<=74:
   b,g,r=im.astype('f').transpose(2,0,1)
   y,x=np.where((cv.blur(((r>181)&(g>140)).astype('f'),(25,1))>.83)&(g>164)&(np.arange(192)%4==0))
   real.append(np.c_[x+.5,y+.5][(y>10)&(y<220)])
   continue
  if 63<=n<=66:
   p=peaks(n,im)
   x,y,b,g,r,m,w,z,d=p.T
   stars=p[(w>148)&(b>155)&(b>r-7)&(d>45)&(y>21)&(y<215),:2]
   b,g,r=im.astype('f').transpose(2,0,1)
   belt=cv.blur(((r>185)&(g>152)).astype('f'),(27,1))
   v,u=np.where((belt>.86)&(g>174)&(np.arange(192)%8==0))
   real.append(np.vstack([stars,np.c_[u+.5,v+.5]]))
   continue
  if 59<=n<=62:
   p=peaks(n,im)
   x,y,b,g,r,m,w,z,d=p.T
   a=(i-19.5)*np.pi/112.5
   rr=np.hypot(x-96.1-70*np.cos(a),y-96-70*np.sin(a))
   real.append(p[(w>174)&(d>34)&(y<212)&(y>20)&(rr>25)&((b>194)|(r>b+23)),:2])
   continue
  if 55<=n<=58:
   b,g,r=im.astype('f').transpose(2,0,1)
   h=np.minimum(r,g)
   y,x=np.where((h>193)&(h-cv.blur(h,(11,11))>37)&(b>64))
   real.append(np.c_[x+.5,y+.5][(y>20)&(y<218)])
   continue
  if 51<=n<=54:
   from sagume import flowers
   h=flowers(im)
   y,x=np.where((h==cv.dilate(h,np.ones((15,15),'f')))&(h>24))
   p=np.c_[x+.5,y+.5]
   p=p[(abs(x-96)>20)&(y>18)&(y<218)]
   cards=seals(im)
   u,v=cards.T.astype(int)
   b,g,r=np.moveaxis(cv.blur(im.astype('f'),(5,5)),2,0)
   cards=cards[(v>110)&(v<215)&(g[v,u]>b[v,u]+14)&(g[v,u]>135)]
   real.append(np.vstack([p,cards]))
   continue
  if 47<=n<=50:
   from sagume import flowers
   h=flowers(im)
   y,x=np.where((h==cv.dilate(h,np.ones((15,15),'f')))&(h>27))
   p=np.c_[x+.5,y+.5]
   p=p[(p[:,1]>28)&(p[:,1]<218)&(np.hypot(x-96,y-64)>18)]
   cards=seals(im);cards=cards[cards[:,1]>34] if i>153 and n>47 else cards[:0]
   real.append(np.vstack([p,cards]))
   continue
  if 43<=n<=46:
   p=seals(im)
   real.append(p[(p[:,1]>23)&(p[:,1]<213)&(np.hypot(p[:,0]-96,p[:,1]-64)>24)])
   continue
  if 39<=n<=42:
   p=hollow(im)
   real.append(p[(p[:,1]>14)&(p[:,1]<220)&(np.hypot(p[:,0]-96,p[:,1]-72)>18)])
   continue
  if 3<=n<=6:
   shell=disk(im)
   chosen=np.array([p[:2] for p in peaks(n,im) if kind(n,i,p)>=0]).reshape(-1,2)
   z=np.vstack([shell,chosen])
   real.append(z[(z[:,1]>26)&(z[:,1]<218)&((abs(z[:,0]-96)>24)|(z[:,1]>105))])
   continue
  real.append(np.array([p[:2] for p in peaks(n,im) if kind(n,i,p)>=0 and
    (abs(p[0]-96)>22 or p[1]>110) and p[1]<218 and p[8]>34]).reshape(-1,2))
 score=np.zeros(3)
 sizes=[];counts=[]
 for i,points in enumerate(model):
  targets=[]
  for id,x,y,u,v,a in points:
   if a<.32:continue
   if id==160:
    for q in np.linspace(0,2*np.pi,116):targets.append((x+u*np.cos(q),y+u*np.sin(q)))
   elif 140<=id<200:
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

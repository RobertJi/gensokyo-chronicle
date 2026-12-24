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

def align(folder,n):
 images=read(folder,n)
 model=json.loads((folder/('model%d.json'%n)).read_text())
 assert len(images)==len(model)
 real=[]
 for i,im in enumerate(images):
  if n<=4:
   x,y,c,w,d=dots(im).T
   real.append(np.c_[x,y][(y<211)&(y>12)&(np.hypot(x-96,y-72)>18)])
   continue
  if n<=12:
   x,y,b,g,r,v,w,z,d=peaks(n,im).T
   small=(np.minimum(b,r)>121)&(r>b-40)&(r>g+2)&(d>68)&(v>188)&(w>170)
   large=(b>r+35)&(w>172)&(b>148)&(d>41)
   pts=np.c_[x,y][(small|large)&(y>15)&(y<210)&(np.hypot(x-96,y-96)>23)]
   real.append(pts)
   continue
  if 75<=n<=78 or n==125:
   from banquet import amulets
   b,g,r=im.astype('f').transpose(2,0,1)
   y,x=np.where((r>218)&(g>162)&(r>b-6))
   mask=(y>13)&(np.hypot(x-96,y-34)>13)
   real.append(np.concatenate([amulets(im),np.c_[x[mask]+.5,y[mask]+.5][::9]]))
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
  if 95<=n<=98:
   from flash import lights
   z=lights(im)
   z=z[(z.imag<218)&(abs(z-96-64j)>46)]
   real.append(np.c_[z.real,z.imag])
   continue
  if n==103:
   from souls import souls
   real.append(souls(im)[:,:2])
   continue
  if n==107:
   from wisp import fire
   real.append(fire(im)[:,:2])
   continue
  if n==108:
   from skyfish import air
   real.append(air(im))
   continue
  if n==109:
   real.append(disk(im))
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
  if n==114:
   from swarm import sensor,grain
   z=np.r_[sensor(im,1),sensor(im,2)]
   p=np.c_[z.real,z.imag][z.imag>12]
   real.append(np.r_[p,grain(im)])
   continue
  if n==117:
   from decoy import tags,frogs,scroll
   real.append(np.r_[frogs(im),scroll(im),tags(im,0),tags(im,1)])
   continue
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

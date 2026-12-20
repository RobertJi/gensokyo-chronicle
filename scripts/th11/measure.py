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
 x,y,b,g,r,m,w,_,d=p
 if n<=2:return 61 if min(b,g)>r+3 and m>174 else -1
 if n<=6:
  if min(b,r)-g>6 and r>115:return 15
  if min(g,b)-r>4 and g>118:return 12
  return -1
 if n<=10:return (17 if b>r else 15) if r-g>8 and r>138 else -1
 if n<=14:return 62 if g>r+2 and g>b+2 and m>171 else -1
 if n<=18:return 16 if m>146 and r-g>5 and d>41 else -1
 if n<=22:return 28 if w>128 and d>63 and m>149 else -1
 if n<=26:return 119 if m>165 and w>145 and b>170 and b-r>8 and b-g>3 else -1
 if n<=30:return 5 if r>129 and r-g>19 and m>143 else -1
 if n<=34:return 28 if m>144 and w>115 and d>32 else -1
 if n<=38:return 137
 if n<=42:return 8 if m>142 and d>34 and max(b,r)>143 else -1
 if n<=46:return 3 if g>114 and r>b+14 and d>40 else -1
 if n<=54:return 37 if w>177 and m>193 and d>38 and max(b,r)>163 and max(b,r)>g+15 and y>16 else -1
 if n<=58:return 15 if w>117 and m>143 and d>67 and r>b-11 else -1
 if n<=62:return 1 if min(g,b)>r+22 and m>161 else -1
 if n<=66:return 28 if m>161 and w>120 and d>46 else -1
 if n<=70:return 10 if m>149 and w>97 and b>140 and b>r+9 and b>g+10 and y>16 else -1
 if n<=74:return 12 if w>113 and m>152 and d>43 and b>136 and (g>r+4 if n<74 else b>r+4) else -1
 if n<=78:return 41 if g>130 and g>r+11 and w>78 else -1
 if n<=82:return 30 if b>r+14 and b>g+11 and b>118 and m>138 else -1
 if n<=86:return 12 if w>118 and g>160 and g>r+4 and d>49 else -1
 if n<=90:return 3 if r>180 and g>174 and g>b+15 and w>103 else -1
 if n<=94:return 5 if r>183 and r>g+15 and w>92 else -1
 if n<=98:return 1 if w>125 and g>170 and b>130 and d>40 else -1
 if n<=102:return 0 if b>175 and w>128 and d>34 else -1
 if n<=106:return 5 if w>119 and m>169 and d>42 else -1
 if n<=110:return 10 if b>182 and w>130 else -1
 if n<=118:return 0 if b>173 and w>136 and b>r-9 and d>41 else -1
 if n<=122:return 18 if w>115 and m>155 and g>90 and d>60 and b>115 and y>17 else -1
 if n<=126:return 0 if w>125 and b>166 and b-r>13 and y>17 else -1
 if n<=130:return 10 if b>140 and b>r+8 and w>110 and y>17 else 15 if r>160 and r>b+10 and w>110 and y>17 else -1
 if n<=134:return 18 if min(r,b)>111 and m>151 and w>112 and y>17 else -1
 if n<=138:return 1 if m>172 and w>150 and d>42 and y>16 else -1
 if n<=142:return 5 if m>160 and w>131 and d>30 and y>16 else -1
 if n<=146:return 0 if b>168 and w>144 and b>r+6 else -1
 if n<=150:return 0 if b>192 and w>177 and d>32 and y>17 else -1
 if n<=154:return 3 if w>174 and d>29 else -1
 if n<=158:return 5 if w>164 and r>180 and d>28 else -1
 if n<=162:return 5 if r>160 and r>g+17 and w>114 else -1
 if 163<=n<=165:
  if w>164 and g>95 and d>69 and m>189:
   if n==164 and r-b<10:return -1
   return 1
 if n==170:return 1 if w>142 and d>81 and m>184 and m<250 and g<166 else -1
 if n in (171,173):return 0 if d>43 and m>199 and w>169 and b>124 and g>126 and y>14 else -1
 if n in (174,175):return 1 if w>169 and m>199 and d>43 and y>14 and g>126 else -1
 return -1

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
 if 19<=n<=22:
  # The general peak test also finds the edges of large orbs.
  # Check their green cores independently using the same tolerance.
  from bridge import green
  distances=[]
  for im,frame in zip(images,model):
   p=np.array(green(im)).reshape(-1,2)
   p=p[(p[:,0]>9)&(p[:,0]<183)&(p[:,1]>12)&(p[:,1]<215)]
   a=np.array([q[1:3]for q in frame if q[0]==132 and q[5]>.3]).reshape(-1,2)
   distances.extend(cKDTree(a).query(p)[0])
  print(n,'green cores',len(distances),round(float(np.mean(np.array(distances)<3)),4))
 real=[]
 for i,im in enumerate(images):
  if n in (168,169,172):
   p=disk(im)
   real.append(p[(p[:,1]>14)&(p[:,1]<218)])
   continue
  if n in (166,167):
   p=disk(im)
   if n==166:
    points=peaks(n,im)
    x,y,b,g,r,v,w,_,d=points.T
    small=points[(d>68)&(w>180)&(r-b>14)&(r>170),:2]
    y,x=np.where((im[:,:,0]>205)&(im[:,:,1]>181)&(im[:,:,2]>149))
    p=np.vstack([p,small,np.c_[x[::18]+.5,y[::18]+.5]])
   real.append(p[(p[:,1]>16)&(p[:,1]<219)])
   continue
  if 159<=n<=162:
   from sun import gravityP
   p=gravityP(im)
   real.append(p[(p[:,1]>15)&(p[:,1]<218)])
   continue
  if 155<=n<=158:
   from sun import fire
   p=fire(im)
   r=np.hypot(p[:,0]-96,np.minimum(p[:,1],224-p[:,1]))
   real.append(p[(r>80)&(p[:,1]>22)&(p[:,1]<208)])
   continue
  if 151<=n<=154:
   from sun import spot
   p=spot(im)
   if n==154:
    # The white gaps between purple rings have a centre peak too.
    # Real projectiles have a dark edge about three units out.
    a=3.2*np.exp(1j*np.arange(16)*np.pi/8)
    z=p[:,0,None]-.5+1j*(p[:,1,None]-.5)+a
    if len(p):
     g=cv.remap(im[:,:,1],z.real.astype('f'),z.imag.astype('f'),cv.INTER_LINEAR)
     p=p[g.mean(1)<158]
   real.append(p[(p[:,1]>19)&(p[:,1]<218)])
   continue
  if 147<=n<=150:
   from sun import specks
   p=specks(n,im)
   real.append(p[(p[:,1]>17)&(p[:,1]<218)])
   continue
  if 143<=n<=146:
   from sun import beads
   p=beads(n,im)
   real.append(p[(p[:,1]>17)&(p[:,1]<218)])
   continue
  if 135<=n<=138:
   from flame import ball
   dots=np.array([p[:2]for p in peaks(n,im)if kind(n,i,p)>=0 and max(p[2],p[4])>min(p[2],p[4])+20]).reshape(-1,2)
   real.append(np.vstack([ball(im),dots]))
   continue
  if 35<=n<=38:
   from capital import ball
   real.append(ball(im))
   continue
  if 59<=n<=62:
   from capital import ball
   dots=np.array([p[:2] for p in peaks(n,im) if kind(n,i,p)>=0]).reshape(-1,2)
   real.append(np.vstack([ball(im),disk(im),dots]))
   continue
  if n<=2 or 11<=n<=14:
   from bridge import trail
   centers=disk(im) if n<=2 else trail(im)
   real.append(centers[(centers[:,1]>12)&(centers[:,1]<218)])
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
    m=max(1 if 139<=n<=142 else 0,int(np.hypot(u,v)/2))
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

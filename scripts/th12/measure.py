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
 if n<=2:return 17 if b-r>-8 and b>g+4 else -1
 if n<=6:return (11 if n<5 else 13) if (min(b,g)-r>4 if n<5 else min(r,g)-b>6) else -1
 if n<=10:return 10 if b-r>17 else -1
 if n<=14:
  if min(r,b)-g>7 or min(b,g)-r>11 or g-b>6 and r-b>9 or r-g>23 and g>89:return 6
  return -1
 if n<=18:
  if min(r,b)-g>10 and b>100:return 6
  if min(b,g)-r>12 and w>131:return 61
  return -1
 if n<=22:return 11 if min(g,b)>r+10 else -1
 if n<=26:
  if b-r>10:return 51 if g-r>1 else 50
  if r-b>27 and g-b> -5 and m>139:return 45
  return -1
 if 39<=n<=42:
  # Above this line the two white faces dominate intensity maxima.
  if y<158:return -1
  if r>131 and b>105 and w>135 and g>97:return 146
  if n>=41 and r-b>21 and r-g>19 and d>47:return 5
  return -1
 if n<=38:
  if min(r,b)-g>9 and b>112 and 42<d and r>123 and m>154:return 6
  return -1
 if n<=46:
  if b>175 and b-r>6 and w>155 and m>177:return 1 if g-r>10 else 0
  return -1
 if n<=50:
  return 11 if b-r>8 and g-r>2 and b>105 else -1
 if n<=54:
  return 0 if b>170 and w>160 and b-r>5 and b>=g-4 else -1
 if n<=57:
  return 17 if b-g>10 and b>121 and abs(r-g)<40 else -1
 if n<=65 or 74<=n<=77:
  if b>140 and w>142 and b-r>9 and b-g>2:return 0
  if r>150 and w>141 and r-b>10 and r-g>9:return 5
  return -1
 if n<=69:
  if r>143 and g>127 and min(r,g)-b>29:return 43
  if b>184 and m>210 and w>202 and r>180 and g>178:return 68
  return -1
 if n<=73:
  return 95 if r>146 and w>116 and r-g>27 and r-b>15 else -1
 if n<=81:
  if b>134 and r>128 and min(r,b)-g>9 and m>156:return 6
  if n<=81 and b>132 and b-g>12 and b-r>17 and w>126:return 17
  return -1
 if n<=85:
  return 39 if b>110 and b-g>12 and b-r>16 and w>90 else -1
 if n<=89:
  if b-g>7 and b-r>24 and b>112:return 70
  if min(r,g)-b>38 and g>129 and w>97:return 153
  return -1
 if n<=93:
  if b>114 and b-r>4 and b-g>12:return 67 if r>g+5 else 60
  if r-b>37 and r-g>45 and m>156 and w>130:return 5
  return -1
 if n<=96:
  return 0 if b-r>8 and b-g>8 and b>139 and m>145 else -1
 if n<=100:
  return 57 if b>136 and b-g>11 and b-r>6 and w>128 else -1
 if n==101:
  if min(b,g)-r>9 and g>136:return 11
  if b>199 and b-g>1 and w>176:return 0
  return -1
 if n in (102,108,110):
  return 0 if b>184 and b-g>1 and b-r> -10 and w>169 else -1
 if n==103:return 146 if w>152 and b>141 and g>105 else -1
 if n==104:
  if min(g,r)-b>8 and g>111 and m>158:return 143
  return 18 if w>171 and d>60 else -1
 if n in (105,112):return 5 if r>206 and r-g>2 and w>203 and m>212 else -1
 if n==106:
  return 142 if g>121 and g-r>20 and g-b>10 else -1
 if n==107:return 149 if b-r>11 and b>139 and w>131 else -1
 if n==109:return 12 if g>140 and g-r>18 and g-b>15 else -1
 if n==111:return 13 if min(g,r)-b>21 and g>138 and r>149 else -1
 if n==113:return 18 if w>151 and abs(b-g)<29 and g>94 and r-g<30 else -1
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
 real=[]
 for i,im in enumerate(images):
  real.append(np.array([p[:2] for p in peaks(n,im) if kind(n,i,p)>=0 and
    (abs(p[0]-96)>22 or p[1]>110) and p[1]<218 and p[8]>34]).reshape(-1,2))
 score=np.zeros(3)
 sizes=[];counts=[]
 for i,points in enumerate(model):
  targets=[]
  for id,x,y,u,v,a in points:
   if a<.32:continue
   if id in (165,166):
    for p in np.linspace(0,1,13):
     q=(p-.5)*28;r=(.9 if id==166 else 1)*5.1*np.sin((p-.12)*np.pi)
     targets.append((x+q*u-r*v,y+q*v+r*u))
   elif id==167:
    for q in np.linspace(0,2*np.pi,33):targets.append((x+u*np.cos(q),y+v*np.sin(q)))
   elif id==163:
    for q in np.linspace(-.237,.237,32):
     targets.append((x+u*(np.cos(q)-1)-v*np.sin(q),y+u*np.sin(q)+v*(np.cos(q)-1)))
   elif 140<=id<200:
    m=int(np.hypot(u,v)/2)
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

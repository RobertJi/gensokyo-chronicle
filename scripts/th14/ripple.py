"""Fit the travelling source of each coloured strand. Every other logic
tick it leaves one scale behind. Accumulating votes in the moving frame
also recovers their centres where several strands overlap."""
import numpy as np
import cv2 as cv
from scipy.interpolate import CubicSpline
from measure import peaks

def colors(im):
 p=peaks(0,im)
 x,y,b,g,r,v,w,z,d=p.T
 m=(w>123)&(v>155)&(d>30)&(y<217)
 z=x+1j*y
 return z[m&(g>r+30)&(g>b+18)&(g>135)],z[m&(g>r+29)&(b>r+31)&(b>150)&(g>133)],z[m&(np.minimum(b,r)>g+20)&(r>153)&(b>138)],z[m&(b>g+36)&(b>r+26)&(b>154)]

def ripple(n,im):
 # Only measure colours actually present at this difficulty. For example
 # the cyan and blue highlights around the field are also bright maxima.
 p=peaks(0,im)
 x,y,b,g,r,v,w,z,d=p.T
 visible=(v>165)&(w>144)&(d>43)&(y<217)
 mask=(g>b+12)&(g>r+31)&(g>150)
 if n>=8:mask|=(g>r+41)&(b>r+41)&(g>154)&(g>b-27)
 if n>=9:mask|=(b>g+37)&(b>r+44)&(b>152)&(d>49)&(w>165)
 if n>=10:mask|=(np.minimum(r,b)>g+27)&(r>153)
 z=(x+1j*y)[mask&visible]
 return np.c_[z.real,z.imag]

shape=np.array([
 [0,51.5,127.5],[4,79.5,120.4],[8,99,111],[12,112.5,103],[16,123,95],
 [20,131,87],[24,134,79],[28,134,73],[32,130,72],[36,129,74],[40,130,76],
 [44,131,74],[48,127.5,67],[52,119,60],[56,105,57],[60,90,58],[64,79,62],
 [68,73,65],[72,71,66],[76,68,66],[80,65,66],[84,64,68],[88,66,72],
 [92,69,74],[96,73,76],[100,76,81],[104,80,91],[108,93,103],[112,117,116],
 [116,150,125],[120,189,126],
])
timing={
 7:(60.55,210,1.6,[(0,0,0,0)]),
 8:(82.7,210,1.6,[(0,0,0,0),(4,-1,1,-10)]),
 9:(75.72,201.5,2.2,[(0,0,0,0),(1,-1,8,-4),(4,-6,-4,3)]),
 10:(71.18,180,3.1,[(0,0,0,0),(4,0,46,-12),(22,-3,48,-13),(36,-9,69,-11)]),
}
def soundings(n,images,t):
 start,period,speed,offsets=timing[n]
 start-=[0,21.6,15,11][n-7]
 result=[round(start*100),round(period*100)]
 j=np.arange(121)
 basis=CubicSpline(shape[:,0],shape[:,1]+1j*shape[:,2])(j)
 penalty=np.diff(np.eye(len(j)),n=2,axis=0)
 moments=[colors(im) for im in images]
 for lane,(x,y,X,Y)in enumerate(offsets):
  side=1 if lane%2==0 else -1
  guess=basis if side==1 else 192-basis.conj()
  guess=guess+(1-j/120)*(x+1j*y)+(j/120)*(X+1j*Y)
  if n==10 and lane==1:
   guess+=np.interp(j,[0,34,75,120],[0,-7,1,4])
  if n==10 and lane==2:
   guess+=np.interp(j,[0,36,85,120],[0,5,-2,2])
  channel=[0,1,3,2][lane]
  maps=[]
  for groups in moments:
   z=groups[channel]
   m=np.zeros((224,192),'f')
   m[z.imag.astype(int),z.real.astype(int)]=1
   maps.append(cv.GaussianBlur(m,(9,9),1.)*6.3)
  # Offsets in the direction of flight, measured in half-size field units.
  age=t[None,:]-start+60-j[:,None]*.5-30*lane
  g=np.maximum(0,age-45)
  dist=age*.1+(speed-.1)*(np.minimum(g,30)**2/60+np.maximum(0,g-30))
  delta=dist*side*np.exp(1j*np.deg2rad(180-15*j*side))[:,None]
  choices=[];votes=[]
  for index,p in enumerate(guess):
   surface=np.zeros_like(maps[0])
   for i in np.where((age[index]>14)&(age[index]<168))[0][::2]:
    shift=-delta[index,i]
    surface+=(1 if age[index,i]<55 else 1.6)*cv.warpAffine(maps[i],np.float32([[1,0,shift.real],[0,1,shift.imag]]),(192,224))
   v,u=np.where((surface==cv.dilate(surface,np.ones((5,5),'f')))&(surface>3))
   q=u+.5+1j*(v+.5)
   score=surface[v,u]-.09*abs(p-q)
   top=np.argsort(-score)[:40]
   choices.append(q[top]);votes.append(score[top])
  track=guess.copy()
  for radius in (32,24,18,11,7,5,4,3):
   confidence=np.zeros(len(j))
   best=guess.copy()
   for i,(a,b)in enumerate(zip(choices,votes)):
    value=b-22*(abs(a-track[i])/radius)**2
    if len(a) and value.max()>6:
     k=value.argmax();best[i]=a[k]
     confidence[i]=min(1,((value[k]-6)/18)**2)
   smooth=(36 if radius>6 else 11)*penalty.T@penalty
   correction=np.linalg.solve(smooth+np.diag(confidence+.024),confidence*(best-guess))
   track=guess+correction
  result.extend(np.rint(128*np.c_[track.real+80,track.imag+80]).astype('i').flatten())
 return result

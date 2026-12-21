"""At each burst fit the rotation of the launchers independently
of the heading of each aimed fan. Recover the moving gap from radii."""
import numpy as np
import cv2 as cv
from blades import large
from scales import table,nearest
def tiny(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 blue=cv.blur(b-.5*r-.5*g,(4,4))
 c=cv.GaussianBlur(g,(3,3),.62)
 y,x=np.where((b>151)&(c>76)&(c==cv.dilate(c,np.ones((4,4),'f')))&(blue>50))
 return x+.5+1j*(y+.5)

def hugeXY(im):
 p=tiny(im)
 r=abs(p-96-64j)
 z=np.r_[large(im),p[(abs(r-56)>5)&(r>18)&(p.imag>9)]]
 return np.c_[z.real,z.imag]

def unit(ang):
 return np.exp(1j*np.deg2rad(ang))

def angular(q):
 return np.angle((q**2/abs(q)**2).mean(),deg=True)*.5

def seek(n,images,t):
 i=n-97
 waves=[[123,173,228,288,353,423,496,569,640,713,786,859],
        [79,126,178,236,298,365,438,511,584,657,730,803,876],
        [108,153,203,258,318,383,453,529,609,689,769,849],
        [155,200,250,305,365,430,500,575,655,740,825,910]][i]
 offset=[83,37.2,67,114][i]
 k=[1,.966,.996,1][i]
 step=5/k
 obs=[large(im)for im in images]
 cells=table([np.c_[z.real,z.imag] for z in obs])
 side,wing=np.meshgrid([-1,1],[0] if n==97 else [-1,0,1])
 p=(side*(41+6.5j*wing)).flatten()
 v=1j*unit(side*15+32.5*wing).flatten()
 rows=[]
 for wave,h in enumerate(waves):
  h-=offset
  if h>t[-1]+4:break
  speed=k*min([5.86,5.8,6.3,6.48][i],4.8+wave*.21)
  z=np.hstack([obs[j] for j in np.where((t>h-18)&(t<h-4))[0]])-96-64j
  z=z[(abs(z)>27)&(abs(z)<48)]
  base=angular(z)if len(z) else 0
  count=min(3+wave,[8,8,10,11][i])
  aim=base
  for j in range(count):
   time=h+j*step
   idx=np.where((t>time+2)&(t<time+34))[0]
   if len(idx)<14:
    rows.append((time,speed,aim,base,wave,j))
    continue
   def vote(aa,phi,dh,margin,prior):
    a,b,d=[x.flatten() for x in np.meshgrid(aa,phi,dh)]
    begin=p[:,None]*unit(b)
    vec=v[:,None]*speed*unit(a)
    score=0
    for r in range(0,len(idx),7):
     q=idx[r:r+7]
     point=96+64j+begin+(t[q,None,None]-d-time)*vec
     err=abs(nearest(cells,q[:,None,None],point)-point)
     score+=np.sum(np.maximum(0,1-(err/margin)**2)**2,axis=(0,1))
    rank=score/(1+prior*((a-aim)**2/140+(b-base)**2/170+d*d/8))
    m=rank.argmax()
    return a[m],b[m],d[m],score[m]
   a,b,d,_=vote(aim+np.arange(-17,18,1),base+np.arange(-12,13,3),np.arange(-4,4.1,1),5.5,.27)
   a,b,d,r=vote(a+np.arange(-2,2.1,.4),b+np.arange(-4,4.1,1),d+np.arange(-1,1.01,.25),3,.13)
   aim=a;base=b
   if rows and time+d-rows[-1][0]<2:d=rows[-1][0]+4.65-time
   rows.append((time+d,speed,a,b,wave,j))
 return np.array(rows)

def hammer(n,images,t):
 i=n-97
 rows=seek(n,images,t)
 v=[1,.966,.996,1][i]
 obs=[tiny(im)-96-64j for im in images]
 z=np.hstack(obs);time=np.repeat(t,[len(row) for row in obs])
 h=time-abs(z)/v
 out=[round(v*10000),len(rows)]
 for start,speed,aim,base,wave,j in rows:
  out.extend([round(start*50),round(speed*5000),round(300*(aim+90)),round(300*(base+90)),int(wave),int(j)])
 for j in range(30):
  p=[292,306,93,23][i]+j*30/v
  m=(abs(h-p)<4)&(abs(z)>25)&(abs(abs(z)-56)>5)
  center=10*(abs((j+4)%16-8)-4)
  a=np.angle(z[m]*1j/unit(center),deg=True)
  delta=(a%(360/17.5))-180/17.5
  ok=abs(delta)<4
  if ok.sum()>90:
   p=np.median(h[m][ok])
   center+=np.median(delta[ok])
  out.extend([round(p*50),round(300*(center+90))])
 return out

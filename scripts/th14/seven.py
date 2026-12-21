"""Recover the four independent emission clocks. Fit each seven-way
burst with a circular mean on its seventh harmonic."""
import cv2 as cv
import numpy as np
def balls(im):
 d=cv.distanceTransform((im.min(2)>202).astype('uint8'),cv.DIST_L2,5)
 y,x=np.where((d>=3.6)&(d==cv.dilate(d,np.ones((7,7),'f'))))
 radius=d[y,x];z=x+.5+1j*(y+.5)
 sample=z[:,None]+(radius[:,None]*1.3+2)*np.exp(2j*np.pi*np.arange(24)/24)
 b,g,r=im[sample.imag.astype(int).clip(0,223),sample.real.astype(int).clip(0,191)].astype('f').mean(1).T
 if len(z)>0:
  delta=abs(z[:,None]-z)
  mask=~np.tril(delta<5,-1).any(1)
  return z[mask],radius[mask],np.c_[b,g,r][mask]
 return z,radius,np.c_[b,g,r]

def gems(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 c=cv.GaussianBlur(.4*g+.3*r+.3*b,(3,3),.48)
 y,x=np.where((c==cv.dilate(c,np.ones((3,3),'f')))&(c>127)&(c-cv.blur(c,(5,5))>32))
 return x+.5+1j*(y+.5)

def light(im):
 z,r,c=balls(im)
 b,g,red=c.T
 return [z[(r>4.25)&(r<7.42)&m]for m in ((g>b+10)&(g>red+7),(red>b+24)&(g>b+7),(b>red+20)&(b>g+12))]

def sevenXY(im):
 z=gems(im)
 r=abs(z-96-64j)
 p,q,_=balls(im)
 z=np.r_[z[(abs(r-27)>4)&(r>15)&(z.imag>10)],p[(q>4.5)&(q<7.35)]]
 return np.c_[z.real,z.imag]

def seven(n,images,t):
 rank=n-105
 v=[1,.959,.995,1][rank]
 offset=[18,24,14,67][rank]
 cadence=[[90,47,40.15,35],[50,26.1,25.09,25]]
 starts=[[118,127,114,167],[321,243,234,331]]
 data=[gems(im)-96-64j for im in images]
 z=np.hstack(data)
 h=np.repeat(t,[len(row) for row in data])-abs(z)/v
 out=[round(v*10000)]
 for j in range(11):
  center=[31.3,36.6,27,80][rank]-offset+j*50/v
  mask=(abs(h-center)<4)&(abs(z)>34)&(abs(z)<160)
  if mask.sum()>128:center=np.median(h[mask])
  out.append(round(center*100))
 lights=[light(im) for im in images]
 for i,rows in enumerate(list(zip(*lights))[:2]):
  z=np.hstack(rows)-(96+1j*(80+8*i))
  u=np.repeat(t,[len(row)for row in rows])
  step=cadence[i][rank];start=starts[i][rank]-offset
  count=int((t[-1]-start-25)//step)+1
  out.extend([round(step*100),count])
  for j in range(count):
   base=start+j*step
   age=(u-base)*v
   par=[.02075,.37,7] if i else [.01225,.69,6.6]
   mask=(age>4)&(age<93)
   shift=[];angle=[]
   for side in [-1,1]:
    p=z[mask]-(32+32*i)*side
    d=age[mask];r=abs(p)
    err=(np.polyval(par,d)-r)/(2*d*par[0]+par[1])
    good=abs(err)<2.45
    direction=np.exp(7j*np.angle(p))
    q=np.angle(direction[good].sum())/7
    ok=good&(abs(np.angle(direction*np.exp(-7j*q)))<.42)
    if ok.sum()<8:raise ValueError((n,i,j))
    shift.extend(err[ok])
    angle.append(round(1000*(30+np.angle(direction[ok].mean(),deg=1)/7)))
   out.extend([round((base+np.median(shift)/v)*100),*angle])
 return out

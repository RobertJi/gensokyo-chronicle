"""Estimate rising fireballs from the two crossing sweeps of the
lower edge. Vertical acceleration changes sign, then a red
fireball accelerates towards a fixed point."""
import numpy as np
import cv2 as cv
from scales import nearest,table
def amber(im):
 b,g,r=im.astype('float32').transpose(2,0,1)
 c=cv.blur(g-b,(8,8))
 v=cv.GaussianBlur(np.minimum(g,b),(5,5),1)
 y,x=np.where((v==cv.dilate(v,np.ones((5,5),'uint8')))&(v>184)&(r>205)&((c>10)&(cv.blur(r-b,(9,9))>28)))
 return x+.5+1j*(y+.5)

def scarlet(im):
 b,g,r=im.astype('float32').transpose(2,0,1)
 c=cv.blur(r-g,(8,8))
 v=cv.GaussianBlur(np.minimum(g,b),(5,5),1)
 y,x=np.where((v==cv.dilate(v,np.ones((5,5),'uint8')))&(v>154)&(r>208)&(c>52))
 return x+.5+1j*(y+.5)

def frost(n,im):
 z=np.r_[amber(im),scarlet(im)]
 z=z[(z.imag>11)&(z.imag<218)]
 return np.c_[z.real,z.imag]

# First visible sweep, interval, horizontal spacing, initial acceleration
# interval, vertical speed, deceleration, last golden tick and next sweep.
settings=[
 (28,6.28,13,63,1.90,.014,268,312),
 (29,3,6.5,60,1.97,.015,258,220),
 (6,2.5,5,60,2,.018,230,200),
 (23,2,6.5,60,2.46,.026,190,90),
]
def arc(p,t):
 x,s,w,v,b,m,g=p
 h=t-s
 q=np.minimum(h,m)
 return x+w*h+1j*(224.25-v*q-(b-v)*.5*q*q/m-b*(h-q)+g*.5*(h-q)**2)

def rising(cells,t,k,x,s):
 _,__,step,m,b,g,end,period=settings[k]
 t0=np.where((t>s+10)&(t<s+128))[0][::5]
 u=np.arange(-.65,.651,.025)
 v=np.arange(.06,1.17,.11)
 f=np.arange(b-.26,b+.311,.07)
 w,v,f=np.meshgrid(u,v,f,indexing='ij')
 w=w.ravel()[:,None];v=v.ravel()[:,None];f=f.ravel()[:,None]
 z=arc([x,s,w,v,f,m,g],t[t0])
 d=abs(nearest(cells,t0,z)-z)
 q=np.exp(-.5*(d/2.2)**2).sum(1)
 # Keep several horizontal velocities through the coarse search,
 # to avoid switching to an unrelated neighbouring arc.
 ii=q.reshape(len(u),-1).argmax(1)+np.arange(len(u))*(q.size//len(u))
 seeds=ii[np.argsort(q[ii])[-6:]]
 p=np.array([[x,s,w[a,0],v[a,0],f[a,0],m,g]for a in seeds]).T
 init=p.copy()
 init[6]=g
 scale=np.array([.4,1,.08,.1,.1,2,.0009])
 for it in range(16):
  ix=np.where((t>s+7)&(t<s+min(end-3,73+it*14)))[0][::2]
  def model(p):return arc(p[:,:,None],t[ix])
  z=model(p)
  d=nearest(cells,ix,z)-z
  w=np.exp(-.5*(abs(d)/max(1.46,3-it*.14))**2)
  jac=np.stack([(model(p+e[:,None])-z)*w*100 for e in np.diag(.01*scale)],axis=2)
  mat=(jac.conj().transpose(0,2,1)@jac).real
  vec=(jac.conj().transpose(0,2,1)@(d*w)[:,:,None]).real
  strength=2.5
  rhs=vec[:,:,0]+strength*((init-p)/scale[:,None]).T
  delta=np.linalg.solve(mat+strength*np.eye(7),rhs[:,:,None])[:,:,0]
  p+=scale[:,None]*delta.T.clip(-1,1)
  p[3]=p[3].clip(0,1.2)
  p[2]=p[2].clip(-.85,.85)
  p[6]=p[6].clip(g*.82,g*1.2)
  p[5]=p[5].clip(m-5,m+5)
 score=np.sum(w,axis=1)
 return p[:,score.argmax()],score.max()

def aim(red,t,p,k):
 x,s,w,v,b,m,g=p
 base=[268,263,231,192][k]
 pos=arc(p,s+base)
 # The measured path can cross a side before changing colour.
 angle=np.angle(complex(97,164)-pos,deg=True)
 acc=[.091,.1,.098,.10][k]
 if abs(pos.real-96)>107 or t[-1]<s+base+9:return base,angle,acc
 sweep=np.arange(5,177,1)
 direction=np.exp(1j*np.radians(sweep))
 window=np.arange(base-6,base+7)
 pos=arc(p,s+window)
 i=np.where((t>s+base+2)&(t<s+base+62))[0][::2]
 h=t[i]-s-window[:,None]
 step=h.clip(0,60)
 r=acc*step*(h-step*.5)
 z=pos[None,:,None]+direction[:,None,None]*r
 err=abs(nearest(red,i,z)-z)
 # Compare the fit to the straight red section, separately
 # from the much denser yellow fireballs above.
 score=(np.exp(-.5*(err/2.65)**2)*(h>3)).sum(2)-.045*(window-base)**2
 a,j=np.unravel_index(score.argmax(),score.shape)
 if score[a,j]>3.0:return window[j],sweep[a],acc
 return base,angle,acc

def harvest(n,images,t):
 k=n-79
 start,dt,dx,m,b,g,end,period=settings[k]
 if n==79:t=t-np.clip((t-300)*.183,0,11)
 start-=[24,25.02,1.008,18][k]
 seeds=[]
 cells=table([np.c_[p.real,p.imag]for p in map(amber,images)])
 red=table([np.c_[p.real,p.imag]for p in map(scarlet,images)])
 for j in range(1+int(192/dx)):
  for sign in (1,-1):
   x=96.25+sign*(dx*j-96)
   s=start+dt*j
   params=[]
   for wave in range(4):
    ss=s+period*wave
    if ss>t[-1]-46:break
    p,w=rising(cells,t,k,x,ss)
    if w<7 and wave:break
    if k==2 and 14<=j<=23 and w<34 and wave==0:
     # Local cancellation in this run. Estimate the hidden shots using
     # the spread on either side rather than following the player effect.
     p=np.array([x,ss,sign*.31*np.sin(1.74*j),.49+.41*np.cos(j),b+.15*np.cos(j*2),m,g])
    p[1]-=period*wave
    if not wave:
     ret,angle,acc=aim(red,t,p,k)
    else:
     ret,angle,acc=end,np.degrees(np.angle(96+177j-arc(p,p[1]+end))),.10
    # Allow for damage to the top of a trajectory from UI occlusion.
    params.extend([*np.rint((np.r_[p,ret,angle,acc]+[10,10,1,0,0,0,0,0,180,0])*[100,100,20000,20000,10000,500,1500000,100,100,10000])])
   seeds.extend([len(params)//10,*params])
 return seeds

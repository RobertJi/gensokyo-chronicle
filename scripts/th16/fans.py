"""Recover the two turning envelopes of the violet seals, or the
angular velocity of the green ones, across an eight-volley group."""
import cv2 as cv
import numpy as np
def paper(im,green=False):
 b,g,r=im.astype('float32').transpose(2,0,1)
 base=g if green else b
 second=np.minimum(r,b) if green else g
 mean=cv.blur(base,(7,7))
 bright=cv.blur(second,(7,7))
 center=cv.GaussianBlur(second,(3,3),.65)
 s=bright-center
 score=s+2*mean-bright
 mask=((score==cv.dilate(score,np.ones((5,5),'uint8')))&(mean>170)&(bright>95)&(s>10)&(mean-bright>9))
 v,u=np.where(mask)
 return u+.5+1j*(v+.5)
def teal(im):return paper(im,True)
arms=[19,23,35,35,12,19,25,29]


from scales import table,nearest
S=[20,21,41,81,36,70,68.5,7.5]
V=[2,2.5,3,3.5,1.9,2.06,2.5,2.82]
P=[7.1,-5.8,-5,1.4,2.7,0,-7.9,5]
def form(n,par,dt):
 s,interval,T,r,L,z,F,speed,theta,step,angle,omega,side=par
 j=np.arange(8)[:,None]
 h=(dt-s-interval*j)
 a=theta+step*j
 v=np.clip(h/T,0,1)
 w=np.clip((h-L)/z,0,1)
 u=np.exp(1j*np.radians(angle))
 if n<51:
  p=r*v*(2-v)+F*w*(2-w)*u+(h-L-z).clip(0)*speed*np.exp(1j*np.radians(omega))
 else:
  p=h*(speed+L*h/10000)*np.exp(1j*np.radians(omega*h+angle*(1-np.exp(-h.clip(0)/10))))
 return h,np.exp(1j*np.radians(a))*p

def markers(n,im):
 green=n>=51
 q=paper(im,green)
 # Also sample points inside the illuminated shafts. Reject large,
 # saturated fields from close-range bombs.
 b,g,r=im.astype('int16').transpose(2,0,1)
 if not green:
  active=(b>227)&(g>225)&(r>223)
 else:
  active=(b>220)&(r>214)&(g>88)&(g<216)&(b-g>45)
 density=cv.blur(active.astype('float32'),(11,11))
 y,x=np.where(active&(density<.47)&(density>.105))
 p=x[::6]+.5+1j*(y[::6]+.5)
 p=p[(abs(p-96.25-64.25j)>23)&(p.imag>10)&(p.imag<218)]
 q=np.r_[q,p]
 return np.c_[q.real,q.imag]

def seals(n,images,t):
 k=n-47
 o=[paper(im,k>=4) for im in images]
 s=[4,4,3.7,4,4,4,4.5,4.5][k]
 v=V[k]
 cells=table([np.c_[z.real,z.imag]for z in o])
 init=np.array([s,10,34,17.25*v,35 if n<51 else 0,30,(v-.5)*15,2.5 if n<51 else v,P[k],(-2 if k<4 else 2),30 if k<4 else 3,-30 if k<4 else -.705,0.])
 if n==50:init[2:5]=[32,60.35,33.4]
 if n==49:init[2:5]=[33,52.6,34]
 if n==47:init[1:5]=[10,35,34.5,36.5]
 if n==48:init[2:5]=[35,43.05,36.5]
 if n==51:init[1]=10
 if n==49:init[1]=10.1
 u=np.exp(2j*np.pi*np.arange(arms[k])/arms[k])
 scale=np.array([1,.1,1,1,1,1,1,.04,1,.1,1,1 if n<51 else .02,0])
 cur=init.copy()
 for it in range(16):
  h,p=form(n,cur,t)
  j,i=np.where((h>=6)&(h<([37,56,83,120][it//4])))
  def model(par):return 96.25+64.25j+form(n,par,t)[1][j,i,None]*u
  pred=model(cur)
  d=nearest(cells,i[:,None],pred)-pred
  weight=np.exp(-.5*(abs(d)/max(1.5,3-it*.08))**2)
  jac=np.stack([((model(cur+v)-pred)*weight).ravel()*200 for v in np.diag(scale*.005)],axis=1)
  vec=(d*weight).ravel()
  delta=np.linalg.lstsq(np.vstack((jac.real,jac.imag,np.eye(len(cur))*9)),np.r_[vec.real,vec.imag,np.divide(init-cur,scale,out=0.*scale,where=scale>0)*9],rcond=None)[0]
  cur+=scale*delta.clip(-1,1)

 # Estimate the opposite set independently. The base angle can reset.
 a=np.arange(0,360/arms[k],.125)
 ray=u[:,None]*np.exp(1j*np.radians(a))
 support=np.zeros(len(a))
 for j in range(8):
  q=cur.copy()
  q[0]+=q[1]*(8+j)
  q[8]=0
  i=np.where((t>q[0]+10)&(t<q[0]+66))[0][::2]
  p=96.25+64.25j+ray[:,:,None]*form(n,q,t[i])[1][0].conj()*np.exp(-1j*np.radians(j*q[9]))
  support+=np.exp(-(abs(nearest(cells,i,p)-p)/2.8)**2).sum((0,2))
 values=[*cur[:12],a[support.argmax()]]
 return np.rint((np.array(values)+[0,0,0,0,5,0,0,0,30,5,0,45,0])*[1000,1000,500,500,500,500,500,5000,500,500,500,1000,500])

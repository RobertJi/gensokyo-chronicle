"""The moving sources split at the middle of the top edge and
converge at the bottom. Search the offset and angle of individual
emissions, requiring both branches to agree on Hard and Lunatic."""
import numpy as np
import cv2 as cv
from scales import table,nearest
def ember(im):
 b,g,r=im.astype('float32').transpose(2,0,1)
 c=cv.blur(r-.5*(g+b),(9,9))
 v=cv.GaussianBlur(np.minimum(g,b),(5,5),1)
 y,x=np.where((v==cv.dilate(v,np.ones((5,5),'uint8')))&(v>161)&(r>205)&(c>49))
 return x+.5+1j*(y+.5)

# Widths along the horizontal and vertical edges. Each side is
# traced in its own coordinates; the last edge runs in reverse.
def grid(k,side):
 step=[[10,16,10],[5,8,5],[7.5,12,7.5],[6,10,6]][k][side]
 s0=[[48,96,169],[32,78,148],[48,94,169],[61,105,173]][k][side]
 speed=[[.5,.32,.49],[.45,.34,.45],[.45,.34,.5],[.52,.3,.5]][k][side]
 return step,s0,speed

def edges(side,x,sign):
 if side==0:return 96.25+sign*x+.25j,1j
 if side==1:return 96.25-sign*96+1j*(x+.25),sign
 return 96.25-sign*(96-x)+224.25j,-1j
def radius(h,m=30):return h+(m-h).clip(0,2*m)**2/(4*m)


def sparkFit(cells,t,k,side,x,sign,s):
 c,u=edges(side,x,sign)
 paired=k>=2
 a=np.arange(-40 if side==2 else -11,40.1 if side==2 else 11.1,1.0 if side==2 else .75)
 direction=np.exp(1j*np.radians(a[:,None]+np.array([-15,15]if paired else[0])))
 times=np.arange(s-18,s+18.1)
 ix=np.where((t>s-20)&(t<s+112))[0][::3]
 h=t[ix]-times[:,None];d=radius(h)
 z=c+u*direction[:,:,None,None]*d
 r=abs(nearest(cells,ix,z)-z)
 hit=np.exp(-.5*(r/1.55)**2)
 score=(hit*(d>5)).sum((1,3))
 i,j=np.unravel_index((score-.015*(times-s)**2).argmax(),score.shape)
 # Vary the ramp independently of final speed. A very early
 # contact may look like a longer ramp because of border clipping.
 phi=a[i]+np.arange(-5,5.01,.5)
 angles=phi[:,None]+np.array([-15,15]if paired else[0])
 phase=times[j]+np.arange(-4,5)
 ix=np.where((t>s-30)&(t<s+136))[0][::2]
 best=(-1,None)
 for ramp in [20,27,34,41]:
  h=t[ix]-phase[:,None]
  d=radius(h,ramp)
  z=c+u*np.exp(1j*np.radians(angles[:,:,None,None]))*d
  residual=abs(nearest(cells,ix,z)-z)
  hits=np.exp(-.5*(residual/1.25)**2)
  value=(hits*(d>3)).sum((1,3))-.015*(phase-s)**2
  i,j=np.unravel_index(value.argmax(),value.shape)
  if value[i,j]>best[0]:best=value[i,j],(phase[j],phi[i],ramp)
 return best[1]

def coal(n,im):
 z=ember(im)
 z=z[(z.imag>11)&(z.imag<218)]
 return np.c_[z.real,z.imag]

def furnace(n,images,t):
 k=n-75
 cells=table([np.c_[z.real,z.imag]for z in map(ember,images)])
 out=[]
 origin=[20.4,10,22,38][k]
 for side in range(3):
  step,s0,dv=grid(k,side)
  for x in np.arange(step,224 if side==1 else 96,step):
   for sign in [-1,1]:
    c,u=edges(side,x,sign)
    s=s0-origin+x*dv
    start,a,ramp=sparkFit(cells,t,k,side,x,sign,s)
    # Keep neighbouring launches from following a single bright core.
    # Only reserve a sample while it agrees with the full trajectory.
    phi=a+np.array([-15,15] if n>=77 else [0])
    z=c+u*np.exp(1j*np.radians(phi[:,None]))*radius(t-start,ramp)
    ij=np.arange(len(t))
    for line in z:
     q=nearest(cells,ij,line)
     ix=np.where((abs(q-line)<2.2)&(t-start>1))[0]
     g=np.arange(-3,4)
     xlocal=(q[ix].real[:,None,None].astype(int)+g).clip(0,191)
     ylocal=(q[ix].imag[:,None,None].astype(int)+g[:,None]).clip(0,223)
     sub=(ix[:,None,None],ylocal,xlocal)
     near=cells[sub]
     cells[sub]=np.where(near==q[ix,None,None],-500-500j,near)
    out.extend(np.rint([start*100,c.real*100,c.imag*100,100*(180+np.angle(u,deg=True)+a),ramp]))
 return out

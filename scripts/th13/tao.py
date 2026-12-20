"""Infer the bearings before and after the pauses in Taoist Fetus."""
import numpy as np
from measure import curses,cyan
from night import neighbours,fetch
# Per wave: upper and central black bearings and two independent
# laser directions. Phases obtained by projecting bright cyan pixels
# onto the corresponding angular harmonics at successive radii.
waves={
 56:[(0,2.6,1,34.3,-37.2,1,-5.3,12.8),(0,29.4,-1,-11.9,-33.8,1,-15.2,6.3),
     (0,35,-1,22.5,4.2,-1,1.5,-16.1),(0,31.5,-1,-17.7,-38.1,1,-38,-17.9)],
 57:[(0,-2,1,.4,20.8,1,21.5,-3.2),(0,11,1,12.2,-13.9,1,14.3,-10.6),
     (0,-11,-1,-18.6,6,1,-13.5,5.3),(0,-22,1,-17.9,1.5,-1,-4.4,21.5)],
 58:[(12.2,-29.8,1,16,-8.8,1,-4.8,15.8),(28,10,-1,12.4,-7,1,-.1,19.7),
     (26,2,1,5.3,-16.5,1,-8,12.3),(32.4,10,1,15.5,-9.7,-1,1.5,-18.9)],
 59:[(38.9,1,1,.1,1.5,-1,-12.5,-13.6),(27.5,-20,-1,-10.5,-12.4,1,11.6,12.8),
     (37.4,-13.3,1,16.8,-16.2,1,6.7,8.8),(43,-4.2,-1,6.9,5.6,-1,-3.8,-5)],
 123:[(38.5,2,1,-15.6,-13.6,-1,17.4,15.6),(24,-5.2,1,-4,-3.6,-1,-12.6,-14.3)]
}

def black(im):
 p=curses(im)
 return p[:,0]+1j*p[:,1]

def pursuit(n,lookup,a,origin,start,k,offset,second=False):
 # Search a full circle, including directions aimed out of the field.
 theta=np.arange(360)
 turn=135 if second else 75
 frames=np.arange(len(lookup))
 h=frames*k-start+offset
 good=(h>=turn+8)&(h<=turn+(57 if second or n!=123 else 60))
 f=frames[good][:,None]
 t=h[good][:,None]-turn
 if n==123 and not second:
  d=np.interp(t,[0,9,19,29,39,49,59],[0,5,20,46,72,90,95.5])
 else:
  speed=2.4 if n==59 else 3 if n==123 else 2
  u=np.minimum(30,t+.5)
  d=speed/30*u*(t+.5-u/2)
 unit=np.exp(1j*np.deg2rad(theta))
 z=origin+unit*d
 err=abs(z-fetch(lookup,f,z))
 score=np.maximum(0,1-err**2/16).sum(0)
 if n==56:
  guess=a
 else:
  guess=np.angle((55 if n==123 else 96)+186j-origin,deg=True)
 # Off-screen and occluded turns use a nominal aim.
 j=np.argmax(score+.004*np.cos(np.deg2rad(guess-theta)))
 return int(j) if score[j]>4 else round(guess)%360


def fit_arcs(n,points,m,k,x,y,start,sign,p,q):
 from scipy.optimize import least_squares
 angle=[-31,-23,-16,-11,-6.4,-3,0,3.45,6.7,9.4,12,14.7,17.2,19.5,22,24.3,26.6,28.9,31.1,33.2,35.2,37.2,39.2]
 front=[0,7,14,23,36,49,65,84,102,123,145,166,189,211]
 T=(points[:,0]*k-start)-{56:2.3,57:-1.3}.get(n,1.35)
 z=points[:,1]-x+1j*(points[:,2]-y)
 t=T-np.interp(abs(z),front,np.arange(len(front))*6)
 result=[]
 for side,phase in enumerate([p,q]):
  sel=(abs(t-5-10.5*side)<3.7)&(abs(z)>22)&(abs(z)<166)
  w=z[sel][::3]
  def errors(u):
   dx,dy,da=u
   v=w-dx-1j*dy
   r=abs(v)
   a=phase+da+sign*(1-2*side)*np.interp(r,np.arange(len(angle))*10,angle)
   return np.r_[np.sin((np.angle(v)-np.deg2rad(a))*m*.5)*r*(2/m),np.repeat(u,18)]
  dx,dy,da=least_squares(errors,[0.,0.,0.],loss='cauchy',f_scale=1.9,bounds=(-12.,12.)).x
  result.extend([dx,dy,da])
 return result

def calibrate(n,ims):
 out=[]
 period=70 if n==123 else 100
 k={57:1.19,58:.995}.get(n,1)
 offset={56:-1.3,57:2.55,59:-.3}.get(n,0)
 points=[]
 for f,im in enumerate(ims):
  y,x=np.where(cyan(im));points.append(np.c_[np.full(len(x),f),x+.5,y+.5][::4])
 points=np.concatenate(points)
 lookup=neighbours([black(im)for im in ims])
 for i,row in enumerate(waves[n]):
  for top in (True,False):
   angle=row[0 if top else 1]
   x=[96,111 if n==123 else 120,112,64][i] if top else 96
   y=50 if top else 112
   count=(8 if n>=58 else 0) if top else (4 if n==56 else 6 if n<59 else 8)+i//2
   start=i*period+(0 if top else 25)
   sign,p,q=row[2:5] if top else row[5:8]
   m=4 if n==56 else 8 if n<=58 else 10
   u,v,dp,b,c,dq=fit_arcs(n,points,m,k,x,y,start,sign,p,q)
   out.extend([x,y,sign+1,round(((p+dp)%360)*128),round(((q+dq)%360)*128),count,round((angle%360)*128)])
   out.extend([round((x+u)*128),round((y+v)*128),round((x+b)*128),round((y+c)*128)])
   for j in range(count):
    a=angle+360*j/count
    z=x+1j*y+67.4*np.exp(1j*np.deg2rad(a))
    b=pursuit(n,lookup,a,z,start,k,offset)
    out.append(b)
    if n==123:
     z+=95.5*np.exp(1j*np.deg2rad(b))
     out.append(pursuit(n,lookup,a,z,start,k,offset,True))
 return out

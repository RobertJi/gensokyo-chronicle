"""Fit the shot clock and direction at each moving human-shaped source."""
from beasts import *
from night import neighbours,fetch
def people(t,sign=-1,m=16,phi=13.25):
 # time in first source field coordinates
 d=(t-55).clip(0,20)
 r=d*(t-55-d*.5)/20
 return 96+80.4j+(70+sign*1j*r[...,None])*np.exp(1j*np.deg2rad(phi+np.arange(m)*360/m))


def calibrate(n,ims):
 table=neighbours([p[:,0]+1j*p[:,1] for p in map(grain,ims)])
 results=[]
 for g in range(3):
  count=[16,16,17][g]
  for j in range(13 if g<2 else 5):
   birth=g*210+58.5+10*j
   base=people(np.array(birth-210*g+16),(-1,1,-1)[g],count,[13.25,14.2,7.15][g])
   step=3-.2*j
   f=np.arange(int(birth+3),min(int(birth+204/step),len(ims)),2)

   for i,z in enumerate(base):
    if z.imag< -22 or z.real< -22 or z.real>214 or len(f)<4:
     results.extend([0,0]);continue
    x=[[96,98,99,106,107,108,109,114,152,170,172,172,172],[128,128,123,106,102,99,97,96,87,70,51,34,22],[98]*5][g][j]
    aim=np.angle(x+205j-z)
    ang=aim+np.arange(-43,44)*np.pi/180
    a,h=np.meshgrid(ang,np.arange(-3.,3.1,1.5))
    a=a.ravel();h=h.ravel()
    for it in range(2):
     p=z+np.exp(1j*a[:,None])*step*(f-birth-h[:,None])
     err=abs(p-fetch(table,f,p))
     score=np.sum(np.maximum(0,1-(err/2.8)**2),axis=1)
     m=score.argmax()
     if it:break
     a,h=np.meshgrid(a[m]+np.arange(-1.6,1.61,.25)*np.pi/180,h[m]+np.arange(-1.5,1.6,.35))
     a=a.ravel();h=h.ravel()
    if score[m]>3.2:
     results.extend([round((h[m]+8)*1024),round((np.rad2deg(a[m])%360)*128)])
    else:results.extend([0,0])
 return results

"""Estimate the orientation of the short, sixteen-way casing rows.
Integrate along outgoing radii on both sides of the row, limiting the
influence of the player's beam with an average over the other spokes.
"""
import numpy as np

def wheel_angles(n,field):
 path={
  7:[(96,64),(100.5,58),(95,54),(88,55),(95,55)],
  8:[(96,64),(103,61),(109,65),(115,61),(109,57)],
  9:[(96,64),(102,67),(108,62),(100,61),(99,64)]
 }[n]
 period=75 if n<9 else 95
 im=field[210:625].astype('f')
 b,g,r=im.transpose(3,0,1,2)
 light=np.minimum(b,g)*np.clip((b-r+100)/105,0,1)
 values=[]
 for f in range(220,501,20):
  t=np.arange(6,82,2)[:,None,None]
  k=max(0,(f-220)//period)
  w=np.clip((f-165-period*(k+1))/14,0,1)
  x,y=np.array(path[k])*(1-w)+np.array(path[k+1])*w
  a=np.arange(0,22.5,.25)
  u=np.exp(1j*np.deg2rad(a[:,None]+np.arange(16)*22.5))
  score=0
  for v in (.8,.9,1):
   z=x+y*1j+(32+t*v)*u
   use=(z.real>0)&(z.real<192)&(z.imag>22)&(z.imag<220)
   h=light[t+f-210,z.imag.astype(int).clip(0,223),z.real.astype(int).clip(0,191)]
   score+=(h*use).sum((0,2))/use.sum((0,2))
  values.append(int(np.argmax(score)))
 return values

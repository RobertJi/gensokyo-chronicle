"""Howl. The charge expands, pauses and rolls into a faster red
spray. Use the reversed roll for the second half of the cycle."""
import numpy as np
from stars import star,reds
from scales import table,nearest

def straight(cells,obs,t,minspeed,maxspeed):
 # Each pair of views proposes a velocity. Re-fit using all visible
 # samples, retaining one proposal per distinct motion.
 centres=[];speed=[]
 for start in range(75,96,4):
  i=np.argmin(abs(t-start))
  for step in (11,19,28):
   j=np.argmin(abs(t-start-step))
   if i==j:continue
   p=obs[i];q=obs[j]
   v=(q[:,None]-p)/(t[j]-t[i])
   k,l=np.where((abs(v)>minspeed-.09)&(abs(v)<maxspeed+.14))
   centres.extend(p[l]+v[k,l]*(72-t[i]))
   speed.extend(v[k,l])
 z=np.array(centres);v=np.array(speed)
 idx=np.where((t>=68)&(t<144))[0]
 a=t[idx]-72
 for cut in [3.8,3.5,3.15,2.9,2.7,2.6]:
  xy=z[:,None]+a*v[:,None]
  dm=nearest(cells,idx,xy)-xy
  w=np.maximum(0,1-abs(dm/cut)**2)
  w0=w.sum(1)+.001
  if cut==3.8:
   k=w0.argsort()[-5600:]
   z=z[k];v=v[k];w=w[k];w0=w0[k];dm=dm[k]
  dt=(w*a).sum(1)/w0
  dv=(w*dm*(a-dt[:,None])).sum(1)/((w*(a-dt[:,None])**2).sum(1)+6)
  z+=(w*dm).sum(1)/w0-dt*dv
  v+=dv
 # Reject proposals that borrow the same observations near crossings.
 used=np.zeros(cells.shape,np.uint8)
 hits=nearest(cells,idx,xy)
 selected=[]
 for i in np.argsort(-w0):
  if w0[i]<4.9:break
  if not minspeed-.06<abs(v[i])<maxspeed+.1:continue
  delta=abs(z[i]-z[selected]+17*(v[i]-v[selected]))+23*abs(v[i]-v[selected])
  if np.any(delta<8):continue
  m=w[i]>.14
  px=hits[i,m].real.astype(int);py=hits[i,m].imag.astype(int)
  if used[idx[m],py,px].sum()>m.sum()*.38:continue
  used[idx[m],py,px]=1
  selected.append(i)
 return z[selected],v[selected]

def howl(n,images,t):
 obs=[reds(im)for im in images];white=[star(im)for im in images]
 def field(p):return table([np.c_[q.real,q.imag]for q in p])
 red=field(obs);light=field(white)
 rng=np.random.default_rng(n)
 first=[35,35.2,35,35][n-33];period=[161,168,161,161][n-33]
 out=[round(first*10),period]
 p=96+72j
 for w in range(2):
  birth=first+w*period
  sgn=(1 if n==34 else -1)*(1-2*w)
  lo,hi=[(1.15,1.75),(1.13,1.75),(1.46,2.5),(1.46,3.15)][n-33]
  z,v=straight(red,obs,t-birth,lo,hi)
  delta=np.angle(v/(z-p))*sgn
  valid=(delta>-.57)&(delta<1.49)&(abs(z-p)>20)&(abs(z-p)<133)
  z,v=z[valid],v[valid]
  cap=[156,228,263,275][n-33]
  z=z[:cap];v=v[:cap]
  missing=cap-len(z)
  # The upper rim is frequently beyond the playfield when the bright
  # charge changes colour. Supply a seeded estimate for that sector.
  theta=rng.uniform(-np.pi,.14,missing)
  d=rng.uniform(37 if n==33 else 46,75 if n==33 else 106,missing)
  z=np.r_[z,p+d*np.exp(1j*theta)]
  v=np.r_[v,rng.uniform(lo,hi,missing)*np.exp(1j*(theta+sgn*rng.uniform(-.08,1.17,missing)))]
  # Match the stationary point independently of the outgoing velocity.
  parked=z-v*6
  expected=p+(parked-p)*np.exp(-1j*sgn*.28)
  ids=np.where((t-birth>=29)&(t-birth<54))[0]
  rr,aa=np.mgrid[-15:16:3,-.3:.31:.045]
  grids=expected[:,None]+(rr.ravel()+1j*aa.ravel()*65)*np.exp(1j*np.angle(expected[:,None]-p))
  age=t[ids]-birth
  bend=np.clip((age-39)/26,0,1)**2
  xy=grids[:,:,None]*(1-bend)+parked[:,None,None]*bend
  dv=nearest(light,ids,xy)-xy
  mass=np.maximum(0,1-abs(dv/3.5)**2).sum(2)-abs(grids-expected[:,None])*.14
  # Keep distinct beads on the leading rim. For the merged white
  # core infer radii from the measured distribution of luminous area.
  chosen=np.empty(len(z),complex)
  parked_indices=[]
  for j in np.argsort(-mass.max(1)):
   order=mass[j].argsort()[::-1][:8]
   keep=False
   for k in order:
    if mass[j,k]<3.0:break
    if np.any(abs(chosen[parked_indices]-grids[j,k])<7):continue
    chosen[j]=grids[j,k]
    parked_indices.append(j)
    keep=True;break
   if not keep:
    radius=(69 if n==33 else 93)*rng.uniform(.06,1.)**1.24
    phase=np.angle(expected[j]-p)+rng.uniform(-.35,.35)
    chosen[j]=p+radius*np.exp(1j*phase)
  chosen=p+(chosen-p)*np.minimum(1,(79 if n==33 else 109)/abs(chosen-p))
  vals=np.c_[(chosen.real+128)*128,(chosen.imag+128)*128,(z.real+128)*128,(z.imag+128)*128,(v.real+4)*4096,(v.imag+4)*4096]
  out.append(cap)
  out.extend(np.round(vals).astype(int).flatten())
 return out

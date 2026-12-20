"""Recover edge entries in parabolic time. Solve the lateral slope per animal.
Only store the start, transverse intercept, slope and squared-time coefficient.
"""
from beasts import *
from scipy.spatial import cKDTree
def birdmask(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 m=(r-np.maximum(g,b)>43)&(b>60)&(g>51)&(r>150)&(b>g-21)
 br=r-0.32*g+0.2*b
 v=br-cv.blur(br,(7,7))
 return np.clip((v+4)/70,0,1)*m
def targets(im):
 m=birdmask(im)
 y,x=np.mgrid[-5:6,-7:8]
 sel=(abs(y-.047*x*x+1)<3)&(abs(x)<7)
 v=cv.filter2D(m,-1,sel.astype('f'))
 v=cv.GaussianBlur(v,(5,5),1.4)
 q=np.where((v==cv.dilate(v,np.ones((8,11),'uint8')))&(v>10))
 return q[1]+.5+1j*(q[0]+.5)

def sensor(im,typ):
 if typ==2:return targets(im)
 x,y,w,h,k=beast(im,typ%10).T
 sel=((h>11)&(w<15)) if typ==12 else ((w>11)&(h<16))
 return x[sel]+1j*y[sel]

def solve(z,f,a,c,tilt):
 u=z.real;v=z.imag
 t=f-np.sqrt((u+c)/a)
 valid=(u>3)&(u<189)
 co=np.c_[t*3,v]
 tree=cKDTree(co)
 used=~valid
 rows=[]
 for radius in [4.5,6.5,9]:
  near=tree.query_ball_point(co,radius,return_length=True)
  for j in np.argsort(-near):
   if used[j] or near[j]<9:continue
   g=np.array(tree.query_ball_point(co[j],radius));g=g[~used[g]]
   if len(g)<8 or np.ptp(f[g])<7:continue
   h=np.median(t[g])
   ix=np.where((abs(t-h)<4)&~used)[0]
   # Estimate the lateral slope from inliers near the initial time.
   slopes=np.linspace(-tilt,tilt,17)
   diff=(v[ix]-v[j])-(u[ix]-u[j])*slopes[:,None]
   w=(np.maximum(0,1-(diff/3)**2)*np.maximum(0,1-((t[ix]-h)/2.7)**2)).sum(1)
   sel=ix[abs(diff[np.argmax(w)])<3.5]
   if len(sel)<10:continue
   b=a
   for _ in range(4):
    if len(sel)<7 or np.ptp(u[sel])<1:break
    root=np.sqrt(u[sel]+c)
    m,d=np.polyfit(root,f[sel],1)
    b=np.clip(1/max(.1,m)**2,a*.935,a*1.03)
    h=np.median(f[sel]-root/np.sqrt(b))
    k,y=np.polyfit(u[sel],v[sel],1)
    k=np.clip(k,-tilt,tilt)
    y=np.median(v[sel]-k*u[sel])
    err=np.hypot(v[ix]-y-u[ix]*k,u[ix]+c-b*(f[ix]-h)**2)
    sel=ix[err<2.1]
   if len(sel)<10 or np.ptp(f[sel])<12:continue
   used[ix[err<3.6]]=1
   rows.append([h,y,k,b,len(sel)])
 return np.array(sorted(rows)).reshape(-1,5)

def arcs(n,ims,typ):
 obs=[sensor(im,typ)for im in ims]
 p=np.concatenate(obs)
 f=np.repeat(np.arange(len(obs)),list(map(len,obs)))
 a={1:.0162 if n!=114 else .0263,12:.0152,2:.0175}[typ]
 c=6 if typ==12 else 8
 tilt=.26 if typ!=1 else .17 if n==114 else .05
 for side in ([0] if typ==2 else [0,1]):
  z=(p.imag+1j*p.real) if typ==2 else ((192-p.real)+1j*p.imag) if side else p
  yield side,solve(z,f,a,c,tilt)

def calibrate(n,ims):
 rows=[]
 for typ in [1,2 if n==114 else 12]:
  for side,lines in arcs(n,ims,typ):
   for t,y,k,b,w in lines:
    if t<0 or y< -10 or y>237 or w<12:continue
    if n==114:
     if typ==2 and (w<23 or t>=517):continue
     if typ==1 and t>=500:continue
    if n==116 and t>=648:continue
    if n==127 and (t>=446 or (typ==1 and t>=433)):continue
    rows.append([round(t*100),typ*2+side,round((y+12)*256),round((1+k)*10000),round(b*1e6)])
 return sum(sorted(rows),[])

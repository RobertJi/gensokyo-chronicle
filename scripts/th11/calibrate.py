"""Produce the offline settings from locally observed 30 Hz field samples."""
from pathlib import Path
import json
import sys
import cv2 as cv
import numpy as np
from measure import disk,peaks
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'th08'))
from braids import trace
from scipy.optimize import linear_sum_assignment

# First field index, length and still for the catalogue, in frames.
cuts={
 1:(128,600,147),2:(128,600,151),
 3:(150,480,72),4:(150,480,71),5:(150,480,68),6:(150,480,68),
 7:(150,570,114),8:(150,570,111),9:(150,570,108),10:(150,570,102),
}

for start,frame,count,cover in [(11,125,720,148),(15,160,540,174),(19,140,636,72),(23,160,561,257)]:
 for q in range(start,start+4):cuts[q]=(frame,count,cover)

for start,frame,count,cover in [(27,157,672,66),(31,127,672,93),(35,140,600,145),(39,139,636,119)]:
 for q in range(start,start+4):cuts[q]=(frame,count,cover)

for start,frame,count,cover in [(43,160,700,215),(47,128,720,213),(51,140,660,113),(55,166,720,91)]:
 for q in range(start,start+4):cuts[q]=(frame,count,cover)

for start,frame,count,cover in [(59,142,652,186),(63,124,660,128),(67,150,660,254)]:
 for q in range(start,start+4):cuts[q]=(frame,count,cover)

for start,frame,count,cover in [(71,107,660,94),(75,105,738,139),(79,135,700,129)]:
 for q in range(start,start+4):cuts[q]=(frame,count,cover)

for start,frame,count,cover in [(83,156,130,53),(87,120,680,218),(91,156,640,117)]:
 for q in range(start,start+4):cuts[q]=(frame,count,cover)

for start,frame,count,cover in [(95,124,720,121),(99,130,720,99),(103,160,480,108)]:
 for q in range(start,start+4):cuts[q]=(frame,count,cover)

for start,frame,count,cover in [(107,175,600,98),(111,135,660,146),(115,138,660,143)]:
 for q in range(start,start+4):cuts[q]=(frame,count,cover)

for start,frame,count,cover in [(119,129,735,151),(123,158,725,162),(127,124,695,141)]:
 for q in range(start,start+4):cuts[q]=(frame,count,cover)

for start,frame,count,cover in [(131,139,690,118),(135,148,709,206),(139,144,680,105)]:
 for q in range(start,start+4):cuts[q]=(frame,count,cover)

for start,frame,count,cover in [(143,176,735,124),(147,134,704,124),(151,145,726,186),(155,175,701,153),(159,141,760,174)]:
 for q in range(start,start+4):cuts[q]=(frame,count,cover)

for n,count,cover in [(163,491,83),(164,351,77),(165,436,186),
 (166,678,204),(167,611,187),(168,570,232),(169,634,204),
 (170,780,243),(171,665,212),(172,779,237),(173,780,221),
 (174,780,185),(175,780,351)]:
 cuts[n]=(0,count,cover)

def buckets(n,imgs):
 # Assign each stationary circle a launch time by also fitting its fall.
 spots=[]
 observations=[disk(im) for im in imgs]
 for t,centers in enumerate(observations):
  xs,ys=(centers-.5).T
  for x,y in zip(xs.tolist(),ys.tolist()):
   if not 4<=y<77:continue
   best=None
   for j in range(len(spots)-1,-1,-1):
    a=spots[j]
    if t-a[0][0]>112:break
    if t-a[-1][0]<29 and (x-a[0][1])**2+(y-a[0][2])**2<=8:
     best=a
     break
   if best is None:spots.append([(t,x,y)])
   elif best[-1][0]!=t:best.append((t,x,y))
 out=[]
 for p in spots:
  if len(p)<12 or p[-1][0]-p[0][0]<27:continue
  first=p[0][0]
  if first>=480:continue
  x,y=np.median(np.array(p)[:,1:]+.5,0)
  if any((x-u)**2+(y-v)**2<38 and abs(first-t)<70 for t,u,v,_ in out):continue
  # Do not let a laser occlusion postpone the start of a track.
  f0=round(.5*(first+90+p[-1][0]-4))
  pts=np.array([(i,v)for i in range(max(0,f0-42),min(len(imgs),f0+66))
                for u,v in observations[i] if abs(u-x)<2 and v>y+4])
  best=(-1,0,0)
  if len(pts):
   t,v=pts.T
   for a in (.052,.056,.060,.064,.068):
    d=np.arange(f0-20,f0+22)
    error=abs(y+a*np.maximum(0,t-d[:,None])**2-v)
    scores=np.sum(np.maximum(0,1-error/3),axis=1)
    k=np.argmax(scores)
    best=max(best,(scores[k],int(d[k]),a))
  hit,launch,rate=best
  if hit<5:launch,rate=first+90,.060
  first=max(0,launch-90)
  if first<480:out.append((first,x,y,rate))
 return [int(a)for t,x,y,rate in out for a in (t,x*4,y*4,round(rate*1000))]

def strands(n,field):
 # Identify a thread by the constant velocity part after it snaps. A
 # one-to-one assignment then links it to a knot on an unbroken spoke.
 count=[6,8,12,16][n-3]
 speed=1.5 if n==6 else 1
 out=[]
 for wave in range(4):
  begin=120*wave
  imgs=field[begin:begin+245]
  def point(n,t,p):
   return 0 if p[5]>136 and p[6]>83 else -1
  obs=[peaks(n,img) for img in imgs[75:]]
  lines=[]
  for segment in trace(n,obs,point):
   r=np.array([e for e in segment if 13<=e[0]<161])
   if len(r)<12:continue
   (u,v),(x,y)=np.polyfit(r[:,0]-15,r[:,1:3],1)
   sd=np.linalg.norm(np.std(r[:,1:3]-np.array([u,v])*(r[:,0:1]-15),axis=0))
   if sd>1.08 or abs(np.hypot(u,v)-speed)>.075:continue
   p=x-100+1j*(y-56)
   if abs(p)>213:continue
   lines.append((len(r),p,speed*np.exp(1j*np.arctan2(v,u))))
  fits=[]
  for _,p,v in sorted(lines,key=lambda a:-a[0]):
   if any(abs(a-p)+48*abs(b-v)<5.6 for a,b in fits):continue
   fits.append((p,v))
  # Estimate the aiming offset from the long spokes before they fold.
  w=imgs[22:40].mean(0).min(2)
  yy,xx=np.mgrid[:224,:192]+.5
  d=xx-100+1j*(yy-56)
  q=(abs(d)>43)&(abs(d)<145)&(yy>15)
  a=np.angle(d[q])-np.pi/2
  angle=np.angle(-np.sum(np.maximum(w[q]-110,0)*np.exp(1j*count*a)))/count
  s=2*np.pi*(np.arange(count)+.5)/count+np.pi/2+angle
  origin=(np.arange(54)[:,None]*4.05+4)*np.exp(1j*s[None,:])
  origin=origin.flatten()
  p,v=np.asarray(fits).T
  # The diagonal pull is opposite to the eventual release velocity.
  target=(p-v*(62/speed))*1.25
  cost=abs(origin[None,:]-target[:,None])+.45*abs(p[:,None]-origin[None,:])
  i,j=linear_sum_assignment(cost)
  match=dict(zip(j,i))
  rows=[]
  for j,z in enumerate(origin):
   if j in match:
    h=match[j];end=p[h];drift=v[h]
   elif abs(z)<170:
    # Fill masked knots only on the web. Rotate a nearby neighbour
    # at the same distance to recover the missing part of the spoke.
    candidates=[h for h in range(j//count*count,(j//count+1)*count) if h in match]
    if not candidates:continue
    h=candidates[j%len(candidates)];rot=z/origin[h]
    end=p[match[h]]*rot;drift=v[match[h]]*rot
    if abs(end)<80 and j%4:continue
   else:continue
   if abs(end-z)>245:continue
   rows.extend([round(64*(x+256))for x in (z.real,z.imag,end.real,end.imag)]+[round((np.angle(drift)+np.pi)*10000)])
  out.extend([len(rows)//5,*rows])
 return out

def calibrate(folder,n):
 start,count,cover=cuts[n]
 field=np.load(folder/f'field{n}.npy',mmap_mode='r')[start:start+count]
 ts=np.load(folder/f'ts{n}.npy')[start:start+count]
 assert len(ts)==count and np.max(abs(np.diff(ts)-1/30))<.002
 video='BV1HYp16oErZ'
 part=(n+1)//4+1
 fit=[]
 if n<=2:fit=buckets(n,field)
 elif n<=6:fit=strands(n,np.load(folder/f'field{n}.npy',mmap_mode='r')[start:])
 elif n<=26:
  from bridge import envy,blossoms,gardens,double,nail
  if n<=14:fit=envy(n,field)
  elif n<=18:
   a=np.load(folder/f'field{n}.npy',mmap_mode='r')[start:]
   fit=blossoms(n,a)+gardens(a[:699],n)
  elif n<=22:fit=double(n,np.load(folder/f'field{n}.npy',mmap_mode='r')[start:])
  else:fit=nail(n,np.load(folder/f'field{n}.npy',mmap_mode='r')[start:start+682])
 elif n<=42:
  import capital
  if n<=30:fit=capital.force(n,field)
  elif n<=34:fit=capital.shackles(n,field)
  elif n<=38:fit=capital.storm(n,np.load(folder/f'field{n}.npy',mmap_mode='r')[start:start+649])
  else:fit=capital.steps(n,field)
 elif n<=58:
  import memory
  fit=memory.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r')[start:])
 elif n<=70:
  import oni
  fit=oni.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r')[start:])
 elif n<=82:
  import gale
  fit=gale.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r'))
 elif n<=94:
  import dolls
  fit=dolls.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r'))
 elif n<=106:
  import elements
  fit=elements.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r'))
 elif n<=118:
  import river
  fit=river.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r'))
 elif n<=130:
  import hell
  fit=hell.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r'))
 elif n<=142:
  import flame
  fit=flame.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r'))
 elif n<=162:
  import sun
  fit=sun.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r'))
 elif n<=165:
  import shrine
  fit=shrine.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r'))
 elif n<=169:
  import mind
  fit=mind.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r'))
 elif n<=173:
  import late
  fit=late.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r'))
 elif n<=175:
  import roses
  fit=roses.calibrate(n,np.load(folder/f'field{n}.npy',mmap_mode='r'))
 if n>=163:video='BV18b4y1Z7HZ';part=1
 obj=dict(times=ts.tolist(),video=video,part=part,fit=fit,cover=cover/30)
 (folder/f'{n}.json').write_text(json.dumps(obj))
 print(n,round(ts[0],3),part,count,len(fit),flush=True)

if __name__=='__main__':
 folder=Path(sys.argv[1])
 for no in sys.argv[2:]:calibrate(folder,int(no))

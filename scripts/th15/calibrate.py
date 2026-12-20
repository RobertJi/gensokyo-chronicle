"""Select timed observation intervals and attach fitted parameters."""
import json
import sys
from pathlib import Path
import numpy as np

pages=[3,5,7,10,12,14,16,18,20,22,23,26,28,30,31,33,35,37,38,39,41,43,45,47,48,49,50]
cuts={}

cuts.update({1:(145,172,64),2:(145,172,67)})

for n,start,count,cover in [
 (3,167,223,132),(4,167,191,122),(5,167,167,118),(6,167,216,149),
 (7,181,212,189),(8,181,180,133),(9,181,194,131),(10,181,194,118)
]:
 cuts[n]=(start,count,cover)

for n in range(11,15):cuts[n]=(171,132,73)

for n,start,count in [(15,155,249),(16,155,252),(17,155,279),(18,159,280)]:cuts[n]=(start,count,151)

for n in range(19,23):cuts[n]=(178,219 if n<22 else 238,46)

for n in range(23,27):cuts[n]=(182,184,102)

for n in range(27,31):cuts[n]=(188,171 if n<=28 else 186,85 if n<=28 else 125)

for n in range(31,35):cuts[n]=(188,158,95)

for n in range(35,39):cuts[n]=(183,274 if n<38 else 305,124)

for n in range(39,43):cuts[n]=(188,264,153)

for n in range(43,47):cuts[n]=(173,177 if n!=46 else 220,115)

for n in range(47,51):cuts[n]=(173,345,225)

for n in range(51,55):cuts[n]=(95,[280,203,191,155][n-51],128)

for n in range(55,59):cuts[n]=(182 if n<57 else 172,[220,220,200,160][n-55],[125,125,111,102][n-55])

def calibrate(folder,n):
 start,count,cover=cuts[n]
 full=np.load(folder/f'ts{n}.npy')
 ts=full[start:start+count]
 assert len(ts)==count and np.all(np.diff(ts)>0)
 video='BV1v88A65Eg6'
 part=pages[(n+1)//4] if n<=106 else 1
 field=np.load(folder/f'field{n}.npy',mmap_mode='r')
 fit=[]
 if 7<=n<=9:
  from seiran import wheel_angles
  fit=wheel_angles(n,field)
 if 11<=n<=14:
  from ringo import fall
  fit=fall(n,field)
 if 15<=n<=18:
  from ringo import scatter
  fit=scatter(n,field)
 if 19<=n<=22:
  from ringo import moon
  fit=moon(n,field)
 if n in (37,38):
  from doremy import mirror
  fit=mirror(n,field)
 if 43<=n<=46:
  from sagume import talismans
  fit=talismans(n,field)
 if 47<=n<=50:
  from sagume import mines
  fit=mines(n,field)
 obj=dict(times=ts.tolist(),video=video,part=part,fit=fit,cover=cover/30)
 (folder/f'{n}.json').write_text(json.dumps(obj))
 print(n,round(ts[0],3),part,count,len(fit),flush=True)

if __name__=='__main__':
 folder=Path(sys.argv[1])
 for no in sys.argv[2:]:calibrate(folder,int(no))

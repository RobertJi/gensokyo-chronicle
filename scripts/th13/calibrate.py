"""Calibrate from local observation fields, indexed by exact decoding time."""
from pathlib import Path
import json
import sys
import numpy as np

# Source and part, first local frame, reference length, poster clock (30 Hz).
cuts={
 1:('BV1cs411E7HX.3',117,350,139),
 2:('BV17x411z7on',52,352,138),
 3:('BV1ds411s7YH.2',99,351,159),
 4:('BV1dM4y1u7HG',63,258,137),
 9:('BV1cs411E7HX.3',100,684,433),
 10:('BV17x411z7on',67,628,435),
 11:('BV1ds411s7YH.2',60,514,423),
 12:('BV1dM4y1u7HG',39,451,371),
 13:('BV1ds411s7YH.2',98,626,316),
 14:('BV1dM4y1u7HG',59,423,302),
 75:('BV1cs411E7HX.3',90,750,441),
 76:('BV1us411P7sY.56',88,628,401),
 77:('BV1ds411s7YH.2',130,740,457),
 78:('BV1dM4y1u7HG',138,798,463),
 83:('BV1cs411E7HX.3',166,420,114),
 84:('BV1us411P7sY.57',109,350,119),
 85:('BV1ds411s7YH.2',122,422,127),
 86:('BV1dM4y1u7HG',60,422,144),
 95:('BV1cs411E7HX.3',173,393,139),
 96:('BV1us411P7sY.57',104,364,127),
 97:('BV1ds411s7YH.2',24,445,126),
 98:('BV1dM4y1u7HG',83,440,101),
 103:('BV1cs411E7HX.3',215,593,199),
 107:('BV1dM4y1u7HG',102,438,147),
 108:('BV1dM4y1u7HG',115,456,224),
 109:('BV1dM4y1u7HG',136,427,142),
 111:('BV1dM4y1u7HG',83,499,245),
 112:('BV1dM4y1u7HG',76,505,156),
 113:('BV1dM4y1u7HG',52,442,217),
 114:('BV1dM4y1u7HG',108,556,281),
 117:('BV1dM4y1u7HG',99,818,550),
 120:('BV1tS411w7NY',154,478,341),
 125:('BV1tS411w7NY',78,818,497),
}

def calibrate(folder,n):
 source,start,count,cover=cuts[n]
 video,_,page=source.partition('.')
 part=int(page or '1')
 ts=np.load(folder/f'ts{n}.npy')[start:start+count]
 field=np.load(folder/f'field{n}.npy',mmap_mode='r')[start:start+count]
 assert count==len(ts)==len(field) and field.shape[1:]==(224,192,3)
 assert np.all(np.diff(ts)>0) and ts[-1]-ts[0]<27.4
 fit=[]
 if 9<=n<=12:
  import night
  fit=night.infer(n,field)
 if n in (13,14,120):
  import night
  fit=night.storm(n,field)
 if 75<=n<=78 or n==125:
  import banquet
  fit=banquet.calibrate(n,field)
 if 95<=n<=98:
  import flash
  fit=flash.calibrate(n,field)
 if n==103:
  import souls
  fit=souls.calibrate(n,field,np.load(folder/f'field{n}.npy',mmap_mode='r'))
 if n==107:
  import wisp
  fit=wisp.calibrate(n,field)
 if n==108:
  import skyfish
  fit=skyfish.calibrate(n,field)
 if n==109:
  import jewels
  fit=jewels.calibrate(n,field)
 if n==111:
  import hounds
  fit=hounds.calibrate(n,field)
 if n==112:
  import wings
  fit=wings.calibrate(n,field)
 if n==114:
  import swarm
  fit=swarm.calibrate(n,field)
 if n==117:
  import decoy
  fit=decoy.calibrate(n,field)
 obj=dict(times=ts.tolist(),video=video,part=part,fit=fit,cover=cover/30)
 (folder/f'{n}.json').write_text(json.dumps(obj))
 print(n,round(ts[0],3),part,count,len(fit),flush=True)

if __name__=='__main__':
 folder=Path(sys.argv[1])
 for no in sys.argv[2:]:calibrate(folder,int(no))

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
 5:('BV1cs411E7HX.3',101,260,233),
 6:('BV17x411z7on',49,260,243),
 7:('BV1ds411s7YH.2',43,260,243),
 8:('BV1dM4y1u7HG',73,241,208),
 9:('BV1cs411E7HX.3',100,684,433),
 10:('BV17x411z7on',67,628,435),
 11:('BV1ds411s7YH.2',60,514,423),
 12:('BV1dM4y1u7HG',39,451,371),
 13:('BV1ds411s7YH.2',98,626,316),
 14:('BV1dM4y1u7HG',59,423,302),
 120:('BV1tS411w7NY',154,478,341),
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
 obj=dict(times=ts.tolist(),video=video,part=part,fit=fit,cover=cover/30)
 (folder/f'{n}.json').write_text(json.dumps(obj))
 print(n,round(ts[0],3),part,count,len(fit),flush=True)

if __name__=='__main__':
 folder=Path(sys.argv[1])
 for no in sys.argv[2:]:calibrate(folder,int(no))

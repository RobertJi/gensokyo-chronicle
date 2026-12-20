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
 15:('BV1cs411E7HX.3',50,278,233),
 16:('BV1us411P7sY.52',113,256,231),
 17:('BV1ds411s7YH.2',149,283,241),
 18:('BV1dM4y1u7HG',76,226,206),
 19:('BV1cs411E7HX.3',69,417,205),
 20:('BV1us411P7sY.52',99,371,201),
 21:('BV1ds411s7YH.2',52,422,191),
 22:('BV1dM4y1u7HG',72,413,195),
 23:('BV1cs411E7HX.3',94,456,280),
 24:('BV1us411P7sY.52',56,362,265),
 25:('BV1ds411s7YH.2',109,445,281),
 26:('BV1dM4y1u7HG',65,313,236),
 27:('BV1cs411E7HX.3',163,380,193),
 28:('BV1us411P7sY.52',69,314,176),
 29:('BV1ds411s7YH.2',103,374,145),
 30:('BV1dM4y1u7HG',68,365,129),
 31:('BV1ds411s7YH.2',119,262,88),
 32:('BV1dM4y1u7HG',59,292,99),
 33:('BV1cs411E7HX.3',144,512,358),
 34:('BV1us411P7sY.53',98,415,361),
 35:('BV1ds411s7YH.2',89,558,349),
 36:('BV1dM4y1u7HG',111,467,276),
 37:('BV1cs411E7HX.3',70,296,107),
 38:('BV1us411P7sY.53',59,249,106),
 39:('BV1ds411s7YH.2',48,302,108),
 40:('BV1dM4y1u7HG',70,304,104),
 41:('BV1cs411E7HX.3',20,383,184),
 42:('BV1us411P7sY.53',18,327,178),
 43:('BV1ds411s7YH.2',59,389,192),
 44:('BV1dM4y1u7HG',40,347,175),
 120:('BV1tS411w7NY',154,478,341),
 121:('BV1tS411w7NY',106,436,266),
 122:('BV1tS411w7NY',137,304,101),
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
 if 19<=n<=22:
  import echo
  fit=echo.release(n,field,ts)
 if 33<=n<=36:
  import hunger
  fit=hunger.heal(n,field)
 if 41<=n<=44:
  import eater
  fit=eater.eater(n,field)
 obj=dict(times=ts.tolist(),video=video,part=part,fit=fit,cover=cover/30)
 (folder/f'{n}.json').write_text(json.dumps(obj))
 print(n,round(ts[0],3),part,count,len(fit),flush=True)

if __name__=='__main__':
 folder=Path(sys.argv[1])
 for no in sys.argv[2:]:calibrate(folder,int(no))

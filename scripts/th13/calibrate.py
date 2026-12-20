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
 45:('BV1us411P7sY.54',130,381,184),
 46:('BV1ds411s7YH.2',165,562,184),
 47:('BV1dM4y1u7HG',108,637,183),
 48:('BV1cs411E7HX.3',53,361,204),
 49:('BV1us411P7sY.54',102,302,242),
 50:('BV1ds411s7YH.2',96,487,234),
 51:('BV1R7411o78H',127,468,173),
 52:('BV1cs411E7HX.3',88,475,153),
 53:('BV1us411P7sY.54',89,330,148),
 54:('BV1ds411s7YH.2',179,183,147),
 55:('BV1R7411o78H',107,178,151),
 56:('BV1cs411E7HX.3',59,425,160),
 57:('BV1us411P7sY.54',116,351,172),
 58:('BV1ds411s7YH.2',293,423,157),
 59:('BV1dM4y1u7HG',68,425,173),
 60:('BV1us411P7sY.55',49,365,133),
 61:('BV1ds411s7YH.2',55,424,151),
 62:('BV1dM4y1u7HG',132,418,168),
 63:('BV1cs411E7HX.3',132,360,182),
 64:('BV1us411P7sY.56',69,301,185),
 65:('BV1ds411s7YH.2',156,362,190),
 66:('BV1dM4y1u7HG',103,360,187),
 67:('BV1cs411E7HX.3',74,384,172),
 68:('BV1us411P7sY.56',90,342,174),
 69:('BV1ds411s7YH.2',112,411,179),
 70:('BV1dM4y1u7HG',57,274,178),
 71:('BV1cs411E7HX.3',138,360,124),
 72:('BV1us411P7sY.56',129,300,101),
 73:('BV1ds411s7YH.2',150,362,117),
 74:('BV1dM4y1u7HG',34,316,126),
 75:('BV1cs411E7HX.3',90,750,441),
 76:('BV1us411P7sY.56',88,628,401),
 77:('BV1ds411s7YH.2',130,740,457),
 78:('BV1dM4y1u7HG',138,798,463),
 120:('BV1tS411w7NY',154,478,341),
 121:('BV1tS411w7NY',106,436,266),
 122:('BV1tS411w7NY',137,304,101),
 123:('BV1tS411w7NY',93,173,115),
 124:('BV1tS411w7NY',144,415,161),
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
 if 19<=n<=22:
  import echo
  fit=echo.release(n,field,ts)
 if 33<=n<=36:
  import hunger
  fit=hunger.heal(n,field)
 if 41<=n<=44:
  import eater
  fit=eater.eater(n,field)
 if 48<=n<=51:
  import duet
  fit=duet.duet(n,field)
 if 56<=n<=59 or n==123:
  import tao
  fit=tao.calibrate(n,field)
 if 60<=n<=62 or n==124:
  import thunder
  fit=thunder.calibrate(n,field)
 if 63<=n<=66:
  import ship
  fit=ship.calibrate(n,field)
 if 67<=n<=70:
  import plates
  fit=plates.calibrate(n,field)
 if 71<=n<=74:
  import flames
  fit=flames.calibrate(n,field)
 if 75<=n<=78 or n==125:
  import banquet
  fit=banquet.calibrate(n,field)
 obj=dict(times=ts.tolist(),video=video,part=part,fit=fit,cover=cover/30)
 (folder/f'{n}.json').write_text(json.dumps(obj))
 print(n,round(ts[0],3),part,count,len(fit),flush=True)

if __name__=='__main__':
 folder=Path(sys.argv[1])
 for no in sys.argv[2:]:calibrate(folder,int(no))

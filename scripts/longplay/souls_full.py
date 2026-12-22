"""Fit every descent in overlapping windows. Birth times use 1/16 tick."""
import sys, json
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'th13'))
from souls import falling,pursuit
root=Path(sys.argv[1])
sheet=json.loads((Path(__file__).parent/'spans.json').read_text(encoding='utf-8-sig'))
for n in range(103,107):
    tag='13-'+str(n)
    ims=np.load(root/f'field{tag}.npy',mmap_mode='r')[slice(*sheet[tag]['cut'])]
    data=[]
    for start in range(0,len(ims)-12,166):
        try:
            v,k,lut,x,t,y,tail=falling(n,ims[start:start+334],True)
        except ValueError as e:
            print(tag,start,e);continue
        for i,(u,h,stop)in enumerate(zip(x,t,y)):
            if h<(-10 if not start else 0) or h>=166*k:continue
            birth=start*k+h
            if any(abs(r[1]/128-u)<4 and abs(r[0]/16-12-birth)<4 for r in data[-90:]):continue
            angle=0;speed=.019;hold=38
            if stop>219:stop=265
            else:
                score,a,delay,q=pursuit(k,lut,u,h,stop,v)
                if score>7 and 31<delay<46 and .015<q<.023:
                    speed,angle,hold=q,a,delay
                else:angle=np.angle(96-u+1j*(178-stop),deg=True)
            data.append([round(16*(birth+12)),int(u*128),int(stop*128),round((angle%360)*128),int(hold*256),round(speed*1e6)])
    print(tag,len(data),data[-1],flush=True)
    np.array(data,dtype='<u2').tofile(root/f'{tag}.aux')

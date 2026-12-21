"""Local inputs: fieldN.npy (BGR, 192 x 224), tsN.npy (seconds in source).
Only timing, geometric parameters and the suggested path go into the build.
"""
import json,sys
from pathlib import Path
import numpy as np
base=Path(__file__).resolve().parents[1]
sys.path.extend(str(base/p)for p in ('th13','th11','th08'))
from measure import peaks
from windows import windows
from finale import pristine,pristineXY
from lady import lady,noteXY
from rockets import exhaustXY,jets
from sides import stickXY,sticks
from surge import sparkXY,surge
from land import landXY,percussion
from roll import rollXY,triplet
from drums import marked,haunt
from drums import drumXY,falling
from duet import duetXY,duet
from seven import sevenXY,seven
from walls import wallXY,walls
from hammer import hugeXY,hammer
from blades import swordXY,sabres
from growth import globes,enlarge
from footpath import peas,footpath
from hierarchy import redChain,whorls
from bow import pointers,archery
from mirror import terrain,overturn
from mirror import flameXY,reflection
from needles import points,reversals
from waltz import scoreNotes,requiem
from echoes import gold,echoesOf
from koto import strings,koto
from staff import glyphs,staff
from shades import ghostHits,spirits
from bells import melody,voices
from pounce import groups,pounce
from howl import howl
from stars import markers,stars
from fangs import directions,teeth
from night import traces,knight
from many import picks,multiples
from flying import pieces,flying,redlight,chase
from blizzard import frost
from scales import scales,slap
from ripple import soundings,ripple

def sample(folder,n):
 video,part,start,count,cover=windows[n]
 a=np.load(folder/('field%d.npy'%n),mmap_mode='r')
 ts=np.load(folder/('ts%d.npy'%n))
 i=int(np.argmin(abs(ts-start)))
 assert abs(ts[i]-start)<.002 and len(a)==len(ts) and len(a)>=i+count
 return a[i:i+count],ts[i:i+count]

def detect(n,im,i):
 if n<=2:return frost(im)
 if n<=6:return scales(im)
 if n<=10:return ripple(n,im)
 if n<=14:return pieces(im)
 if n<=18:return redlight(im)
 if n<=22:return picks(im)
 if n<=26:return traces(im)
 if n<=28:return directions(im)
 if n<=32:return markers(im)
 if n<=36:return markers(im)
 if n<=40:return groups(im)
 if n<=44:return melody(im)
 if n<=48:return ghostHits(im)
 if n<=52:return glyphs(im)
 if n<=56:return strings(im)
 if n<=60:return gold(im)
 if n<=64:return scoreNotes(n,im)
 if n<=68:return points(im)
 if n<=72:return flameXY(im)
 if n<=76:return terrain(im)
 if n<=80:return pointers(im)
 if n<=84:return redChain(n,im,i)
 if n<=88:return peas(im)
 if n<=92:return globes(im)
 if n<=96:return swordXY(im)
 if n<=100:return hugeXY(im)
 if n<=104:return wallXY(im)
 if n<=108:return sevenXY(im)
 if n<=110:return duetXY(n,im)
 if n<=111:return drumXY(im)
 if n<=112:return marked(im)
 if n<=113:return rollXY(im)
 if n<=114:return landXY(im)
 if n<=115 or n==118:return sparkXY(im)
 if n<=116:return stickXY(im)
 if n<=117:return exhaustXY(im)
 if n<=119:return noteXY(im)
 if n<=120:return pristineXY(im)
 raise ValueError(n)

def fit(n,images,t,folder=None):
 if n<=2:return []
 if n<=6:return slap(n,images,t)
 if n<=10:return soundings(n,images,t)
 if n<=14:return flying(n,images,t)
 if n<=18:return chase(n)
 if n<=22:return multiples(n,images,t)
 if n<=26:return knight(n,images,t)
 if n<=28:return teeth(n,images,t)
 if n<=32:return stars(n,images,t)
 if n<=36:return howl(n,images,t)
 if n<=40:return pounce(n,images,t)
 if n<=44:return voices(n,images,t)
 if n<=48:return spirits(n,images,t)
 if n<=52:return staff(n,images,t)
 if n<=56:return koto(n,images,t)
 if n<=60:return echoesOf(n,images,t)
 if n<=64:return requiem(n,images,t)
 if n<=68:return reversals(n,images,t)
 if n<=72:return reflection(n,images,t)
 if n<=76:return overturn(n,images,t)
 if n<=80:return archery(n,images,t)
 if n<=84:return whorls(n,images,t)
 if n<=88:return footpath(n,images,t)
 if n<=92:return enlarge(n,images,t)
 if n<=96:return sabres(n,images,t)
 if n<=100:return hammer(n,images,t)
 if n<=104:return walls(n,images,t)
 if n<=108:return seven(n,images,t)
 if n<=110:return duet(n,images,t)
 if n<=111:return falling(images,t)
 if n<=112:return haunt(images,t)
 if n<=113:return triplet(images,t)
 if n<=114:return percussion(images,t)
 if n<=115 or n==118:return surge(n,images,t)
 if n<=116:return sticks(images,t)
 if n<=117:return jets(images,t)
 if n<=119:return lady(images,t)
 if n<=120:return pristine(folder)
 raise ValueError(n)

if __name__=='__main__':
 folder=Path(sys.argv[1])
 for n in map(int,sys.argv[2:]):
  a,t=sample(folder,n)
  video,part,_,_,cover=windows[n]
  coefficients=list(map(int,fit(n,a,(t-t[0])*30,folder)))
  data=dict(times=t.tolist(),video=video,part=part,cover=cover/30,fit=coefficients)
  print(n,len(t),len(coefficients),flush=True)
  (folder/(str(n)+'.json')).write_text(json.dumps(data))

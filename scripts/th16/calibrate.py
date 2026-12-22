"""Local inputs: fieldN.npy (BGR, 192 x 224), tsN.npy (seconds in source).
Only timing, geometric parameters and the suggested path go into the build.
"""
import json,sys
from pathlib import Path
import numpy as np
base=Path(__file__).resolve().parents[1]
sys.path.extend(str(base/p)for p in ('th14','th13','th11','th08'))
from measure import peaks
from windows import windows
from larva import pattern,study
from shower import rainXY,wet
from grind import grindXY,hone
from cleaver import glint,knives
from spring import blooms,petals
from walk import dogXY,fido
from pinwheel import laserXY,wheels
from breath import twins,mirror
from bodhi import yellow,scrolls
from golem import orbs,follow
from salvation import fireXY,flames
from fans import markers,seals
from tanabata import lights,sky
from behind import both,back
from concert import duet,concert
from halo import shine,halos
from summer import coal,furnace
from autumn import frost,harvest
from winter import snow,chill
from april import bloomXY,blossom
from breeze import cherryXY,winders
from crystals import crystalXY,crystals
from maple import mapleXY,mapleRows
from aurora import snowfield,iceRings
from cheers import rounds,cheers
from typhoon import paired,typhoon
from reverse import outside,reflection
from rear import crosses,volleys
from cocoon import jadeWall,cocoon
from flares import firepoints,flares
from theatre import spiral,theatre
from inward import crystalsIn,inward
from dipper import seven,dipper
from performer import artist,performer
from sarugaku import dance,sarugaku
from anarchy import anarchyXY,anarchy

def sample(folder,n):
 video,part,start,count,cover=windows[n]
 a=np.load(folder/('field%d.npy'%n),mmap_mode='r')
 ts=np.load(folder/('ts%d.npy'%n))
 i=int(np.argmin(abs(ts-start)))
 assert abs(ts[i]-start)<.002 and len(a)==len(ts) and len(a)>=i+count
 return a[i:i+count],ts[i:i+count]

def detect(n,im,i):
 if n<=8:return pattern(n,im)
 if n<=12:return rainXY(n,im)
 if n<=16:return grindXY(n,im)
 if n<=20:return glint(n,im)
 if n<=22:return blooms(n,im)
 if n<=26:return dogXY(n,im)
 if n<=30:return laserXY(n,im)
 if n<=34:return twins(n,im)
 if n<=38:return yellow(n,im)
 if n<=42:return orbs(n,im)
 if n<=46:return fireXY(n,im)
 if n<=54:return markers(n,im)
 if n<=58:return lights(n,im)
 if n<=66:return both(n,im)
 if n<=70:return duet(n,im)
 if n<=74:return shine(n,im)
 if n<=78:return coal(n,im)
 if n<=82:return frost(n,im)
 if n<=86:return snow(n,im)
 if n<=90:return bloomXY(n,im)
 if n<=94:return cherryXY(n,im)
 if n<=98:return crystalXY(n,im)
 if n<=102:return mapleXY(n,im)
 if n<=106:return snowfield(n,im)
 if n<=108:return rounds(n,im)
 if n<=109:return paired(n,im)
 if n<=110:return outside(n,im)
 if n<=111:return crosses(n,im)
 if n<=112:return jadeWall(n,im)
 if n<=113:return firepoints(n,im)
 if n<=114:return spiral(n,im)
 if n<=115:return crystalsIn(n,im)
 if n<=116:return seven(n,im)
 if n<=117:return artist(n,im)
 if n<=118:return dance(n,im)
 if n<=119:return anarchyXY(n,im)
 raise ValueError(n)

def fit(n,images,t,folder=None):
 if n<=8:return study(n,images,t)
 if n<=12:return wet(n,images,t)
 if n<=16:return hone(n,images,t)
 if n<=20:return knives(n,images,t)
 if n<=22:return petals(n,images,t)
 if n<=26:return fido(n,images,t)
 if n<=30:return wheels(n,images,t)
 if n<=34:return mirror(n,images,t)
 if n<=38:return scrolls(n,images,t)
 if n<=42:return follow(n,images,t)
 if n<=46:return flames(n,images,t)
 if n<=54:return seals(n,images,t)
 if n<=58:return sky(n,images,t)
 if n<=66:return back(n,images,t)
 if n<=70:return concert(n,images,t)
 if n<=74:return halos(n,images,t)
 if n<=78:return furnace(n,images,t)
 if n<=82:return harvest(n,images,t)
 if n<=86:return chill(n,images,t)
 if n<=90:return blossom(n,images,t)
 if n<=94:return winders(n,images,t)
 if n<=98:return crystals(n,images,t)
 if n<=102:return mapleRows(n,images,t)
 if n<=106:return iceRings(n,images,t)
 if n<=108:return cheers(n,images,t)
 if n<=109:return typhoon(n,images,t)
 if n<=110:return reflection(n,images,t)
 if n<=111:return volleys(n,images,t)
 if n<=112:return cocoon(n,images,t)
 if n<=113:return flares(n,images,t)
 if n<=114:return theatre(n,images,t)
 if n<=115:return inward(n,images,t)
 if n<=116:return dipper(n,images,t)
 if n<=117:return performer(n,images,t)
 if n<=118:return sarugaku(n,images,t)
 if n<=119:return anarchy(n,images,t)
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

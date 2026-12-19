"""Fit continuous flights from field measurements. All quantities are
in the half-resolution observation grid. Store velocities and control
points only. Reference images stay outside the project.
"""
from pathlib import Path
import sys
import json
import numpy as np
from measure import peaks,kind,read

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'th08'))
from braids import trace,join,smooth

def ballistic(n,tracks):
    # The rod drops move downwards. Detector grains fall under a common
    # acceleration after the ray reaches the edge. Pendulum needles have
    # near-unit speed and travel independently after release.
    shots=[]
    for a in tracks:
        if len(a)<15:continue
        t,x,y,k=np.asarray(a).T
        start=t[0];t-=start
        g=0 if n<3 or n>6 else .009
        u,cx=np.polyfit(t,x,1)
        v,cy=np.polyfit(t,y-g*t**2,1)
        err=np.mean((x-cx-u*t)**2+(y-cy-v*t-g*t*t)**2)**.5
        if err>1.54:continue
        if n<3:
            if abs(u)>.35 or not .82<v<3.95:continue
            back=(cy+8)/v
            if start-back<25:continue
        elif n<7:
            if not .03<abs(u)<1.19:continue
            back=(cx+1 if u>0 else cx-193)/u
            # The other two boundaries are possible sources as well.
            if v>0 and v*v>4*g*cy:back=min(back,(v-np.sqrt(v*v-4*g*cy))/(2*g))
            if v<0:back=min(back,(v+np.sqrt(v*v+4*g*(224-cy)))/(2*g))
            if back>80 or back<0 or start-back<12 or not .63<np.hypot(u,v-2*g*back)<1.36:continue
        else:
            if not .88<np.hypot(u,v)<1.12:continue
            back=min(12,max(4,start-10))
            if n==9:continue
        launch=start-back
        x0=cx-back*u;y0=cy-back*v+g*back*back;v0=v-2*g*back
        if not -12<x0<204 or not -14<y0<238 or launch<0:continue
        if any(abs(a-launch)<32 and abs(u-p)<.06 and abs(v0-q)<.18 and
            np.hypot(x0-r-p*(launch-a),y0-s-q*(launch-a)-g*(launch-a)**2)<2.25
            for a,r,s,p,q in shots[-80:]):continue
        shots.append((launch,x0,y0,u,v0))
    out=[]
    for t,x,y,u,v in sorted(shots):
        out.extend([round(t*16),round((x+32)*128),round((y+32)*128),round((u+6)*4096),round((v+6)*4096)])
    return out

def calibrate(folder,n):
    meta=folder/(str(n)+'.json')
    info=json.loads(meta.read_text())
    imgs=read(folder,n)
    obs=[peaks(n,img)for img in imgs]
    tracks=join(trace(n,obs,kind))
    if n<=10:
        fit=ballistic(n,tracks)
        print(n,len(fit)//5,flush=True)
    else:
        raise ValueError(n)
    info['fit']=fit
    meta.write_text(json.dumps(info))

if __name__=='__main__':
    for n in map(int,sys.argv[2:]):calibrate(Path(sys.argv[1]),n)

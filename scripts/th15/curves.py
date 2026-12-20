"""Spline controls for independent projectiles with changing acceleration."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'th08'))
from braids import trace,join,smooth

def paths(obs):
 return join(trace(0,[np.pad(p[:,:2],((0,0),(0,7))) for p in obs],lambda n,t,p:0))

def pack(row,kind,lead=6,tail=9,spacing=8,weight=150):
 t,x,y,_=row[0]
 end=row[-1][0]
 p=smooth(row,weight)
 a=(p[6]-p[0])/6
 b=(p[-1]-p[-7])/6
 first=t-lead
 frames=np.arange(first,end+tail+spacing,spacing)
 z=(frames-t).clip(0,len(p)-1)
 q=p[z]+np.minimum(frames-t,0)[:,None]*a+np.maximum(frames-end,0)[:,None]*b
 return [kind,first+128,end+tail-first,spacing,len(frames),*np.rint(q*64+8192).astype(int).ravel().tolist()]

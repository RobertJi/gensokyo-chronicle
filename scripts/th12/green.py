"""Per-frame overlap test for a pair of rotating laser axes.
Use the better of both time-shifted
alternatives as a check against coincidental intersections.
"""
from pathlib import Path
import sys
import json
import numpy as np
from measure import read

def assess(folder,n):
    model=json.loads((folder/('model%d.json'%n)).read_text())
    votes=np.zeros(3)
    total=0
    for f,img in enumerate(read(folder,n)):
        b,g,r=img.astype('f').transpose(2,0,1)
        y,x=np.nonzero((g>148)&(g-r>41)&(g-b>28))
        if len(x)<160:continue
        total+=len(x)
        for i,shift in enumerate((0,-21,21)):
            close=np.zeros(len(x),bool)
            for kind,px,py,u,v,alpha in model[(f+shift)%len(model)]:
                if kind!=152 or alpha<.2:continue
                # Measure core and halo in a strip of half-width 10.
                close|=abs((x-px)*v-(y-py)*u)<10*np.hypot(u,v)
            votes[i]+=close.sum()
    return (votes[0]/total,max(votes[1:])/total)

if __name__=='__main__':
    for n in range(70,74):
        print(n,*(round(x,4)for x in assess(Path(sys.argv[1]),n)))

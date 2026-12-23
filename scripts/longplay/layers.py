"""Fit the bright capsule crossings."""
import cv2 as cv
import numpy as np
from pathlib import Path
import sys,json
cv.setNumThreads(1)
root=Path(sys.argv[1])
sheet=json.loads((Path(__file__).parent/'spans.json').read_text(encoding='utf-8-sig'))

def fields(k):
    ims=np.load(root/f'field{k}.npy',mmap_mode='r')[slice(*sheet[k]['cut'])]
    ts=np.fromfile(root/f'{k}.pts',dtype='i4')/1000
    return ims,ts

def capsules():
    key='12-112'
    frames,ts=fields(key)
    rows=[]
    for im,t in zip(frames,ts):
        if t<3 or t>42:continue
        b,g,r=cv.split(im)
        mask=cv.morphologyEx((cv.min(g,cv.min(r,b))>238).astype('B'),cv.MORPH_OPEN,cv.getStructuringElement(cv.MORPH_ELLIPSE,(13,13)))
        count,labels,stats,centers=cv.connectedComponentsWithStats(mask)
        for (x,y,w,h,area),(cx,cy)in zip(stats[1:],centers[1:]):
            if area<700:continue
            if t<22 and 25<w<43 and 57<h<95:rows.append([t,cx,cy,1])
            if t>=22 and 25<h<43 and 57<w<95:rows.append([t,cy,cx,0])
    out=[]
    rows=np.array(rows)
    for up in (0,1):
        group=rows[rows[:,3]==up]
        while len(group):
            t,u,z,_=group[0]
            use=(abs(group[:,1]-u)<7)&(group[:,0]-t<1.7)
            match=group[use]
            group=group[~use]
            if len(match)<4:continue
            v,b=np.polyfit(match[:,0],match[:,2],1)
            if abs(v)<50:continue
            out.extend([round((112-b)/v*1000),round(np.median(match[:,1])*100),round(100*(v+300)),up])
    print('capsules',len(out)//4)
    np.array(out,dtype='<u2').tofile(root/f'{key}.aux')
if __name__=='__main__':
    capsules()

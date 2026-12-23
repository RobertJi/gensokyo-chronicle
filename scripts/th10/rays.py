"""Separate fixed harvest rays from the grains released at their tips."""
import numpy as np
import cv2 as cv

def sunlight(p,n):
    # Scan all signed offsets in a disk around the ring of emitters.
    angle=np.arange(720)*np.pi/360
    a=angle[None,:,None]
    r=np.arange(26,164,2)[None,None,:]
    d=np.arange(-34,35)[:,None,None]
    x=(95.5+r*np.cos(a)-d*np.sin(a)).astype('f').reshape(720,-1)
    y=(63.5+r*np.sin(a)+d*np.cos(a)).astype('f').reshape(720,-1)
    def radon(image):
        return cv.remap(image,x,y,1).reshape(len(d),len(angle),-1)
    mask=radon(np.ones((224,192),'f'))
    result=[]
    period=95 if n==9 else 90
    for j in range(97 if n==9 else 99,len(p),period):
        z=p[j+6:j+32:2]
        if not len(z):continue
        w=np.median(z.min(-1).astype('f'),axis=0)
        response=radon(np.clip((w-147)/90,0,1))
        energy=response.sum(2)/(mask.sum(2)+3)
        # Suppress the broad glow of the emitter and isolated intersections.
        base=cv.blur(np.pad(energy,((0,0),(12,12)),mode='wrap'),(17,9))[:,12:-12]
        score=energy-.86*base
        u,v=np.where((score==cv.dilate(score,np.ones((7,9),np.uint8)))&(score>.221)&(energy>.49))
        chosen=[]
        for i,k in sorted(zip(u,v),key=lambda q:-score[q]):
            offset=int(i-34)
            if any(abs(off-offset)<7 and min(abs(m-k),720-abs(m-k))<11 for off,m in chosen):continue
            chosen.append((offset,k))
            result.append([j,round(float(angle[k])*1000),offset])
    return result

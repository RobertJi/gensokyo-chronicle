"""Numerical observations for TH08 No.222 (P81). No video or sprites are exported."""
import cv2 as cv
import numpy as np

def ring_filter():
    y,x=np.mgrid[-8:9,-8:9]
    radius=np.hypot(x,y)
    def band(r,w):
        a=np.exp(-.5*((radius-r)/w)**2)
        return a/a.sum()
    return (band(5.35,.95)-.8*band(0,1.93)-.2*band(8.2,.9)).astype('float32')

ring=ring_filter()
disk=cv.getStructuringElement(cv.MORPH_ELLIPSE,(9,9))
small=cv.getStructuringElement(cv.MORPH_ELLIPSE,(7,7))
def locate(image,seconds):
    # The transition from pointed white scales to hollow, rotating charms
    # occurs at the sixth volley. Sample before downscaling the playfield.
    a=cv.resize(image[16:464,43:465],(384,448),interpolation=cv.INTER_AREA)
    # Ignore the four local dimming effects. Use a percentile so the
    # bright foreground flash does not determine the background exposure.
    if any(lo<seconds<hi for lo,hi in ((25.7,28.5),(37.2,40.5),(44.3,46.8),(87,90.5))):
        level=np.percentile(a[::3,::3].max(axis=2),85)
        a=cv.convertScaleAbs(a,alpha=np.clip(244/level,1,3.72))
    b,g,r=cv.split(a.astype('float32'))
    B,G,R=(cv.blur(q,(11,11)) for q in (b,g,r))
    charms=seconds>=77.0
    if charms:
        # Track the dark centre, not the bright corners which rotate around it.
        contrast=cv.filter2D(g,cv.CV_32F,ring)
        score=cv.GaussianBlur(contrast,(5,5),.86)
        red=R-B>22
        ok=((red&(R>166)&(R-G>36))|((B>154)&(B-G>34)&(seconds<121.1)))
        mask=ok&(score>15)&(score==cv.dilate(score,disk))
        kinds=np.where(red,55,np.where(R>G+14,57,50))
    else:
        white=np.minimum(g,np.minimum(b,r))
        p=cv.GaussianBlur(white,(5,5),1.05)
        contrast=p-cv.GaussianBlur(white,(17,17),3.9)
        score=cv.GaussianBlur(.3*contrast+.7*p,(7,7),1.48)
        ok=(B>171)&(((B-R>46)&(G>100))|((B-G>49)&(R>164)&(R-G>13)))
        mask=ok&(contrast>16)&(p>128)&(score==cv.dilate(score,small))
        kinds=np.where(B-R>B-G-18,40,46)
    if not charms:
        # The animated crest has bright edges inside the rings, and the
        # timer has the same pink as the scales. Both lack a sharp core.
        y,x=np.indices(mask.shape, sparse=True)
        r2=(x-192)**2+(y-224)**2
        mask&=((contrast>24)&(p>148))|(B-G>89)|((B-R>62)&(G>116))
        mask&=(r2>=82**2)|((contrast>45)&(p>163))
        if seconds<5.22:mask[:]=False
        if seconds<10.7 or 19.4<seconds<28.8 or 33.7<seconds<39.6 or 47.5<seconds<54.1 or 62.8<seconds<72.2:
            mask&=r2>74**2
    mask[:18]=False
    mask[:,[0,-1]]=False
    mask[443:]=False
    mask[420:,:95]=False
    mask[420:,265:]=False
    y,x=np.where(mask)
    def offset(u,v):
        return np.clip(.5*(u-v)/(u+v-2*score[y,x]-1e-6),-.5,.5)
    cx=(x+.5+offset(score[y,x-1],score[y,x+1]))/2
    cy=(y+.5+offset(score[y-1,x],score[y+1,x]))/2
    return np.column_stack((cx,cy,B[y,x],G[y,x],R[y,x],np.maximum.reduce([R,G,B])[y,x],kinds[y,x],0*x,contrast[y,x])).astype('<f4')

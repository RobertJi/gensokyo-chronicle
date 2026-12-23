"""The square seals have a dark centre, unlike the other projectiles."""
import numpy as np
import cv2 as cv
from shrine import images
from tracks import braids,pack
def detect(f):
    b,g,r=cv.split(f.astype('f'))
    v=np.minimum(np.minimum(b,g),r)
    inner=cv.GaussianBlur(v,(3,3),.68)
    rim=cv.blur(v,(7,7))
    diff=rim-inner
    y,x=np.where((diff==cv.dilate(diff,np.ones((5,5),np.uint8)))&(diff>24)&(rim>106))
    m=(y>22)&(y<220)&(x>1)&(x<190)&(np.hypot(x-96,y-80)>46)
    x=x[m];y=y[m]
    B,G,R=cv.blur(f,(5,5))[y,x].astype('f').T
    c=np.where(B>G+12,np.where(R>G+19,4,1),np.where(R>G+9,0,np.where(B>R+15,2,3)))
    return np.c_[x,y,B,G,R,diff[y,x],rim[y,x],40+c,rim[y,x]]
def seals(p,n):
    obs=[detect(f) for f in p]
    pieces=braids.join([tr for tr in braids.trace(222,obs,lambda n,i,p:int(p[7]))if len(tr)>=9])
    rec=[]
    for tr in pieces:
        if len(tr)<12:continue
        t,x,y,k=tr[0]
        if t<118 or np.hypot(tr[-1][1]-96,tr[-1][2]-80)<np.hypot(x-96,y-80)+9:continue
        row=pack(tr,k,n)
        if row:rec.append(row)
    return rec

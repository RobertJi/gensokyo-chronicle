"""Colour and connected-component observations for transformed shots."""
import numpy as np
import cv2 as cv
from measure import peaks
def beast(im,k,raw=False):
 b,g,r=im.astype('f').transpose(2,0,1)
 m=[(b-r>23)&(b>125)&(b-g>8)&(g>61),(g-r>35)&(g>121)&(g-b>8),(r-g>49)&(b>56)&(g>51)&(r>160)&(b>g-24),(np.minimum(b,g)-r>32)&(b>115)&(g>113)][k]
 m[:11]=0
 if raw:return m
 count,label,a,p=cv.connectedComponentsWithStats(cv.dilate(m.astype('uint8'),np.ones((3,3),'uint8')))
 x,y,w,h,n=a.T
 sel=(n>16)&(n<335)&(w<24)&(h<23)
 return np.c_[p+.5,w,h,n][sel]

def grain(im):
 x,y,b,g,r,m,w,_,d=peaks(0,im).T
 k=(g>b+4)&(r>b+5)&(w>162)&(d>65)&(m>182)
 return np.c_[x[k],y[k]]

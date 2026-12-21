from measure import peaks
import numpy as np

def frost(im):
 p=peaks(1,im)
 x,y,b,g,r,v,w,z,d=p.T
 cold=(b>r+22)&(v>152)&(d>45)&(w>145)&(g<b-25)
 blue=(g>193)&(b>192)&(g>r+19)&(w>145)&(v>173)&(abs(b-g)<29)
 return p[(cold|blue)&(y<218)&(y>13),:2]

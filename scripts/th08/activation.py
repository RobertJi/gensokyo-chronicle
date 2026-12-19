"""Measure the single activation windows in BV1bA411N7YE (original PTS)."""
import sys
from pathlib import Path
import json
import av
import cv2 as cv

starts=[118.6,123.7,129.45,136.42,142.69,149.38,157.52,164.49,170.78,178.14,185.59,192.52,199.57,205.35,209.76,216.55]
ends=[121.6,127.5,134.0,140.4,146.9,154.8,161.6,168.3,174.8,182.0,189.8,197.3,202.6,207.9,213.4,220.6]
out=[[] for _ in starts]
with av.open(sys.argv[1]) as source:
    for frame in source.decode(video=0):
        t=frame.time
        if t>=ends[-1]:break
        for k,(a,b) in enumerate(zip(starts,ends)):
            if a<=t<b:
                field=frame.to_ndarray(format='bgr24')[69:393,138:522]
                # Exclude titles at both edges. The white flash is an effect
                # envelope only; the individual paths are original diagrams.
                lum=cv.cvtColor(field,cv.COLOR_BGR2GRAY)
                out[k].append([round(t*1000),round(255*(lum>187).mean())])
                break
assert all(len(row)>(b-a)*29 for row,a,b in zip(out,starts,ends))
output=Path(__file__).resolve().parents[2]/'src/lib/th08/activation.json'
output.write_text(json.dumps(out,separators=(',',':'))+'\n',encoding='utf8')

"""Exercise the real player. With --frames DIR, compare selected instants
to the local numerical calibration frames without putting media on the site.
"""
import argparse
import base64
import hashlib
import re

def base(c):
    return re.sub(r"[ 　]+-[^-「」]+-(?=」)", "", c["ja"])
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

repo=Path(__file__).resolve().parents[2]
index=json.loads((repo/'src/lib/th16/index.json').read_text())
cards=json.loads((repo/'src/data/cards/th16.json').read_text('utf8'))
cli=argparse.ArgumentParser()
cli.add_argument('--site',default='http://127.0.0.1:4321')
cli.add_argument('--frames',type=Path)
cli.add_argument('--replay',action='store_true')
cli.add_argument('--sample',default='.5')
cli.add_argument('--width',type=int,default=126)
cli.add_argument('numbers',nargs='*',type=int)
args=cli.parse_args()
targets=args.numbers or list(map(int,index))
url=args.site+'/th16/spellcards/?demos=1'
check=r"""async ({id,rank,no,meta,samples,replay,referenceMs})=>{
 const d=document.querySelector('#ice-player'),find=s=>d.querySelector(s);
 const wait=async fn=>{
   const start=performance.now();
   while(!fn()){
     if(performance.now()-start>90000)throw Error(no+' timeout '+fn);
     await new Promise(r=>setTimeout(r,25));
   }
 };
 const b=document.querySelector('[data-preview="th16-'+id+'"]');
 if(!b)throw Error('Missing poster '+no);
 await wait(()=>!b.hidden);
 b.click();
 await wait(()=>d.open);
 const level=()=>find('.levels button[aria-pressed=true]:not([hidden])').firstChild.textContent.trim();
 if(level()!==rank){
   Array.from(d.querySelectorAll('.levels button:not([hidden])')).find(e=>e.firstChild.textContent.trim()===rank).click();
   await wait(()=>level()===rank);
 }
 const seek=find('input[type=range]'),canvas=find('canvas'),label=find('.references span');
 const move=f=>{seek.value=f;seek.dispatchEvent(new Event('input',{bubbles:true}))};
 move(0);
 const link=new URL(d.querySelectorAll('.references a')[1].href);
 if(!link.pathname.includes(meta[0])||Number(link.searchParams.get('p'))!==meta[1]||
   Number(link.searchParams.get('t'))!==Math.floor(meta[2]))throw Error('source '+no+' '+link);
 if(seek.max!=='1800'||Math.abs(canvas.width/canvas.height-6/7)>.004)throw Error('field '+no);
 if(!find('#ice-note').textContent.trim())throw Error('note '+no);
 find('.step').click();
 if(Number(seek.value)!==2)throw Error('step '+no+' '+seek.value);
 find('.modes button:nth-child(2)').click();
 if(!find('.modes button:nth-child(2)[aria-pressed=true]'))throw Error('observe '+no);
 if(replay)find('.modes button:first-child').click();
 const visible=[];
 for(const f of samples){
   move(f);
   const a=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
   let face=0;
   for(let i=0;i<a.length;i+=4)if(a[i]===255&&a[i+1]===225&&a[i+2]===191&&a[i+3]===255)face++;
   if(f<1650&&face<7)throw Error('Figure '+no);
   visible.push(canvas.toDataURL().split(',')[1]);
 }
 find('.modes button:first-child').click();move(1644);
 if(!find('.modes button:first-child[aria-pressed=true]'))throw Error('replay '+no);
 if(!label.textContent.includes(referenceMs>27400?'原片约':'延伸模拟'))throw Error('extension '+no+' '+label.textContent);
 if(no===118){
   const ctx=canvas.getContext('2d'),write=ctx.fillText,text=[];
   ctx.fillText=function(...args){text.push(args[0]);return write.apply(this,args)};
   try{move(1710)}finally{delete ctx.fillText}
   if(label.textContent!=='节选结束'||!text.includes('耐久节选结束')||text.some(s=>s.includes('收取')))
     throw Error('survival '+no+' '+label.textContent+' '+text);
 }else move(1710);
 const closed=new Promise(r=>d.addEventListener('close',r,{once:true}));
 find('.close').click();await closed;
 return visible;
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1230,'height':804},reduced_motion='reduce')
    errors=[]
    received={}
    page.on('response',lambda r:received.update({r.url:r}) if '/danmaku/th16/' in r.url else None)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(args.site) else None)
    page.goto(url,wait_until='domcontentloaded',timeout=180000)
    rows=[]
    for n in targets:
        card=cards[n-1]
        group=next(c['no'] for c in cards if base(c)==base(card) and c['stage']==card['stage'])
        meta=index[str(n)]
        source=args.site+'/danmaku/th16/'+str(n)+'.bin?v='+meta[3]
        times=[223]
        if args.frames:
            import numpy as np
            import cv2 as cv
            a=np.load(args.frames/('field%d.npy'%n),mmap_mode='r')
            ts=np.load(args.frames/('ts%d.npy'%n))
            start=np.argmin(abs(ts-meta[2]))
            length=int.from_bytes((repo/('public/danmaku/th16/%d.bin'%n)).read_bytes()[6:8],'little')
            # A fraction samples the reference window. For shortened
            # multi-phase cards, source-frame@diagram-frame compares a
            # particular layer after its entrance has been moved forward.
            which=[];times=[]
            for token in args.sample.split(','):
                if '@' in token:
                    frame,age=map(int,token.split('@'))
                    which.append(frame)
                    times.append(2*age)
                else:
                    frame=start+round(float(token)*(length-1))
                    which.append(frame)
                    times.append(round((ts[frame]-ts[start])*60))
        raw=(repo/('public/danmaku/th16/%d.bin'%n)).read_bytes()
        end=8+4*int.from_bytes(raw[4:6],'little')+2*int.from_bytes(raw[6:8],'little')
        duration=2*int.from_bytes(raw[end-2:end],'little')-int.from_bytes(raw[end-4:end-2],'little')
        images=page.evaluate(check,dict(id=group,rank=card['lv'][0],no=n,meta=meta,samples=times,replay=args.replay,referenceMs=duration))
        assert source in received and hashlib.sha256(received[source].body()).hexdigest()[:12]==meta[3],n
        if args.frames:
            def small(im):
                return cv.resize(im,(args.width,round(args.width*7/6)),interpolation=cv.INTER_AREA)
            row=[]
            for i,data in zip(which,images):
                real=small(a[i])
                cv.putText(real,'%d/%d'%(n,i),(0,12),0,.34,(0,233,255),1)
                row.extend([real,small(cv.imdecode(np.frombuffer(base64.b64decode(data),np.uint8),1))])
            rows.append(np.hstack(row))
    if rows:cv.imwrite(str(args.frames/'review.png'),np.vstack(rows))
    if not args.frames:
        page.set_viewport_size({'width':390,'height':844})
        links=0
        for n in (1,2,4,7,9,16,20,21,24,31,35,40,43,49,53,58,63,70,71,75,81,90,91,96,102,104,107,109,113,118,119):
            if n not in targets:continue
            card=cards[n-1]
            ranks=[c for c in cards if base(c)==base(card) and c['stage']==card['stage']]
            initial=next((c for c in ranks if 'Normal' in c['lv']),ranks[0])
            rank=card['lv'][0]
            suffix='' if initial==card else '-'+rank.lower()
            page.goto(url+'#th16-'+str(ranks[0]['no'])+suffix,wait_until='domcontentloaded')
            dialog=page.locator('#ice-player[open]')
            try:
                dialog.wait_for(timeout=10000)
            except Exception as e:
                raise RuntimeError((n,page.url,errors[:3])) from e
            active=dialog.locator('.levels button[aria-pressed=true]:visible')
            assert active.inner_text().replace(' ','').startswith(rank),n
            box=dialog.locator('canvas').bounding_box()
            assert abs(box['width']/box['height']-6/7)<.01 and box['width']<=390,n
            dialog.evaluate("""d=>new Promise(resolve=>{
                d.addEventListener('close',()=>resolve(true),{once:true});
                d.querySelector('.close').click();
            })""")
            links+=1
        print('Verified',links,'mobile links, ranks and aspect ratios')
    assert not errors,errors[:3]
    print('Verified',len(targets),'ranks, source links, binary digests, both modes, stepping, figures and field aspect')
    browser.close()

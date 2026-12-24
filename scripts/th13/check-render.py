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
index=json.loads((repo/'src/lib/th13/index.json').read_text())
ruled=json.loads((repo/'src/lib/th13/rule/index.json').read_text())
cards=json.loads((repo/'src/data/cards/th13.json').read_text('utf8'))
cli=argparse.ArgumentParser()
cli.add_argument('--site',default='http://127.0.0.1:4321')
cli.add_argument('--frames',type=Path)
cli.add_argument('--sample',default='.5')
cli.add_argument('--width',type=int,default=126)
cli.add_argument('numbers',nargs='*',type=int)
args=cli.parse_args()
targets=args.numbers or sorted(map(int,[*index,*ruled]))
url=args.site+'/th13/spellcards/?demos=1'
full_index=json.loads((repo/'src/lib/longplay/index.json').read_text('utf8'))
check=r"""async ({id,rank,no,meta,full,ruled,samples})=>{
 const d=document.querySelector('#ice-player'),find=s=>d.querySelector(s);
 const wait=async fn=>{
   const start=performance.now();
   while(!fn()){
     if(performance.now()-start>30000)throw Error(no+' timeout '+fn);
     await new Promise(r=>setTimeout(r,25));
   }
 };
 const b=document.querySelector('[data-preview="th13-'+id+'"]');
 if(!b)throw Error('Missing poster '+no);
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
 if(Number(seek.max)!==(full?Math.ceil(full[5]+2.2)*60:1800)||Math.abs(canvas.width/canvas.height-6/7)>.004)throw Error('field '+no);
 if(find('#ice-note, .modes')||d.hasAttribute('aria-describedby'))throw Error('obsolete demo controls '+no);
 find('.step').click();
 if(Number(seek.value)!==2)throw Error('step '+no+' '+seek.value);
 if(no===118&&!ruled){
   for(const [f,sec] of [[540,Math.floor(meta[2]+9)],[1020,Math.floor(meta[2]+17)]]){
     move(f);
     const url=new URL(d.querySelectorAll('.references a')[1].href);
     if(Number(url.searchParams.get('t'))!==sec)throw Error('phase offset '+url);
   }
 }
 const visible=[];
 // The boat carries Futo completely off screen. Check the crew on screen at launch.
 const boat=no>=63&&no<=66&&!ruled;
 for(const f of (boat?[6,...samples]:samples)){
   move(f);
   const a=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
   let face=0;
   for(let i=0;i<a.length;i+=4)if(a[i]===255&&a[i+1]===225&&a[i+2]===191&&a[i+3]===255)face++;
   if(face<7&&!boat&&!ruled||boat&&f===6&&face<7)throw Error('Figure '+no);
   visible.push(canvas.toDataURL().split(',')[1]);
 }
 if(full){
   move(Math.floor(full[5]*60)-1);
   if(!label.textContent.includes('原片约'))throw Error('coverage '+no);
   move(Number(seek.max));
   if(label.textContent!=='演示收取')throw Error('ending '+no);
 }else{
   move(1644);
   if(label.textContent.includes('延伸')!==(!ruled||meta[5]<=27.4))throw Error('extension '+no+' '+label.textContent);
   move(1710);
 }
 const closed=new Promise(r=>d.addEventListener('close',r,{once:true}));
 find('.close').click();await closed;
 return boat?visible.slice(1):visible;
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1230,'height':804},reduced_motion='reduce')
    errors=[]
    received={}
    page.on('response',lambda r:received.update({r.url:r}) if '/danmaku/th13/' in r.url else None)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(args.site) else None)
    page.goto(url,wait_until='domcontentloaded',timeout=36000)
    rows=[]
    for n in targets:
        card=cards[n-1]
        group=next(c['no'] for c in cards if base(c)==base(card) and c['stage']==card['stage'])
        row=ruled.get(str(n))
        meta=row or index[str(n)]
        full=[0,0,0,0,0,row[5]] if row and row[6] else None if row else full_index.get('13-'+str(n))
        if full and not row:meta=[*full[1:4],*meta[3:]]
        source=args.site+'/danmaku/th13/'+str(n)+'.bin?v='+meta[3]
        times=[223]
        if args.frames:
            import numpy as np
            import cv2 as cv
            a=np.load(args.frames/('field%d.npy'%n),mmap_mode='r')
            ts=np.load(args.frames/('ts%d.npy'%n))
            start=np.argmin(abs(ts-meta[2]))
            length=int.from_bytes((repo/('public/danmaku/th13/%d.bin'%n)).read_bytes()[6:8],'little')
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
                    if n==118:
                        from contest import frames
                        which.append(start+frames(length)[frame-start])
                    else:which.append(frame)
                    times.append(round((ts[frame]-ts[start])*60))
        images=page.evaluate(check,dict(id=group,rank=card['lv'][0],no=n,meta=meta,full=full,ruled=bool(row),samples=times))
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
        for n in (1,4,8,14,15,17,24,30,31,43,47,49,59,60,70,78,79,96,106,107,114,118,119,120,123,126,127):
            if n not in targets:continue
            card=cards[n-1]
            ranks=[c for c in cards if base(c)==base(card) and c['stage']==card['stage']]
            initial=next((c for c in ranks if 'Normal' in c['lv']),ranks[0])
            rank=card['lv'][0]
            suffix='' if initial==card else '-'+rank.lower()
            page.goto(url+'#th13-'+str(ranks[0]['no'])+suffix,wait_until='domcontentloaded')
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
    print('Verified',len(targets),'ranks, source links, binary digests, replay controls, stepping, figures and field aspect')
    browser.close()

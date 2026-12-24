"""python3 scripts/th20/check-render.py [--site URL] [--shots DIR] [编号…]
用真实播放器逐段检查：封面、档位切换、实机链接、步进、收取文字、数据哈希、手机宽度。"""
import argparse,base64,hashlib,json,re
from pathlib import Path
from playwright.sync_api import sync_playwright

repo=Path(__file__).resolve().parents[2]
index=json.loads((repo/'src/lib/th20/index.json').read_text())
cli=argparse.ArgumentParser()
cli.add_argument('--site',default='http://127.0.0.1:4321')
cli.add_argument('--shots',type=Path)
# Archive entry of each number, from the ranks listed in catalog.ts
ranks=re.findall(r"'([ENHLX]+)'",(repo/'src/lib/th20/catalog.ts').read_text('utf8').split('];')[0])
cards=[n for n,r in enumerate(ranks,1) for _ in r]
cli.add_argument('keys',nargs='*')
args=cli.parse_args()
url=args.site+'/th20/spellcards/?demos=1'
book=json.loads((repo/'scripts/th20/ruled.json').read_text('utf8'))
check=r"""async ({no,card,rank,cover,video,part,start,seconds,full})=>{
 const d=document.querySelector('#ice-player'),find=s=>d.querySelector(s);
 const wait=async fn=>{const s=performance.now();while(!fn()){if(performance.now()-s>15000)throw Error(no+rank+' timeout '+fn);await new Promise(r=>setTimeout(r,20))}};
 const b=document.querySelector('[data-preview="th20-'+card+'"]');
 if(!b||b.hidden)throw Error('Missing poster '+no);
 b.click();await wait(()=>d.open);
 const level=()=>find('.levels button[aria-pressed=true]:not([hidden])').firstChild.textContent.trim();
 if(level()!==rank){[...d.querySelectorAll('.levels button:not([hidden])')].find(e=>e.firstChild.textContent.trim()===rank).click();await wait(()=>level()===rank)}
 const seek=find('input[type=range]'),canvas=find('canvas'),label=find('.references span');
 const move=f=>{seek.value=f;seek.dispatchEvent(new Event('input',{bubbles:true}))};
 const link=()=>new URL(d.querySelectorAll('.references a')[1].href);
 move(0);
 if(!link().pathname.includes(video)||Number(link().searchParams.get('p'))!==part||Number(link().searchParams.get('t'))!==Math.floor(start))throw Error('source '+no+' '+link());
 const first=Number(link().searchParams.get('t'));
 if(!d.querySelectorAll('.references a')[0].href.includes('wikiwiki.jp/thk/%E9%8C%A6/'))throw Error('guide '+no);
 if(Number(seek.max)!==(full?Math.ceil(seconds+2.2)*60:1800)||Math.abs(canvas.width/canvas.height-6/7)>.004)throw Error('field '+no);
 find('.step').click();
 if(Number(seek.value)!==2)throw Error('step '+no+' '+seek.value);
 move(Math.floor(seconds*30)-2);if(!label.textContent.includes('原片约'))throw Error('coverage '+no+' '+label.textContent);
 if(!full){move(1644);if(label.textContent.includes('延伸')!==(seconds<=27.4))throw Error('extension '+no+' '+label.textContent)}
 const last=Number(link().searchParams.get('t'));
 move(Math.round(cover*60));const shot=canvas.toDataURL('image/jpeg',.9).split(',')[1];
 const a=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
 let lit=0;for(let i=0;i<a.length;i+=68)if(Math.max(a[i],a[i+1],a[i+2])>170)lit++;
 if(lit<20)throw Error('dim cover '+no+rank+' '+lit);
 move(Number(seek.max)-1);if(label.textContent!=='演示收取')throw Error('ending '+label.textContent);
 const closed=new Promise(r=>d.addEventListener('close',r,{once:true}));find('.close').click();await closed;
 return {first,last,shot,lit};
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1230,'height':804},reduced_motion='reduce')
    errors=[];seen={}
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:seen.update({r.url:r}) if '/danmaku/th20/' in r.url else None)
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(args.site) else None)
    page.goto(url,wait_until='domcontentloaded',timeout=36000)
    assert page.locator('[data-preview]').count()==51
    for key in args.keys or index:
        e=book[key];video,part,start,digest,cover,seconds,full=index[key][:7]
        r=page.evaluate(check,dict(no=int(key),card=cards[int(key)-1],rank=e['rank'],cover=cover,video=video,part=part,start=start,seconds=seconds,full=full))
        body=seen[args.site+'/danmaku/th20/'+key+'.bin?v='+digest].body()
        assert hashlib.sha256(body).hexdigest()[:12]==digest,key
        if args.shots:
            args.shots.mkdir(parents=True,exist_ok=True);(args.shots/(key+'.jpg')).write_bytes(base64.b64decode(r['shot']))
    page.set_viewport_size({'width':390,'height':844})
    for h in ['1','5-lunatic','26','37-easy','51']:
        page.goto(url+'#th20-'+h,wait_until='domcontentloaded')
        page.locator('dialog[open]').wait_for()
        box=page.locator('dialog[open] canvas').bounding_box()
        assert abs(box['width']/box['height']-6/7)<.01,(h,box)
        page.locator('dialog[open] .close').click();page.wait_for_timeout(80)
    browser.close()
    assert not errors,errors[:5]
print('Verified',len(args.keys or index),'ranks and 5 mobile links')

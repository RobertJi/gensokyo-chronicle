"""python3 scripts/th09/check-render.py [--site URL] [--shots DIR] [编号-档…]
用真实播放器逐段检查：封面、档位切换、实机链接、步进、收取文字、数据哈希、手机宽度。"""
import argparse,base64,hashlib,json
from pathlib import Path
from playwright.sync_api import sync_playwright

repo=Path(__file__).resolve().parents[2]
index=json.loads((repo/'src/lib/th09/index.json').read_text())
cli=argparse.ArgumentParser()
cli.add_argument('--site',default='http://127.0.0.1:4321')
cli.add_argument('--shots',type=Path)
cli.add_argument('keys',nargs='*')
args=cli.parse_args()
url=args.site+'/th09/spellcards/?demos=1'
names={2:'Lv2',3:'Lv3',4:'Boss'}
check=r"""async ({no,rank,cover})=>{
 const d=document.querySelector('#ice-player'),find=s=>d.querySelector(s);
 const wait=async fn=>{const s=performance.now();while(!fn()){if(performance.now()-s>15000)throw Error(no+rank+' timeout '+fn);await new Promise(r=>setTimeout(r,20))}};
 const b=document.querySelector('[data-preview="th09-'+no+'"]');
 if(!b||b.hidden)throw Error('Missing poster '+no);
 b.click();await wait(()=>d.open);
 const level=()=>find('.levels button[aria-pressed=true]:not([hidden])').firstChild.textContent.trim();
 if(level()!==rank){[...d.querySelectorAll('.levels button:not([hidden])')].find(e=>e.firstChild.textContent.trim()===rank).click();await wait(()=>level()===rank)}
 const seek=find('input[type=range]'),canvas=find('canvas'),label=find('.references span');
 const move=f=>{seek.value=f;seek.dispatchEvent(new Event('input',{bubbles:true}))};
 const link=()=>new URL(d.querySelectorAll('.references a')[1].href);
 move(0);
 if(!link().pathname.includes('BV1Hs41177fr'))throw Error('source '+link());
 const first=Number(link().searchParams.get('t'));
 if(!d.querySelectorAll('.references a')[0].href.includes('wikiwiki.jp/thk/%E8%8A%B1/'))throw Error('guide '+no);
 if(Number(seek.max)!==1800||Math.abs(canvas.width/canvas.height-6/7)>.004)throw Error('field '+no);
 find('.step').click();
 if(Number(seek.value)!==2)throw Error('step '+no+' '+seek.value);
 move(1600);if(!label.textContent.includes('原片约'))throw Error('coverage '+label.textContent);
 const last=Number(link().searchParams.get('t'));
 move(Math.round(cover*60));const shot=canvas.toDataURL('image/jpeg',.9).split(',')[1];
 const a=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
 let lit=0;for(let i=0;i<a.length;i+=68)if(Math.max(a[i],a[i+1],a[i+2])>170)lit++;
 if(lit<20)throw Error('dim cover '+no+rank+' '+lit);
 move(1799);if(label.textContent!=='演示收取')throw Error('ending '+label.textContent);
 const closed=new Promise(r=>d.addEventListener('close',r,{once:true}));find('.close').click();await closed;
 return {first,last,shot,lit};
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1230,'height':804},reduced_motion='reduce')
    errors=[];seen={}
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:seen.update({r.url:r}) if '/danmaku/th09/' in r.url else None)
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(args.site) else None)
    page.goto(url,wait_until='domcontentloaded',timeout=36000)
    assert page.locator('[data-preview]').count()==35
    for key in args.keys or index:
        no,kind=map(int,key.split('-'))
        r=page.evaluate(check,dict(no=no,rank=names[kind],cover=index[key][1]))
        body=seen[args.site+'/danmaku/th09/'+key+'.bin?v='+index[key][0]].body()
        assert hashlib.sha256(body).hexdigest()[:12]==index[key][0],key
        if args.shots:
            args.shots.mkdir(parents=True,exist_ok=True);(args.shots/(key+'.jpg')).write_bytes(base64.b64decode(r['shot']))
    page.set_viewport_size({'width':390,'height':844})
    for h in ['1','7','7-lv3','35','31']:
        page.goto(url+'#th09-'+h,wait_until='domcontentloaded')
        page.locator('dialog[open]').wait_for()
        box=page.locator('dialog[open] canvas').bounding_box()
        assert abs(box['width']/box['height']-6/7)<.01,(h,box)
        page.locator('dialog[open] .close').click();page.wait_for_timeout(80)
    browser.close()
    assert not errors,errors[:5]
print('Verified',len(args.keys or index),'demos and 5 mobile links')

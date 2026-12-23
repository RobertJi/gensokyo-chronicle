"""python3 scripts/th06/check-render.py [--site URL] [键…]
用真实播放器逐档检查：封面、难度切换、实机链接、步进、延伸与收取文字、数据哈希、手机宽度。"""
import argparse,hashlib,json
from pathlib import Path
from playwright.sync_api import sync_playwright

repo=Path(__file__).resolve().parents[2]
index=json.loads((repo/'src/lib/th06/index.json').read_text())
cards={c['no']:c for c in json.loads((repo/'src/data/cards/th06.json').read_text('utf8'))}
cli=argparse.ArgumentParser()
cli.add_argument('--site',default='http://127.0.0.1:4321')
cli.add_argument('--shots',type=Path,help='把每档封面时刻的画面存到这个文件夹')
cli.add_argument('keys',nargs='*')
args=cli.parse_args()
targets=args.keys or list(index)
url=args.site+'/th06/spellcards/?demos=1'
check=r"""async ({no,rank,meta})=>{
 const d=document.querySelector('#ice-player'),find=s=>d.querySelector(s),key=no+'-'+rank;
 const [video,part,start,,cover,seconds,full]=meta;
 const wait=async fn=>{
   const begun=performance.now();
   while(!fn()){
     if(performance.now()-begun>90000)throw Error(key+' timeout '+fn);
     await new Promise(r=>setTimeout(r,25));
   }
 };
 const b=document.querySelector('[data-preview="th06-'+no+'"]');
 if(!b)throw Error('Missing poster '+key);
 await wait(()=>!b.hidden);
 b.click();
 await wait(()=>d.open);
 const level=()=>find('.levels button[aria-pressed=true]:not([hidden])').firstChild.textContent.trim();
 if(level()!==rank){
   [...d.querySelectorAll('.levels button:not([hidden])')].find(e=>e.firstChild.textContent.trim()===rank).click();
   await wait(()=>level()===rank);
 }
 const seek=find('input[type=range]'),canvas=find('canvas'),label=find('.references span'),links=[...d.querySelectorAll('.references a')].filter(a=>!a.hidden);
 const move=f=>{seek.value=f;seek.dispatchEvent(new Event('input',{bubbles:true}))};
 move(0);
 if(video){
   const link=new URL(links[1].href);
   if(!link.pathname.includes(video)||Number(link.searchParams.get('p')??1)!==part||Number(link.searchParams.get('t'))!==Math.floor(start))throw Error('source '+key+' '+link);
 }else if(links.length!==1)throw Error('source '+key);
 if(Number(seek.max)!==(full?Math.ceil(seconds+2.2)*60:1800)||Math.abs(canvas.width/canvas.height-6/7)>.004)throw Error('field '+key);
 find('.step').click();
 if(![1,2,3].includes(Number(seek.value)))throw Error('step '+key+' '+seek.value);
 move(Math.round(cover*60));
 const small=document.createElement('canvas');small.width=300;small.height=350;
 small.getContext('2d').drawImage(canvas,0,0,300,350);
 const shot=small.toDataURL('image/jpeg',.9).split(',')[1];
 const a=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
 let bright=0;
 for(let i=0;i<a.length;i+=4)if(a[i]>225&&a[i+1]>225&&a[i+2]>225&&a[i+3]>200)bright++;
 if(bright<200)throw Error('empty '+key+' '+bright);
 if(full){
   move(Math.floor(seconds*60)-1);
   if(!label.textContent.includes('原片约'))throw Error('coverage '+key);
 }else if(video){
   move(1644);
   if(!label.textContent.includes(seconds>27.4?'原片约':'延伸模拟'))throw Error('extension '+key+' '+label.textContent);
 }
 move(Number(seek.max));
 if(video&&label.textContent!=='演示收取')throw Error('ending '+key+' '+label.textContent);
 const closed=new Promise(r=>d.addEventListener('close',r,{once:true}));
 find('.close').click();await closed;
 return shot;
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1230,'height':804},reduced_motion='reduce')
    errors=[];received={}
    page.on('response',lambda r:received.update({r.url:r}) if '/danmaku/th06/' in r.url else None)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(args.site) else None)
    page.goto(url,wait_until='domcontentloaded',timeout=180000)
    for key in targets:
        no,rank=key.split('-');meta=index[key]
        shot=page.evaluate(check,dict(no=int(no),rank=rank,meta=meta))
        assert page.locator('#ice-title').text_content()==cards[int(no)]['ja'],key
        source=args.site+'/danmaku/th06/'+key+'.bin?v='+meta[3]
        assert source in received and hashlib.sha256(received[source].body()).hexdigest()[:12]==meta[3],key
        if args.shots:
            import base64
            args.shots.mkdir(exist_ok=True,parents=True);(args.shots/(key+'.jpg')).write_bytes(base64.b64decode(shot))
    page.set_viewport_size({'width':390,'height':844})
    links=0
    def follow(hash,rank):
        global links
        page.goto('about:blank');page.goto(url+hash,wait_until='domcontentloaded')
        dialog=page.locator('#ice-player[open]');dialog.wait_for(timeout=15000)
        assert dialog.locator('.levels button[aria-pressed=true]:visible').inner_text().replace(' ','').startswith(rank),hash
        box=dialog.locator('canvas').bounding_box()
        assert abs(box['width']/box['height']-6/7)<.01 and box['width']<=390,hash
        links+=1
    for key in targets[::7]:
        no,rank=key.split('-');lv=cards[int(no)]['lv'];initial='Normal' if 'Normal' in lv else lv[0]
        follow('#th06-'+no+('' if rank==initial else '-'+rank.lower()),rank)
    if not args.keys:
        # Links from before the four ice cards were numbered
        for old,rank in (('icicle-fall','Normal'),('hailstorm-lunatic','Lunatic'),('perfect-freeze-easy','Easy'),('diamond-blizzard-hard','Hard')):follow('#'+old,rank)
        for old in ('th06-p1','th06-ex1'):
            if page.locator(f'[data-preview="{old}" i]').count():
                page.goto('about:blank');page.goto(url+'#'+old,wait_until='domcontentloaded');page.locator('#ice-player[open]').wait_for(timeout=15000);links+=1
    assert not errors,errors[:3]
    print('Verified',len(targets),'ranks and',links,'mobile links')
    browser.close()

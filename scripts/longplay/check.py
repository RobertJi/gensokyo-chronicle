"""Smoke-test every long scene and exercise the cross-scene controls in Chrome."""
import sys, json, re, base64
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1])
site=sys.argv[2].rstrip('/')
sheet=json.loads((Path(__file__).parent/'spans.json').read_text(encoding='utf-8-sig'))
index=json.loads(Path('src/lib/longplay/index.json').read_text('utf8'))
check=r"""async ({id,key,rank,meta,stills})=>{
 const d=document.querySelector('#ice-player'),q=s=>d.querySelector(s);
 const wait=async fn=>{
   const start=performance.now();
   while(!fn()){
     if(performance.now()-start>12000)throw Error(key+' timeout '+fn+' '+q('#ice-title').textContent);
     await new Promise(r=>setTimeout(r,18));
   }
 };
 const b=document.querySelector('[data-preview="'+id+'"]');
 if(!b)throw Error('Missing poster '+id);
 await wait(()=>!b.hidden);
 b.click();
 await wait(()=>d.open);
 const level=()=>q('.levels button[aria-pressed=true]:not([hidden])').firstChild.textContent.trim();
 if(level()!==rank){
   const e=Array.from(d.querySelectorAll('.levels button:not([hidden])')).find(e=>e.firstChild.textContent.trim()===rank);
   if(!e)throw Error(key+' unknown rank '+rank+' / '+level());
   e.click();
   await wait(()=>level()===rank);
 }
 const seek=q('input'),canvas=q('canvas'),label=q('.references span');
 const move=f=>{seek.value=f;seek.dispatchEvent(new Event('input',{bubbles:true}))};
 const duration=Math.ceil(meta[5]+2.2);
 if(Number(seek.max)!==duration*60)throw Error(key+' duration '+seek.max+' / '+duration*60);
 if(q('#ice-title').textContent!==meta[8])throw Error(key+' title '+q('#ice-title').textContent+' / '+meta[8]);
 move(0);
 const link=new URL(d.querySelectorAll('.references a')[1].href);
 if(!link.pathname.includes(meta[1])||Number(link.searchParams.get('p'))!==meta[2]||
    Number(link.searchParams.get('t'))!==Math.floor(meta[3]))throw Error(key+' '+link);
 const get=()=>Number(seek.getAttribute('aria-valuetext').split(' ')[0]);
 const frames=[];
 for(const ratio of [.13,.36,.56,.718,.875,.961]){
   move(Math.round(meta[5]*ratio*60));
   const before=get();q('.step').click();
   if(get()<=before || get()-before>.12)throw Error(key+' step '+get()+' / '+before);
   if(stills)frames.push([get(),canvas.toDataURL('image/jpeg',.93).split(',')[1]]);
 }
 move(seek.max);q('.step').click();
 if(get()!==duration||label.textContent!=='演示收取')throw Error(key+' end '+label.textContent);
 q('.restart').click();q('.toggle').click();
 if(get()>.3)throw Error(key+' restart');
 d.close();await new Promise(r=>setTimeout(r,28));
 return frames;
}"""
relay=r"""async (rank)=>{
 const d=document.querySelector('#ice-player'),q=s=>d.querySelector(s);
 const wait=async fn=>{const t=performance.now();while(!fn()){
   if(performance.now()-t>15000)throw Error('relay '+rank+' '+fn);await new Promise(r=>setTimeout(r,30));
 }};
 const b=document.querySelector('[data-preview="th08-184"]');
 b.click();await wait(()=>d.open);
 const seek=q('input'),btn=q('.watches');
 const level=()=>q('.levels button[aria-pressed=true]').firstChild.textContent.trim();
 const move=t=>{seek.value=Math.round(t*60);seek.dispatchEvent(new Event('input',{bubbles:true}))};
 if(level()!==rank){Array.from(d.querySelectorAll('.levels button')).find(b=>b.firstChild.textContent.trim()===rank).click();await wait(()=>level()===rank)}
 if(btn.hidden)throw Error('No relay');
 q('.speed button').click();btn.click();await wait(()=>Number(seek.max)>6000);
 const titles=[];
 for(const [i,t]of [2,22,43,62,87].entries()){
  move(t);titles.push(q('#ice-title').textContent);
  if(level()!==rank||!btn.textContent.includes((i+1)+' / 5'))throw Error('relay '+i+' '+level());
  q('.step').click();
 }
 if(new Set(titles).size!==5)throw Error(titles.join(','));
 move(19.65);q('.toggle').click();await wait(()=>btn.textContent.includes('2 / 5'));q('.toggle').click();
 move(83);move(5);move(seek.max/60);q('.step').click();
 if(seek.value!==seek.max)throw Error('relay wrapped');
 move(49);btn.click();await wait(()=>Number(seek.max)<2000);
 if(q('#ice-title').textContent!==titles[2])throw Error('wrong single');
 d.close();await new Promise(r=>setTimeout(r,40));
 return titles;
}"""
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1230,'height':804},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(site) else None)
    for g in ['06','07','08','11','12','13','14','15','16']:
        sub=[key for key in sheet if key[:2]==g and (len(sys.argv)<4 or re.fullmatch(sys.argv[3],key))]
        if not sub and g!='08':continue
        cards=json.loads(Path(f'src/data/cards/th{g}.json').read_text('utf8'))
        page.goto(f'{site}/th{g}/spellcards/?demos=1',wait_until='domcontentloaded',timeout=120000)
        page.wait_for_selector('#ice-player',state='attached')
        available=page.locator('[data-preview]').evaluate_all('(e)=>e.map(b=>b.dataset.preview)')
        for key in sub:
            n=int(key[3:])
            rank=cards[n-1]['lv'][0].replace('LastWord','Last Word')
            i=max(j for j in range(1,n+1) if 'th'+g+'-'+str(j) in available)
            try:
                frames=page.evaluate(check,dict(key=key,id=f'th{g}-{i}',rank=rank,meta=index[key],stills='127.0.0.1' in site))
            except Exception:
                print(key,errors[:4],flush=True);raise
            if frames:
                for j,(t,frame) in enumerate(frames):
                    (root/f'{key}-{j}.jpg').write_bytes(base64.b64decode(frame))
                (root/f'{key}.screens').write_text(json.dumps([t for t,_ in frames]))
            print(key,rank,'OK',flush=True)
        if g=='08':
            for rank in ['Easy','Normal','Hard','Lunatic']:
                print('relay',rank,page.evaluate(relay,rank),flush=True)
        assert not errors,errors[:3]
    browser.close()

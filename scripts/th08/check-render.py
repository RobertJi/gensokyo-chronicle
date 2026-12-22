"""Smoke-test the built site or Astro dev server using Playwright and Chrome."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[2]
index=json.loads((root/'src/lib/th08/index.json').read_text())
players=json.loads((root/'src/lib/th08/activation.json').read_text())
url=(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4321')+'/th08/spellcards/?demos=1'
# Drive the actual UI. Wait for the requested difficulty to finish loading,
# including when adjacent difficulties share an article or a source part.
check=r"""async ([id,rank,part,no,offset])=>{
  const d=document.querySelector('#ice-player');
  const button=document.querySelector('[data-preview="th08-'+id+'"]');
  const find=s=>d.querySelector(s);
  const wait=async test=>{
    const end=performance.now()+6000;
    while(!test()){
      if(performance.now()>end)throw Error(id+' '+rank+' timed out at '+test);
      await new Promise(f=>setTimeout(f,10));
    }
  };
  if(!button)throw Error('missing '+id);
  const rankOf=e=>e.firstChild.textContent.replace(/\s/g,'');
  const active=()=>rankOf(find('.levels button[aria-pressed=true]:not([hidden])'));
  button.click();
  await wait(()=>d.open);
  if(active()!==rank){
    Array.from(d.querySelectorAll('.levels button:not([hidden])')).find(e=>rankOf(e)===rank).click();
    await wait(()=>active()===rank);
  }
  const seek=find('input[type=range]');
  const move=f=>{seek.value=f;seek.dispatchEvent(new Event('input',{bubbles:true}));};
  move(0);
  const ref=new URL(d.querySelectorAll('.references a')[1].href);
  const label=find('.references span');
  const before=label.textContent;
  find('.step').click();
  if(before===label.textContent||Number(seek.value)!==2)throw Error('step '+id+' '+label.textContent);
  if(part){
    if(seek.max!==(no===222?'8220':'1800')||Number(ref.searchParams.get('p'))!==part)throw Error('clip '+id);
    if(!ref.pathname.includes(part<=50?'BV1QGbz6BEVz':'BV1Bp4y1X7o2'))throw Error('source '+id);
    if(!performance.getEntriesByType('resource').some(r=>r.name.includes('/th08/'+no+'.bin?')))
      throw Error('file '+no);
  }else if(!ref.pathname.includes('BV1bA411N7YE')||+ref.searchParams.get('t')!==offset){
    throw Error('activation '+id);
  }
  const canvas=find('canvas');
  const ctx=canvas.getContext('2d');
  const pixels=()=>ctx.getImageData(0,0,canvas.width,canvas.height).data;
  const masked=(no>=22&&no<=32)||no===207;
  let underMask;
  if(masked){
    // These cards obscure the boss with a full-field radial gradient.
    // Inspect the canvas just before the mask is painted, keeping it enabled.
    const fill=ctx.fillRect;
    ctx.fillRect=function(x,y,w,h){
      if(!x&&!y&&w===384&&h===448&&this.fillStyle instanceof CanvasGradient)underMask=pixels();
      return fill.call(this,x,y,w,h);
    };
  }
  try{move(part?279:68)}finally{if(masked)delete ctx.fillRect}
  const bright=()=>{
    const frame=pixels();
    if(part){
      const a=underMask??frame;
      let face=0;
      for(let i=0;i<a.length && face<12;i+=4){
        if(a[i]===255 && a[i+1]===225 && a[i+2]===191 && a[i+3]===255)face++;
      }
      if(face<12)throw Error('missing boss sprite '+no);
    }
    let n=0;
    for(let i=0;i<frame.length;i+=68)if(Math.max(frame[i],frame[i+1],frame[i+2])>143)n++;
    return n;
  };
  const visible=bright();
  if(no===222){
    for(const t of [32,68,96,124,133]){
      move(t*60);
      if(!label.textContent.includes('原片')||!find('.time').textContent.endsWith('2:17')||bright()<100)throw Error('missing wave at '+t);
      find('.step').click();
      // At 68 s the next PTS is 68.001, in the same 60 Hz slider tick.
      const next=parseFloat(seek.getAttribute('aria-valuetext'));
      if(!(next>t && next<=t+.034))throw Error('source step '+t);
    }
    move(8214);
    find('.toggle').click();
    await wait(()=>+seek.value===8220 && find('.toggle').ariaLabel==='播放');
    find('.step').click();
    if(+seek.value!==8220||!label.textContent.includes('收取'))throw Error('capture');
    find('.toggle').click();
    await wait(()=>+seek.value<30);
  }else if(part){
    move(1575);
    if(!label.textContent.includes('延伸'))throw Error('extension '+id+' '+label.textContent);
    move(1710);
  }
  if(find('#ice-note, .modes')||d.hasAttribute('aria-describedby'))throw Error('obsolete demo controls '+id);
  find('.close').click();
  // Wait for the close event before requesting the next async scene.
  await new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f)));
  return visible;
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1200,'height':810},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(url.split('/th08/')[0]) else None)
    page.add_init_script('performance.setResourceTimingBufferSize(5000)')
    page.goto(url,wait_until='domcontentloaded')
    page.set_default_timeout(6000)
    assert page.locator('[data-preview]').count()==134
    counts={}
    for key,(no,part,digest) in index.items():
        group,rank=key.split('-')
        counts[key]=page.evaluate(check,[group,rank,part,no,0])
    for j,clip in enumerate(players,1):
        counts['P'+str(j)]=page.evaluate(check,['P'+str(j),'Bomb',0,0,clip[0][0]//1000])
    print(len(counts),'ranks and activations, dim replays',[(k,v) for k,v in counts.items() if v<5],flush=True)
    page.set_viewport_size({'width':390,'height':844})
    for key,rank in [('3-lunatic','Lunatic'),('p1','Bomb'),('184-hard','Hard'),('199','Extra'),('222','LastWord')]:
        page.goto(url+'#th08-'+key,wait_until='domcontentloaded')
        page.locator('dialog[open]').wait_for()
        active=page.locator('dialog[open] .levels button[aria-pressed=true]:visible')
        assert active.inner_text().replace(' ','').startswith(rank),key
        box=page.locator('dialog[open] canvas').bounding_box()
        assert abs(box['width']/box['height']-6/7)<.01,(key,box)
        page.locator('dialog[open] .close').click()
        page.wait_for_timeout(75)
    browser.close()
    assert not errors,errors[:6]
    assert len(counts)==238 and all(counts.values()),counts
    print('Mobile deep links, field aspect, stepping, sources and extension labels OK')

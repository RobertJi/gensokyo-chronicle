"""Check the shared player at phone widths and through the public links."""
from playwright.sync_api import sync_playwright
import sys
from pathlib import Path
base=sys.argv[1].rstrip('/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    dialog=page.locator('#ice-player')
    for game,preview,relay in [('08','th08-172',True),('08','th08-222',False),('07','th07-141',False),('07','th07-73',False),('06','th06-63',False)]:
        page.goto(f'{base}/th{game}/spellcards/?demos=1'+('&relay=1'if relay else '')+'#'+preview,wait_until='domcontentloaded',timeout=80000)
        dialog.wait_for(state='visible',timeout=30000)
        seek=dialog.locator('input')
        total=int(seek.get_attribute('max'))//60
        print(game,preview,total,dialog.locator('h2').inner_text(),flush=True)
        assert total==(137 if preview=='th08-222'else 30 if preview=='th07-73' else 78 if preview=='th07-141' else 83 if preview=='th06-63' else 110)
        assert dialog.locator('.watches').is_visible()==relay
        if relay:
            for w,h in [(390,844),(360,740),(320,600),(844,390),(1280,780)]:
                page.set_viewport_size({'width':w,'height':h})
                seek.evaluate("(e)=>{e.value=91*60;e.dispatchEvent(new Event('input'))}")
                page.wait_for_timeout(200)
                rect=dialog.locator('.controls').bounding_box()
                canvas=dialog.locator('canvas').bounding_box()
                print(w,h,round(rect['y']+rect['height']),round(canvas['width']),round(canvas['height']),flush=True)
                assert abs(canvas['width']/canvas['height']-384/448)<.02
                if len(sys.argv)>2:
                    page.screenshot(path=str(Path(sys.argv[2])/f'mobile{w}.jpg'))
            page.set_viewport_size({'width':390,'height':844})
            for rank in ['Hard','Lunatic','Easy','Normal']:
                page.locator('.levels button').filter(has_text=rank).click()
                page.wait_for_function("r=>document.querySelector('.levels button[aria-pressed=true]').textContent.includes(r)",arg=rank)
                assert '5 / 5' in dialog.locator('.watches').inner_text()
            seek.evaluate("(e)=>{e.value=+e.max-4;e.dispatchEvent(new Event('input'))}")
            dialog.locator('.toggle').click()
            page.wait_for_function("()=>document.querySelector('#ice-player input').value===document.querySelector('#ice-player input').max")
            page.wait_for_timeout(150)
            assert dialog.locator('.toggle').get_attribute('aria-label')=='播放'
        dialog.locator('.close').click()
        assert not errors,errors
    browser.close()

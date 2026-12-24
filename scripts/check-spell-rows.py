"""Run with Playwright against an Astro preview, or pass the site URL as argv[1]."""
import sys
from playwright.sync_api import expect, sync_playwright


site = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4321').rstrip('/')


def row(page, *ids):
    group = page.locator(f'.spell-set:has(#card-{ids[0]})')
    expect(group).to_be_visible()
    actual = group.locator('.entry').evaluate_all('items => items.map(item => item.id)')
    assert actual == [f'card-{i}' for i in ids], actual
    return group


def check(page):
    # TH08 starts with a pair, a single entry and a four-way comparison.
    page.goto(site + '/th08/spellcards/', wait_until='domcontentloaded')
    for width in (1280, 975, 710, 390, 320):
        page.set_viewport_size({'width': width, 'height': 900})
        sizes = page.locator('#card-1, #card-3, #card-7').evaluate_all('''cards => cards.map(card => {
          const stamp = card.querySelector('.stamp');
          return [stamp.clientWidth, stamp.clientHeight, stamp.querySelector('.play').clientWidth,
            getComputedStyle(card.querySelector('h3')).fontSize];
        })''')
        assert len(sizes) == 3 and sizes[0][0] > 0 and sizes[0] == sizes[1] == sizes[2], (width, sizes)
    page.set_viewport_size({'width': 1024, 'height': 900})
    page.locator('#card-3 .watch').click()
    expect(page.locator('dialog[open] #ice-title')).to_have_text('灯符「ファイヤフライフェノメノン」')
    page.locator('dialog .close').click()

    page.goto(site + '/th06/spellcards/', wait_until='domcontentloaded')
    row(page, 15, 20, 23)
    row(page, 35, 38)
    row(page, 42, 47)
    expect(page.locator('.spell-set #card-55')).to_have_count(0)
    page.set_viewport_size({'width': 390, 'height': 900})
    page.evaluate('document.fonts.ready')
    assert page.locator('#card-20 .variant-rank b').evaluate(
        'b => b.clientHeight <= Math.ceil(parseFloat(getComputedStyle(b).lineHeight))')

    # Single cards and compared ones start on the same line, and so do their notes when two fit side by side.
    page.goto(site + '/th20/spellcards/', wait_until='domcontentloaded')
    for width in (1280, 1000, 768, 560):
        page.set_viewport_size({'width': width, 'height': 900})
        left = lambda selector: round(page.locator(selector).bounding_box()['x'], 1)
        assert left('#card-5 .stamp') == left('#card-9 .stamp') == left('#card-61 .stamp'), width
        if width == 1280:
            for part in ['.by', 'h3', '.cbody']:
                assert left('#card-5 ' + part) == left('#card-9 ' + part), part

    page.set_viewport_size({'width': 1024, 'height': 900})
    page.goto(site + '/th07/spellcards/#card-69', wait_until='domcontentloaded')
    two = row(page, 77, 79)
    expect(two.locator('.set-heading')).to_be_hidden()
    expect(two.locator('.by a')).to_have_count(2)
    expect(two.locator('.cbody:visible')).to_have_count(2)
    three = row(page, 69, 71, 72)
    expect(three.locator('.by > span:last-child')).to_have_text(['E · N', 'H', 'L'])
    four = row(page, 101, 102, 103, 104)
    expect(four.locator('.by > span:last-child')).to_have_text(['E', 'N', 'H', 'L'])
    page.evaluate('document.fonts.ready')
    for group in [two, three, four]:
        expect(group.locator('.set-nav')).to_be_hidden()
        for selector in ['.stamp', 'h3', '.cbody']:
            boxes = [item.bounding_box() for item in group.locator(selector).all()]
            assert len({box['y'] for box in boxes}) == 1, (selector, boxes)
            if selector == '.stamp':
                assert len({box['width'] for box in boxes}) == 1

    query = page.get_by_role('searchbox')
    query.fill('餓鬼十王の報い')
    expect(page.locator('.entry:visible')).to_have_count(1)
    expect(page.locator('#card-72 .by')).to_be_visible()
    expect(page.locator('#card-72 .variant-rank')).to_be_hidden()
    query.fill('')
    expect(three.locator('.entry:visible')).to_have_count(3)

    page.set_viewport_size({'width': 390, 'height': 850})
    page.goto(site + '/th07/characters/youmu/#card-72', wait_until='domcontentloaded')
    three = row(page, 69, 71, 72)
    position = three.locator('.set-nav span')
    expect(position).to_have_text('3 / 3')
    three.get_by_role('button', name='上一张符卡').click()
    expect(position).to_have_text('2 / 3')
    three.get_by_role('button', name='下一张符卡').click()
    expect(position).to_have_text('3 / 3')
    expect(page.locator('#card-72 .watch')).to_be_in_viewport(ratio=0.95)
    page.locator('#card-72 .watch').click()
    expect(page.locator('dialog[open] #ice-title')).to_have_text('餓王剣「餓鬼十王の報い」')
    page.locator('dialog .close').click()

    page.goto(site + '/th16/spellcards/?demos=1#card-3', wait_until='domcontentloaded')
    two = row(page, 1, 3)
    expect(two.locator('.set-heading')).to_be_hidden()
    assert len({cover.bounding_box()['y'] for cover in two.locator('.stamp').all()}) == 1
    expect(two.locator('#card-3 .cover-title')).to_be_visible()
    expect(two.locator('#card-3 .cbody')).to_be_hidden()
    page.locator('.demo-toggle').click()
    expect(two.locator('#card-3 .cbody')).to_be_visible()


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel='chrome')
    page = browser.new_page(viewport={'width': 1024, 'height': 900}, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    check(page)
    assert not errors, errors
    browser.close()
    print('Spell card rows OK', site)

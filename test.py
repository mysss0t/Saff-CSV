from pathlib import Path
from playwright.sync_api import sync_playwright
import csv
with sync_playwright() as api:
    browser = api.chromium.launch()
    p = browser.new_page(viewport={"width": 375, "height": 810})
    p.goto(Path('index.html').resolve().as_uri())
    p.click('#demo')
    assert p.locator('b').all_text_contents() == ['4','2','1']
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    with p.expect_download() as download:
        p.click('#save')
    with open(download.value.path(), encoding='utf-8-sig') as f:
        assert list(csv.reader(f)) == [['المدينة','المنتج','الكمية'],['جازان','قلم','5'],['أبها','دفتر',''],['الرياض','','3']]
    p.click('summary')
    p.fill('textarea','a;b\n"hi;there";"a""b"\n"multi\nline";2')
    p.click('#paste')
    assert p.locator('b').all_text_contents()==['2','0','0']
    p.set_input_files('#file','sample.csv')
    p.wait_for_selector('h2:text("sample.csv")')
    p.fill('textarea','a,b\n1')
    p.click('#paste')
    assert 'الأعمدة' in p.inner_text('output')
    browser.close()
    print('Passed')

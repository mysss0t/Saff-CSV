import os
from pathlib import Path
from playwright.sync_api import sync_playwright
import csv
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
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
    import io, xlsxwriter
    for value in ['جازان','=1+1']:
        buffer = io.BytesIO()
        with xlsxwriter.Workbook(buffer) as book:
            sheet = book.add_worksheet('المبيعات')
            sheet.write_row(0,0,['مدينة','عدد'])
            for i in (1,2):
                sheet.write(i,0,value)
            book.add_worksheet('تجاهل')
        p.set_input_files('#file',dict(name='test.xlsx',mimeType='application/octet-stream',buffer=buffer.getvalue()))
        p.wait_for_function("!document.querySelector('#report').hidden || document.querySelector('output').textContent.length>0")
        if value.startswith('='):
            assert 'صيغ' in p.inner_text('output')
            continue
        assert p.locator('b').all_text_contents()==['2','2','1'], p.inner_text('output')
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        with p.expect_download() as report:
            p.click('#issues')
        with open(report.value.path(), encoding='utf-8-sig') as f:
            issues=list(csv.reader(f))
            assert len(issues)==4 and issues[-1]==['3','صف مكرر','يطابق السجل 2']
    browser.close()
    print('Passed')

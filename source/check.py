from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 page.on('pageerror',lambda e:print('ERROR',e,flush=True))
 page.set_default_timeout(4000)
 for query in ['?lab','?2dlab']:
  page.goto(Path('../index.html').resolve().as_uri()+query)
  page.wait_for_timeout(600)
  print(page.locator('#tag').inner_text(),flush=True)
  page.screenshot(path='view'+str(len(query))+'.png',full_page=True)
  page.locator('#play').tap()
  for i in range(10):
   page.locator('nav button').first.click()
   page.locator('#list button').nth(i).click()
   page.locator('#split').click()
   page.locator('#parts button').first.click()
   page.locator('#split').click()
   page.wait_for_timeout(80)
   assert page.locator('#screen canvas,#screen svg').count()
   print(i,page.locator('#read').inner_text(),flush=True)
  page.select_option('#language',index=2)
  page.locator('nav button').last.click()
  page.locator('#home').click()
  page.set_viewport_size({'width':1280,'height':800})
  page.screenshot(path='wide'+str(len(query))+'.png')

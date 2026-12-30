exec(open('check.py').read().split(' for query')[0].replace('with sync_playwright() as pw:', 'pw=sync_playwright().start()\nif True:'))
import math
err=[]
page.on('pageerror',lambda e:err.append(str(e)))
data=json.load(open('data.json'))
checks=[]
for i,a in enumerate(data):
 for j,k in enumerate([1,3,0,4,2,3,0,4,1,2]):
  x=a[6][k]
  v=[60*12/x,x/2,2*x,math.tau*x,math.pi*x,30*10/x,2*x,math.tau*math.sqrt(x/100/9.81),3*x,x/2][i]
  checks.append([k,round(v,2)])
for query in ['?lab','?2dlab']:
 page.goto(Path('../index.html').resolve().as_uri()+query)
 page.wait_for_timeout(250)
 page.evaluate('localStorage.clear()')
 page.reload()
 print(page.locator('#tag').inner_text(),flush=True)
 for i in range(10):
  page.evaluate("""([n,answers])=>{
 const el=id=>document.getElementById(id),click=(sel,i=0)=>document.querySelectorAll(sel)[i].click()
 click('nav button',1);click('#list button',10*n)
 for(let j=0;j<10;j++){
 let [k,v]=answers[n*10+j]
 if(j<5){
 el('check').click();if(!el('feedback').innerText.includes('Try'))throw Error('wrong accepted')
 el('scale').value=k;el('scale').dispatchEvent(new Event('input'));el('check').click()
 }else{
 if(!el('read').textContent.includes('?'))throw Error('answer visible')
 let btn=[...document.querySelectorAll('#panel .bar .bar button')].find(b=>parseFloat(b.textContent)===v)
 btn.click()
 }
 if(!el('feedback').textContent.includes('✓')||+el('read').lastChild.textContent.split(' ')[0]!==v)throw Error(n+' '+j+' '+v+' '+el('read').innerText)
 if(j<9)el('next').click()
 }
 el('split').click();click('#parts button');el('split').click()
 }""",[i,checks])
  page.wait_for_timeout(170)
  if not query:page.locator('#stage').screenshot(path='rig%d.png'%i)
 page.reload();page.wait_for_timeout(200)
 assert page.evaluate('JSON.parse(localStorage.hiw360).done.length')==100
 for w,h in [(390,844),(430,932),(768,1024),(1280,800)]:
  page.set_viewport_size(dict(width=w,height=h))
  for k in [0,1,2]:
   page.select_option('#language',index=k)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 page.locator('nav button').last.click();page.locator('#home').click()
 page.select_option('#language',index=0)
 print('100 passed',err,flush=True)
assert not err
b.close();pw.stop()

exec(open('check.py').read().split(' for query')[0].replace('with sync_playwright() as pw:', 'pw=sync_playwright().start()\nif True:'))
err=[]
page.on('pageerror',lambda e:err.append(str(e)))
page.set_default_timeout(15000)
import sys
q=sys.argv[1] if len(sys.argv)>1 else ''
html=Path('../index.html').read_text()
import re
print(re.findall(r'.{30}3\.35.{35}',html)[-1:],flush=True)
html=html.replace('3.35:1.65','.001:.001')
page.goto(Path('../index.html').resolve().as_uri()+(q or '?play'))
page.evaluate('localStorage.clear()')
page.set_content(html)
for i in range(195):
 w=i%65//5
 k=([[3,1,4,0,2],[2,4,0,3,1],[4,2,1,0,3]]+[[((w*3+2+j*2)%5) for j in range(5)] for w in range(10)])[w][i%5]
 page.evaluate("""([i,k])=>{
 let el=id=>document.getElementById(id)
 el('journey').click();el('modes').children[Math.floor(i/65)].click();document.querySelectorAll('#routes button')[i%65].click()
 let broken=(k+1+i%65%4)%5
 el('choices').children[i<130?k:k-(broken<k?1:0)].click();el('launch').click()
 }""",[i,k])
 page.wait_for_selector('#launch.win',state='attached')
 if i%10==0:print(i,err,flush=True)
for i in range(13):
 page.evaluate("""i=>{
 let el=id=>document.getElementById(id)
 el('journey').click();el('modes').children[0].click();document.querySelectorAll('#routes button')[i*5].click()
 el('story').click();el('answers').children[(i*7+1)%3].click();el('dlg').close()
 }""",i)
assert page.evaluate('JSON.parse(localStorage.hiw360).badges.length===195 && JSON.parse(localStorage.hiw360).books.length===13')
assert not err,err
print('passed',q)
b.close();pw.stop()

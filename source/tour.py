exec(open('check.py').read().split(' for query')[0].replace('with sync_playwright() as pw:', 'pw=sync_playwright().start()\nif True:'))
err=[]
page.on('pageerror',lambda e:err.append(str(e)))
page.set_default_timeout(12000)
page.set_viewport_size(dict(width=1250,height=900))
page.goto(Path('../index.html').resolve().as_uri()+'?play')
for i in range(13):
 k=[3,2,4]+[((w*3+2)%5) for w in range(10)]
 page.evaluate("""([i,k])=>{let el=id=>document.getElementById(id);el('journey').click();document.querySelectorAll('#routes button')[i*5].click()
 if(i>=3){el('rebuild').click();for(let j=1;j<=3;j++)el('assembly').children[j].click()}
 el('choices').children[k].click();el('launch').click()}""",[i,k[i]])
 page.wait_for_selector('#launch.win')
 page.locator('#toy').screenshot(path=f'scene{i:02}.png')
 print(i,page.inner_text('#quest'),err,flush=True)
page.reload();print(page.inner_text('#points'),flush=True)
assert not err
b.close();pw.stop()

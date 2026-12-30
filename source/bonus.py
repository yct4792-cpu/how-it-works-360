exec(open('check.py').read().split(' for query')[0].replace('with sync_playwright() as pw:', 'pw=sync_playwright().start()\nif True:'))
page.set_default_timeout(15000)
err=[]
page.on('pageerror',lambda e:err.append(str(e)))
page.goto(Path('../index.html').resolve().as_uri()+'?play')
print(page.evaluate("""()=>{
let el=id=>document.getElementById(id)
el('practice').click()
for(let j=0;j<26;j++){
 if(j===13)el('hard').click()
 let opts=Array.from(el('drills').children)
 if(new Set(opts.map(b=>b.textContent)).size!==4)throw Error('duplicates')
 for(let b of opts){b.click();if(!el('another').hidden)break}
 if(el('another').hidden)throw Error('no solution')
 el('another').click()
}
el('dlg').close()
return JSON.parse(localStorage.hiw360).drills
}"""))
page.locator('#journey').tap()
with page.expect_download() as info:page.locator('#exportSave').click()
info.value.save_as('progress-test.json')
page.evaluate('localStorage.clear()')
page.reload()
page.locator('#journey').tap()
page.locator('#restore').set_input_files('progress-test.json')
page.wait_for_function('JSON.parse(localStorage.hiw360).drills===26')
assert not err,err
print('restore passed')
b.close();pw.stop()

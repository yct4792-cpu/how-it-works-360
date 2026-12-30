import json,pathlib,subprocess
p=pathlib.Path
rows=[]
for l in open('data'):
 a=l.strip().split('|')
 for i in [6,11,12,13,14]:a[i]=a[i].split(',')
 a[6]=list(map(int,a[6]))
 assert len(a[13])==len(a[14])==10
 b=open("descriptions").read().splitlines()[len(rows)].split("|");a.extend([b[:3],b[3:]])
 rows.append(a)
p('data.json').write_text(json.dumps(rows,ensure_ascii=False))
import base64
def encode(name):
 return 'data:image/webp;base64,'+base64.b64encode(p('art/'+name+'.webp').read_bytes()).decode()
p('images.js').write_text('export const plates='+json.dumps([encode('world'+str(i)) for i in range(4)])+',thumbs='+json.dumps([encode(f'island{i:02d}') for i in range(13)]))
subprocess.check_call(['node_modules/.bin/esbuild','src.js','--bundle','--minify','--outfile=bundle.js'])
p('../index.html').write_text(p('shell').read_text().replace('CODEHERE',p('bundle.js').read_text().replace('</script','<\\/script')))

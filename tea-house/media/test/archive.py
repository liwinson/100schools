import os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
from zipfile import ZipFile,ZIP_STORED
import tempfile,json
test=Path(__file__).parent.resolve()
source=test/'archive.zip'
fixture=json.loads((test/'fixture.json').read_bytes())
with ZipFile(source) as z:
 assert z.testzip() is None
 assert all(m.compress_type==ZIP_STORED for m in z.infolist())
 atlas={i:z.read(f['path']) for i,f in enumerate(json.loads(z.read('meeting.json'))['files'],1)}
with tempfile.TemporaryDirectory() as path,sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 page=b.new_page(accept_downloads=True)
 calls=[]
 def router(r):
  u=urlsplit(r.request.url)
  calls.append(u.path)
  assert u.netloc=='tea.invalid'
  if u.path=='/':
   return r.fulfill(content_type='text/html',headers={'content-security-policy':"default-src 'none'; connect-src 'self'; script-src 'self'"},body='<html lang="en"><title>Export</title><a href="/api/v1/meetings/m-first/export/zip">ZIP</a><script src="/zip-client.js" defer></script></html>')
  if u.path=='/zip-client.js':return r.fulfill(path=test.parent/'zip-client.js',content_type='text/javascript')
  if u.path=='/api/v1/meetings/m-first/archive-data':return r.fulfill(json=fixture)
  n=int(u.path.split('/')[-1])
  return r.fulfill(body=atlas[n])
 page.on('console',lambda e:print(e.type,e.text[:240],flush=True))
 page.on('pageerror',lambda e:print(str(e)[:260],flush=True))
 page.route('**/*',router)
 page.goto('https://tea.invalid/')
 print('native savefile picker',page.evaluate("typeof window.showSaveFilePicker"),flush=True)
 page.evaluate("""() => {
   window.streamParts=[];
   window.showSaveFilePicker=async opts=>({createWritable:async()=>new WritableStream({
     write(data){window.streamParts.push(new Uint8Array(data))},
     close(){window.streamDone=true}
   })})
 }""")
 page.locator('a').click()
 page.get_by_text('Archive ready.').wait_for(timeout=6000)
 assert page.evaluate('window.streamDone === true')
 disk=Path(path)/'stream.zip'
 disk.write_bytes(bytes(page.evaluate('async()=>Array.from(new Uint8Array(await new Blob(window.streamParts).arrayBuffer()))')))
 with ZipFile(disk) as z,ZipFile(source) as ref:
  assert z.testzip() is None and z.namelist()==ref.namelist()
  assert all(z.read(n)==ref.read(n) for n in ref.namelist())
 print('Disk stream branch (emulated picker) matches server ZIP',flush=True)
 page.evaluate("window.showSaveFilePicker=undefined")
 with page.expect_download(timeout=6000) as pending:
  page.locator('a').click()
  page.wait_for_timeout(650)
  print(calls,page.locator('body').inner_text()[:120],flush=True)
 file=pending.value
 target=Path(path)/file.suggested_filename
 file.save_as(target)
 with ZipFile(target) as zipr,ZipFile(source) as zip0:
  assert zipr.testzip() is None and zipr.namelist()==zip0.namelist()
  assert all(zipr.read(n)==zip0.read(n) for n in zipr.namelist())
  zipr.extractall(path)
 print('JS browser matches streamed archive',calls)
 pp=b.new_page(java_script_enabled=False)
 pp.goto((Path(path)/'index.html').as_uri())
 pp.locator('img').scroll_into_view_if_needed()
 pp.wait_for_function("document.querySelector('img').naturalWidth>0",timeout=5000)
 assert pp.locator('script').count()==0
 assert pp.locator('article').count()==2
 assert pp.locator('img').evaluate('i=>i.naturalWidth')==1
 print('ZIP offline preview UTF-8 path and scripts disabled OK')
 b.close()

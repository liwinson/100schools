import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 p=browser.new_page()
 calls=[]
 def route(r):
  u=urlsplit(r.request.url)
  calls.append((u.netloc,u.path))
  assert u.netloc=='tea.invalid'
  if u.path=='/':
   return r.fulfill(content_type='text/html',headers={'content-security-policy':"default-src 'none'; connect-src 'self'; script-src 'self'; worker-src 'self'; img-src 'self' blob:"},body='<title>Fixture</title>')
  if u.path=='/photo.heic':return r.fulfill(path=root/'test/fixture.heic',content_type='image/heic')
  assert u.path in ['/preview.js','/heic-worker.js'],u
  return r.fulfill(content_type='text/javascript',path=root/('preview.mjs' if u.path=='/preview.js' else 'heic-worker.js'))
 p.route('**/*',route)
 p.on('console',lambda x:print(x.type,x.text[:100]))
 p.goto('https://tea.invalid/')
 result=p.evaluate("""async()=>{
 const {preview}=await import('/preview.js')
 const input=await (await fetch('/photo.heic')).blob()
 const out=await preview(input), bmp=await createImageBitmap(out);
 const c=document.createElement('canvas'); c.width=bmp.width; c.height=bmp.height
 const ctx=c.getContext('2d');ctx.drawImage(bmp,0,0)
 const color=Array.from(ctx.getImageData(38,20,1,1).data)
 const broken=await preview(new Blob(['invalid'])).then(()=>false,()=>true)
 return [out.type, bmp.width,bmp.height,color,broken]
 }""")
 assert result[:3]==['image/jpeg',76,40] and result[-1]
 assert all(abs(x-y)<8 for x,y in zip(result[3],[25,66,103,255]))
 assert all(netloc=='tea.invalid' for netloc,_ in calls)
 print('HEIC browser decode OK',result,calls)
 browser.close()

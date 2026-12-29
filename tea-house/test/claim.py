from playwright.sync_api import sync_playwright
from pathlib import Path
import os
port=int(os.environ["PORT"])
url='http://127.0.0.1:'+str(port)
claim=Path('private/test-'+str(port)).read_text().strip()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 def login(key):
  p=b.new_page(viewport={'width':390,'height':844})
  p.set_default_timeout(5000)
  p.goto(url+'/')
  p.locator('input[type=password]').fill(key)
  with p.expect_navigation() as resp: p.locator('form.login button').click()
  print('Login response',resp.value.status, p.url,p.locator('.notice').count(), p.locator('code.secret').count())
  return p
 p=login(claim)
 token=p.locator('code.secret').inner_text()
 assert token!=claim and token.startswith('tea_')
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 failed=login(claim)
 assert failed.locator('.notice').count() and not failed.locator('code.secret').count() and not failed.locator('#write').count()
 host=login(token)
 host.locator('nav a[href^="/manage"]').click()
 host.locator('#create-member > summary').click()
 host.locator('form[data-action=member] [name=name]').fill('Test reader')
 with host.expect_navigation() as resp: host.locator('form[data-action=member] button').click()
 member=host.locator('code.secret').inner_text()
 user=login(member)
 assert user.locator('#write').count()
 me=user.evaluate("fetch('/api/v1/me').then(r=>r.json())")
 assert me['role']=='member'
 assert not me.get('digest')
 print('first claim, one-time use, personal sign-in and invite on 390px passed')
 b.close()

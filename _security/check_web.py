"""Offline smoke checks on local build. Needs Python Playwright and Chromium."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]/'dist'
groups=(root/'_headers').read_text().split('/world/wishes*')
class Site(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
 def end_headers(self):
  for block in groups[:2 if self.path.startswith('/world/wishes') else 1]:
   for line in block.splitlines():
    if line.startswith('  '): self.send_header(*line.strip().split(': ',1))
  super().end_headers()
with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(root))) as server, sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 origin=f'http://127.0.0.1:{server.server_port}'
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist'])
 for mobile in ([True] if os.environ.get('MOBILE_ONLY') else [False,True]):
  context=browser.new_context(viewport={'width':390,'height':844} if mobile else {'width':1280,'height':800},has_touch=mobile)
  page=context.new_page()
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.on('console',lambda m: errors.append(m.text[:110]) if 'Content Security Policy' in m.text or '3D town not available' in m.text else None)
  def route(r):
   url=r.request.url
   if url.startswith(origin+'/'): return r.continue_()
   if 'identitytoolkit.googleapis.com' in url: return r.fulfill(json={'idToken':'demo','localId':'demo','refreshToken':'demo'})
   if 'firestore.googleapis.com' in url: return r.fulfill(json=[] if 'runQuery' in url else {'fields':{}})
   return r.fulfill(body='',content_type='application/javascript')
  context.route('**/*',route)
  page.set_default_timeout(150000)
  page.goto(origin+'/')
  assert page.title()
  page.goto(origin+'/world/wishes.html')
  page.clock.install()
  page.fill('#e','demo@example.invalid')
  page.fill('#p','demo-test-only')
  page.click('#f button')
  page.wait_for_selector('#o')
  assert page.evaluate("localStorage.getItem('kw.kurt') === null")
  page.clock.fast_forward(901000)
  page.wait_for_selector('#f')
  assert page.is_hidden('#s') and not page.input_value('#e')
  assert not page.inner_text('#a') and not page.inner_text('#b')
  page.fill('#e','demo@example.invalid')
  page.fill('#p','demo-test-only')
  page.click('#f button')
  page.wait_for_selector('#o')
  page.reload()
  page.wait_for_selector('#f')
  page.close()
  page=context.new_page()
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.on('console',lambda m: errors.append(m.text[:110]) if 'Content Security Policy' in m.text or '3D town not available' in m.text else None)
  page.set_default_timeout(150000)
  page.goto(origin+'/world/')
  page.wait_for_selector('#join')
  page.locator('#nick').fill('Demo', force=True)
  page.locator('#start').click(timeout=150000)
  page.wait_for_selector('#hud',state='visible')
  page.wait_for_selector('canvas',state='visible')
  assert not errors,errors
  print('3D canvas, home and isolated moderation login passed',mobile,flush=True)
  context.close()
 browser.close()
 server.shutdown()

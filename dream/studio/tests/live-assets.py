"""Compare public release bytes. Preserve authored HTML, allowing an edge beacon."""
import hashlib,json,sys,re,html
from urllib.request import Request,urlopen
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.error import URLError
import time
from html.parser import HTMLParser
class Shell(HTMLParser):
    def __init__(self): super().__init__(convert_charrefs=True);self.tokens=[];self.ignoring=False
    def handle_starttag(self,t,attrs):
        attrs=dict(attrs); src=attrs.get('src','')
        if t=='script' and src.startswith('https://static.cloudflareinsights.com/beacon.min.js'):
            self.ignoring=True;return
        self.tokens.append(('start',t,tuple(sorted(attrs.items()))))
    def handle_endtag(self,t):
        if self.ignoring and t=='script':self.ignoring=False;return
        self.tokens.append(('end',t))
    def handle_data(self,d):
        if not self.ignoring and d.strip():self.tokens.append(('text',' '.join(d.split())))
proof=json.loads(Path(sys.argv[1]).read_text());source=Path(sys.argv[2]).read_bytes();host='https://dream.hundredschools.org'
def compare(item):
    path,entry=item
    url=host+('/' if path=='/index.html' else path)+'?build='+entry['hash']
    q=Request(url,headers={'User-Agent':'HundredSchools-Dream/1.0 (+https://dream.hundredschools.org/)','Accept-Encoding':'identity'})
    for attempt in range(3):
        try:
            with urlopen(q,timeout=50) as res:
                data=res.read(); encoding=res.headers.get('Content-Encoding')
                assert res.status==200
            break
        except (URLError,TimeoutError,ConnectionError):
            if attempt==2:raise
            time.sleep(2+attempt)
    if hashlib.sha256(data).hexdigest()==entry['sha']:return
    if path!='/index.html':return (path,len(data),entry['size'],encoding)
    p,q=Shell(),Shell();p.feed(source.decode());q.feed(data.decode())
    if p.tokens!=q.tokens:return ('/index.html authored DOM mismatch',len(p.tokens),len(q.tokens))
    print('All authored HTML elements, attributes and text match after edge processing.',flush=True)
with ThreadPoolExecutor(max_workers=4) as pool:
    problems=[]
    for i,x in enumerate(pool.map(compare,proof['files'].items()),1):
        if x:problems.append(x)
        if i%20==0:print('Compared',i,'assets',flush=True)
assert not problems,problems
print('All',len(proof['files']),'public release entries verified.')

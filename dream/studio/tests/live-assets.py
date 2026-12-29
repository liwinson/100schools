"""Compare public release bytes. Preserve authored HTML, allowing an edge beacon."""
import hashlib,json,sys,re,html
from urllib.request import Request,urlopen
from pathlib import Path
from difflib import SequenceMatcher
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
problems=[]
for path,entry in proof['files'].items():
    url=host+('/' if path=='/index.html' else path)+'?build='+entry['hash']
    with urlopen(Request(url,headers={'User-Agent':'Hundred Schools Dream release check','Accept-Encoding':'identity'}),timeout=45) as res:
        data=res.read(); encoding=res.headers.get('Content-Encoding')
    if hashlib.sha256(data).hexdigest()==entry['sha']:continue
    if path!='/index.html':problems.append((path,len(data),entry['size'],encoding));continue
    l,r=source.decode(),data.decode();changes=SequenceMatcher(a=l,b=r,autojunk=False).get_opcodes()
    print('Shell byte edits',[(op,i,j,x,y,l[i:j][:180],r[x:y][:850]) for op,i,j,x,y in changes if op!='equal'][:12],flush=True)
    p,q=Shell(),Shell();p.feed(l);q.feed(r)
    if p.tokens!=q.tokens:problems.append(('/index.html authored DOM mismatch',len(p.tokens),len(q.tokens)))
    else:print('All authored HTML elements, attributes and text match after edge processing.')
assert not problems,problems
print('All',len(proof['files']),'public release entries verified.')

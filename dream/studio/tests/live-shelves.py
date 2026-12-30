"""Smoke test fixed public catalogue endpoints without opening member rooms."""
import json,concurrent.futures
from urllib.request import urlopen,Request
from urllib.error import HTTPError
from pathlib import Path
saved=json.loads(Path('site/registry.json').read_text())
host='https://dream.hundredschools.org/library-api/'
def read(key):
    q=Request(host+key,headers={'User-Agent':'HundredSchools-Dream/1.0 (+https://dream.hundredschools.org/)','Accept':'application/json'})
    try:
        with urlopen(q,timeout=28) as r:
            assert r.status==200 and r.geturl()==q.full_url
            result=json.load(r)
            assert 'error' not in result
            if '/' in key and key.startswith('read/'):
                print('PASS',key, len(result['lines']),'paragraphs',flush=True)
                assert len(result['lines'])>0 and result['url'].startswith('https://')
            else:
                print('PASS',key, len(result['list']),result['total'],result['pages'],flush=True)
                assert result['id']==key.split('/')[0] and (result['list'] or key=='textbooks')
            return result
    except HTTPError as e:
        print('FAIL',key,e.code,e.headers.get('content-type'),flush=True)
        raise
keys=[k for k in saved if '/' not in k]
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    rows=dict(zip(keys,pool.map(read,keys)))
pages=rows['history']['pages']
if pages>1:read('history/'+str(pages))
read('read/essays/1/0/original')
for k in ('notes','quad'):
    for i,entry in enumerate(rows[k]['list']):
        if k=='notes' and 'time to notice' in entry['name'].lower() or k=='quad' and entry.get('edition'):
            r=read(f'read/{k}/1/{i}/'+('original' if k=='notes' else 'english'))
            assert r['url']==(entry.get('plain') or entry['url'] if k=='notes' else entry['edition'])
            break

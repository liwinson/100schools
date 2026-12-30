"""Smoke test fixed public catalogue endpoints without opening member rooms."""
import json,concurrent.futures,sys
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
if '--all' in sys.argv:
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        feed=[rows['history'],*pool.map(read,('history/'+str(j) for j in range(2,pages+1)))]
    assert [t['page'] for t in feed]==list(range(1,pages+1))
    assert all(t['total']==feed[0]['total'] and t['pages']==pages for t in feed)
    urls=[row['url'] for tab in feed for row in tab['list']]
    assert len(urls)==len(set(urls))==feed[0]['total']
    print('PASS',len(urls),'distinct public history entries in index order',flush=True)
elif pages>1:read('history/'+str(pages))
read('read/essays/1/0/original')
for k in ('notes','quad'):
    for i,entry in enumerate(rows[k]['list']):
        if k=='notes' and 'time to notice' in entry['name'].lower() or k=='quad' and entry.get('edition'):
            r=read(f'read/{k}/1/{i}/'+('original' if k=='notes' else 'english'))
            assert r['url']==(entry.get('plain') or entry['url'] if k=='notes' else entry['edition'])
            break

# Never print a recap or an article body. The URL, structure and ability
# to reach the right end of a volume are the useful assertions.
def confirm_entry(shelf, predicate):
    i,entry=next((i,v) for i,v in enumerate(rows[shelf]['list']) if predicate(v))
    volume=read(f'read/{shelf}/1/{i}/original')
    assert set(volume)=={'url','lines'}
    assert volume['url']==(entry.get('plain') or entry['url'])
    assert all(isinstance(line,str) for line in volume['lines'])
    return len(volume['lines'])
assert confirm_entry('main',lambda v:v['url']=='https://hundredschools.org/text/')>1
assert confirm_entry('archives',lambda v:v['url'].endswith('/tree/main/text-archive/downloads'))>1
assert confirm_entry('archives',lambda v:v['name'].startswith('Rev07 '))>16000
for animal in ['biscuit','isaac']:
    with urlopen(Request(host+'leaf/'+animal,headers={'Accept':'application/json'}),timeout=25) as r:
        result=json.load(r)
        assert r.status==200 and set(result)=={'url','lines'} and len(result['lines'])>0
        print('PASS',animal,'public reading',len(result['lines']))
with urlopen(Request(host+'journal',headers={'Accept':'application/json'}),timeout=25) as r:
    assert r.geturl()==host+'journal' and r.headers.get('Cache-Control')=='no-store'
    result=json.load(r)
    assert set(result)=={'url','lines'} and result['url']=='https://tea.hundredschools.org/recaps'
    assert result['lines'][0]=='Published Tea House recaps' and len(result['lines'])>1
    print('PASS public journal projection, no-store')

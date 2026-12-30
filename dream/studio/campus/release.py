"""Stage only public site files listed in the reviewed release inventory."""
import hashlib,gzip,json,os,re
from pathlib import Path
site=Path('site')
build=Path('build')
transport=build/'transport'
transport.mkdir(exist_ok=True,parents=True)
type_map={'.bin':'application/octet-stream','.js':'text/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp','.wasm':'application/wasm','.glb':'model/gltf-binary','.gz':'application/octet-stream','.txt':'text/plain','.woff2':'font/woff2','.mp3':'audio/mpeg','.json':'application/json'}
files={}
qa=json.loads((build/'walk/report.json').read_text())
pin=os.environ['GITHUB_SHA']
assert re.fullmatch('[0-9a-f]{40}',pin) and qa['source']==pin
release=Path('campus/manifest.txt').read_text().splitlines()
assert sorted(set(release))==release
assert sum(a.startswith('song-') for a in release)==34
assert sum(a.startswith('lantern-') for a in release)==21
assert {'world.wasm','campus.wasm','registry.json','garden-ear.js','index.html','app.js','room.css'}<=set(release)
assert hashlib.sha256(b''.join((site/f'campus-map-e48e7349-{p}.bin').read_bytes() for p in 'ab')).hexdigest()=='c392f0844494c20dd44a815fe16fbe0354fcf741bec8ab7c8ad931844ab479cd'
for name in release:
    assert re.fullmatch(r'[a-z0-9][a-z0-9.-]+',name) and '..' not in name
    p=site/name
    assert p.is_file() and not p.is_symlink()
    data=p.read_bytes()
    assert 0<len(data)<=24*1024**2
    sha=hashlib.sha256(data).hexdigest()
    assert qa['sha256'][name]==sha, f'{name} changed since walkthrough'
    if name in ('app.js','room.css'):
        assert f'./{name}?v={sha[:12]}' in (site/'index.html').read_text()
    zipped=gzip.compress(data,compresslevel=8,mtime=0)
    (transport/(sha[:32]+'.gz')).write_bytes(zipped)
    files['/'+name]=dict(hash=sha[:32],sha=sha,size=len(data),gzLength=len(zipped),type=type_map[p.suffix])
assert len(set(f['hash'] for f in files.values()))==len(files)
proof=dict(commit=pin,chromium=qa,deviceMeasurement=None,files=files)
(build/'proof.json').write_text(json.dumps(proof,indent=2)+'\n')
print('Release',pin,len(files),'assets',sum(x['size'] for x in files.values()),'bytes')

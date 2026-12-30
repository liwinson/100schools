import os,json,hashlib,gzip
from pathlib import Path
from PIL import Image
site=Path('site'); build=Path('build'); transport=build/'transport';transport.mkdir(exist_ok=True)
type_map={'.bin':'application/octet-stream','.js':'text/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp','.wasm':'application/wasm','.glb':'model/gltf-binary','.gz':'application/octet-stream','.txt':'text/plain'}
files={}
for p in sorted(site.iterdir()):
    if not p.is_file() or p.suffix not in type_map: continue
    data=p.read_bytes(); sha=hashlib.sha256(data).hexdigest(); zipped=gzip.compress(data,compresslevel=8,mtime=0)
    parts=[]
    for i in range(0,len(zipped),98304):
        name=sha[:32]+'.%03d'%(i//98304)
        (transport/name).write_bytes(zipped[i:i+98304]);parts.append(name)
    files['/'+p.name]=dict(hash=sha[:32],sha=sha,size=len(data),gzLength=len(zipped),type=type_map[p.suffix],parts=parts)
qa=json.loads((build/'walk/report.json').read_text())
assert qa['source']==os.environ['GITHUB_SHA']
assert '/world.wasm' in files and '/campus.wasm' in files and all('/campus-map-e48e7349-'+k+'.bin' in files for k in ['a','b'])
proof=dict(commit=qa['source'],chromium=qa,deviceMeasurement=None,files=files)
(build/'proof.json').write_text(json.dumps(proof,indent=2)+'\n')
print('Release',qa['source'],len(files),'assets',sum(x['size'] for x in files.values()),'bytes')

import os,json,hashlib,gzip
from pathlib import Path
from PIL import Image
site=Path('site'); build=Path('build'); transport=build/'transport';transport.mkdir(exist_ok=True)
type_map={'.js':'text/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp','.wasm':'application/wasm','.glb':'model/gltf-binary','.gz':'application/octet-stream','.txt':'text/plain'}
files={}
for p in sorted(site.iterdir()):
    if not p.is_file() or p.suffix not in type_map: continue
    data=p.read_bytes(); sha=hashlib.sha256(data).hexdigest(); zipped=gzip.compress(data,compresslevel=8,mtime=0)
    parts=[]
    for i in range(0,len(zipped),98304):
        name=sha[:32]+'.%03d'%(i//98304)
        (transport/name).write_bytes(zipped[i:i+98304]);parts.append(name)
    files['/'+p.name]=dict(hash=sha[:32],sha=sha,size=len(data),gzLength=len(zipped),type=type_map[p.suffix],parts=parts)
art=json.loads((build/'light-report.json').read_text())
qa=json.loads((build/'browser-report.json').read_text())
proof=dict(commit=os.environ.get('GITHUB_SHA'),art=art,chromium=qa,physics='Rapier 0.17.3, fixed 90 Hz step',
           tests=['rigid body contacts and grip release','adaptive XR timing fixture','Blood clearance','indexed picking','pour timing','mocked XR meeting and seated input','Quest keyboard fixture','meeting attachment and WAV contract','projected files and synthetic microphone recording','desktop release','mobile','plain HTML and offline edition'],
           deviceMeasurement=None,files=files)
(build/'proof.json').write_text(json.dumps(proof,indent=2)+'\n')
print(json.dumps({k:v for k,v in proof.items() if k!='files'},indent=2))

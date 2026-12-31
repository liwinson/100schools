"""Bind the public-only Kiln edition to Dream. Run after the four production chapters.
The title and each chapter travel independently. No member or workbench files.
"""
from base64 import b64decode
from gzip import decompress
from pathlib import Path
import argparse, json
from anthology import B, R, bundle, compress, enc, sha256

SITE = R.parent / 'site'
PAGES = ('Wheel','Kiln','Ferry','Inspect')
LIMIT = 256*1024

def write_book():
    texts = {}
    def emit(key,raw):
        chunks = []
        for i in range(0,len(raw),LIMIT):
            part = raw[i:i+LIMIT]
            suffix = sha256(part).hexdigest()[:20]
            name = f'kiln-{suffix}.bin'
            dest = SITE/name
            if dest.exists() and dest.read_bytes()!=part:
                raise RuntimeError('Unexpected existing '+name)
            dest.write_bytes(part)
            chunks.append(suffix)
        texts[key] = [sha256(raw).hexdigest(),len(raw),*chunks]
        print(key, len(raw), len(chunks))

    # The full offline edition deliberately has no runtime dependencies.
    # Keep the actual art, interface and story in sync by reusing its sources.
    skin = ':root{--land:url("data:image/jpeg;base64,'+enc((R/'art/Homecoming.jpg').read_bytes())+'")}\n'
    for family in ('Roman','Italic','Sans','Bold'):
        data=(B/'room'/(family+'.woff')).read_bytes()
        skin+='@font-face{font-family:'+family+';font-display:swap;src:url("data:font/woff;base64,'+enc(data)+'") format("woff")}\n'
    skin+=(R/'shared.css').read_text()+(R/'cover.css').read_text()
    cover=(R/'cover.html').read_text()
    script=(R/'cover.js').read_text()
    assert 'This book runs offline' in cover
    cover=cover.replace('This book runs offline. Your shape and story stay in this tab until you close or reload it.',
        'Chapters load as you open them. Your story stays in this tab. Take a cup to tea and return to the room to set it on the long table. Only its short design code is saved on this device when storage is available.')
    cover=cover.replace('/*css*/',skin).replace('<!--chapters-->','').replace('/*book*/',script)
    emit('Home',compress(cover.encode(),compresslevel=5,mtime=0))
    for name in PAGES:
        data=b64decode(bundle(name).split('>',1)[1].split('<',1)[0],validate=True)
        page=decompress(data)
        if any(k in page for k in (b'window.probe=',b'"vendor":true',b'"roomStats":[',b'"tea":[["data:image/')):
            raise ValueError('Use the release build')
        assert b'window.kilnBook=parent.kilnShelf' in page
        emit(name,data)
    for name in ('River','Wings','Plum','Bare'):
        emit(name,(R/'art'/'wrap'/(name+'.jpg')).read_bytes())
    (B/'kiln-pages.json').write_text(json.dumps(texts,separators=(',',':'))+'\n')

def bind_reviewed():
    """Promote a reviewed candidate without changing any non-Kiln path."""
    import re
    text=(B/'kiln-pages.json').read_text()
    pages=json.loads(text)
    if set(pages)!={'Home',*PAGES,'River','Wings','Plum','Bare'}:
        raise ValueError('Unexpected book contents')
    parts=set()
    for key,(digest,length,*ids) in pages.items():
        h=sha256()
        done=0
        for id in ids:
            if not re.fullmatch('[a-f0-9]{20}',id):
                raise ValueError('Invalid part id')
            name=f'kiln-{id}.bin'
            p=SITE/name
            if p.is_symlink():
                raise ValueError('Unexpected link')
            data=p.read_bytes()
            if not data or len(data)!=min(LIMIT,length-done) or sha256(data).hexdigest()[:20]!=id:
                raise ValueError('Changed bytes in '+name)
            done+=len(data)
            h.update(data)
            parts.add(name)
        if not done or done!=length or h.hexdigest()!=digest:
            raise ValueError('Invalid '+key)
    release=R.parent/'campus/manifest.txt'
    names=release.read_text().splitlines()
    if names!=sorted(set(names)):
        raise ValueError('Review existing inventory first')
    paths=sorted([n for n in names if not re.fullmatch('kiln-[a-f0-9]{20}[.]bin',n)]+list(parts))
    release.write_text('\n'.join(paths)+'\n')
    (R/'edition.json').write_text(text)
    print('Bound',len(parts),'reviewed parts. Inspect the diff before committing.')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--bind-reviewed',action='store_true',help='Select the existing reviewed candidate for Dream')
    if p.parse_args().bind_reviewed:
        bind_reviewed()
    else:
        write_book()

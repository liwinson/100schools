"""Bind finished offline chapters; never fetch a file or execute an imported design."""
from pathlib import Path
from base64 import b64encode
from gzip import compress
from hashlib import sha256
R=Path(__file__).resolve().parent
B=R/'build'
def enc(b):return b64encode(b).decode('ascii')
def bundle(name):
    html=(B/(name+'.html')).read_text()
    if 'window.probe=' in html:raise ValueError('Use the production version of '+name)
    # These pages are built from this same checkout. NEVER add third-party HTML.
    urlfix={
        'Wheel':('Save it and open <b>Kiln.html</b>. Choose My cup to bring your work to the table.',
                 'Choose <b>Take to tea</b> while 3D is available. Save your work before closing this book.'),
        'Kiln':('Bring Old Null a cup you made in <b>Wheel.html</b>. Choose the recipe, GLB or postcard PNG.',
                'Make a cup on the wheel, or bring a recipe, GLB or postcard PNG.')}
    if name in urlfix:
        src,dst=urlfix[name]
        if src not in html:raise ValueError('Check the cross-reference in '+name)
        html=html.replace(src,dst)
    html=html.replace('</head>','<script>window.kilnBook=parent.kilnShelf</script></head>',1)
    return '<script id="page'+name+'" type="application/octet-stream">'+enc(compress(html.encode(),compresslevel=5,mtime=0))+'</script>'
def main():
    text=(R/'cover.html').read_text()
    css=':root{--land:url("data:image/jpeg;base64,'+enc((R/'art/Homecoming.jpg').read_bytes())+'")}\n'
    for name in ('Roman','Italic','Sans','Bold'):
        f=B/'room'/(name+'.woff')
        if f.exists():css+='@font-face{font-family:'+name+';font-display:swap;src:url("data:font/woff;base64,'+enc(f.read_bytes())+'") format("woff")}\n'
    text=text.replace('/*css*/',css+(R/'shared.css').read_text()+(R/'cover.css').read_text())
    text=text.replace('/*book*/',(R/'cover.js').read_text())
    text=text.replace('<!--chapters-->','\n'.join(bundle(k) for k in ('Wheel','Kiln','Ferry','Inspect')))
    out=B/'Crossing.html'
    out.write_bytes(text.encode('utf8'))
    print(out.name,out.stat().st_size,'bytes',sha256(out.read_bytes()).hexdigest())
if __name__=='__main__':main()

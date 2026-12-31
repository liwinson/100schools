"""Pack one private, self-contained job. No upload, Blender, or rental here."""
import argparse, ast, hashlib, json, wave, zipfile
from pathlib import Path

def sha(data):
    return hashlib.sha256(data).hexdigest()

def pack(source, sound, out):
    with wave.open(str(sound),'rb') as w:
        if (w.getnframes(), w.getframerate(), w.getnchannels()) != (2328000,48000,2):
            raise ValueError('Expected a cleared 48.5 s 48 kHz stereo WAV')
    inputs = ('build/kiln.blend','build/Ferry.blend','crossing.py','develop.py')
    d={name:(source/name).read_bytes() for name in (*inputs,'edit.py','render_policy.py',
         'art/type/Roman.woff','art/type/Italic.woff','art/type/Bold.woff',
         'licenses/DM-Sans.txt','licenses/Cormorant.txt')}
    d['film.json']=(json.dumps(dict(samples=12,width=1920,
        files={name:sha(d[name]) for name in inputs}),indent=2)+'\n').encode()
    d['Sound.wav']=sound.read_bytes()
    grade=d['develop.py'].decode()
    d['grading.py']=("import numpy as np\nfrom PIL import Image\n"+
        grade[grade.index("def stock("):grade.index("def render(")]).encode()
    for name in ('run.sh','shoot.py','finish.py','prepare.sh'):
        d[name]=(source/'gpu'/name).read_bytes()
    for name,data in d.items():
        if name.endswith('.py'):ast.parse(data.decode(),filename=name)
    d['CHECKSUMS.txt']=''.join(sha(data)+'  '+name+'\n' for name,data in d.items()).encode()
    out.parent.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(out,'x',compression=zipfile.ZIP_DEFLATED) as z:
        for name,data in d.items():
            item=zipfile.ZipInfo(name,(2026,12,31,0,0,0))
            item.compress_type=zipfile.ZIP_DEFLATED
            z.writestr(item,data)
    with zipfile.ZipFile(out) as z:
        if z.testzip() or set(z.namelist())!=set(d):raise ValueError("Damaged archive")
    print(sha(out.read_bytes()),out)
    print('Job fingerprint for approval',sha(d['CHECKSUMS.txt']))

if __name__=='__main__':
    s=Path(__file__).resolve().parent.parent
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--sound',type=Path,default=s/'build/mix/Sound.wav')
    p.add_argument('--out',type=Path,default=s/'build/Crossing-GPU.zip')
    args=p.parse_args()
    pack(s,args.sound,args.out)

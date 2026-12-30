"""Pack the School's public plates into a single GPU atlas. No remote requests."""
from pathlib import Path
import sys,zipfile,hashlib,io
from PIL import Image
src=Path(sys.argv[1] if len(sys.argv)>1 else 'qa/school.zip')
data=src.read_bytes() if src.is_file() else b''.join(p.read_bytes() for p in sorted(src.glob('Hundred-Schools-Illustrated-v837.zip.part-*')))
if hashlib.sha256(data).hexdigest()!='bf8d5b61f9d35cfe4e313755726dbc09047e7e51b8b281b38b41d9e554e8cb76':raise RuntimeError('Original v837 illustrated archive needed.')
z=zipfile.ZipFile(io.BytesIO(data))
paths=sorted(n for n in z.namelist() if n.endswith('.webp'))
plates=[5,14,18,59,60,62,63,80,11,17,20,29,36,39,41,47,50,52,57,19]
out=Image.new('RGB',(2048,2560),'#eed5a5')
for k,i in enumerate(plates):
 im=Image.open(io.BytesIO(z.read(paths[i]))).convert('RGB')
 print(k,paths[i])
 # Linear transfer into fixed UV cells. The mesh restores the aspect ratio.
 out.paste(im.resize((512,512),Image.Resampling.LANCZOS),(512*(k%4),512*(k//4)))
out.save('site/paintings-v837.webp',method=6,quality=89)

"""JPEG thumbnails from Blender and the offline browser. No online assets."""
from pathlib import Path
from PIL import Image,ImageOps
import argparse
B=Path(__file__).resolve().parent/'build'
D=B/'proofs'
def make(source,dest,size,q=89):
    a=Image.open(source).convert('RGB')
    a.thumbnail((size,size),Image.Resampling.LANCZOS)
    a.save(dest,quality=q,subsampling=0,optimize=True)
def main():
    D.mkdir(exist_ok=True)
    for f in (B/'stills').glob('*.png'):
        make(f,D/(f.stem+'.jpg'),1120 if f.stem=='kiln' else 820)
        a=Image.open(f).convert('RGB')
        a.thumbnail((196,196),Image.Resampling.LANCZOS)
        a.save(D/('icon-'+f.stem+'.webp'),quality=84,method=6)
    for f in (B/'comparison').glob('*.png'):
        if f.stem.split('-')[0] in('before','after'):make(f,D/(f.stem+'.jpg'),1250,91)
if __name__=='__main__':main()

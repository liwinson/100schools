"""Make the local OFL lettering subset. No third-party runtime font request."""
from pathlib import Path
import hashlib,re,sys
sys.path.insert(0,'qa/font-deps')
from fontTools.ttLib import TTFont
from fontTools import subset
import urllib.request
family='LXGWWenKaiTC-Regular'
target=Path('qa/letters')
target.mkdir(exist_ok=True,parents=True)
for file in [family+'.ttf','OFL.txt']:
 dest=target/(file if file.endswith('ttf') else family+'-OFL.txt')
 if not dest.exists():dest.write_bytes(urllib.request.urlopen('https://raw.githubusercontent.com/google/fonts/main/ofl/lxgwwenkaitc/'+file).read())
raw=target/(family+'.ttf')
assert hashlib.sha256(raw.read_bytes()).hexdigest()=='4fcc5aec11cbbf737b0cfab7b63796f7f280087a7a656b2f13342cd5e5318d95'
font=TTFont(raw,recalcTimestamp=False)
alltext='松雪葦蕨葉竹柳雲霧蓮荷梅苔鳶曉月溪露蘭楓樺雨暮石客零一二三四五六七八九甲乙丙丁戊己庚辛壬癸東南西北天地水火風山澤雷日行知止居飲讀夢蝶茶百家學苑'+''.join(p.read_text() for folder in ['academy','social','campus','.'] for p in Path(folder).glob('*.js'))
chars=sorted(set(re.findall('[\u3400-\u9fff]',alltext)))
missing=[c for c in chars if ord(c) not in font.getBestCmap()]
if missing:raise ValueError('Missing glyphs: '+''.join(missing))
o=subset.Options()
o.name_IDs=[0,1,2,3,4,5,6,13,14]
s=subset.Subsetter(options=o);s.populate(text=''.join(chars));s.subset(font)
for record in font['name'].names:
 if record.nameID in [1,3,4,6]:record.string='DreamInk'.encode(record.getEncoding())
font.flavor='woff2';font.save('site/dream-ink.woff2')
Path('site/ink-license.txt').write_bytes((target/(family+'-OFL.txt')).read_bytes())
print('Traditional brush subset:',len(chars),'glyphs',Path('site/dream-ink.woff2').stat().st_size,'bytes')

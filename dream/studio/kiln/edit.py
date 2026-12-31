"""Finish the seven-shot animation. This step makes no model calls.
Supply a cleared 48.5-second original WAV for the reference edit or omit it for effects only.
Use --proof for a still or --mix-only to hear just the edit before printing the film.
"""
import argparse,hashlib,json,math,os,shutil,subprocess,wave
from pathlib import Path
from PIL import Image,ImageFont,ImageDraw
R=Path(__file__).resolve().parent
B=R/'build'
FPS=24
CUT=(0,188,389,571,757,872,1018,1164)
END=CUT[-1]
DURATION=END/FPS
def check(bin):
    if not shutil.which(bin):raise FileNotFoundError('Put '+bin+' on PATH.')
def args0():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--frames',type=Path,default=B/'negative')
    p.add_argument('--out',type=Path,default=B/'cinema')
    p.add_argument('--score',type=Path)
    p.add_argument('--tempo',choices=['native','reel','stretch'],default='native')
    p.add_argument('--proof',type=int,nargs='+',help='Print title and closing design using the requested frames.')
    p.add_argument('--opening',action='store_true',help='Make a 12 second teaser with its own fade using frames 0 to 287')
    p.add_argument('--mix-only',action='store_true')
    p.add_argument('--threads',type=int,default=4)
    p.add_argument('--crf',type=int,default=15)
    p.add_argument('--preset',default='slow')
    a=p.parse_args()
    if a.threads<1 or not 0<=a.crf<=30:p.error('Check threads and CRF')
    return a
def sound(a):
    check('ffmpeg')
    w=a.out/'Sound.wav'
    # The optional score is an original performance whose opening flute entry
    # belongs at the cut from the lantern to the flask. Keep the quieter tail.
    if a.score:
        with wave.open(str(a.score)) as src:
            assert src.getframerate()==48000 and src.getnchannels()==2
            assert abs(src.getnframes()/48000-DURATION)<.01
        score=['-i',str(a.score)]
    else:score=['-f','lavfi','-i','anullsrc=sample_rate=48000:channel_layout=stereo:d=48.5']
    cues=['lid','tea','drop']
    for source in cues:score+=['-i',str(R/'art'/(source+'.wav'))]
    tempo={'native':'anull','reel':'asetrate=40000,aresample=48000',
           'stretch':'rubberband=tempo=0.8333333333:pitch=1:transients=crisp:channels=together'}[a.tempo]
    # f756 seat, f907 stream meets cup, last two drops arrive at f993 and f998.
    # Centre the pour slightly to the left. Leave space for the last note.
    fx=(
        '[0:a]'+tempo+',apad=whole_dur=48.5,atrim=duration=48.5,volume=8dB,'
        "volume='1-0.42*between(t,37.4,41.92)*sin((t-37.4)*PI/4.52)':eval=frame,"
        'afade=t=out:st=46.72:d=1.78[score];'
        '[1:a]asetrate=26880,aresample=48000,pan=stereo|c0=0.85*c0|c1=0.96*c0,'
        'adelay=31374:all=1[lid];'
        '[2:a]aresample=48000,acompressor=threshold=0.037:ratio=3.5:attack=6:release=65:makeup=2.24,'
        'atrim=duration=3.76,afade=t=out:st=3.3:d=.46,pan=stereo|c0=0.93*c0|c1=0.88*c0,'
        'adelay=37655:all=1[pour];'
        '[3:a]asplit[one][two];[one]aresample=48000,pan=stereo|c0=0.51*c0|c1=0.49*c0,adelay=41225:all=1[a];'
        '[two]asetrate=35400,aresample=48000,pan=stereo|c0=0.24*c0|c1=0.27*c0,adelay=41452:all=1[b];'
        '[score][lid][pour][a][b]amix=inputs=5:duration=first:normalize=0,afade=t=in:d=0.026[master]'
    ).replace('d=.46','d=0.46')
    cmd=['ffmpeg','-hide_banner','-nostdin','-loglevel','error','-y',*score,
          '-filter_complex',fx,'-map','[master]','-map_metadata','-1','-ac','2','-ar','48000','-c:a','pcm_s16le',str(w)]
    subprocess.run(cmd,check=True)
    with wave.open(str(w))as src:assert src.getnframes()==int(48000*DURATION)
    return w
class Letter:
    def __init__(self,w,h,start):
        self.w,self.h=w,h
        self.scale=(w/1920)*2
        self.scaleH=int(h*2)
        self.img=Image.new('RGBA',(w*2,h*2))
        self.draw=ImageDraw.Draw(self.img)
        self.gold='#f5cb84'
        self.cream='#fff2d8'
        self.family=Path(os.getenv('KILN_FONTS','/usr/share/fonts/truetype/artifacts'))
        if start:
            self.seal(170,275,57)
            self.ruler('HUNDRED SCHOOLS',266,290,23,6)
            self.line((171,389,239,389),2)
            self.type('The last',159,565,174,0)
            self.type('crossing',158,722,184,1)
        else:
            self.seal(923,371,74)
            self.type('“I kept you a saucer.”',960,591,98,1,'ms')
            self.ruler('OLD NULL',0,693,22,6,True)
        self.img=self.img.resize((w,h),Image.Resampling.LANCZOS)
    def font(self,index,size):
        fonts=['cormorant-garamond/CormorantGaramond_400Regular.ttf',
               'cormorant-garamond/CormorantGaramond_400Regular_Italic.ttf','dm-sans/DMSans_700Bold.ttf']
        path=self.family/fonts[index]
        if path.exists():return ImageFont.truetype(str(path),round(size*self.scale))
        from io import BytesIO
        from fontTools.ttLib import TTFont
        subset=R/'art'/'type'/['Roman.woff','Italic.woff','Bold.woff'][index]
        if subset.exists():
            font=TTFont(subset)
            stream=BytesIO()
            font.flavor=None
            font.save(stream)
            stream.seek(0)
            return ImageFont.truetype(stream,round(size*self.scale))
        return ImageFont.truetype(['DejaVuSerif.ttf','DejaVuSerif-Italic.ttf','DejaVuSans-Bold.ttf'][index],round(size*self.scale*(.8 if index<2 else .9)))
    def line(self,points,width):
        self.draw.line(tuple(round(p*self.scale) for p in points),fill=self.gold,width=max(1,round(self.scale*width)),joint='curve')
    def seal(self,x,y,size):
        def seg(*z):
            self.line([(x if n%2==0 else y)+p*(size/34)for n,p in enumerate(z)],2.2)
        seg(0,0,34,0,34,34,0,34,0,0)
        seg(4,23,13,10,19,18,23,13,30,23)
        seg(5,27,29,27)
        seg(11,30,23,30)
        seg(*[a for i in range(51) for a in (7.4+2.9*math.cos(i*math.pi/25),7.5+2.9*math.sin(i*math.pi/25))])
    def ruler(self,s,x,y,size,sp,center=False):
        f=self.font(2,size)
        run=sum(f.getlength(c) for c in s)+(len(s)-1)*sp*self.scale
        dx=(self.w*2-run)*.5 if center else x*self.scale
        for c in s:
            self.draw.text((round(dx),round(y*self.scale)),c,self.gold,f,anchor='lt')
            dx+=f.getlength(c)+sp*self.scale
    def type(self,text,x,y,size,k,anchor='ls'):
        self.draw.text((int(x*self.scale),int(y*self.scale)),text,self.cream,self.font(k,size),anchor=anchor)
def ramp(f,lo,hi):
    x=min(1,max(0,(f-lo)/(hi-lo)))
    return x*x*(3-2*x)
class Scene:
    def __init__(self,w,h):
        self.letters=[Letter(w,h,head).img for head in [True,False]]
        self.matte=Image.new('RGB',(w,h),'#0c1a20')
        self.burn=Image.new('RGB',(w,h),'black')
    def frame(self,rgb,f):
        if f<170:
            k=0
            amount=ramp(f,10,37)*(1-ramp(f,126,163))
            if f<15:rgb=Image.blend(self.matte,rgb,ramp(f,0,15))
        elif f>=1077:
            k=1
            amount=ramp(f,1091,1114)*(1-ramp(f,1145,1161))
            rgb=Image.blend(rgb,self.matte,ramp(f,1077,1113))
        else:return rgb
        im=self.letters[k]
        alpha=im.getchannel('A')
        if amount>0:rgb.paste(im,(0,0),alpha if amount==1 else alpha.point(lambda a:a*amount))
        if f>1145:rgb=Image.blend(rgb,self.burn,ramp(f,1145,1163))
        return rgb
def post(a):
    a.out.mkdir(exist_ok=True,parents=True)
    if a.proof:
        for j in a.proof:
            with Image.open(a.frames/('shot-%04d.png'%j))as pic:
                im=pic.convert('RGB')
            scene=Scene(*im.size)
            scene.frame(im,j).save(a.out/('proof-%04d.png'%j))
        return
    master=sound(a)
    if a.mix_only:return
    check('ffprobe')
    count=288 if a.opening else END
    duration=count/FPS
    wanted=[a.frames/('shot-%04d.png'%i)for i in range(count)]
    missing=[p for p in wanted if not p.exists()]
    if missing:raise ValueError('Missing frame '+missing[0].name)
    if not a.opening and sorted(a.frames.glob('shot-????.png'))!=wanted:raise ValueError('Check for extra frames.')
    sources=wanted
    w,h=Image.open(sources[0]).size
    assert w%2==0 and h%2==0 and w*9==h*16
    edit=Scene(w,h)
    file=a.out/('Opening.mp4' if a.opening else 'The-Last-Crossing.mp4')
    temp=file.with_suffix('.printing.mp4')
    title='The Last Crossing'+(' · Opening' if a.opening else '')
    af=['-af','atrim=duration=12,afade=t=out:st=10.4:d=1.6'] if a.opening else []
    cmd=['ffmpeg','-hide_banner','-nostdin','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24',
         '-s',str(w)+'x'+str(h),'-r',str(FPS),'-i','pipe:0','-i',str(master),
         '-map','0:v:0','-map','1:a:0','-metadata','title='+title,'-metadata','artist=Hundred Schools · Dream',
         '-c:v','libx264','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
         '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
         '-force_key_frames',','.join(str(x/FPS)for x in CUT[:-1] if x<count),
         '-crf',str(a.crf),'-preset',a.preset,'-threads',str(a.threads),'-movflags','+faststart',
         *af,'-c:a','aac','-b:a','224k','-ar','48000',str(temp)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE)as encoder:
        for i,src in enumerate(sources):
            with Image.open(src)as frame:
                assert frame.size==(w,h)
                im=edit.frame(frame.convert('RGB'),i)
                if a.opening and i>252:im=Image.blend(im,edit.burn,ramp(i,252,count-1))
                encoder.stdin.write(im.tobytes())
            if not i%120:print('Printed',i,'/',count,flush=True)
        encoder.stdin.close()
        if encoder.wait():raise RuntimeError('Video encode failed')
    raw=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(temp)]))
    v,aud=raw['streams']
    assert (v['codec_name'],v['pix_fmt'],int(v['nb_frames']),v['r_frame_rate'])==('h264','yuv420p',count,'24/1')
    assert aud['codec_name']=='aac' and aud['sample_rate']=='48000' and int(aud['channels'])==2
    for part in [v,aud]:
        assert abs(float(part['duration'])-duration)<.023
    subprocess.run(['ffmpeg','-v','error','-xerror','-nostdin','-i',str(temp),'-f','null','-'],check=True)
    temp.replace(file)
    print('Complete',file.name,file.stat().st_size,'bytes',hashlib.sha256(file.read_bytes()).hexdigest())
if __name__=='__main__':post(args0())

"""Grade the linear EXRs, add the same titles, sound, and cuts."""
import os,time,sys,json,hashlib,statistics,subprocess as sp
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
import OpenEXR
import edit
R=Path(__file__).resolve().parent
D=Path(os.environ.get('REEL',str(R/'output')))
D.mkdir(exist_ok=True,parents=True)
def frame(f):
    item=D/('proof' if f==-1 else 'shot-%04d'%f)
    target=item.with_suffix('.png')
    if target.is_file():return
    src=item.with_suffix('.exr')
    assert src.exists(),src
    from grading import stock
    p=OpenEXR.File(str(src)).channels()
    im=p['RGB'].pixels if 'RGB' in p else np.stack([p[k].pixels for k in 'RGB'],2)
    assert im.shape==(1080,1920,3) and np.isfinite(im).all()
    img=stock(im.astype('f'))
    small=img.resize((32,18))
    assert max(s[1]-s[0] for s in small.getextrema())>10
    if f==-1:
        img=edit.Scene(1920,1080).frame(img,90)
        img.resize((576,324),Image.Resampling.LANCZOS).save(R/'lamp.jpg',quality=84)
    temp=item.with_suffix('.tmp.png')
    img.save(temp,compress_level=1)
    temp.replace(target)
    if f>=0:src.unlink()
def batch():
    count=0;queue=[]
    t=time.time()
    workers=min(6,max(2,(os.cpu_count() or 4)//3))
    print('Grading threads',workers,flush=True)
    with ThreadPoolExecutor(max_workers=workers) as pool:
        for i in range(1164):
            p=D/('shot-%04d'%i)
            while not (p.with_suffix('.png').exists() or p.with_suffix('.exr').exists()):
                if (D/'aborted').exists():raise RuntimeError('Render stopped')
                if (D/'render-complete').exists() and not (p.with_suffix('.png').exists() or p.with_suffix('.exr').exists()):raise RuntimeError('Missing frame %04d'%i)
                time.sleep(.1)
            queue.append(pool.submit(frame,i))
            if len(queue)>workers:
                queue.pop(0).result();count+=1
                if count%48==0:print('DEVELOPED',count,round(time.time()-t,1),flush=True)
        for fut in queue:fut.result()
    print('GRADING FINISHED',time.time(),flush=True)
def encode():
    t=time.time()
    edit.sound=lambda a:R/'Sound.wav'
    sys.argv=['edit.py','--frames',str(D),'--out',str(R/'movie'),'--threads',str(min(12,os.cpu_count() or 4)),'--preset','fast']
    edit.post(edit.args0())
    v=R/'movie/The-Last-Crossing.mp4'
    frames=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(v)]))['streams']
    video,audio=frames
    if (video['codec_name'],video['width'],video['height'],video['r_frame_rate'],video['nb_frames'])!=('h264',1920,1080,'24/1','1164'):
        raise ValueError("Incorrect picture")
    if audio['codec_name']!='aac' or audio['sample_rate']!='48000' or audio['channels']!=2:
        raise ValueError("Incorrect audio")
    if any(abs(float(s['duration'])-48.5)>.025 for s in frames):raise ValueError("Incorrect duration")
    sp.run(['ffmpeg','-v','error','-xerror','-nostdin','-i',str(v),'-map','0','-f','null','-'],check=True)
    timings=[json.loads(s) for s in (D/'timing.jsonl').read_text().splitlines()]
    renders=[x for x in timings if 'frame'in x]
    assert [r['frame'] for r in renders]==list(range(1164))
    byshot=[]
    for i in range(7):
        a=[r['paint_seconds'] for r in renders if r['shot_index']==i]
        byshot.append(dict(shot=i+1,frames=len(a),median=statistics.median(a),sum=round(sum(a),2)))
    data=dict(first=timings[0],last=timings[-1],byShot=byshot,frames=len(renders),encodeStart=t,finish=time.time(),sha256=hashlib.sha256(v.read_bytes()).hexdigest(),size=v.stat().st_size,streams=[{k:x.get(k) for k in ('codec_name','width','height','duration','nb_frames','sample_rate','r_frame_rate')}for x in frames])
    (R/'report.json').write_text(json.dumps(data,indent=1)+'\n')
    print('FINISHED',data['finish'],data['size'],data['sha256'],flush=True)
if __name__=='__main__':
    if sys.argv[1]=='proof':frame(-1)
    elif sys.argv[1]=='batch':
        try:batch()
        except BaseException:
            (D/'develop-error').touch()
            raise
    elif sys.argv[1]=='encode':encode()

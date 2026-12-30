"""Level original Sound takes, keep their WAV/.dat private, distill web tracks.
Pass a local JSON object mapping area key to source WAV. No web requests."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json,sys,wave,subprocess,re,os,hashlib,tempfile
T=json.loads(Path(sys.argv[1]).read_text())
def run(args):
 return subprocess.run(['ffmpeg','-hide_banner','-nostdin','-nostats',*args],check=True,capture_output=True,text=True).stderr
def read(l):
 return json.loads(l[l.rfind('{'):l.rfind('}')+1])
def song(item):
 k,path=item
 assert re.fullmatch('[a-z]+',k)
 with wave.open(path,'rb') as i:
  assert (i.getframerate(),i.getsampwidth(),i.getnchannels())==(48000,2,2)
  seconds=i.getnframes()/48000
 chain=f'afade=t=in:st=0:d=.14,afade=t=out:st={seconds-1.4}:d=1.37'.replace('d=.14','d=0.14')
 target='loudnorm=I=-21:TP=-2.5:LRA=12:print_format=json'
 orig=read(run(['-i',path,'-af',chain+','+target,'-f','null','-']))
 params=':'.join([key+'='+orig[field] for key,field in [('measured_I','input_i'),('measured_LRA','input_lra'),('measured_TP','input_tp'),('measured_thresh','input_thresh'),('offset','target_offset')]])
 with tempfile.TemporaryDirectory() as tmp:
  mix=str(Path(tmp)/'master.wav')
  final=str(Path(tmp)/'track.mp3')
  run(['-n','-i',path,'-map_metadata','-1','-af',chain+','+target+':linear=true:'+params,'-ar','48000','-ac','2',mix])
  run(['-n','-i',mix,'-map_metadata','-1','-codec:a','libmp3lame','-b:a','112k',final])
  levels=read(run(['-i',final,'-af',target,'-f','null','-']))
  audible=run(['-i',final,'-af','silencedetect=n=-54dB:d=2.5','-f','null','-'])
  pauses=[l.split('silence_')[1] for l in audible.splitlines() if 'silence_' in l]
  n=len(subprocess.check_output(['ffmpeg','-v','error','-i',final,'-f','s16le','-ar','48000','-ac','2','-']))/192000
  assert abs(n-seconds)<.07 and -28<float(levels['input_i'])<-16 and float(levels['input_tp'])<-.1,(k,n,seconds,levels)
  data=Path(final).read_bytes()
  Path('site/song-'+k+'.mp3').write_bytes(data)
  print(k,n,levels['input_i'],levels['input_tp'],len(data),hashlib.sha256(data).hexdigest()[:12],pauses,flush=True)
with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(song,T.items()))

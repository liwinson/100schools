"""Edit our single 12 s Sound Foley reel into three optional, offline effects.
No source or continuation file is needed to use the included effect clips.
"""
import argparse,subprocess
from pathlib import Path
from math import isclose
import wave
A=Path(__file__).resolve().parent/'art'
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',type=Path)
    a=p.parse_args()
    with wave.open(str(a.source)) as w:assert isclose(w.getnframes()/w.getframerate(),12.)
    # Trim the silence between cues, make headroom for the loudest transient,
    # fade edges, roll off high-frequency splash and encode a mono 32 kHz PCM track.
    for name,start,dur,level,lo,hi in [
        ('lid',.593,.58,10.,95,10800),('drop',9.026,.921,4.5,100,10800)]:
        af=f"highpass=f={lo},lowpass=f={hi},volume={level}dB,afade=t=in:st=0:d=0.012,afade=t=out:st={dur*.74}:d={dur*.26}"
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-y','-ss',str(start),'-t',str(dur),
            '-i',str(a.source),'-af',af,'-map_metadata','-1','-ac','1','-ar','32000','-c:a','pcm_s16le',str(A/(name+'.wav'))],check=True)
    # Only the very last bead makes a sound. Cut past the first two transients
    # of the larger rain drop. Leave the laminar part of the pour silent.
    soft=("atrim=start=0.132:end=0.52,asetpts=PTS-STARTPTS,afade=t=in:d=0.009,"
          "lowpass=f=1800,volume=-16dB,afade=t=out:st=0.16:d=0.18")
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-y','-i',str(A/'drop.wav'),
        '-af',soft,'-map_metadata','-1','-ac','1','-ar','32000','-c:a','pcm_s16le',str(A/'tea.wav')],check=True)
if __name__=='__main__':main()

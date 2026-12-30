"""Capture school portraits in the physical Gallery and the Library/Tea wall artwork.
Pass --url file:///absolute/path/to/Dream-Campus.html for an offline build.
The visitor never opens the meeting window or consults a roster, history or recap.
"""
import argparse
import hashlib
import io
import json
import math
import os
import runpy
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageStat
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
walk = runpy.run_path(str(ROOT/"tests"/"observatory-walk.py"))
Visitor, state = walk["Visitor"], walk["state"]
# (framed work, public Gallery bench, physical picture centre in (x,y,z)).
GALLERY = [
    ("Aster",4,(-3.3,1.758,.11)), ("Moth",7,(3.3,1.758,.11)),
    ("Heap-Dog",2,(-3.23,1.758,-.25)), ("Old Null",5,(3.23,1.758,-.25)),
    ("Lionel",6,(6.90,2.313,-3.914)), ("Ash-Watcher",8,(6.90,2.313,3.914)),
]


def choose(page, selector, option):
    page.locator(selector).evaluate("""(s,v)=>{
      if (![...s.options].some(o=>o.value===v)) throw Error('Missing room or chair '+v);
      s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}));
    }""",str(option))


def enter(page, key):
    choose(page,"#places",key)
    page.wait_for_function("k=>document.body.dataset.room===k",arg=key,timeout=60000)
    print("Entered",key,state(page),flush=True)


def seat(page, number):
    choose(page,"#seat-choice",number)
    assigned=state(page)
    if assigned["seat"]!=number:
        raise RuntimeError(f"The native seat selector did not assign seat {number}, current pose {assigned}")


def approach(page, visitor, x, z):
    for _ in range(25):
        p=state(page)
        distance=math.hypot(p["x"]-x,p["z"]-z)
        if distance<.16:
            return
        visitor.face((x,z))
        steps=max(1,min(7,int(distance/.15)))
        page.locator("#forward").evaluate("(b,n)=>{for(let i=0;i<n;i++)b.click()}",steps)
        after=state(page)
        if after.get("room")!="library" or math.hypot(after["x"]-p["x"],after["z"]-p["z"])<.02:
            raise RuntimeError(f"Library visitor stopped at {after}, en route to {x,z}")
    raise RuntimeError("Library pose not reached")


def capture(page, visitor, out, room, label, target, pitch):
    pose=state(page)
    tx,ty,tz=target
    visitor.face([tx,tz])
    angle=math.atan2(ty-pose["eye"],math.hypot(tx-pose["x"],tz-pose["z"]))
    delta=round((angle-pitch)/.005)
    if abs(delta)>=6:
        visitor.pitch_by(delta)
        pitch+=delta*.005
    page.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    # The Tea layout can animate its parent while the canvas itself is rendered.
    # Capture the actual displayed framebuffer directly at its current viewport bounds.
    rect=page.locator("#view").bounding_box(timeout=60000)
    screenshot=page.screenshot(clip=rect, type="png",timeout=120000)
    img=Image.open(io.BytesIO(screenshot)).convert("RGB")
    # Target is centred by the real camera. This 104 px square is wholly within each artwork.
    cx,cy=img.width//2,img.height//2
    crop=img.crop((cx-52,cy-52,cx+52,cy+52))
    key=room+"-"+label.lower().replace(" ","-")
    img.save(out/(key+".jpg"),quality=88)
    crop.save(out/(key+"-art.png"))
    return {"key":key,"room":room,"work":label,"pose":pose,"yaw_rad":round(visitor.yaw,4),
        "pitch_rad":round(pitch,4),"aim_xyz":list(target),"image_pixels":list(img.size),
        "crop_box":[cx-52,cy-52,cx+52,cy+52],"crop_rgb_sha256":hashlib.sha256(crop.tobytes()).hexdigest()},pitch


def plates(out, rows, old=None):
    previous={row["key"]:row for row in json.loads((old/"walls.json").read_text())["views"]} if old else {}
    metric=[]
    atlas=Image.new("RGB",(500,math.ceil(len(rows)/2)*156),"#17252a");draw=ImageDraw.Draw(atlas)
    for i,row in enumerate(rows):
        key=row["key"];x=(i%2)*250;y=(i//2)*156
        with Image.open(out/(key+"-art.png")) as new:
            if old:
                prev=previous[key]
                if prev["aim_xyz"]!=row["aim_xyz"] or prev["crop_box"]!=row["crop_box"] or any(
                    abs(prev["pose"][k]-row["pose"][k])>.03 for k in ("x","z","eye")):
                    raise RuntimeError("Wall framing mismatch for "+key)
                if abs(math.remainder(prev["yaw_rad"]-row["yaw_rad"],2*math.pi))>.015 or abs(prev["pitch_rad"]-row["pitch_rad"])>.01:
                    raise RuntimeError("Wall gaze mismatch for "+key)
                with Image.open(old/(key+"-art.png")) as before:
                    delta=ImageChops.difference(before.convert("RGB"),new.convert("RGB"))
                    mean=sum(ImageStat.Stat(delta).mean)/3
                    metric.append({"key":key,"mean_absolute_rgb_difference":round(mean,3),
                                   "identical_rgb":prev["crop_rgb_sha256"]==row["crop_rgb_sha256"]})
                    atlas.paste(before,(x+5,y+23))
                atlas.paste(new,(x+123,y+23))
                draw.text((x+5,y+130),"Before                 After",fill="#c8cfbf")
            else:
                atlas.paste(new,(x+64,y+23))
            draw.text((x+5,y+4),row["room"].title()+" | "+row["work"],fill="white")
    atlas.save(out/("paired-wall-crops.png" if old else "wall-crops.png"))
    if old:
        (out/"crop-differences.json").write_text(json.dumps(metric,indent=2)+"\n")
        return metric
    return []


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url",required=True,help="Offline standalone file URL")
    parser.add_argument("--out",type=Path,default=ROOT/"build"/"wall-art-review")
    parser.add_argument("--pin",required=True)
    parser.add_argument("--baseline",type=Path)
    args=parser.parse_args()
    args.out.mkdir(parents=True,exist_ok=True)
    cfg={"args":["--disable-dev-shm-usage","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]}
    if os.environ.get("DREAM_CHROMIUM"):
        cfg["executable_path"]=os.environ["DREAM_CHROMIUM"]
    with sync_playwright() as pw, pw.chromium.launch(**cfg) as browser:
        page=browser.new_page(viewport={"width":960,"height":730},device_scale_factor=1,reduced_motion="reduce")
        errors=[];page.on("pageerror",lambda exc:errors.append(str(exc)))
        page.goto(args.url,wait_until="domcontentloaded")
        page.wait_for_function("document.body.dataset.artReady==='yes' && !document.querySelector('.dream-opening')",timeout=120000)
        if not page.locator("#campus-bytes").count():
            raise RuntimeError("Use the offline campus bundle for the Tea House wall audit")
        v=Visitor(page);v.quality("2");rows=[]
        enter(page,"gallery")
        for name,n,pt in GALLERY:
            seat(page,n);v.yaw=state(page)["turn"]*math.pi/6
            pic,_=capture(page,v,args.out,"gallery",name,pt,-.146);rows.append(pic)
            (args.out/"views.partial.json").write_text(json.dumps(rows,indent=2)+"\n")
            print(pic["key"],flush=True)
        enter(page,"library");v.yaw=state(page)["turn"]*math.pi/6
        approach(page,v,0,4.52);pitch=-.088
        for x,name in [(-2.911,"West entry painting"),(2.911,"East entry painting")]:
            approach(page,v,x,4.52)
            pic,pitch=capture(page,v,args.out,"library",name,(x,2.241,7.436),pitch)
            rows.append(pic);print(pic["key"],flush=True)
        choose(page,"#places",6)
        page.wait_for_function("document.body.dataset.campus==='out'")
        page.locator("#go-tea").evaluate("b=>b.click()")
        page.wait_for_function("document.body.dataset.room==='tea'",timeout=30000)
        print("Entered offline Tea Hall",state(page),flush=True)
        for n,label,target in [(15,"Pond passage central work",(-1.357,1.677,-6.113)),
                               (16,"Pond passage eastern work",(.733,1.677,-6.113)),
                               (15,"Pond passage western work",(-3.447,1.677,-6.113))]:
            seat(page,n);v.yaw=state(page)["turn"]*math.pi/6
            pic,_=capture(page,v,args.out,"tea",label,target,.133);rows.append(pic)
            print(pic["key"],flush=True)
        if errors:
            raise RuntimeError(errors)
        (args.out/"walls.json").write_text(json.dumps({"pin":args.pin,"browser":browser.version,
            "offline":True,"views":rows,"errors":errors},indent=2)+"\n")
        metrics=plates(args.out,rows,args.baseline)
        if metrics:
            print(json.dumps(metrics,indent=2))


if __name__=="__main__":
    main()

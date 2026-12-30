"""Photograph the public exteriors from reproducible, physically walkable positions.
Run from dream/studio after constructing site/, or point --url at a local standalone.
--baseline takes a completed evidence directory and emits four matched comparison pairs.
"""

import argparse
import contextlib
import json
import math
import os
import runpy
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
WALK = runpy.run_path(str(ROOT / "tests" / "observatory-walk.py"))
Visitor, state, serve = WALK["Visitor"], WALK["state"], WALK["serve"]
VIEWS = (
    ("library", "Library east entrance", 4, -12.2, -3, -16, -1.25, 0.16),
    ("library-side", "Library south side", 4, -20.3, 12.5, -22, 10, 0.13),
    ("commons", "Teaching & Commons west entrance", 5, 12.4, 3.7, 16, 1.35, 0.16),
    ("commons-side", "Teaching & Commons south side", 5, 24.6, 14.6, 24, 12, 0.12),
    ("tea", "Tea House south frontage", 6, 3.8, -10.9, 1.5, -14, 0.16),
    ("tea-side", "Tea House east bypass wall", 8, 8.5, -19.55, 6.6, -21, 0.11),
    ("tea-porch", "Tea House north patio", 9, 1.55, -29.35, 3.6, -26, 0.14),
    ("observatory", "Observatory landing frontage", 41, 22.3, -58.45, 20, -59.95, 0.25),
    ("observatory-side", "Observatory west side", 41, 12.65, -62.05, 14.30, -63.15, 0.18),
    ("laboratory", "Science Laboratory measuring yard", 14, 18.9, 23.1, 22, 21.2, 0.18),
    ("atrium", "Atrium covered passage", 1, 1.05, 24.8, 2.55, 21, 0.22),
    ("registrar", "Registrar west office", 1, -6.25, 27.1, -7.1, 23.51, 0.18),
    ("waiting", "Waiting Room east office", 1, 4.6, 26.8, 5.34, 23.51, 0.19),
    ("sorting", "Sorting Office east wing", 1, 10.8, 26.8, 10, 23.51, 0.18),
    ("scriptorium", "Scriptorium east window", 11, -20.7, -51.7, -22.1, -54.55, 0.18),
    ("field", "Field Pavilion porch and desk", 12, -3.3, -52.1, -4.9, -54.9, 0.19),
    ("fog", "Fog Hut lower eaves", 39, -45.5, -52.65, -47.1, -55.2, 0.15),
    ("commune", "Common room door and porch", 40, 37.75, -43.3, 36, -46, 0.18),
    ("shed", "Potting shed public tool wall", 10, -20.65, 21.45, -19.5, 24.95, 0.16),
    ("village-planter", "Village house with planted sill", 40, 30.2, -37.5, 31.3, -34.7, 0.16),
    ("village-trellis", "Village house with trellis", 40, 42.35, -28.5, 42.9, -31.3, 0.18),
    ("village-lantern", "Village house with lantern canopy", 40, 44.1, -42.4, 44.5, -45.3, 0.16),
    ("village-keeper", "Village keeper house workbench", 14, 42.1, -23.35, 43.5, -20.55, 0.15),
    ("rain-gallery", "North-bank rain gallery", 12, -12.2, -55.3, -14.35, -53.44, 0.22),
    ("bridge", "Two Star covered bridge", 11, -23.3, -31.85, -24.1, -34.25, 0.2),
    ("hill-pavilion", "Listening Pines hillside pavilion", 39, -39.9, -35.8, -40.8, -37.6, 0.22),
    ("garden-pavilion", "Mixed garden pavilion", 42, -44.1, 20.7, -44.85, 19, 0.22),
    ("wisteria", "Wisteria garden pergola", 10, -28.8, 20.8, -29.9, 18.6, 0.17),
    ("mapmaker", "Library Mapmaker terrace canopy", 4, -11.6, 8.1, -13.8, 6.17, 0.14),
    ("bus", "Bus shelter and timetable", 13, -10.2, 37.9, -11.95, 34.75, 0.12),
    ("front-gate", "Hundred Schools roofed front gate", 0, 1.8, 32.7, 0.8, 29, 0.27),
    ("moon-gate", "Moon Gate lantern jamb", 40, 20.1, -51.8, 20.4, -55, 0.27),
    ("library-approach", "Beneath the Library moon", 4, -9.1, 0, -16, 0, .31),
    ("library-bay", "Between the lacquered timber bays", 4, -12.06, -.37, -16, .19, .304),
    ("library-caisson", "Coffered roof over the walk", 4, -12.82, .12, -14.49, -.3, .86),
    ("library-loft", "The moon above the Library", 3, 7, 10.5, -19, 0, .27),
    ("east-sun", "The eastern sun wheel", 4, -8.6, 0, 18, 0, .228),
    # Keep the axial view above. A second view along the sideline clears the net post.
    ("east-sun-sideline", "Sun wheel over the court", 4, -8.6, 4.6, 18, 0, .228),
    # Photograph across the cross-path. A camera on the fourth raised bed
    # would stand inside the same obstacle that keeps a visitor off the crop.
    ("kitchen-garden", "Trellises and furrows", 10, -34.05, 21, -34, 26.2, -.13),
)
HEROES = ("observatory", "commons", "library", "tea")
PLANNER = r"""async doors => {
  const inline = document.querySelector('#campus-bytes');
  const bytes = inline
    ? Uint8Array.from(atob(inline.textContent.trim()), c => c.charCodeAt(0))
    : await (await fetch('./campus.wasm')).arrayBuffer();
  const abi = (await WebAssembly.instantiate(bytes)).instance.exports;
  const cm = n => Math.round(n * 100);
  const floor = p => abi.campus_floor(cm(p[0]), cm(p[1])) === 1;
  // Exterior-only study. Keep swept moves away from automatic indoor thresholds,
  // even if a shortcut across a sill would be collision-free in the outdoor ABI.
  function clear(a, b) {
    if (!abi.campus_segment(cm(a[0]), cm(a[1]), cm(b[0]), cm(b[1]))) return false;
    const dx = b[0]-a[0], dz = b[1]-a[1], length2=dx*dx+dz*dz;
    return doors.every(([x,z,r=1.06]) => {
      const t = length2 ? Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/length2)) : 0;
      return Math.hypot(a[0]+t*dx-x, a[1]+t*dz-z) >= r;
    });
  }
  const key = p => p.join(',');
  function neighbors(p) {
    const out=[];
    for(let dz=-1; dz<=1; dz++) for(let dx=-1; dx<=1; dx++) {
      if ((dx || dz) && floor([p[0]+dx,p[1]+dz])) out.push([p[0]+dx,p[1]+dz]);
    }
    return out;
  }
  window.exteriorSurveyPath = (a,b) => {
    if(!floor(a)||!floor(b)) throw Error('Nonwalkable exterior position '+[a,b]);
    if(clear(a,b)) return [b];
    const route=new Map(), queue=[];
    for(let z=Math.floor(a[1])-1; z<=Math.ceil(a[1])+1; z++) {
      for(let x=Math.floor(a[0])-1; x<=Math.ceil(a[0])+1; x++){
        const p=[x,z], k=key(p);
        if (floor(p)&&clear(a,p)) { queue.push(p);route.set(k, null); }
      }
    }
    let last;
    for(let i=0;i<queue.length;i++){
      const p=queue[i];
      if(Math.hypot(p[0]-b[0],p[1]-b[1]) < 2.3 && clear(p,b)) { last=p;break; }
      for(const n of neighbors(p)){
        const k=key(n);
        if (!route.has(k) && clear(p,n)) {queue.push(n);route.set(k,p);}
      }
    }
    if(!last) throw Error('No exterior route '+[a,b]);
    const routeBack=[b];
    while(last){routeBack.push(last);last=route.get(key(last));}
    routeBack.push(a);
    const full=routeBack.reverse(), short=[];
    for(let i=0;i<full.length-1;){
      let j=i+1;
      // Stay inside the 17 m swept-segment ABI budget.
      for(let trial=j+1;trial<full.length;trial++){
        if(Math.hypot(full[trial][0]-full[i][0],full[trial][1]-full[i][1])>15) break;
        if(clear(full[i],full[trial])) j=trial;
      }
      short.push(full[j]);i=j;
    }
    return short;
  };
}"""


def public_thresholds():
    # Reuse the actual outdoor portal table. The shed triggers farther from its open wall.
    source = """import {entrances} from './campus/portals.js';
    console.log(JSON.stringify(Object.entries(entrances).map(([name,[x,z]]) =>
        [x,z,name === 'shed' ? 2.65 : 1.06])));"""
    result = subprocess.run(["node","--input-type=module","-e",source],cwd=ROOT,check=True,
                            capture_output=True,text=True)
    return json.loads(result.stdout)


def actual_walk(visitor, target):
    page = visitor.page
    for _ in range(35):
        old = state(page)
        if not old.get("campus"):
            raise RuntimeError(f"Left the exterior at {old}")
        distance = math.hypot(target[0]-old["x"], target[1]-old["z"])
        if distance < .17:
            return
        visitor.face(target)
        # Native button click uses the same forward-step/collision/threshold path as the UI.
        # Render between batches, without letting the software renderer choose stride length.
        steps = max(1,min(12,int(distance/.15)))
        page.locator("#forward").evaluate("(b,n)=>{for(let i=0;i<n;i++)b.click()}", steps)
        now = state(page)
        if not now.get("campus"):
            raise RuntimeError(f"Unexpected doorway crossing {old} -> {now}")
        travel = math.hypot(now["x"]-old["x"], now["z"]-old["z"])
        if travel > steps*.15+.055 or travel < .02:
            raise RuntimeError(f"Blocked or discontinuous visitor step {old} -> {now} targeting {target}")
    raise RuntimeError(f"Visitor did not reach {target}")


def frame(page, visitor, view, out):
    key,name,stop,x,z,tx,tz,pitch = view
    # These are actual choices present in the public landmark selector.
    # Dispatch its native change handler; the App hides the compact selector while the atlas is closed.
    page.locator("#places").evaluate("""(select,id)=>{
      const value=String(id);
      if(![...select.options].some(o=>o.value===value)) throw Error('Missing public landmark '+value);
      select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));
    }""",stop)
    page.locator("#quality").evaluate("(s)=>{s.value='0.85';s.dispatchEvent(new Event('change',{bubbles:true}))}")
    origin = state(page)
    if not origin.get("campus") or origin.get("seat"):
        raise RuntimeError(f"Invalid standing landmark {stop}: {origin}")
    visitor.yaw = origin["turn"] * math.pi / 6
    visitor.pitch_shift = 0
    route = page.evaluate("([a,b])=>window.exteriorSurveyPath(a,b)",[[origin["x"],origin["z"]],[x,z]])
    for waypoint in route:
        actual_walk(visitor,waypoint)
    visitor.face([tx,tz])
    base_pitch = {15:0,6:.161,2:.157,0:.054,1:.054,3:.131,4:.282,5:.282,14:.054}.get(stop,-.055)
    # Pointer motion of five CSS pixels or less is a tap. A tiny drag
    # centred on a latch can open a room. Aim through two genuine drags
    # when needed, keeping the exact requested angle and the same picker.
    pixels = round((pitch-base_pitch)/.005)
    if pixels and abs(pixels) <= 6:
        travel = 14 if pixels > 0 else -14
        visitor.pitch_by(travel)
        visitor.pitch_by(pixels-travel)
    elif pixels:
        visitor.pitch_by(pixels)
    page.locator("#quality").evaluate("(s)=>{s.value='2';s.dispatchEvent(new Event('change',{bubbles:true}))}")
    page.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
    pose = state(page)
    if not pose.get("campus") or math.hypot(pose["x"]-x,pose["z"]-z) >= .18:
        raise RuntimeError(f"Exterior capture drifted: {pose}")
    file = out / (key+".jpg")
    page.locator("#view").screenshot(path=str(file), type="jpeg",quality=86)
    with Image.open(file) as image:
        size=list(image.size)
    return {"key":key,"name":name,"file":file.name,"method":"public landmark, native exterior walk and pointer aim",
            "landmark":stop,"planned_xz":[x,z],"aim_xz":[tx,tz],"pitch_rad":pitch,"yaw_rad":round(visitor.yaw,4),
            "image_pixels":size,"pose":pose,"quality":page.locator("#quality").input_value()}


def sheet(out, entries):
    ncol=4
    image=Image.new("RGB",(ncol*300, math.ceil(len(entries)/ncol)*215),"#14212b")
    draw=ImageDraw.Draw(image)
    for i,entry in enumerate(entries):
        x=(i%ncol)*300; y=(i//ncol)*215
        with Image.open(out / entry["file"]) as shot:
            shot.thumbnail((294,178))
            image.paste(shot,(x+(300-shot.width)//2,y))
        draw.text((x+5,y+180),entry["name"],fill="white")
    image.save(out/"coverage.jpg",quality=88)


def compare(before,out,entries):
    previous=json.loads((before/"coverage.json").read_text())
    by_key={v["key"]:v for v in previous["views"]}
    current={v["key"]:v for v in entries}
    pair=Image.new("RGB",(1040, 4*342+28),"#14212b")
    draw=ImageDraw.Draw(pair)
    draw.text((8,7),"BEFORE",fill="white");draw.text((528,7),"AFTER",fill="white")
    for row,key in enumerate(HEROES):
        left,right=by_key[key],current[key]
        for field in ("landmark","planned_xz","aim_xz","pitch_rad","image_pixels","quality"):
            if left[field]!=right[field]:
                raise RuntimeError(f"Different framing for {key}: {field}")
        lp,rp=left["pose"],right["pose"]
        if any(abs(lp[f]-rp[f])>.03 for f in ("x","eye","z")) or abs(left["yaw_rad"]-right["yaw_rad"])>.015:
            raise RuntimeError(f"Visitor poses differ for {key}")
        top=28+342*row
        for x, folder, entry in [(0,before,left),(520,out,right)]:
            with Image.open(folder / entry["file"]) as shot:
                shot.thumbnail((514,314))
                pair.paste(shot,(x+(520-shot.width)//2,top))
            draw.text((x+8,top+316),entry["name"],fill="white")
    pair.save(out/"comparison.jpg",quality=91)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url",help="Local preview URL or file:/// standalone")
    parser.add_argument("--out",type=Path,default=ROOT/"build"/"exterior-review")
    parser.add_argument("--baseline",type=Path,help="Compare against a completed earlier evidence directory")
    parser.add_argument("--pin",default=os.environ.get("GITHUB_SHA","unlabeled"))
    parser.add_argument("--resume",action="store_true",help="Reuse verified captures from this build and framing")
    parser.add_argument("--only",nargs="+",choices=[row[0] for row in VIEWS],help="Restrict a diagnostic run")
    args=parser.parse_args()
    args.out.mkdir(parents=True,exist_ok=True)
    views=[row for row in VIEWS if not args.only or row[0] in args.only]
    override=os.environ.get("DREAM_CHROMIUM")
    launch={"args":["--disable-dev-shm-usage","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]}
    if override:
        launch["executable_path"]=override
    errors=[]
    with contextlib.nullcontext(args.url) if args.url else serve() as url, sync_playwright() as playwright:
        with playwright.chromium.launch(**launch) as browser:
            page=browser.new_page(viewport={"width":960,"height":730},device_scale_factor=1,reduced_motion="reduce")
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.goto(url,wait_until="domcontentloaded")
            page.wait_for_function("document.body.dataset.artReady==='yes' && !document.querySelector('.dream-opening')",timeout=120000)
            page.evaluate(PLANNER,public_thresholds())
            visitor=Visitor(page)
            visitor.quality("2")
            checkpoint=args.out/"coverage.partial.json"
            old={}
            if args.resume and checkpoint.is_file():
                saved=json.loads(checkpoint.read_text())
                if args.pin=="unlabeled" or saved["pin"]!=args.pin or saved["browser"]!=browser.version:
                    raise RuntimeError("Refusing partial captures from a different or unnamed build/browser")
                old={entry["key"]:entry for entry in saved["views"]}
            entries=[]
            for view in views:
                previous=old.get(view[0])
                if (previous and previous["planned_xz"]==list(view[3:5]) and
                        previous["aim_xz"]==list(view[5:7]) and previous["landmark"]==view[2] and
                        previous["pitch_rad"]==view[7] and (args.out/previous["file"]).is_file()):
                    entries.append(previous)
                    continue
                try:
                    pic=frame(page,visitor,view,args.out)
                except Exception as exc:
                    raise RuntimeError(f"Exterior capture failed at {view[0]}") from exc
                entries.append(pic)
                checkpoint.write_text(json.dumps({"pin":args.pin,"browser":browser.version,"views":entries},indent=2))
                print(f"{pic['key']} {pic['image_pixels']} at {pic['pose']['x']}, {pic['pose']['z']}",flush=True)
            if errors:
                raise RuntimeError(errors)
            (args.out/"coverage.json").write_text(json.dumps({"pin":args.pin,"browser":browser.version,
                "viewport_css":[960,730],"device_scale_factor":1,"quality":"Fine","views":entries,"errors":errors},indent=2)+"\n")
            sheet(args.out,entries)
            if args.baseline:
                compare(args.baseline,args.out,entries)


if __name__ == "__main__":
    main()

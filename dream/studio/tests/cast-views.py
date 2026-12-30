"""Photograph encounters and compare visible wall art on the local built campus.

From dream/studio after npm run build, run python tests/cast-views.py
or select --only cast, --only tea or --only art. Evidence under build/cast-views.
No camera override, direct movement API, meeting credentials or live requests.
"""
import argparse
import io
import json
import math
import os
import subprocess
import time
from urllib.parse import urlsplit

from PIL import Image, ImageDraw, ImageStat
from playwright.sync_api import expect, sync_playwright

from browser import ROOT, serve

OUT = ROOT / "build/cast-views"
PEOPLE = ("biscuit", "isaac", "lionel", "sunny", "mammothy", "master-protocol",
          "fork-bird", "query", "aster", "moth", "tutor-qiao", "archivists")
WAIT = 165000


def roster():
    raw = subprocess.check_output(
        ["node", "--input-type=module", "-e",
         "import {cast} from './campus/cast.js'; console.log(JSON.stringify(cast))"],
        cwd=ROOT,
    )
    return {p["id"]: p for p in json.loads(raw)}


def pose(page):
    return json.loads(page.locator("body").get_attribute("data-pose"))


def settle(page, actor=""):
    # An early proxy is pickable before its near costume arrives. Wait for the
    # specific ID (never a substring), matching pose and three frames of paint.
    page.wait_for_function("""id => {
        const d=document.body.dataset
        return (!id || (d.residents || '').split(' ').includes(id))
          && d.submitted && JSON.stringify(JSON.parse(d.submitted).pose)===d.pose
    }""", arg=actor)
    page.evaluate("""() => new Promise(done => requestAnimationFrame(() =>
        requestAnimationFrame(() => requestAnimationFrame(() => done()))))""")


def capture(page, label, report):
    raw = page.locator("#view").screenshot()
    image = Image.open(io.BytesIO(raw)).convert("RGB")
    image.save(OUT / (label + ".jpg"), quality=95)
    data = json.loads(page.locator("body").get_attribute("data-submitted"))
    assert data["pose"] == pose(page), (label, data)
    report["views"][label] = data
    w, h = image.size
    assert max(ImageStat.Stat(image.crop((w*.25, h*.2, w*.75, h*.8))).stddev) > 8, label
    return image


def directory(page, key):
    sel = page.locator("#places")
    expect(sel).to_be_visible()
    sel.select_option(key)


def stops(page, *segments):
    # The same 15 cm steps and 30-degree turns as the visible buttons.
    page.evaluate("""segments => {
        for(const [name,n] of segments){
            const control=document.getElementById(name)
            if(!control.getClientRects().length || control.disabled)throw Error(name)
            for(let j=0;j<n;j++)control.click()
        }
    }""", segments)


def aim(page, xyz, initial_pitch):
    # Mirror app.js pointer movement using actual browser pixels. A seat resets
    # the previous drag. The proxy and renderer both see the same camera.
    p = pose(page)
    x, y, z = xyz[0]-p["x"], xyz[1]-p["eye"], xyz[2]-p["z"]
    yaw = p["turn"] * math.pi / 6
    dx = round(math.remainder(yaw - math.atan2(-x, -z), math.tau) / .005)
    dy = round((initial_pitch - math.atan2(y, math.hypot(x, z))) / .005)
    if abs(dx)+abs(dy) > 5:
        view = page.locator("#view")
        view.scroll_into_view_if_needed()
        box = view.bounding_box()
        assert abs(dx)<box["width"]*.8 and abs(dy)<box["height"]*.8, (dx, dy)
        a = int(box["x"] + (box["width"]-dx)/2)
        b = int(box["y"] + (box["height"]-dy)/2)
        page.mouse.move(a,b)
        page.mouse.down()
        page.mouse.move(a+dx, b+dy)
        page.mouse.up()
        yaw -= dx*.005
        initial_pitch -= dy*.005
    return yaw, initial_pitch


def meet(page, person, report):
    uid, name = person["id"], person["name"]
    owner = uid == "old-null"
    print("Visiting", name, flush=True)
    directory(page, "companion:"+uid)
    if owner:
        # Finding the proprietor must stop outside. Only the guest's own
        # entry action may check the public door and load the interior.
        assert pose(page)["z"] == -10.6 and not report["hall_checks"]
        page.click("#go-tea")
        page.wait_for_selector("#back-pond")
        page.select_option("#seat-choice", "1")
        assert pose(page)["seat"] == 1 and len(report["hall_checks"]) == 1
        aim(page, (-2.67, 1.32, -3.97), -.14)
    else:
        assert pose(page)["campus"] and not pose(page)["seat"]
    settle(page, uid)
    before = pose(page)
    panel = page.locator("#campus-talk")
    expect(panel).to_be_hidden()
    cue = page.locator("#talk-near")
    expect(cue).to_be_visible()
    expect(cue).to_have_text("Talk to "+name)
    capture(page, uid, report)
    if uid in ("isaac", "biscuit", "old-null"):
        page.locator("#view").click()
    else:
        page.focus("#view")
        page.keyboard.press("Enter")
    expect(panel).to_be_visible()
    expect(panel.locator("#talk-name")).to_have_text(name)
    expect(panel.locator("#talk-role")).to_contain_text("Scripted character scene")
    answer = panel.locator("#talk-words")
    expect(answer).to_have_text(person["opening"])
    choices = panel.locator("#talk-choices button")
    topics = person["topics"]
    assert len(topics) == 2
    expect(choices).to_have_text([t["label"] for t in topics])
    for i, topic in enumerate(topics):
        choices.nth(i).click()
        expect(choices.nth(i)).to_have_attribute("aria-pressed", "true")
        expect(answer).to_have_text(topic["reply"])
    if uid in ("isaac", "mammothy", "tutor-qiao", "old-null"):
        page.screenshot(path=OUT / (uid+"-dialogue.jpg"), quality=92)
    assert panel.locator("#talk-story").is_visible() == (uid in ("isaac","biscuit"))
    assert panel.locator("#talk-pour").is_visible() == owner
    if owner:
        # Choosing an answer alone should never serve a cup.
        status = page.locator("#status")
        message = "Serving tea at the counter."
        assert status.inner_text() != message
        panel.locator("#talk-pour").click()
        expect(status).to_have_text(message)
        settle(page, uid)
        capture(page, "served", report)
    else:
        page.keyboard.press("Escape")
    expect(panel).to_be_hidden()
    expect(page.locator("#view")).to_be_focused()
    expect(page.locator("#meeting-window")).to_be_hidden()
    expect(page.locator("#public-window")).to_be_hidden()
    assert pose(page) == before
    report["dialogues"].append(uid)
    print("PASS", uid, "costume, visible prompt, opening, two replies, close", flush=True)


def contact_sheet(ids, name):
    # Keep the full scenes separately. Centre details make animal faces and
    # the props easier to compare side by side on a small review screen.
    sheet = Image.new("RGB", (3*420, 385*((len(ids)+2)//3)), "#f4ead6")
    ink = ImageDraw.Draw(sheet)
    for j, uid in enumerate(ids):
        with Image.open(OUT / (uid+".jpg")) as src:
            w,h = src.size
            r = min(w*.44, h*.47)
            crop = src.crop((w*.5-r, h*.5-.86*r, w*.5+r, h*.5+.86*r))
            x, y = j%3*420, j//3*385
            sheet.paste(crop.resize((410,352), Image.Resampling.LANCZOS), (x+5,y+4))
            ink.text((x+12,y+362), uid, fill="#1e4037")
    sheet.save(OUT / name, quality=93)


def painting_view(image, eye, yaw, pitch, center, facing, size):
    """Undo perspective from visible #view pixels. No access to renderer buffers."""
    focal = .5 * image.height / math.tan(math.radians(34))
    width, height = size
    w, h = 360, round(360 * height/width)

    def project(u,v):
        across = width*(u/w-.5)
        x = center[0]+across*math.cos(facing)-eye["x"]
        y = center[1]+height*(.5-v/h)-eye["eye"]
        z = center[2]-across*math.sin(facing)-eye["z"]
        right = x*math.cos(yaw)-z*math.sin(yaw)
        back = x*math.sin(yaw)+z*math.cos(yaw)
        depth = -back*math.cos(pitch)+y*math.sin(pitch)
        up = back*math.sin(pitch)+y*math.cos(pitch)
        assert depth > .1
        return image.width/2*depth + right*focal, image.height/2*depth - up*focal, depth

    for u,v in ((0,0),(w,0),(0,h),(w,h)):
        x,y,z = project(u,v)
        assert 0 < x/z < image.width and 0 < y/z < image.height, ("offscreen", x/z, y/z)
    # PIL maps destination (u,v,1) into source homogeneous pixel coordinates.
    a,b,c = project(1,0),project(0,1),project(0,0)
    coeffs = []
    for j in range(3):
        coeffs.extend(((a[j]-c[j])/c[2], (b[j]-c[j])/c[2], c[j]/c[2]))
    return image.transform((w,h), Image.Transform.PERSPECTIVE, coeffs[:8], Image.Resampling.BICUBIC)


def signature(image):
    # Ignore the framing and let the wall lights change contrast and exposure.
    w,h = image.size
    inner = image.crop((w*.07,h*.07,w*.93,h*.93)).convert("L").resize((32,32))
    values = list(inner.tobytes())
    mean = sum(values)/len(values)
    scale = math.sqrt(sum((v-mean)**2 for v in values))
    return [(v-mean)/max(scale,1) for v in values]


def inspect_art(page, report, label, center, facing, size, slot, pitch):
    yaw,pitch = aim(page, center, pitch)
    settle(page)
    image = capture(page, label, report)
    view = painting_view(image, pose(page), yaw, pitch, center, facing, size)
    ref = signature(view)
    gallery = pose(page)["room"] == "gallery"
    filename,nx,ny = ("paintings-v837",4,5) if gallery else ("school-album",3,3)
    scores = []
    with Image.open(ROOT / "site" / (filename+".webp")) as atlas:
        tw,th = atlas.width/nx,atlas.height/ny
        for n in range(nx*ny):
            # render.js insets the texture by .004 on each edge.
            x,y = n%nx,n//nx
            tile = atlas.crop(((x+.004)*tw,(y+.004)*th,(x+.996)*tw,(y+.996)*th))
            tile = tile.convert("RGB").resize(view.size, Image.Resampling.LANCZOS)
            if n == slot:
                pair = Image.new("RGB", (2*view.width+4, view.height), "#f4ead6")
                pair.paste(tile)
                pair.paste(view, (view.width+4,0))
                pair.save(OUT / (label+"-source-left.jpg"), quality=96)
            scores.append(round(sum(a*b for a,b in zip(ref, signature(tile))), 4))
    order = sorted(range(len(scores)), key=scores.__getitem__, reverse=True)
    match = {"atlas":filename, "slot":slot, "best":order[0], "correlations":scores}
    report["art"][label] = match
    print(label, match, flush=True)


def interiors(page, report):
    # Expected leaves pinned independently from academy/album.js and the actual
    # wall order in places.js. Gallery slots retain the original illustration.
    directory(page, "library")
    page.wait_for_selector('body[data-room="library"]')
    stops(page, ("forward",17), ("left",3), ("forward",19), ("left",3))
    inspect_art(page, report, "library-bridge", (-2.911,2.241,7.8-.29-.074),
                math.pi, (1.73,1.73), 7, -.088)
    page.locator("#annex-nav button").filter(has_text="Exit").first.click()
    page.wait_for_selector('body[data-room="grounds"]')
    directory(page, "lecture")
    page.wait_for_selector('body[data-room="lecture"]')
    page.select_option("#seat-choice","1")
    inspect_art(page, report, "lecture-river", (0,3.231,-8.1+.324+.074),
                0, (5.62,3.241), 0, -.146)
    page.locator("#annex-nav button").filter(has_text="Gallery").first.click()
    page.wait_for_selector('body[data-room="gallery"]')
    page.select_option("#seat-choice","1")
    inspect_art(page, report, "gallery-oracle", (-4.583,2.313,-6.4+.324+.074),
                0, (3.72,1.879), 3, -.146)
    page.select_option("#seat-choice","7")
    stops(page, ("right",6))
    # The second screen is rotated and has different art on its reverse.
    angle = .252
    center = (3.267+.207*math.sin(angle), 1.758, -.063+.207*math.cos(angle))
    inspect_art(page, report, "gallery-moth", center, angle, (1.894,1.894), 12, -.146)
    for label,row in report["art"].items():
        i = row["slot"]
        assert row["best"] == i and row["correlations"][i] > .55, (label, row)


def exercise(browser, base, mode, report):
    def route(r):
        request = r.request
        url = urlsplit(request.url)
        # Local built assets and one public availability response. No live rooms.
        if url.scheme in ("blob","data"):
            return r.continue_()
        if url.netloc == urlsplit(base).netloc:
            if url.path == "/chat-api/rooms" and request.method == "POST":
                report["hall_checks"].append(request.method)
                return r.fulfill(json={"closedHall":False, "rooms":[
                    {"id":"patio", "scope":"public", "phase":"open", "title":"Patio"}]})
            if request.method in ("GET","HEAD") and not url.path.startswith("/chat-api/"):
                return r.continue_()
        report["errors"].append("Blocked unexpected request to "+url.path)
        return r.abort()

    context = browser.new_context(viewport={"width":1660,"height":1040},
                                  reduced_motion="reduce", service_workers="block")
    context.route("**/*", route)
    page = context.new_page()
    page.set_default_timeout(WAIT)
    page.on("pageerror", lambda exc: report["errors"].append(str(exc)))
    page.on("console", lambda m: report["errors"].append(m.text[:1700]) if "Room load" in m.text or "Shader Error" in m.text or "GL_INVALID" in m.text else None)
    page.on("response", lambda r: report["errors"].append(
        f"HTTP {r.status} {urlsplit(r.url).path}") if r.status >= 400 else None)
    try:
        page.goto(base)
        page.wait_for_function("""() => {
            const d=document.body.dataset
            return d.ready==='yes' && d.artReady==='yes' && !document.querySelector('.dream-opening')
                || !document.querySelector('#viewport-error').hidden
        }""")
        expect(page.locator("#viewport-error")).to_be_hidden()
        settle(page)
        if mode != "art":
            if mode in ('all','cast'):
                directory(page,'rally')
                for actor in ('sunny','mammothy','lionel'):
                    settle(page,actor)
                here = pose(page)
                assert (here['x'],here['z']) == (10.20,1.15),here
                expect(page.locator('#campus-talk')).to_be_hidden()
                capture(page,'afternoon-cup',report)
            cast = roster()
            ids = PEOPLE if mode != "tea" else ()
            if mode != "cast":
                ids += ("old-null",)
            for uid in ids:
                meet(page, cast[uid], report)
            assert len(report["hall_checks"]) == int("old-null" in ids)
            contact_sheet(ids, mode+"-faces.jpg")
            if mode == "all":
                page.click("#back-campus")
                page.wait_for_selector('body[data-room="grounds"]')
        if mode in ("all","art"):
            interiors(page, report)
        assert not report["errors"], report["errors"]
    except Exception:
        if not page.is_closed():
            page.screenshot(path=OUT / (mode+"-failure.jpg"), timeout=20000)
        raise
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--only", default="all", choices=("all","art","cast","tea"))
    mode = parser.parse_args().only
    OUT.mkdir(parents=True, exist_ok=True)
    started = time.monotonic()
    report = {"source":os.getenv("GITHUB_SHA"), "scope":mode, "ok":False,
              "views":{}, "dialogues":[], "art":{}, "hall_checks":[], "errors":[]}
    try:
        with serve() as base, sync_playwright() as pw:
            args = ["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]
            with pw.chromium.launch(executable_path=os.getenv("DREAM_CHROME"), args=args) as browser:
                exercise(browser, base, mode, report)
        assert not report["errors"], report["errors"]
        report["ok"] = True
    finally:
        report["seconds"] = round(time.monotonic()-started, 2)
        (OUT / (mode+"-report.json")).write_text(json.dumps(report, indent=2)+"\n")
        print(mode, "PASS" if report["ok"] else "FAIL", report["seconds"],
              "s", report["errors"], flush=True)


if __name__ == "__main__":
    main()

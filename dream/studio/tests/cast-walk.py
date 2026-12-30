"""Walk the local outdoor directory. Run after npm run build in dream/studio.

python tests/cast-walk.py                     # all 45, one browser page
python tests/cast-walk.py --first 16 --last 30  # inclusive, in cast.js order
"""
import argparse
import json
import math
import os
import subprocess
import time
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

from browser import ROOT, serve


def roster():
    data = subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {cast} from './campus/cast.js'; console.log(JSON.stringify(cast))"
    ], cwd=ROOT)
    cast = json.loads(data)
    assert len(cast) == len({p["id"] for p in cast}) == 46
    assert [p["id"] for p in cast if p.get("space") == "tea"] == ["old-null"]
    outside = [p for p in cast if p.get("space", "campus") == "campus"]
    assert len(outside) == 45
    for p in outside:
        a,b = p["topics"]
        assert a["label"].strip() and b["label"].strip() and a["label"] != b["label"], p["id"]
        lines = [s.strip() for s in (p["opening"], a["reply"], b["reply"])]
        assert all(lines) and len(set(lines)) == 3, p["id"]
    return outside


def observation(page):
    # Public, observable diagnostics only. Never inspect the scene, controls'
    # internal event handlers or messages, and never change game state in JS.
    return page.evaluate("""() => {
        const d=document.body.dataset, el=id=>document.getElementById(id)
        const view=el('view').getBoundingClientRect()
        return {
            pose:JSON.parse(d.pose || '{}'), room:d.room, submitted:JSON.parse(d.submitted || '{}').pose,
            residents:d.residents, status:el('status').innerText, prompt:el('talk-near').innerText,
            speaker:el('campus-talk').open ? el('talk-name').innerText : null,
            focus:document.activeElement.id, dialogs:[...document.querySelectorAll('dialog[open]')].map(o=>o.id),
            publicOpen:!el('public-window').hidden,
            center:document.elementFromPoint(view.x+view.width/2,view.y+view.height/2)?.id,
        }
    }""")


def isolated(state, pose, talking):
    assert state["pose"] == pose and state["room"] == "grounds", state
    assert state["dialogs"] == (["campus-talk"] if talking else []), state
    assert not state["publicOpen"] and "Serving tea" not in state["status"], state


def visit(page, row, record, out):
    uid, name = row["id"], row["name"]
    record["stage"] = "directory"
    picker = page.locator("#places")
    expect(picker).to_be_visible()
    key = "companion:"+uid
    label = name+" · "+row["landmark"]
    expect(picker.locator('option[value="'+key+'"]')).to_have_text(label)
    picker.select_option(label=label)
    record["stage"] = "sightline"
    cue = page.locator("#talk-near")
    landing = observation(page)
    record["pose"] = landing["pose"]
    pose = record["pose"]
    assert pose.get("campus") and not pose["seat"], landing
    assert "Look for this landmark" not in landing["status"], ("no direct view", landing)
    isolated(landing, pose, False)
    expect(cue).to_be_visible()
    expect(cue).to_have_text("Talk to "+name)
    # Never credit an invisible target. Require its full-detail load.
    record["stage"] = "rendered position"
    page.wait_for_function("""id => {
        const d=document.body.dataset
        return d.submitted && JSON.stringify(JSON.parse(d.submitted).pose)===d.pose
            && (d.residents||'').split(' ').includes(id)
    }""", arg=uid, timeout=45000)
    page.evaluate("""() => new Promise(ok=>requestAnimationFrame(()=>
        requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))""")
    record["stage"] = "center ray"
    view = page.locator("#view")
    view.scroll_into_view_if_needed()
    ready = observation(page)
    assert ready["submitted"] == pose and ready["center"] == "view", ready
    assert uid in ready["residents"].split(), ready
    record["costumeMarker"] = True
    assert ready["prompt"] == "Talk to "+name, ready
    view.screenshot(path=out/(uid+"-arrival.jpg"), quality=92, timeout=60000)
    record["draw"] = json.loads(page.locator("body").get_attribute("data-submitted"))
    view.click()
    panel = page.locator("#campus-talk")
    expect(panel).to_be_visible()
    expect(panel.locator("#talk-name")).to_have_text(name)
    expect(panel.locator("#talk-name")).to_be_focused()
    isolated(observation(page), pose, True)
    answers = panel.locator("#talk-choices button")
    words = panel.locator("#talk-words")
    expect(words).to_be_visible()
    expect(words).to_have_text(row["opening"])
    expect(answers).to_have_text([t["label"] for t in row["topics"]])
    expect(panel.locator("#talk-pour")).to_be_hidden()
    assert panel.locator("#talk-story").is_visible() == (uid in ("isaac","biscuit"))
    displayed = [words.inner_text().strip()]
    for i, topic in enumerate(row["topics"]):
        record["stage"] = "choice "+str(i+1)
        button = answers.nth(i)
        expect(button).to_have_attribute("aria-pressed", "false")
        button.click()
        expect(button).to_have_attribute("aria-pressed", "true")
        expect(answers.nth(1-i)).to_have_attribute("aria-pressed", "false")
        expect(words).to_be_visible()
        expect(words).to_have_text(topic["reply"])
        displayed.append(words.inner_text().strip())
        isolated(observation(page), pose, True)
    assert all(displayed) and len(set(displayed)) == 3, uid
    record["stage"] = "leave"
    if record["index"] % 2:
        panel.locator("#talk-leave").click()
    else:
        page.keyboard.press("Escape")
    expect(panel).to_be_hidden()
    expect(view).to_be_focused()
    expect(cue).to_be_visible()
    expect(cue).to_have_text("Talk to "+name)
    isolated(observation(page), pose, False)
    record.update(stage="complete", replies=2)


def open_campus(page, url):
    page.goto(url, timeout=165000)
    page.wait_for_function("""() => {
        const d=document.body.dataset
        return d.ready==='yes' && d.artReady==='yes' && !document.querySelector('.dream-opening')
            || !document.querySelector('#viewport-error').hidden
    }""", timeout=165000)
    expect(page.locator("#viewport-error")).to_be_hidden()
    expect(page.locator("#places")).to_be_visible()


def walk(browser, base, rows, out, report):
    errors = report["errors"]

    def offline(route):
        url = urlsplit(route.request.url)
        if url.scheme in ("blob","data") or (
            url.netloc == urlsplit(base).netloc and route.request.method in ("GET","HEAD")
            and not url.path.startswith(("/chat-api/", "/library-api/"))
        ):
            return route.continue_()
        errors.append("Unexpected request "+route.request.method+" "+url.path)
        route.abort()

    context = browser.new_context(viewport={"width":1100,"height":740},
                                  reduced_motion="reduce", service_workers="block")
    context.route("**/*", offline)
    if hasattr(context, "route_web_socket"):
        def reject_socket(socket):
            errors.append("Unexpected socket")
            socket.close()
        context.route_web_socket("**/*", reject_socket)
    page = context.new_page()
    page.set_default_timeout(60000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text[:1700]) if "Shader Error" in m.text or "GL_INVALID" in m.text else None)
    page.on("popup", lambda popup: errors.append("Unexpected popup"))
    page.on("websocket", lambda ws: errors.append("Unexpected socket"))
    page.on("response", lambda r: errors.append(
        f"HTTP {r.status} {urlsplit(r.url).path}") if r.status>=400 else None)
    open_campus(page, base)
    first, last = report["range"]
    for index in range(first,last+1):
        actor = rows[index-1]
        uid = actor["id"]
        result = {"index":index, "id":uid, "target":actor["position"], "landmark":actor["landmark"]}
        report["visits"].append(result)
        started = time.monotonic()
        error_start = len(errors)
        try:
            visit(page, actor, result, out)
            assert len(errors)==error_start, errors[error_start:]
        except Exception as exc:
            result["failure"] = str(exc)[:1400] or type(exc).__name__
            try:
                result["observed"] = state = observation(page)
                p = state["pose"]
                if p.get("campus"):
                    distances = {r["id"]:round(math.hypot(
                        p["x"]-r["position"][0], p["z"]-r["position"][1]),2) for r in rows}
                    result["targetMetres"] = distances[uid]
                    result["nearestMetres"] = sorted(distances.items(), key=lambda x:x[1])[:3]
                page.screenshot(path=out/(uid+".jpg"), quality=90, timeout=12000)
            except Exception as issue:
                result["captureError"] = str(issue)[:300]
        result["seconds"] = round(time.monotonic()-started,2)
        print("FAIL" if "failure" in result else "PASS", result, flush=True)
        (out/"walk.json").write_text(json.dumps(report,indent=2)+"\n")
        if "failure" in result and index < last:
            # Reuse the page after a missed ray. If it opened the wrong view
            # or modal, isolate the next visit with a clean local page load.
            state = result.get("observed", {})
            if state.get("room")!="grounds" or state.get("dialogs") or state.get("publicOpen"):
                open_campus(page, base)
    context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--first", type=int, default=1)
    parser.add_argument("--last", type=int, default=45)
    args = parser.parse_args()
    if not 1 <= args.first <= args.last <= 45:
        parser.error("Use 1 <= first <= last <= 45")
    rows = roster()
    out = ROOT / "build/cast-views" / f"walk-{args.first:02d}-{args.last:02d}"
    out.mkdir(parents=True, exist_ok=True)
    report = {"source":os.getenv("GITHUB_SHA"), "range":[args.first,args.last],
              "ok":False, "visits":[], "errors":[]}
    started = time.monotonic()
    try:
        with serve() as url, sync_playwright() as pw:
            flags = ["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]
            with pw.chromium.launch(args=flags, executable_path=os.getenv("DREAM_CHROME")) as browser:
                walk(browser, url, rows, out, report)
        failures = [item["id"] for item in report["visits"] if "failure" in item]
        assert not failures and not report["errors"], (failures,report["errors"])
        n = args.last-args.first+1
        assert sum(item["replies"] for item in report["visits"]) == n*2
        report["ok"] = True
        print("PASS", n, "center picks and closes,", n*2, "replies", flush=True)
    finally:
        report["seconds"] = round(time.monotonic()-started,2)
        (out/"walk.json").write_text(json.dumps(report,indent=2)+"\n")


if __name__ == "__main__":
    main()

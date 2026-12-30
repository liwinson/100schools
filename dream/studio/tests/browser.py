"""Exercise the local browser build. Set ARTS_DIR for the two annotated room PNGs."""
import contextlib
import functools
import io
import math
import os
from pathlib import Path
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class StaticSite(SimpleHTTPRequestHandler):
    def log_message(self, _format, *args):
        pass


@contextlib.contextmanager
def serve():
    handler = functools.partial(StaticSite, directory=str(ROOT / "site"))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            worker.join()


def expect_pose(page, **expected):
    page.wait_for_function(
        """expected => {
          const pose = JSON.parse(document.body.dataset.pose || '{}');
          return Object.entries(expected).every(([key, value]) =>
            typeof pose[key] === 'number' && Math.abs(pose[key] - value) < 0.0001);
        }""", arg=expected, timeout=45000)


def room_view(page, name):
    page.wait_for_function("document.body.dataset.artReady === \'yes\' && !document.querySelector(\'.dream-opening\')", timeout=60000)
    page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
    image = page.screenshot(clip=page.locator("#view").bounding_box(),timeout=180000)
    output = os.environ.get("ARTS_DIR")
    if output:
        folder = Path(output).resolve()
        if folder == ROOT or ROOT in folder.parents:
            raise ValueError("Choose an ARTS_DIR outside the source tree")
        folder.mkdir(parents=True, exist_ok=True)
        (folder / f"{name}.png").write_bytes(image)
    frame = Image.open(io.BytesIO(image)).convert("RGB")
    width, height = frame.size
    crop = frame.crop((width * .15, height * .2, width * .85, height * .85))
    assert max(ImageStat.Stat(crop).stddev) > 9, f"{name} scene appears flat"
    return crop.resize((160, 100))


def visit(context, base, ready, errors, outside):
    def route(request):
        parsed = urlsplit(request.request.url)
        if parsed.scheme in ("http", "https") and parsed.netloc != urlsplit(base).netloc:
            outside.append(request.request.url)
            request.abort()
        else:
            request.continue_()
    context.route("**/*", route)
    context.route("**/chat-api/rooms",lambda r:r.fulfill(json={"rooms":[{"id":"patio","scope":"public","phase":"open","title":"Patio"}],"closedHall":False}))
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(120000)
    page.goto(base, wait_until="load")
    page.wait_for_function("expected => document.body.dataset.ready === expected", arg=ready, timeout=60000)
    if ready=="yes":
        page.wait_for_selector("#go-tea",timeout=90000)
        page.wait_for_selector(".dream-opening",state="detached",timeout=90000)
        page.locator("#go-tea").click()
        page.wait_for_selector("#back-pond")
        page.locator('[data-place="patio"]').click()
        expect_pose(page,z=7.72)
        page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    return page


def click_from_threshold(page, x, y, z):
    """Project a physical target into the initial camera and send a genuine mouse click."""
    rect = page.locator("#view").bounding_box()
    down = .10
    dy, dz = y - 1.58, z - 7.72
    local_y = dy * math.cos(down) - dz * math.sin(down)
    depth = -(dy * math.sin(down) + dz * math.cos(down))
    focal = rect["height"] / (2 * math.tan(math.radians(68 / 2)))
    screen_x = rect["x"] + rect["width"] / 2 + focal * x / depth
    screen_y = rect["y"] + rect["height"] / 2 - focal * local_y / depth
    page.mouse.click(screen_x, screen_y)


def desktop(context, base, errors, outside):
    # Model a browser without a headset, including the WebXR-absent path.
    context.add_init_script("Object.defineProperty(navigator, 'xr', {value: undefined})")
    page = visit(context, base, "yes", errors, outside)
    expect_pose(page, x=0, z=7.72, eye=1.58, seat=0, turn=0)
    assert page.locator("#vr").is_disabled()
    first = room_view(page, "Patio-Entrance")
    click_from_threshold(page, 0, 0, 4.45)
    floor = page.evaluate("JSON.parse(document.body.dataset.pose)")
    assert floor["seat"] == 0 and abs(floor["z"] - 4.45) < .22, f"mouse floor teleport: {floor}"
    page.locator('[data-place="patio"]').click()
    page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
    click_from_threshold(page, -.46, .17, 2.64)
    expect_pose(page, seat=3)
    page.locator('[data-place="patio"]').click()
    page.locator('[data-place="table"]').click()
    expect_pose(page, seat=3, x=-.46, z=2.64, eye=.99)
    second = room_view(page, "Long-Table-Cushion")
    assert sum(ImageStat.Stat(ImageChops.difference(first, second)).mean) / 3 > 7, "camera view did not change"
    page.locator("#rise").click()
    expect_pose(page, seat=0, z=3.37)
    for _ in range(4):
        page.locator("#forward").click()
    pos = page.evaluate("JSON.parse(document.body.dataset.pose)")
    assert 3.17 <= pos["z"] < 3.37, f"step or table clearance: {pos}"
    page.locator("#forward").click()
    expect_pose(page, x=pos["x"], z=pos["z"])
    page.locator('[data-place="patio"]').click()
    expect_pose(page, x=0, z=7.72, seat=0)
    page.locator("#left").click()
    expect_pose(page, turn=1)
    page.locator("#view").focus()
    page.keyboard.press("e")
    expect_pose(page, turn=0)
    page.locator('[data-place="reading"]').click()
    expect_pose(page, seat=13, x=-5.11, z=4.94)
    page.locator("#seat-choice").select_option("14")
    expect_pose(page, seat=14, x=5.11)
    page.locator('[data-place="patio"]').click()
    page.locator("#settings").click()
    page.locator("#low").check()
    expect_pose(page, eye=1.21)
    before = page.locator("#view").evaluate("el => el.width")
    page.locator("#quality").select_option("0.85")
    page.wait_for_function("w => document.querySelector('#view').width < w", arg=before)
    print("PASS desktop entrance, mouse floor teleport and cushion, seating, camera pixels, collision, snap turning, two reading mats, reset, eye height, render quality, missing WebXR")


def mobile(context, base, errors, outside):
    page = visit(context, base, "yes", errors, outside)
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    buttons = page.locator(".stop:visible").all()
    for button in buttons:
        box = button.bounding_box()
        assert box and box["width"] >= 24 and box["height"] >= 24
    page.locator('[data-place="table"]').tap()
    expect_pose(page, seat=3)
    page.locator('#rise').tap()
    expect_pose(page, seat=0)
    print("PASS mobile emulation 390 × 844, touch destinations and rise, no horizontal overflow")


def no_graphics(context, base, errors, outside):
    context.add_init_script("""const rawContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(kind, ...args) {
      return kind.includes("webgl") ? null : rawContext.call(this, kind, ...args);
    };""")
    page = visit(context, base, "text", errors, outside)
    page.locator("#seat-choice").select_option("14")
    expect_pose(page, seat=14, x=5.11, z=4.94)
    page.locator("#rise").click()
    expect_pose(page, seat=0)
    assert page.locator(".plain").is_visible()
    assert urlsplit(page.locator(".plain").get_attribute("href")).hostname == "tea.hundredschools.org"
    print("PASS unavailable WebGL2, WASM seat selection and rise, ordinary text interface link visible")


def standalone(context, errors, outside):
    file = ROOT / "Tea-House.html"
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda request: outside.append(request.url) if request.url.startswith(("https://", "http://")) else None)
    page.set_default_timeout(120000)
    page.goto(file.as_uri())
    page.wait_for_function("document.body.dataset.ready === 'yes'", timeout=60000)
    page.locator('[data-place="table"]').click()
    expect_pose(page, seat=3, eye=.99)
    print("PASS double-clickable standalone HTML on file://, local WASM and seat transition")


def main():
    errors, outside = [], []
    assert (ROOT / "site/app.js").is_file(), "Build site/app.js before running this test"
    with serve() as base, sync_playwright() as playwright:
        executable = os.environ.get("CHROMIUM_EXECUTABLE")
        with playwright.chromium.launch(
            executable_path=executable,
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        ) as browser:
            print("Chromium", browser.version)
            for check, options in [(desktop, {"viewport": {"width": 1180, "height": 800}}),
                                   (mobile, {"viewport": {"width": 390, "height": 844}, "has_touch": True, "is_mobile": True}),
                                   (no_graphics, {})]:
                with browser.new_context(**options,reduced_motion="reduce") as context:
                    check(context, base, errors, outside)
            if (ROOT / "Tea-House.html").is_file():
                with browser.new_context(offline=True) as context:
                    standalone(context, errors, outside)
    assert not errors, errors
    assert not outside, outside
    print("PASS no uncaught page errors or external HTTP requests")


if __name__ == "__main__":
    main()


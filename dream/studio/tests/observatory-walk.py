"""Walk the public Moon Gate trail with normal desktop input and save the views.

Run from dream/studio after building site/. Set DREAM_REVIEW_URL to walk a hosted
preview of the same revision. The default is a local site with no meeting fixtures.
"""
import contextlib
import json
import math
import os
import subprocess
from bisect import bisect_right
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

from browser import ROOT, serve


OUTPUT = ROOT / "build" / "climb-review"
WALK_VIEWPORT = {"width": 880, "height": 560}
PHOTO_VIEWPORT = {"width": 1060, "height": 790}

STOPS = [
    (0, "Moon Gate"),
    (3, "First turn"),
    (6, "Lower traverse"),
    (10, "Outer bend"),
    (14, "Upper traverse"),
    (18, "Observatory steps"),
]


def route():
    command = (
        "import {climbPoints,climbControls} from './campus/moon-climb.js';"
        "console.log(JSON.stringify([climbPoints,climbControls]));"
    )
    points, controls = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", command], cwd=ROOT, text=True
    ))
    lengths = [0.0]
    for first, second in zip(points, points[1:]):
        lengths.append(lengths[-1] + math.dist(first, second))
    # Each marked view belongs to an actual control on the rounded trail.
    views = {}
    for index, label in STOPS:
        nearest = min(range(len(points)), key=lambda k: math.dist(points[k], controls[index]))
        views[lengths[nearest]] = label
    distances = sorted(set(views) | {float(k) for k in range(2, int(lengths[-1]), 2)})
    def at(s):
        i = min(bisect_right(lengths, s) - 1, len(points) - 2)
        t = (s - lengths[i]) / (lengths[i + 1] - lengths[i])
        return [a + t * (b - a) for a, b in zip(points[i], points[i + 1])]
    return [(s, at(s), views.get(s)) for s in distances], lengths[-1]


def state(page):
    return page.evaluate("JSON.parse(document.body.dataset.pose)")


class Visitor:
    def __init__(self, page):
        self.page = page
        self.canvas = page.locator("#view")
        self.canvas.focus()
        self.forward = page.locator("#forward")
        self.yaw = state(page)["turn"] * math.pi / 6
        self.distance = 0.0
        self.pitch_shift = 0.0
        self.views = []

    def aim(self, angle):
        # The desktop host turns .005 radians per CSS pixel. Split a large
        # drag so its pointer never leaves the canvas. Tiny drags are clicks.
        error = math.remainder(angle - self.yaw, 2 * math.pi)
        bounds = self.canvas.bounding_box()
        x = bounds["x"] + bounds["width"] / 2
        y = bounds["y"] + bounds["height"] / 2
        limit = int(bounds["width"] * .38)
        while abs(error) >= .031:
            dx = max(-limit, min(limit, round(-error / .005)))
            self.page.mouse.move(x, y)
            self.page.mouse.down()
            self.page.mouse.move(x + dx, y, steps=2)
            self.page.mouse.up()
            self.yaw -= dx * .005
            error = math.remainder(angle - self.yaw, 2 * math.pi)

    def face(self, xy):
        current = state(self.page)
        self.aim(math.atan2(current["x"] - xy[0], current["z"] - xy[1]))

    def pitch_by(self, pixels_up):
        bounds = self.canvas.bounding_box()
        x = bounds["x"] + bounds["width"] / 2
        y = bounds["y"] + bounds["height"] / 2
        self.page.mouse.move(x, y)
        self.page.mouse.down()
        self.page.mouse.move(x, y - pixels_up, steps=4)
        self.page.mouse.up()
        self.pitch_shift += pixels_up * .005

    def quality(self, value):
        picker = self.page.locator("#quality")
        if picker.input_value() == value:
            return
        settings = self.page.locator("#settings")
        opened = not picker.is_visible()
        if opened:
            settings.click()
        picker.select_option(value)
        if opened:
            settings.click()
        self.canvas.focus()

    def walk_to(self, target, entering=False):
        current = state(self.page)
        old = [current["x"], current["z"]]
        nonadvancing = 0
        while entering or math.dist(old, target) > .27:
            if not current.get("campus"):
                raise AssertionError(f"Unexpected room before public doorway: {current}")
            self.face(target)
            remaining = math.dist(old, target)
            # Activate the ordinary Step forward toolbar button with Enter.
            # Each activation invokes the host's camera-relative 0.15 m step
            # and the same swept collision/threshold path as walking with W.
            # This is independent of the software renderer's frame rate.
            steps = 1 if entering else max(1, min(5, int(remaining / .15)))
            self.forward.focus()
            for _ in range(steps):
                self.page.keyboard.press("Enter")
            if entering and self.page.locator("#door-light").is_visible():
                self.page.wait_for_function("document.body.dataset.room==='stars'", timeout=120000)
            current = state(self.page)
            if not current.get("campus"):
                if entering and current.get("room") == "stars":
                    return
                raise AssertionError(f"Unexpected threshold: {current}")
            new = [current["x"], current["z"]]
            delta = math.dist(old, new)
            if delta > steps * .15 + .035:
                raise AssertionError(f"Travel discontinuity {delta:.2f} m at {new}")
            self.distance += delta
            if remaining - math.dist(new, target) > .035:
                nonadvancing = 0
            else:
                nonadvancing += 1
            if nonadvancing >= 5:
                raise AssertionError(f"Five forward batches did not advance: {current}, target {target}")
            old = new

    def photograph(self, label, chainage):
        self.page.set_viewport_size(PHOTO_VIEWPORT)
        self.quality("2")
        self.page.evaluate("new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))")
        pose = state(self.page)
        clip = self.canvas.bounding_box()
        data = self.page.screenshot(type="jpeg", quality=82, clip=clip, timeout=90000)
        name = f"{len(self.views):02d}-" + label.lower().replace(" ", "-") + ".jpg"
        (OUTPUT / name).write_bytes(data)
        self.views.append({"file": name, "label": label, "route_m": round(chainage, 2),
                           "walked_m": round(self.distance, 2), "pose": pose,
                           "yaw_radians": round(self.yaw, 3), "pitch_adjustment": round(self.pitch_shift, 3),
                           "quality": self.page.locator("#quality").input_value()})
        print(label, pose, flush=True)
        self.page.set_viewport_size(WALK_VIEWPORT)
        self.quality("0.85")

    def sheet(self):
        sheet = Image.new("RGB", (840, 242 * math.ceil(len(self.views) / 2)), "#172329")
        draw = ImageDraw.Draw(sheet)
        for i, item in enumerate(self.views):
            with Image.open(OUTPUT / item["file"]) as shot:
                shot.thumbnail((416, 214))
                x, y = (i % 2) * 420, (i // 2) * 242
                sheet.paste(shot, (x + 2, y))
                draw.text((x + 6, y + 218), f"{item['route_m']:.0f} m | {item['label']}", fill="white")
        sheet.save(OUTPUT / "walk.jpg", quality=87)


def main():
    stops, length = route()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    preview = os.environ.get("DREAM_REVIEW_URL")
    source = contextlib.nullcontext(preview) if preview else serve()
    with source as url, sync_playwright() as playwright:
        with playwright.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        ) as browser:
            page = browser.new_page(viewport=WALK_VIEWPORT, device_scale_factor=1.25, reduced_motion="reduce")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(url, wait_until="domcontentloaded")
            page.wait_for_function(
                "document.body.dataset.artReady==='yes' && !document.querySelector('.dream-opening')",
                timeout=120000,
            )
            # This is the only outdoor shortcut. Every subsequent route metre
            # and the doorway crossing come from pointer turns and native forward steps.
            destinations = page.locator("#places")
            if destinations.is_visible():
                destinations.select_option("40")
            else:
                page.locator("#quick-map").click()
                page.locator('#atlas-links button[data-place="40"]').click()
            page.wait_for_function("JSON.parse(document.body.dataset.pose).z===-51.2")
            visitor = Visitor(page)
            visitor.quality("0.85")
            for i, (distance, point, label) in enumerate(stops):
                visitor.walk_to(point)
                if label:
                    if i + 1 < len(stops):
                        visitor.face(stops[i + 1][1])
                    else:
                        visitor.face([19, -59.95])
                    visitor.photograph(label, distance)
                    if label == "Outer bend":
                        visitor.face([19, -63])
                        visitor.pitch_by(93)
                        visitor.photograph("Outer bend uphill glance", distance)
                        visitor.pitch_by(-93)
                    elif label == "Upper traverse":
                        visitor.face([19, -63])
                        visitor.pitch_by(98)
                        visitor.photograph("Upper traverse uphill glance", distance)
                        visitor.pitch_by(59)
                        visitor.photograph("Upper traverse bronze instrument", distance)
                        visitor.pitch_by(-157)
            if abs(visitor.distance - length) > 3.5:
                raise AssertionError(f"Walked {visitor.distance:.2f} m for a {length:.2f} m trail")
            before_entry = state(page)
            visitor.walk_to([19, -60.05], entering=True)
            visitor.yaw = state(page)["turn"] * math.pi / 6
            visitor.pitch_shift = 0
            visitor.photograph("Observatory entrance", length)
            seats = page.locator("#seat-choice")
            restore = page.locator('#focus-room[aria-pressed="true"]')
            if not seats.is_visible() and restore.is_visible():
                restore.click()
            seats.select_option("1")
            page.wait_for_function("JSON.parse(document.body.dataset.pose).seat===1")
            visitor.yaw = state(page)["turn"] * math.pi / 6
            visitor.photograph("Observatory seat", length)
            assert not errors, errors
            visitor.sheet()
            summary = {"browser": browser.version, "walking_quality": "Light", "photograph_quality": "Fine",
                       "trail_m": round(length, 2), "walked_m": round(visitor.distance, 2),
                       "outside_before_entry": before_entry, "page_errors": errors, "views": visitor.views}
            (OUTPUT / "poses.json").write_text(json.dumps(summary, indent=2) + "\n")
            print(f"Walked {visitor.distance:.2f} m. Entered and sat in the public Observatory.")


if __name__ == "__main__":
    main()

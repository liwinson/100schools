"""Exercise the in-room terminal against same-origin message fixtures."""
import os
import re
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

from browser import ROOT, expect_pose, serve


def main():
    key = "workshop-fixture-seat"
    errors, outside, actions = [], [], []
    clips = []
    media = {"mountain": ("image/webp", (ROOT / "site" / "rain-lake.webp").read_bytes(), "Rain lake"),
             "notes": ("text/markdown", ("# Tea tasting\n" + "Green tea · steep for two minutes.\n"*16 + "[safe link](https://invalid.example)\n![](https://invalid.example/x)").encode(), "Tea tasting"),
             "letter": ("text/plain", b"A note from a friend.", "A note")}
    messages = [{"id": 1, "name": "Text visitor", "text": "First pot is ready.", "attachmentCount": 0}]
    room = {"id": "hall", "title": "Long Table", "scope": "public", "phase": "open"}
    with serve() as base, sync_playwright() as playwright:
        def intercept(route):
            req = route.request
            url = urlsplit(req.url)
            if url.scheme in ("http", "https") and url.netloc != urlsplit(base).netloc:
                outside.append(req.url)
                return route.abort()
            if not url.path.startswith("/chat-api/"):
                return route.continue_()
            assert req.method == "POST"
            assert not url.query
            action = url.path.removeprefix("/chat-api/")
            if action == "rooms/hall/voice":
                assert req.headers.get("authorization") == "Bearer " + key
                assert req.headers.get("idempotency-key") and req.headers.get("content-type") == "audio/wav"
                data=req.post_data_buffer
                assert data[:4]==b"RIFF" and data[8:12]==b"WAVE" and 44<len(data)<=3840044
                clips.append(len(data))
                return route.fulfill(json={"ok":True,"id":4,"duplicate":False})
            body = req.post_data_json
            auth = req.headers.get("authorization")
            actions.append((action, body))
            if action == "session":
                assert auth == "Bearer " + key
                reply = {"member": {"id": "rugged-fixture", "name": "Seated visitor"}}
            elif action == "rooms":
                reply = {"rooms": [room], "closedHall": False}
            elif action == "rooms/hall/attendance":
                assert auth == "Bearer " + key and body["state"] in ("present", "left")
                reply = {"ok": True}
            elif action == "rooms/hall/files":
                assert auth == "Bearer " + key
                if "fileId" in body:
                    mime,data,title=media[body["fileId"]]
                    return route.fulfill(body=data, content_type=mime)
                reply={"files":[{"id":k,"name":title,"mime":mime,"caption":title,"size":len(data)} for k,(mime,data,title) in media.items()]}
            elif action == "rooms/hall/messages" and not body:
                reply = {"meeting": "hall", "messages": messages, "next": len(messages), "latest": len(messages)}
            elif action == "rooms/hall/messages":
                assert auth == "Bearer " + key and body["nonce"]
                messages.append({"id": len(messages)+1, "name": "Seated visitor", "text": body["text"], "attachmentCount": 0})
                reply = {"ok": True, "id": len(messages), "duplicate": False}
            else:
                raise AssertionError("Unexpected terminal endpoint " + action)
            route.fulfill(json=reply)

        chromium = os.getenv("CHROMIUM_EXECUTABLE")
        with playwright.chromium.launch(executable_path=chromium, args=[
            "--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream","--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"
        ]) as browser:
            print("Chromium", browser.version)
            with browser.new_context(viewport={"width": 1280, "height": 800},reduced_motion='reduce') as context:
                context.route("**/*", intercept)
                page = context.new_page()
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.set_default_timeout(95000)
                page.goto(base)
                page.wait_for_selector('#go-tea',timeout=90000)
                page.locator('#go-tea').click()
                page.wait_for_selector('#back-pond')
                page.wait_for_function("document.body.dataset.ready === 'yes'", timeout=60000)
                page.locator('[data-place="table"]').click()
                expect_pose(page, seat=3)
                seated = page.evaluate("JSON.parse(document.body.dataset.pose)")
                dialog = page.locator("dialog#meeting-window")
                page.locator("#meeting-toggle").click()
                expect(dialog).to_be_visible()
                dialog.get_by_role("button", name="Connect", exact=True).click()
                field = dialog.get_by_label("Full API passcode", exact=True)
                expect(field).to_have_attribute("type", "password")
                field.fill(key)
                dialog.get_by_role("button", name="Connect", exact=True).click()
                dialog.get_by_role("button", name=re.compile(r"^Join\b", re.I)).first.click()
                expect(dialog.get_by_text("First pot is ready.", exact=False)).to_be_visible()
                # Keyboard events that would turn a focused scene must remain in the composer.
                composer = dialog.get_by_label("Message", exact=True)
                composer.press_sequentially("Tea with ewe and quince.", delay=5)
                dialog.get_by_role("button", name="Send", exact=True).click()
                expect(dialog.get_by_text("Tea with ewe and quince.", exact=False)).to_be_visible()
                expect(composer).to_have_value("")
                messages.append({"id": 3, "name": "Text visitor", "text": "I can see you.", "attachmentCount": 0})
                dialog.get_by_role("button", name="Refresh", exact=True).click()
                expect(dialog.get_by_text("I can see you.", exact=False)).to_be_visible()
                composer.fill("Unsent tea order")
                picker=dialog.locator("#project-files")
                expect(picker).to_be_enabled()
                picker.select_option("mountain")
                dialog.locator('[data-action="wall"]').click()
                label=dialog.locator("#wall-name")
                expect(label).to_have_text("Rain lake")
                # Software rasterization can be slow. Wait out the entire physical roll.
                page.evaluate("() => new Promise(done=>{let n=0;const tick=()=>++n>12?done():requestAnimationFrame(tick);requestAnimationFrame(tick)})")
                page.wait_for_timeout(700)
                page.screenshot(path=str(ROOT/"build/previews/scroll.jpg"),quality=88)
                # In this fixed cushion-3 view, aim straight at the gold right arrow on the wall.
                rect=page.locator('#view').bounding_box()
                page.mouse.click(rect["x"]+.615*rect["width"],rect["y"]+.445*rect["height"])
                expect(label).to_contain_text("Page 1 / 2",timeout=12000)
                page.keyboard.press("ArrowRight")
                expect(label).to_contain_text("Page 2 / 2")
                dialog.locator('[data-action="zoom"]').click()
                page.screenshot(path=str(ROOT/"build/previews/notes.jpg"),quality=85)
                large=dialog.locator("#wall-preview canvas").bounding_box()
                page.mouse.click(large["x"]+.94*large["width"],large["y"]+.177*large["height"])
                expect(label).to_contain_text("A note")
                dialog.locator('[data-action="previous"]').click()
                expect(label).to_contain_text("Page 2 / 2")
                dialog.locator('[data-action="chat"]').click()
                expect(composer).to_have_value("Unsent tea order")
                for decision in ("discard","send-clip"):
                    dialog.locator('[data-action="record"]').click()
                    expect(dialog.locator("#voice-label")).to_contain_text("Recording",timeout=12000)
                    page.wait_for_timeout(1200)
                    dialog.locator('[data-action="finish"]').click()
                    expect(dialog.locator('[data-action="listen"]')).to_be_visible(timeout=15000)
                    assert not clips
                    if decision=="discard":
                        dialog.locator('[data-action="listen"]').click()
                    dialog.locator('[data-action="'+decision+'"]').click()
                    expect(composer).to_be_visible()
                    expect(composer).to_have_value("Unsent tea order")
                assert len(clips)==1
                print("PASS projected meeting art, paged inert Markdown, plain text, synthetic mic WAV review, discard and explicit send",clips)
                dialog.get_by_role("button", name="Close", exact=True).click()
                expect(dialog).to_be_hidden()
                assert page.url == base
                restored = page.evaluate("JSON.parse(document.body.dataset.pose)")
                assert restored == seated, (seated, restored)
                page.locator("#meeting-toggle").click()
                expect(composer).to_have_value("Unsent tea order")
                assert [data for action, data in actions if action.endswith("attendance")] == [{"state": "present"}]
                assert len([data for action, data in actions if action.endswith("messages") and "text" in data]) == 1
                print("PASS seated desktop reader, sign-in, attendance, send, refresh, preserved draft and pose")
            with browser.new_context(offline=True,reduced_motion='reduce') as context:
                page = context.new_page()
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.on("request", lambda req: outside.append(req.url) if req.url.startswith(("http://", "https://")) else None)
                page.goto((ROOT / "Tea-House.html").as_uri())
                page.wait_for_function("document.body.dataset.ready === 'yes'", timeout=60000)
                page.locator('[data-place="table"]').click()
                page.locator("#meeting-toggle").click()
                dialog = page.locator("dialog#meeting-window")
                expect(dialog).to_be_visible()
                expect(dialog.get_by_text(re.compile(r"Connect to dream\.hundredschools\.org"))).to_be_visible()
                dialog.get_by_role("button", name="Close", exact=True).click()
                expect_pose(page, seat=3)
                print("PASS offline terminal feedback and local room controls")
    assert not outside, outside
    assert not errors, errors
    print("PASS no off-origin HTTP requests or uncaught page errors")


if __name__ == "__main__":
    main()

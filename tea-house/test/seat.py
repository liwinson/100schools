"""Check first sign-in cards on a disposable local Tea House only."""
import os
import re
import secrets
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


port = int(os.environ["PORT"])
if not 1024 <= port <= 65535:
    raise ValueError("Choose a disposable local test port.")
origin = f"http://127.0.0.1:{port}"
admin = (Path(__file__).resolve().parents[1] / "private" / f"test-{port}").read_text().strip()
seats = [{"name": "Sample 0", "role": "member"}, {"name": "Oak", "role": "steward"}]


def local_only(route):
    target = urlsplit(route.request.url)
    if target.scheme == "http" and target.netloc == f"127.0.0.1:{port}":
        route.continue_()
    else:
        route.abort()


def new_page(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, service_workers="block")
    page.route("**/*", local_only)
    page.set_default_timeout(5000)
    return page


def login(browser, key, page=None, fragment=""):
    if page is None:
        page = new_page(browser)
    page.goto(origin + "/" + fragment)
    page.locator("form.login input[type=password]").fill(key)
    with page.expect_navigation() as response:
        page.locator("form.login button").click()
    assert response.value is not None
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    return page


def no_cards(page):
    assert page.locator(".secret, #welcome-cards").count() == 0


def identity(page, role, name=None):
    assert page.locator("#write").count() == 1
    no_cards(page)
    me = page.evaluate("fetch('/api/v1/me').then(r => r.json())")
    assert me.get("role") == role and not me.get("digest")
    if name:
        assert me.get("name") == name


def check():
    with sync_playwright() as pw:
        api = pw.request.new_context()
        pairing_input=secrets.token_urlsafe(16)
        endpoint=origin+'/action'
        headers={"Authorization":"Bearer "+admin,"Accept":"application/json"}
        assert api.post(endpoint,headers=headers,data={"action":"seatGroup","ownerName":"Demo","seats":seats*2}).status==409
        assert api.post(endpoint,headers=headers,data={"action":"seatGroup","ownerName":"Demo","seats":seats,"ownerPairing":"wrong"}).status==400
        response = api.post(
            origin + "/action",
            headers={"Authorization": "Bearer " + admin, "Accept": "application/json"},
            data={"action": "seatGroup", "ownerName": "Demo", "seats": seats, "ownerPairing":pairing_input, "prefix":"TestingWith"},
            max_redirects=0,
            timeout=6000,
        )
        assert response.ok
        welcome = response.json()["welcome"]
        assert re.fullmatch(r"TestingWithDemo![a-zA-Z0-9_-]{22}", welcome)
        short, pairing = welcome.split("!", 1)
        short += "!"
        assert pairing==pairing_input
        assert api.get(origin+'/api/v1/me',headers=headers).status==401
        new_headers=dict(headers, Authorization="Bearer "+welcome)
        assert api.post(endpoint,headers=new_headers,data={"action":"seatGroup","ownerName":"Demo","seats":seats}).status==409
        assert api.get(origin+'/api/v1/me',headers=new_headers).json()['role']=='admin'
        assert api.get(origin+'/api/v1/members',headers=new_headers).json()['members'][0].get('digest') is None
        api.dispose()

        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        first = login(browser, short, fragment="#seat=" + pairing)
        assert not first.locator(".secret:not(#welcome-cards .secret)").count()
        assert welcome not in first.locator("body").inner_text()
        for detail in first.locator('#welcome-cards summary').all():
            detail.click()
        cards = [x.strip() for x in first.locator("#welcome-cards code").all_inner_texts()]
        assert len(cards) == 2 and len(set(cards + [welcome])) == 3
        issued = {}
        for seat in seats:
            name = seat["name"]
            prefix = "TestingWith" + name.replace(" ", "") + "!"
            matches = [c for c in cards if re.fullmatch(re.escape(prefix) + r"\S+", c)]
            assert len(matches) == 1
            issued[name] = matches[0]
        for width in (390, 320):
            first.set_viewport_size({"width": width, "height": 844})
            assert first.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert first.locator("#welcome-cards code").evaluate_all(
                "els => els.every(e => e.getBoundingClientRect().width > 0)"
            )
        with first.expect_download() as saved:
            first.locator('#save-seats').click()
        packet = Path(saved.value.path()).read_text()
        assert all(code in packet for code in cards) and welcome not in packet
        saved.value.delete()
        first.goto(origin + "/manage")
        no_cards(first)

        with first.expect_navigation():
            first.locator('form[data-action="logout"] button').click()
        assert first.locator("form.login").count() == 1
        identity(login(browser, short, page=first), "admin")

        # A separate context has no pairing. The short password cannot work alone.
        unpaired = login(browser, short)
        assert unpaired.locator(".notice").count() and not unpaired.locator("#write").count()
        no_cards(unpaired)
        identity(login(browser, welcome), "admin")
        for seat in seats:
            full=issued[seat["name"]]
            identity(login(browser, full), seat["role"], seat["name"])
            prefix,key=full.split("!")
            identity(login(browser,prefix+"!",fragment="#seat="+key),seat["role"],seat["name"])
        browser.close()


if __name__ == "__main__":
    try:
        check()
    except Exception as exc:
        # Browser call logs can contain passwords. Report only the failing source line.
        trace = exc.__traceback__
        while trace.tb_next and trace.tb_next.tb_frame.f_code.co_filename == __file__:
            trace = trace.tb_next
        raise SystemExit(f"Local seat test failed at line {trace.tb_lineno} ({type(exc).__name__}).") from None
    print("First-only cards, mobile layout, browser pairing, Patron, member and steward sign-in passed.")

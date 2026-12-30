"""Check the public Red Chamber framing in the playable browser build."""
import math
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

from browser import ROOT, serve


def main():
    output = ROOT / "build" / "climb-review"
    output.mkdir(parents=True, exist_ok=True)
    with serve() as url, sync_playwright() as runner:
        with runner.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader",
                                          "--enable-unsafe-swiftshader"]) as browser:
            page = browser.new_page(viewport={"width": 1366, "height": 880}, reduced_motion="reduce")
            page.goto(url, wait_until="domcontentloaded")
            page.wait_for_function("document.body.dataset.artReady==='yes' && !document.querySelector('.dream-opening')",
                                   timeout=120000)
            assert "The Red Chamber" in page.title(), page.title()
            home = page.get_by_role("link", name="The Hundred Schools home", exact=True)
            address = urlparse(home.evaluate("a => a.href"))
            assert address.scheme == "https" and address.hostname in ("hundredschools.org", "www.hundredschools.org")
            assert address.path in ("", "/") and not address.query and not address.fragment
            assert home.is_visible() and home.evaluate("a=>!!(a.ariaLabel||a.textContent.trim()||a.querySelector('img[alt]'))")
            layout = page.locator("main").evaluate("""main => {
                const s=getComputedStyle(main);
                return {inner:main.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),
                        column:main.querySelector('aside').getBoundingClientRect().width};
            }""")
            original = max(215, .22 * layout["inner"])
            assert math.isclose(layout["column"], .75 * original, abs_tol=2), (original, layout)
            fullscreen = page.locator("#focus-room")
            assert "full" in (fullscreen.get_attribute("aria-label") or fullscreen.inner_text()).lower()
            assert fullscreen.locator("svg").count() == 1
            page.screenshot(path=output / "red-chamber-desktop.jpg", type="jpeg", quality=83, timeout=120000)
            fullscreen.focus()
            page.keyboard.press("Enter")
            page.wait_for_function("document.fullscreenElement && document.body.classList.contains('room-full')")
            assert fullscreen.get_attribute("aria-pressed") == "true"
            fullscreen.click()
            page.wait_for_function("!document.fullscreenElement && !document.body.classList.contains('room-full')")
            assert fullscreen.get_attribute("aria-pressed") == "false"
            page.set_viewport_size({"width": 390, "height": 844})
            page.wait_for_function("innerWidth===390")
            assert home.is_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            page.screenshot(path=output / "red-chamber-mobile.jpg", type="jpeg", quality=83, timeout=120000)
            print(f"Desktop sidebar {layout['column']:.2f} px (formerly {original:.2f}); "
                  "mobile, home, keyboard fullscreen, and restore passed.")


if __name__ == "__main__":
    main()

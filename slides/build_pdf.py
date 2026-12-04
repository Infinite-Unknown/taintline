from playwright.sync_api import sync_playwright
import pathlib
here = pathlib.Path(__file__).parent.resolve()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-mock-keychain", "--password-store=basic"])
    pg = b.new_page(viewport={"width": 1920, "height": 1080})
    pg.goto((here / "index.html").as_uri())
    pg.wait_for_load_state("networkidle")
    pg.evaluate("document.fonts.ready")
    pg.pdf(path=str(here / "Taintline.pdf"), width="1920px", height="1080px", print_background=True, prefer_css_page_size=True)
    b.close()

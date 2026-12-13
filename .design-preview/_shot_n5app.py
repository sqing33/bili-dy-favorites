"""Screenshot the production app at three widths."""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8088"
OUT = Path(".design-preview/shots")
OUT.mkdir(parents=True, exist_ok=True)

PAGES = [
    ("index", "/"),
    ("items", "/items"),
    ("item", None),          # resolved from /items
    ("search", "/search?q=%E6%98%BE%E5%AD%98"),
    ("ask", "/ask"),
    ("overview", "/overview"),
    ("tasks", "/tasks"),
    ("setup", "/setup"),
]

WIDTHS = {"1440": (1440, 1200), "1024": (1024, 1100), "768": (768, 1100)}
only = sys.argv[1] if len(sys.argv) > 1 else None
widths = sys.argv[2].split(",") if len(sys.argv) > 2 else ["1440"]

with sync_playwright() as p:
    b = p.chromium.launch()
    item_href = None
    for wname in widths:
        w, h = WIDTHS[wname]
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2)
        for name, path in PAGES:
            if only and only != "all" and name != only:
                continue
            if path is None:
                pg.goto(BASE + "/items", wait_until="networkidle")
                link = pg.locator("a.item-card").first
                if link.count() == 0:
                    print("no item card, skip", name)
                    continue
                link.click()
                pg.wait_for_load_state("networkidle")
            else:
                pg.goto(BASE + path, wait_until="networkidle")
            pg.wait_for_timeout(450)
            suffix = "" if wname == "1440" else "-" + wname
            out = OUT / f"app-n5-{name}{suffix}.png"
            pg.screenshot(path=str(out), full_page=True)
            print("saved", out)
        pg.close()
    b.close()

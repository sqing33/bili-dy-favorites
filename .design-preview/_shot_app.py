import asyncio, sys
from playwright.async_api import async_playwright

OUT = "/home/sqing/Codes/bili-dy-favorites/.design-preview/shots"
BASE = "http://127.0.0.1:8088"

PAGES = [
    ("app-index", "/"),
    ("app-items", "/items"),
    ("app-search", "/search?q=%E6%98%BE%E5%AD%98"),
    ("app-ask", "/ask?question=%E6%98%BE%E5%AD%98%E4%B8%8D%E5%A4%9F%E5%85%88%E5%81%9A%E4%BB%80%E4%B9%88"),
    ("app-overview", "/overview"),
    ("app-tasks", "/tasks"),
]

async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        p = await b.new_page(viewport={"width": 1440, "height": 1000}, device_scale_factor=2)
        errs = []
        p.on("pageerror", lambda e: errs.append(str(e)))
        p.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        for name, path in PAGES:
            await p.goto(BASE + path, wait_until="networkidle", timeout=90000)
            await p.wait_for_timeout(700)
            await p.screenshot(path=f"{OUT}/{name}.png", full_page=False)
            print(name, "ok")
        # item detail
        await p.goto(BASE + "/items", wait_until="networkidle")
        await p.locator("a.entry").first.click()
        await p.wait_for_timeout(900)
        await p.screenshot(path=f"{OUT}/app-item.png", full_page=False)
        print("app-item ok")
        print("console errors:", errs[:5])
        await b.close()

asyncio.run(main())

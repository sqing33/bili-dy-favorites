import sys, asyncio, os
from playwright.async_api import async_playwright

OUT = "/home/sqing/Codes/bili-dy-favorites/.design-preview/shots"

async def main():
    port = sys.argv[1]
    name = sys.argv[2]
    clicks = sys.argv[3:] if len(sys.argv) > 3 else []
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        p = await b.new_page(viewport={"width": 1440, "height": 980}, device_scale_factor=2)
        errs = []
        p.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        p.on("pageerror", lambda e: errs.append(str(e)))
        await p.goto(f"http://127.0.0.1:{port}/", wait_until="networkidle")
        await p.wait_for_timeout(900)
        out = f"{OUT}/{name}.png"
        await p.screenshot(path=out, full_page=False)
        print(f"{out} errs={errs[:3]}")
        for c in clicks:
            label, _, path = c.partition("=")
            try:
                await p.get_by_text(label, exact=True).first.click()
                await p.wait_for_timeout(700)
                o2 = f"{OUT}/{name}-{path}.png"
                await p.screenshot(path=o2, full_page=False)
                print(f"{o2} errs={errs[-2:]}")
            except Exception as e:
                print(f"CLICK-FAIL {label}: {type(e).__name__}")
        await b.close()

asyncio.run(main())

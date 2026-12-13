import sys, asyncio
from playwright.async_api import async_playwright

OUT = "/home/sqing/Codes/bili-dy-favorites/.design-preview/shots"
SEL = {
    "chakra": ".chakra-card",
    "vuetify": ".card",
    "quasar": ".card",
    "primevue": ".card",
    "magicui": "main button.group",
    "shadcn-multi": ".rail",
}

async def main():
    port, name = sys.argv[1], sys.argv[2]
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        p = await b.new_page(viewport={"width": 1440, "height": 1100}, device_scale_factor=2)
        errs = []
        p.on("pageerror", lambda e: errs.append(str(e)))
        p.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        await p.goto(f"http://127.0.0.1:{port}/", wait_until="networkidle")
        await p.wait_for_timeout(1200)
        await p.locator(SEL[name]).first.click()
        await p.wait_for_timeout(900)
        out = f"{OUT}/{name}-item.png"
        await p.screenshot(path=out, full_page=False)
        print(out, "errs=", errs[:2])
        # tasks page
        for label in ["任务", "归纳"]:
            try:
                await p.get_by_text(label, exact=True).first.click()
                await p.wait_for_timeout(700)
                o = f"{OUT}/{name}-{ 'tasks' if label=='任务' else 'overview'}.png"
                await p.screenshot(path=o, full_page=False)
                print(o, "errs=", errs[-1:])
            except Exception as e:
                print("FAIL", label, type(e).__name__)
        await b.close()

asyncio.run(main())

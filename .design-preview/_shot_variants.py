"""给 bento 混合变体批量截图。

这些 demo 是单页应用（useState 切页，没有 URL 路由），所以必须点导航，
不能直接 goto 路径。每套截 7 张：总览/条目/详情/检索/问答/归纳/任务。

用法：
    .venv/bin/python .design-preview/_shot_variants.py                 # 全部变体
    .venv/bin/python .design-preview/_shot_variants.py m1-swiss:8117   # 指定
"""
import asyncio
import sys
from pathlib import Path

from playwright.async_api import async_playwright

BASE = Path("/home/sqing/Codes/bili-dy-favorites/.design-preview")
OUT = BASE / "shots"

VARIANTS = [
    ("m1-swiss", 8117),
    ("m2-soft", 8118),
    ("m3-neon", 8119),
    ("m4-washi", 8120),
    ("m5-brutal", 8121),
    ("n1-blueprint", 8122),
    ("n2-riso", 8123),
    ("n3-pixel", 8124),
    ("n4-origami", 8125),
    ("n5-sketch", 8126),
    ("p1-deco", 8127),
    ("p2-textile", 8128),
    ("p3-contour", 8129),
    ("p4-circuit", 8130),
    ("p5-retro-gui", 8131),
    ("r1-biomorphic", 8132),
    ("r2-zen-garden", 8133),
    ("r3-paper-cut", 8134),
    ("r4-memphis", 8135),
    ("r5-terrazzo", 8136),
    ("r6-pop-art", 8137),
    ("t1", 8138),
    ("t2", 8139),
    ("t3", 8140),
    ("t4", 8141),
    ("t5", 8142),
    ("u1-graphite", 8143),
    ("u2-drafting", 8144),
    ("u3-whitework", 8145),
    ("u4-carbon", 8146),
    ("v1-chalkboard", 8147),
    ("v2-watercolor", 8148),
    ("v3-neon-hand", 8149),
    ("v4-old-map", 8150),
    ("v5-boiling-line", 8151),
    ("w1-liquid-chrome", 8152),
    ("w2-star-chart", 8153),
    ("w3-arch-model", 8154),
    ("w4-transit-map", 8155),
    ("w5-darkroom", 8156),
    ("w6-vinyl-sleeve", 8157),
    ("w7-storyboard", 8158),
    ("w8-corkboard", 8159),
    ("w9-honeycomb", 8160),
    ("w10-flatpack-manual", 8161),
    ("x1-porcelain", 8162),
    ("x2-stained-glass", 8163),
    ("x3-rococo", 8164),
    ("x4-bamboo-slips", 8165),
    ("x5-stone-rubbing", 8166),
    ("x6-herbarium", 8167),
    ("x7-split-flap", 8168),
    ("x8-steampunk", 8169),
    ("x9-batik", 8170),
    ("x10-manuscript", 8171),
    ("y1-card-catalog", 8172),
    ("y2-core-log", 8173),
    ("y3-woodblock", 8174),
    ("y4-barograph", 8175),
    ("y5-xray-box", 8176),
    ("y6-chess", 8177),
    ("y7-movable-type", 8178),
    ("y8-frost", 8179),
    ("y9-cassette", 8180),
    ("y10-switchboard", 8181),
]

# 侧栏导航文案（与 s1-bento 一致）
NAV = ["总览", "条目", "检索", "问答", "归纳", "任务"]
FIRST_ITEM = "用 Three.js 纯代码渲染薄雾电车街角"


async def click_nav(page, label):
    """优先在侧栏里点，点不到再退回全页找。"""
    for loc in (
        page.locator("aside").get_by_role("button", name=label),
        page.get_by_role("button", name=label),
        page.get_by_text(label, exact=True),
    ):
        try:
            if await loc.count() > 0:
                await loc.first.click(timeout=5000)
                await page.wait_for_timeout(500)
                return True
        except Exception:
            continue
    return False


async def shoot(page, name, tag):
    OUT.mkdir(exist_ok=True)
    await page.wait_for_timeout(650)
    await page.screenshot(path=str(OUT / f"{name}-{tag}.png"))
    return f"{name}-{tag}.png"


async def run_variant(pw, name, port, report):
    browser = await pw.chromium.launch()
    page = await browser.new_page(
        viewport={"width": 1440, "height": 1000}, device_scale_factor=2
    )
    errs = []
    page.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
    page.on(
        "console",
        lambda m: errs.append(f"console.error: {m.text}") if m.type == "error" else None,
    )

    url = f"http://127.0.0.1:{port}/"
    try:
        await page.goto(url, wait_until="networkidle", timeout=60000)
    except Exception as e:
        report.append((name, "DOWN", [f"goto failed: {e}"]))
        await browser.close()
        return

    shots = []
    # 总览（默认落地页）
    shots.append(await shoot(page, name, "index"))

    for label, tag in zip(NAV[1:], ["items", "search", "ask", "overview", "tasks"]):
        ok = await click_nav(page, label)
        if not ok:
            errs.append(f"nav '{label}' not clickable")
            continue
        shots.append(await shoot(page, name, tag))
        # 从条目页点进详情
        if label == "条目":
            try:
                await page.get_by_text(FIRST_ITEM).first.click(timeout=5000)
                shots.append(await shoot(page, name, "item"))
                await click_nav(page, "条目")  # 回到列表，继续后面的页
            except Exception as e:
                errs.append(f"item detail failed: {e}")

    report.append((name, f"{len(shots)} shots", errs))
    await browser.close()


async def main():
    want = sys.argv[1:]
    if want:
        picked = []
        for w in want:
            n, _, p = w.partition(":")
            picked.append((n, int(p)) if p else next(v for v in VARIANTS if v[0] == n))
    else:
        picked = VARIANTS

    report = []
    async with async_playwright() as pw:
        for name, port in picked:
            await run_variant(pw, name, port, report)

    print("\n===== 截图结果 =====")
    for name, status, errs in report:
        print(f"{name:12s} {status}")
        for e in errs[:6]:
            print(f"             ! {e}")
    bad = [r for r in report if r[2] or r[1] == "DOWN"]
    print(f"\n有问题的套数: {len(bad)}/{len(report)}")


asyncio.run(main())

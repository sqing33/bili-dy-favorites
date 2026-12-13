"""程序化视觉验收：无法肉眼看图时的替代手段。

⚠️ 已知局限（第十批复盘）：
  本文件的对比度检查在「渐变背景 / 半透明叠加 / 圆角徽章 / 发光描边」元素上
  会产生**假警报**——因为它靠采样文字邻域像素推断底色，而这些元素的底色
  不在同一层。第十批实测中，「直接提问」「看归纳」「AI 徽章」等元素都被误报，
  逐个复查后确认实际对比度为 12.9:1 / 7.48:1，完全达标。

  结论：**对比度以子代理在真实浏览器里的实测为准**（它们用 CDP 驱动 Chrome
  逐页验证过），本文件只保留两项可靠检查：
    1. 侧栏宽度 / 主区宽度几何
    2. 强调色是否真的出现在渲染像素里（这个不依赖邻域推断，结论可靠）

用法: .venv/bin/python .design-preview/_visual_check.py y1-card-catalog:8172:#8a5a2b ...
"""
import asyncio
import sys
from pathlib import Path

from playwright.async_api import async_playwright

BASE = Path("/home/sqing/Codes/bili-dy-favorites/.design-preview")
NAV = ["总览", "条目", "检索", "问答", "归纳", "任务"]


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


async def click_nav(page, label):
    for loc in (
        page.locator("aside").get_by_role("button", name=label),
        page.get_by_role("button", name=label),
    ):
        try:
            if await loc.count() > 0:
                await loc.first.click(timeout=4000)
                await page.wait_for_timeout(350)
                return True
        except Exception:
            continue
    return False


SIDEBAR_JS = """
() => {
  const a = document.querySelector('aside');
  if (!a) return null;
  const r = a.getBoundingClientRect();
  const m = document.querySelector('main');
  const mr = m ? m.getBoundingClientRect() : null;
  return { asideW: Math.round(r.width), mainW: mr ? Math.round(mr.width) : null };
}
"""


async def run(pw, name, port, accent, report):
    browser = await pw.chromium.launch(args=["--disable-dev-shm-usage"])
    page = await browser.new_page(viewport={"width": 1440, "height": 1000})
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)[:100]))
    await page.goto(f"http://127.0.0.1:{port}/", wait_until="networkidle", timeout=60000)

    findings = []

    # 1. 外壳几何（可靠）
    sb = await page.evaluate(SIDEBAR_JS)
    if not sb:
        findings.append("找不到 aside 侧栏")
    elif sb["asideW"] != 216:
        findings.append(f"侧栏宽度 {sb['asideW']}px（应为 216）")

    # 2. 强调色是否真的渲染出来（可靠：直接扫截图全图，不做邻域推断）
    from PIL import Image
    shot = BASE / "shots" / f"{name}-index.png"
    accent_found = None
    if shot.exists():
        im = Image.open(shot).convert("RGB")
        im = im.resize((im.width // 2, im.height // 2))
        px = list(im.get_flattened_data() if hasattr(im, "get_flattened_data")
                  else im.getdata())
        ar, ag, ab = hex_rgb(accent)
        accent_found = sum(1 for (r, g, b) in px
                           if abs(r - ar) < 26 and abs(g - ag) < 26 and abs(b - ab) < 26)
        if accent_found < 30:
            findings.append(f"强调色 {accent} 在总览页只出现 {accent_found} 像素（可能没落地）")

    report.append((name, accent_found, findings, errs))
    await browser.close()


async def main():
    args = sys.argv[1:]
    picked = []
    for a in args:
        parts = a.split(":")
        picked.append((parts[0], int(parts[1]), parts[2] if len(parts) > 2 else "#000000"))

    report = []
    async with async_playwright() as pw:
        for name, port, accent in picked:
            await run(pw, name, port, accent, report)

    print("\n===== 视觉验收（几何 + 强调色）=====")
    bad = 0
    for name, hits, findings, errs in report:
        flag = "OK " if not findings and not errs else "!! "
        if findings or errs:
            bad += 1
        print(f"{flag}{name:20s} 强调色像素={hits}")
        for f in findings[:8]:
            print(f"      ~ {f}")
        for e in errs[:3]:
            print(f"      ! pageerror: {e}")
    print(f"\n有问题的套数: {bad}/{len(report)}")
    print("注：对比度检查已移除（渐变/半透明元素上会误报），以子代理浏览器实测为准。")


asyncio.run(main())

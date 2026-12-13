"""宿主侧视觉验收：跑 dev server 截图 + DOM 溢出/可读性审计。

用法：
    .venv/bin/python .design-preview/_audit_batch.py y1-card-catalog:8172 ...
    .venv/bin/python .design-preview/_audit_batch.py --shot y1-card-catalog:8172 ...

审计项（每套 × 7 页）：
  1. 横向溢出：document.scrollWidth > viewport width
  2. 元素越界：任何可见元素右缘超出视口 8px 以上
  3. 正文最小字号：< 10px 的可见文本节点
  4. 控制台错误 / pageerror
  5. 导航六项是否都能点到、7 张截图是否齐
"""
import asyncio
import json
import sys
from pathlib import Path

from playwright.async_api import async_playwright

BASE = Path("/home/sqing/Codes/bili-dy-favorites/.design-preview")
OUT = BASE / "shots"

NAV = ["总览", "条目", "检索", "问答", "归纳", "任务"]
FIRST_ITEM = "用 Three.js 纯代码渲染薄雾电车街角"

AUDIT_JS = """
() => {
  const vw = document.documentElement.clientWidth;
  const out = { vw, scrollW: document.documentElement.scrollWidth, over: [], tiny: [] };
  const seen = new Set();
  document.querySelectorAll('*').forEach(el => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    // 越界检查
    if (r.right > vw + 8 && r.width < vw * 1.5) {
      const sig = el.tagName + '.' + (el.className && el.className.baseVal !== undefined ? '' : String(el.className).slice(0, 60));
      if (!seen.has(sig)) { seen.add(sig);
        out.over.push({ tag: el.tagName, cls: String(el.className).slice(0, 70), right: Math.round(r.right) }); }
    }
    // 小字号文本检查（只看直接含文本的叶子节点）
    const hasText = Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim().length > 0);
    if (hasText) {
      const fs = parseFloat(cs.fontSize);
      if (fs < 10) out.tiny.push({ tag: el.tagName, fs: Math.round(fs * 10) / 10,
        txt: el.textContent.trim().slice(0, 24) });
    }
  });
  out.over = out.over.slice(0, 8);
  out.tiny = out.tiny.slice(0, 8);
  return out;
}
"""


async def click_nav(page, label):
    for loc in (
        page.locator("aside").get_by_role("button", name=label),
        page.get_by_role("button", name=label),
        page.get_by_text(label, exact=True),
    ):
        try:
            if await loc.count() > 0:
                await loc.first.click(timeout=5000)
                await page.wait_for_timeout(400)
                return True
        except Exception:
            continue
    return False


async def run(pw, name, port, report, do_shot):
    browser = await pw.chromium.launch(args=["--disable-dev-shm-usage"])
    page = await browser.new_page(
        viewport={"width": 1440, "height": 1000}, device_scale_factor=2
    )
    errs = []
    page.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
    page.on("console", lambda m: errs.append(f"console.error: {m.text[:160]}")
            if m.type == "error" else None)

    try:
        await page.goto(f"http://127.0.0.1:{port}/", wait_until="networkidle", timeout=60000)
    except Exception as e:
        report.append((name, "DOWN", [f"goto failed: {e}"], []))
        await browser.close()
        return

    title = await page.title()
    if not title.startswith(name.split("-")[0].upper()):
        errs.append(f"标题异常: {title!r}（端口可能被别的服务占着）")

    findings = []
    shots = []

    async def check(tag):
        await page.wait_for_timeout(500)
        a = await page.evaluate(AUDIT_JS)
        if a["scrollW"] > a["vw"] + 2:
            findings.append(f"[{tag}] 横向溢出 scrollW={a['scrollW']} > vw={a['vw']}")
        for o in a["over"]:
            findings.append(f"[{tag}] 元素越界 right={o['right']} <{o['tag']} class={o['cls']}>")
        for t in a["tiny"]:
            findings.append(f"[{tag}] 字号过小 {t['fs']}px 「{t['txt']}」")
        if do_shot:
            OUT.mkdir(exist_ok=True)
            p = OUT / f"{name}-{tag}.png"
            await page.screenshot(path=str(p))
            shots.append(p.name)

    await check("index")

    for label, tag in zip(NAV[1:], ["items", "search", "ask", "overview", "tasks"]):
        if not await click_nav(page, label):
            errs.append(f"导航「{label}」点不到")
            continue
        await check(tag)
        if label == "条目":
            try:
                await page.get_by_text(FIRST_ITEM).first.click(timeout=5000)
                await check("item")
                await click_nav(page, "条目")
            except Exception as e:
                errs.append(f"详情页进不去: {e}")

    report.append((name, f"{len(shots)} shots" if do_shot else "audited", errs, findings))
    await browser.close()


async def main():
    args = sys.argv[1:]
    do_shot = "--shot" in args
    args = [a for a in args if a != "--shot"]

    picked = []
    for w in args:
        n, _, p = w.partition(":")
        picked.append((n, int(p)))

    report = []
    async with async_playwright() as pw:
        for name, port in picked:
            await run(pw, name, port, report, do_shot)

    print("\n===== 审计结果 =====")
    bad = 0
    for name, status, errs, findings in report:
        flag = "OK " if not errs and not findings else "!! "
        if errs or findings:
            bad += 1
        print(f"{flag}{name:20s} {status}")
        for e in errs[:6]:
            print(f"      ! {e}")
        for f in findings[:10]:
            print(f"      ~ {f}")
        if len(findings) > 10:
            print(f"      ~ …另有 {len(findings) - 10} 条")
    print(f"\n有问题的套数: {bad}/{len(report)}")


asyncio.run(main())

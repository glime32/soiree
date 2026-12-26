#!/usr/bin/env python3
"""Fait les images de tele/gens à partir de gens.js (Playwright, ffmpeg). CHROMIUM : navigateur à prendre."""
import os, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ICI = Path(__file__).resolve().parent
sortie = ICI.parent / "gens"
sortie.mkdir(exist_ok=True)
with sync_playwright() as p:
    nav = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None)
    page = nav.new_page(viewport={"width": 400, "height": 840})
    page.set_content("<style>* { margin: 0 } svg { display: block; width: 100%; height: 100% }</style><div id=d></div>")
    page.add_script_tag(path=ICI / "gens.js")
    for nom in page.evaluate("Object.keys(PLANCHE)"):
        l, h = page.evaluate("n => { const [s, l, h] = PLANCHE[n]; d.style.cssText = `width:${l}px;height:${h}px`; d.innerHTML = s; return [l, h]; }", nom)
        image = page.screenshot(clip={"x": 0, "y": 0, "width": l, "height": h}, omit_background=True)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "-", "-c:v", "libwebp", "-lossless", "1", "-compression_level", "6", str(sortie / f"{nom}.webp")], input=image, check=True)
    nav.close()
l = list(sortie.iterdir())
print(len(l), "images,", sum(f.stat().st_size for f in l) // 1024, "Ko")

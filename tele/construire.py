#!/usr/bin/env python3
"""Fait tele/construit/Undercover.wgt, le paquet à installer sur la télé."""
import re, zipfile
from pathlib import Path

R = Path(__file__).resolve().parent.parent
page = (R / "tele/index.html").read_text("utf8")
page = re.sub(r'(src|href)="(?!\.\./|\$)', r'\1="tele/', page).replace('="../', '="')
fichiers = re.findall(r'(?:src|href)="([^"$]+)"', page)
fichiers += [f for c in fichiers if c.endswith(".css") for f in ("tele/" + u for u in re.findall(r"url\(([\w./-]+)\)", (R / c).read_text("utf8")))]
sortie = R / "tele/construit/Undercover.wgt"
sortie.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(sortie, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("index.html", page)
    for f in ("config.xml", "icon.png"): z.write(R / "tele" / f, f)
    for f in dict.fromkeys(fichiers): z.write(R / f, f)
print(sortie, sortie.stat().st_size // 1024, "Ko")

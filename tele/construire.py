#!/usr/bin/env python3
"""Fait tele/construit/Undercover.wgt, le paquet à installer sur la télé.

Le QR Wi-Fi vient de ~/.config/tele-soiree/wifi.json ({"nom": …, "mdp": …}) s'il existe, jamais du dépôt.
"""
import json, re, zipfile
from pathlib import Path

T = Path(__file__).resolve().parent
f = Path.home() / ".config/tele-soiree/wifi.json"
wifi = json.loads(f.read_text()) if f.exists() else None
page = (T / "index.html").read_text("utf8")
if not wifi: page = page.replace('<script src="wifi.local.js"></script>\n', "")
fichiers = [c for c in re.findall(r'(?:src|href)="([^"$]+)"', page) if c != "wifi.local.js"]
fichiers += [str(f.relative_to(T)) for d in ("gens", "polices") for f in sorted((T / d).iterdir())]
sortie = T / "construit/Undercover.wgt"
sortie.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(sortie, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("index.html", page.replace('="../', '="'))
    for f in ("config.xml", "icon.png", "icon_16b9.png", *dict.fromkeys(fichiers)): z.write(T / f, f.replace("../", ""))
    if wifi: z.writestr("wifi.local.js", "window.WIFI_LOCAL = " + json.dumps({"nom": wifi["nom"], "cle": wifi["mdp"]}) + ";\n")
print(sortie, sortie.stat().st_size // 1024, "Ko, Wi-Fi", "compris" if wifi else "absent")

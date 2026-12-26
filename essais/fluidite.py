"""Images vraiment affichées par l'écran de la télé, moment par moment. JOUEURS=8 par défaut.

À lancer par essais/petit-coeur.sh, qui tient le navigateur sur un seul cœur très lent (une fenêtre à la fois).
Sans vraie carte graphique la mesure ne vaut rien : DRAPEAUX="--use-angle=gl-egl --enable-gpu --ignore-gpu-blocklist --enable-gpu-rasterization"
"""
import functools, http.server, json, os, sys, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

R = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent)
N, GROUPE = int(os.environ.get("JOUEURS", 8)), os.environ.get("GROUPE")


class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


web = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Muet, directory=R))
threading.Thread(target=web.serve_forever, daemon=True).start()
consomme = lambda: int(open("/sys/fs/cgroup" + open(GROUPE).read().strip() + "/cpu.stat").readline().split()[1]) / 1e6 if GROUPE else 0
TOUR = "ordre: [...Array(n).keys()].map(essai.id)"
# nom, durée en secondes, ce qu'on fait au début
MOMENTS = [
    ("arrivées", 3, "essai.debut(n), essai.etat({}, { jeu: null, joueurs: essai.gens.slice(0, 1) }), [...Array(n - 1).keys()].forEach(i => setTimeout(() => essai.etat({}, { joueurs: essai.gens.slice(0, i + 2) }), 300 * i))"),
    ("mots", 1.5, "essai.etat({ phase: 'devoile', vus: { j0: 1 } }, { jeu: 'undercover' })"),
    ("parole", 1.5, "essai.etat({ phase: 'tour', " + TOUR + ", i: 0 })"),
    ("au suivant", 1.5, "essai.etat({ i: 1, dit: essai.dire(1) })"),
    ("débat", 3, "essai.etat({ phase: 'debat', i: n, dit: essai.dire(n), fin: Date.now() + 9000 })"),
    ("fin du débat", 3.5, "essai.etat({ fin: Date.now() + 3600 })"),
    ("vote", 1.5, "essai.etat({ phase: 'vote', votes: {} })"),
    ("votes et lampes", 8.2, "essai.sortir(1, Object.fromEntries(Array.from({ length: n }, (_, i) => [i, i === 1 ? 0 : i % 4 === 3 ? 2 : 1]))), window.t0 = performance.now(), essai.quand('cellule', 'etait')"),
    ("révélation", 5.5, "0"),
    ("manche suivante", 1.5, "essai.etat({ phase: 'vote', manche: 2, votes: {} })"),
    ("un innocent", 9, "essai.sortir(2, { 0: 2, 2: 0 })"),
    ("fin", 3, "essai.etat({ phase: 'fin', gagnant: 'bande' })"),
]
with sync_playwright() as p:
    nav = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None, args=["--autoplay-policy=no-user-gesture-required", "--mute-audio"] + os.environ.get("DRAPEAUX", "").split())
    page = nav.new_page(viewport={"width": 1920, "height": 1080})
    page.on("pageerror", lambda e: print("ERREUR", e))
    page.goto(f"http://127.0.0.1:{web.server_port}/tele/index.html")
    page.add_script_tag(path=R / "essais/partie.js")
    # Sans rien qui bouge, le navigateur n'affiche pas d'image et ça ressemble à un trou : un point tourne sans arrêt.
    page.evaluate("""() => { const e = document.createElement('i'); e.style.cssText = 'position:absolute;left:0;top:0;width:4px;height:4px;background:#888;z-index:99;will-change:transform';
      document.body.append(e); e.animate([{ transform: 'none' }, { transform: 'translateX(200px)' }], { duration: 900, iterations: Infinity }); }""")
    page.wait_for_timeout(3000)
    nav.start_tracing(page=page, categories=["viz", "blink.user_timing"])
    c, d = consomme(), time.time()
    page.evaluate("""([n, l]) => { window.n = n; let t = 0; essai.quand = () => {};
      l.forEach(([nom, s, faire], i) => { setTimeout(() => { performance.mark("m" + i); if (i === 0) { essai.debut(n); essai.gens = essai.tous(); } eval(faire); }, t * 1000); t += s; }); setTimeout(() => performance.mark("m" + l.length), t * 1000); }""", [N, MOMENTS])
    page.wait_for_timeout(int(sum(m[1] for m in MOMENTS) * 1000 + 400))
    c, d = consomme() - c, time.time() - d
    e = json.loads(nav.stop_tracing())["traceEvents"]
    nav.close()
m = {x["name"]: x["ts"] for x in e if x["name"].startswith("m") and x["name"][1:].isdigit()}
t = sorted(x["ts"] for x in e if x["name"] == "Display::DrawAndSwap")
for i, (nom, *_ ) in enumerate(MOMENTS):
    a, b = m[f"m{i}"], m[f"m{i + 1}"]
    l = [x for x in t if a <= x <= b]
    trous = sorted(((y - x, x) for x, y in zip(l, l[1:])), reverse=True) or [(0, a)]
    print(f"{nom:16} {len(l) / (b - a) * 1e6:5.1f} images/s   pires trous " + ", ".join(f"{x / 1000:.0f} ms à {(o - a) / 1e6:.1f} s" for x, o in trous[:3]))
print(f"{N} joueurs, processeur : {c / d * 100:.0f} % d'un cœur")

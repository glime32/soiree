"""Photos de chaque écran de la télé, sans téléphone ni relais : python essais/ecrans.py SORTIE [NOMBRE_DE_JOUEURS]"""
import functools, http.server, os, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

R = Path(__file__).resolve().parent.parent
OUT, N = Path(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 6
SUITE_ADRESSE = os.environ.get("ADRESSE", "")  # ?piege : noms et mots remplis de balises
OUT.mkdir(parents=True, exist_ok=True)


class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


web = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Muet, directory=R))
threading.Thread(target=web.serve_forever, daemon=True).start()
soucis = []
# votes du film : Tom sort par trois voix, la dernière décide
VOTES = {6: "{ 3: 5, 0: 1, 5: 3, 1: 5, 2: 1, 4: 1 }"}.get(N, "Object.fromEntries(Array.from({ length: n }, (_, i) => [i, i === 1 ? 0 : i % 4 === 3 ? 2 : 1]))")
SUITE = [
    ("01-salon-vide", 700, "0"),
    ("02-salon", 900, "essai.debut(n), essai.etat({}, { jeu: null })"),
    ("03-mot", 900, "essai.etat({ phase: 'devoile', vus: { j0: 1, j2: 1 } }, { jeu: 'undercover' })"),
    ("04-parole", 900, "essai.etat({ phase: 'tour', ordre: [...Array(n).keys()].map(essai.id), i: 2, dit: essai.dire(2) })"),
    ("05-debat", 900, "essai.etat({ phase: 'debat', i: n, dit: essai.dire(n), fin: Date.now() + 83000 })"),
    ("06-debat-fin", 2300, "essai.etat({ fin: Date.now() + 4600 })"),
    ("07-vote", 1300, "essai.etat({ phase: 'vote', votes: essai.votes({ 0: 1, 3: 2 }) })"),
    ("08-votes-tombent", 3600, "essai.sortir(1, " + VOTES + ")"),
    ("09-lampes", -1, "essai.attendre('titre vide')"),
    ("10-etait", 1500, "essai.attendre('cellule')"),
    ("11-undercover", 1500, "essai.attendre('verdict')"),
    ("12-manche-suivante", 1200, "essai.etat({ phase: 'tour', manche: 2, ordre: [...Array(n).keys()].filter(i => i !== 1).map(essai.id), i: 1, dit: { j0: 'crêpière' } })"),
    ("13-egalite", 6500, "essai.etat({ phase: 'vote', votes: {} }), essai.etat({ phase: 'egalite', votes: essai.votes({ 0: 2, 2: 0 }), compte: { j2: 1, j0: 1 }, cand: ['j0', 'j2'], cle: '2-1' })"),
    ("14-innocent", 2500, "essai.sortir(2, { 0: 2 }), essai.attendre('verdict')"),
    ("15-innocents-gagnent", 1500, "essai.etat({ phase: 'fin', gagnant: 'bande' })"),
    ("16-undercovers-gagnent", 1500, "essai.debut(n, 0), essai.etat({ phase: 'fin', gagnant: 'louches' })"),
    ("17-mr-white", 2500, "essai.debut(n, 1, 3), essai.etat({ phase: 'vote', dit: essai.dire(n) }), essai.sortir(3, { 0: 3, 1: 3 }, 'fantome'), essai.attendre('verdict')"),
    ("18-wifi", 500, "essai.debut(n), essai.etat({}, { jeu: null }), window.WIFI_LOCAL = { nom: 'Maison', cle: 'exemple' }, btnWifi.click()"),
    ("19-suivre", 500, "$('wifi').hidden = true, btnSuivre.click()"),
    ("20-beaucoup-de-sortis", 900, "$('saisie').hidden = true, essai.debut(n, 1, 3), essai.tuer([...Array(n - 2).keys()]), essai.etat({ phase: 'vote', dit: essai.dire(n) })"),
    ("21-autre-jeu", 900, "essai.etat({}, { jeu: 'missions', g: { phase: 'jeu' } })"),
]
with sync_playwright() as p:
    nav = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None)
    page = nav.new_page(viewport={"width": 1920, "height": 1080})
    page.on("pageerror", lambda e: soucis.append(str(e)))
    page.goto(f"http://127.0.0.1:{web.server_port}/tele/index.html" + SUITE_ADRESSE)
    page.add_script_tag(path=R / "essais/partie.js")
    page.evaluate("""n => { window.n = n; const la = x => x === 'titre vide' ? !$('titre').textContent : $(x).classList.contains('la');
      essai.attendre = x => new Promise(ok => { const m = setInterval(() => { if (la(x)) { clearInterval(m); ok() } }, 30) }); }""", N)
    page.evaluate("document.fonts.ready")
    for nom, ms, faire in SUITE:
        page.evaluate(f"async () => {{ await ({faire}) }}")
        page.wait_for_timeout(ms if ms > 0 else 1100)
        page.screenshot(path=OUT / f"{nom}.png")
        # La télé rétrécit toute la page si elle peut défiler, ne serait-ce que d'un point.
        if page.evaluate("document.documentElement.scrollWidth > 1920 || document.documentElement.scrollHeight > 1080"): soucis.append(f"{nom} dépasse de l'écran")
        if page.evaluate("!!window.perce"): soucis.append(f"{nom} : balise exécutée")
    nav.close()
print(len(SUITE), "écrans", *dict.fromkeys(soucis), sep="\n")

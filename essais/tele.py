"""Une télé et quatre téléphones cachés, par les vrais relais : python essais/tele.py partie|hote|fige|coupure|depart

partie   l'heure est fausse exprès sur trois appareils : minuteurs d'accord, suspense tenu, aucun mot secret sur la télé
hote     l'hôte perd le réseau pendant le débat : un autre prend la main, puis l'ancien revient en simple joueur
fige     pareil, mais son téléphone est verrouillé : la page ne tourne plus
coupure  un joueur perd le réseau pendant le vote et le retrouve, l'hôte recharge sa page, la télé est rouverte
depart   la télé s'éteint en pleine partie : les téléphones finissent seuls
Les cinq parties sont indépendantes, à lancer ensemble. CHROMIUM : navigateur à prendre.
"""
import functools, http.server, os, sys, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

R = Path(__file__).resolve().parent.parent
PARTIE = sys.argv[1]
DECALAGE = {"Télé": -5200, "Sam": 7300, "Tom": -64000} if PARTIE == "partie" else {}
soucis, d0 = [], time.time()


class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


web = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Muet, directory=R))
threading.Thread(target=web.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{web.server_port}/"


def dire(x): print(f"{PARTIE:8} {time.time() - d0:5.1f} s  {x}", flush=True)


def verifier(ok, quoi):
    dire(("ok  " if ok else "KO  ") + quoi)
    if not ok: soucis.append(quoi)


with sync_playwright() as p:
    nav = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None, args=["--autoplay-policy=no-user-gesture-required", "--mute-audio"])

    def ouvrir(nom, l, h, adresse):
        page = nav.new_context(viewport={"width": l, "height": h}).new_page()
        page.on("pageerror", lambda e: soucis.append(f"{nom} : {e}"))
        if nom in DECALAGE: page.add_init_script(f"{{ const vrai = Date.now; Date.now = () => vrai() + {DECALAGE[nom]}; }}")
        page.goto(URL + adresse)
        return page

    def attendre(page, js, quoi, s=20, arg=None):
        d = time.time()
        try: page.wait_for_function(js, arg=arg, timeout=s * 1000, polling=50)
        except Exception: return verifier(False, quoi)
        verifier(True, f"{quoi} ({time.time() - d:.1f} s)")

    def ecran(nom, s=20): attendre(tele, "x => document.body.dataset.ecran === x", f"télé sur « {nom} »", s, nom)

    def toucher(page, sel): page.locator(sel).first.click(timeout=15000)

    tele = ouvrir("Télé", 1920, 1080, "tele/index.html")
    tele.evaluate("() => { window.lu = ''; new MutationObserver(() => { lu += document.body.innerText + '\\n'; }).observe(document.body, { subtree: true, childList: true, characterData: true }); }")
    code = tele.evaluate("code")
    tels = {}
    for nom in ("Léo", "Inès", "Sam", "Tom"):
        t = tels[nom] = ouvrir(nom, 390, 844, "#" + code)
        t.fill("#nom-in", nom)
        toucher(t, "[data-a=rejoindre]")
        if nom == "Léo": attendre(t, "() => moi?.hote && !!st", "Léo, arrivé le premier, devient l'hôte")
    hote = tels["Léo"]
    attendre(tele, "() => S?.joueurs.length === 4", "la télé voit les quatre joueurs", 25)
    toucher(hote, "[data-a=choisir][data-v=undercover]")
    hote.evaluate("() => { optsDe('undercover').debat = 1; publier(); }")
    toucher(hote, "[data-a=lancer]")
    ecran("devoile")
    G = lambda: hote.evaluate("() => st.g")
    ids = {x["nom"]: x["id"] for x in hote.evaluate("() => st.joueurs")}
    noms = {v: k for k, v in ids.items()}
    mots = hote.evaluate("() => st.g.paire.map(dec)")
    for t in tels.values(): toucher(t, "[data-k*=':vu:']")
    ecran("tour")
    for i in range(4):
        q = noms[G()["ordre"][i]]
        attendre(tels[q], "() => !!document.getElementById('dit')", f"au tour de {q}")
        tels[q].fill("#dit", "indice" + str(i))
        toucher(tels[q], "#dit-ok")
    ecran("debat")

    def voter(sur, qui=tels):
        for nom, t in qui.items():
            cible = sur if nom != sur else next(n for n in tels if n != sur)
            t.locator(f"[data-k*=':vote:'][data-v='{ids[cible]}']").first.click(timeout=15000)

    louche = noms[next(k for k, x in G()["p"].items() if x["role"] == "l")]
    innocent = next(n for n in tels if n != louche)

    if PARTIE == "partie":
        tele.wait_for_timeout(5000)
        for _ in range(3):
            r = {"Télé": tele.evaluate("S.g.fin - hote.heure()")} | {n: t.evaluate("(moi.hote ? st : vu).g.fin - heure()") for n, t in tels.items()}
            tele.wait_for_timeout(700)
        etendue = max(r.values()) - min(r.values())
        verifier(etendue < 400, f"minuteurs à {etendue:.0f} ms les uns des autres (lectures l'une après l'autre comprises)")
        toucher(hote, "[data-a=h][data-k=voter]")
        ecran("vote")
        voter(louche)
        ecran("revele")
        verifier(all("Regarde la télé" in t.inner_text("#app") for t in tels.values()), "les quatre téléphones attendent la télé")
        ecran("resultat")
        for n, t in tels.items(): attendre(t, "() => !document.getElementById('app').innerText.includes('Regarde la télé')", f"{n} voit le rôle après la télé", 5)
        lu = tele.evaluate("lu").lower()
        verifier(not any(m.lower() in lu for m in mots), "aucun mot secret écrit sur la télé avant la fin")
        toucher(hote, "[data-a=h][data-k=suite]")
        ecran("fin")
        verifier(all(m.lower() in tele.inner_text("body").lower() for m in mots), "les deux mots à la fin")

    if PARTIE in ("hote", "fige"):
        cdp = hote.context.new_cdp_session(hote)
        if PARTIE == "fige":
            cdp.send("Debugger.enable")
            cdp.send("Debugger.pause")
        else: hote.evaluate("() => { clients.forEach(c => c.end(true)); }")
        dire("Léo disparaît")
        attendre(tele, "x => S.hote !== x", "un autre joueur prend la main", 50, ids["Léo"])
        neuf = tels[noms[tele.evaluate("S.hote")]]
        verifier("l'hôte maintenant" in neuf.inner_text("#app"), "le nouvel hôte est prévenu")
        verifier(neuf.evaluate("() => st.g.phase === 'debat' && st.g.ordre.length === 4"), "la partie reprise là où elle était")
        ecran("vote", 60)
        if PARTIE == "fige": cdp.send("Debugger.disable")
        else: hote.evaluate("() => { clients.forEach(c => c.reconnect()); }")
        attendre(hote, "() => moi && !moi.hote && !!vu", "Léo revient en simple joueur", 25)
        verifier(sum(t.evaluate("() => !!moi.hote") for t in tels.values()) == 1, "un seul hôte")
        voter(louche)
        ecran("resultat", 25)

    if PARTIE == "coupure":
        toucher(hote, "[data-a=h][data-k=voter]")
        ecran("vote")
        perdu = tels["Inès"]
        perdu.evaluate("() => { clients.forEach(c => c.end(true)); }")
        voter(louche, {n: t for n, t in tels.items() if n in ("Léo", "Sam")})
        hote.reload()
        attendre(hote, "() => !!moi?.hote && clients.some(c => c.connected)", "l'hôte a rechargé sa page")
        hote.wait_for_timeout(4000)
        verifier(G()["phase"] == "vote", "le vote attend encore Tom et Inès après ce rechargement")
        attendre(tele, "() => document.querySelector('.parti')?.innerText.includes('Inès')", "la télé montre qu'Inès a perdu le réseau", 45)
        perdu.evaluate("() => entrer(moi.code)")
        attendre(tele, "() => !document.querySelector('.parti')", "Inès est revenue", 25)
        tele.reload()
        ecran("vote")
        voter(louche, {n: t for n, t in tels.items() if n in ("Inès", "Tom")})
        ecran("resultat", 25)

    if PARTIE == "depart":
        tele.evaluate("quitter()")
        tele.wait_for_timeout(500)
        tele.close()
        toucher(hote, "[data-a=h][data-k=voter]")
        voter(innocent)
        for n, t in tels.items(): attendre(t, "() => !!document.querySelector('.revele')", f"{n} a la révélation sur son téléphone", 8)
        toucher(hote, "[data-a=finAnim]")
        toucher(hote, "[data-a=h][data-k=suite]")
        attendre(hote, "() => ['tour', 'fin'].includes(st.g.phase)", "la partie continue")

    if (R / "captures").is_dir() and PARTIE != "depart": tele.screenshot(path=R / f"captures/{PARTIE}.png")
    nav.close()
dire(f"{len(soucis)} souci(s) " + " | ".join(soucis))
sys.exit(bool(soucis))

// Vérifie l'appli juste posée, par son inspecteur : une fausse partie à huit, sans téléphone, environ 50 secondes.
//   aerotizen --tv ADRESSE inspect Undercover.Undercover --port 9222     (dans un autre terminal)
//   node essais/pose.mjs [PORT]
import { readFileSync } from "node:fs";
const R = new URL("..", import.meta.url).pathname, port = process.argv[2] || 9222;
const pause = s => new Promise(r => setTimeout(r, s * 1000));
let rates = 0, n = 0;
const dire = (quoi, bon, plus = "") => { if (!bon) rates++; console.log(bon ? "ok  " : "RATÉ", quoi, plus) };
const pages = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json());
const ws = new WebSocket(pages.find(p => p.type === "page").webSocketDebuggerUrl);
await new Promise((ok, non) => { ws.onopen = ok; ws.onerror = non });
const attentes = new Map(), erreurs = [];
ws.onmessage = m => {
  const d = JSON.parse(m.data);
  if (d.method === "Runtime.exceptionThrown") erreurs.push(d.params.exceptionDetails.exception?.description?.split("\n")[0] || d.params.exceptionDetails.text);
  attentes.get(d.id)?.(d); attentes.delete(d.id);
};
const appel = (method, params = {}) => new Promise(ok => { attentes.set(++n, ok); ws.send(JSON.stringify({ id: n, method, params })) });
const lire = async js => { const d = await appel("Runtime.evaluate", { expression: js, awaitPromise: true, returnByValue: true }); if (d.result?.exceptionDetails) throw new Error(js.slice(0, 80) + " : " + d.result.exceptionDetails.text); return d.result?.result?.value };
const images = (nom, s) => lire(`new Promise(ok => { let k = 0, pire = 0, a = performance.now(); const d = a; (function f(t) { const x = performance.now(); pire = Math.max(pire, x - a); a = x; k++; x - d < ${s * 1000} ? requestAnimationFrame(f) : ok([Math.round(k / ${s}), Math.round(pire)]) })() })`)
  .then(([i, p]) => { dire(nom, i >= 40, `${i} images/s, pire trou ${p} ms`) });
await appel("Runtime.enable");
for (let i = 0; !(await lire("typeof Decor !== 'undefined' && !!code && relie")); i++) { if (i > 60) { dire("la télé rejoint les relais", false); process.exit(1) } await pause(.5) }
dire("la télé rejoint les relais", true, "salle " + await lire("code"));
if (await lire("!!S?.jeu")) { console.log("Une partie est en cours sur la télé : essai refusé, rien n'a été touché."); process.exit(2) }
console.log("    ", await lire("navigator.userAgent"));
const droite = async ou => { const z = await lire("[visualViewport.scale, visualViewport.width, scrollX, scrollY].join(' ')"); dire(ou + " : la page ne rétrécit pas", z === "1 1920 0 0", z) };
await images("salon vide", 2);
dire("les onze sons sont prêts", await lire("Object.keys(Sons.faits).length") === 11);
await lire(readFileSync(R + "essais/partie.js", "utf8").replace("const essai", "window.essai") + ";window.n = 8");
await lire("essai.debut(8), essai.etat({}, { jeu: null })"); await images("huit suspects arrivent", 2);
await lire("essai.etat({ phase: 'tour', ordre: [...Array(8).keys()].map(essai.id), i: 2, dit: essai.dire(2) }, { jeu: 'undercover' })"); await images("tour de parole", 2);
await lire("essai.etat({ phase: 'debat', i: 8, dit: essai.dire(8), fin: Date.now() + 6500 })"); await images("minuteur, dix dernières secondes", 6);
await droite("minuteur");
await lire("essai.etat({ phase: 'vote', votes: {} })"); await pause(1.2);
await lire("essai.sortir(1, { 0: 1, 1: 0, 2: 1, 3: 2, 4: 1, 5: 1, 6: 1, 7: 2 })"); await images("votes, lampes et tampon", 14);
dire("le tampon dit Undercover", await lire("$('verdict').classList.contains('la') && $('tampon').textContent === 'Undercover'"));
await droite("tampon");
await lire("essai.etat({ phase: 'fin', gagnant: 'bande' })"); await images("fin de partie", 3);
dire("l'écran de fin est là", await lire("$('bilan').classList.contains('la') && !$('verdict').classList.contains('la')"));
await droite("fin");
dire("aucune erreur", !erreurs.length, erreurs.slice(0, 3).join(" | "));
await lire("void location.reload()");
console.log(rates ? `${rates} point(s) raté(s)` : "Tout est bon.");
process.exit(rates ? 1 : 0);

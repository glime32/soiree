// La télé suit une soirée sans y jouer : un téléphone tient la partie, comme sans télé. Elle montre ce qui est public,
// garde le suspense, et désigne un autre hôte quand le premier disparaît. Aucun mot secret ne passe par ici avant la fin.
const PAGE = "glime32.github.io/soiree";
const LETTRES = "ABCDEFGHJKMNPQRSTUVWXYZ";
const $ = id => document.getElementById(id);
const surTizen = typeof tizen !== "undefined";
const nouveauCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), x => LETTRES[x % LETTRES.length]).join("");
const etatOk = d => salleOk(d) && (d.jeu !== "undercover" || JEUX.undercover.forme(d.g));

let code = "", lien = null, relie = false, depuis = 0;
let S = null, montre = null, enCours = null, neuf = true, designe = null;
const signes = new Map(); // id d'un téléphone → heure de son dernier signe en direct

function suivre(c) {
  if (lien) { lien.envoyer(BASE + code + "/tele", null); lien.fermer() }
  code = c;
  S = montre = enCours = designe = null;
  neuf = true; relie = false;
  signes.clear();
  Object.assign(hote, { id: null, vu: 0, ecarts: [] });
  try { localStorage.setItem("so-tele", JSON.stringify({ code, t: Date.now() })) } catch {}
  const pre = BASE + c + "/";
  lien = Salle.brancher([pre + "etat", pre + "h", pre + "j/+"], (sujet, texte, ancien) => { if (c === code) recu(sujet.slice(pre.length), texte, ancien) }, ok => {
    if (c !== code) return;
    relie = ok;
    depuis = Date.now();
    if (ok) signaler();
    afficher();
  });
  afficher();
}

function recu(sujet, texte, ancien) {
  let d;
  try { d = JSON.parse(texte) } catch { return }
  if (sujet === "h") {
    if (!battementOk(d)) return;
    if (d.fini) { S = null; hote.vu = 0; depuis = Date.now(); return afficher() }
    const revient = hote.muet(12000);
    hote.battre(d);
    if (revient) afficher();
  } else if (sujet === "etat") {
    if (!etatOk(d) || d.code !== code || Date.now() - d.t > 8 * 3600e3 || (S && plusVieux(d, S) <= 0)) return;
    S = d;
    afficher();
    neuf = false;
  } else if (!ancien && messageOk(d) && sujet === "j/" + d.id) {
    signes.set(d.id, Date.now());
    if (!S) arbitrer();
  }
}

// Personne ne tient la soirée : le premier téléphone arrivé. L'hôte se tait depuis 30 s : un autre joueur présent.
function arbitrer() {
  const t = Date.now(), silence = S ? 30000 : 2000;
  if (!relie || t - depuis < silence || (S && !(S.hote && hote.muet(silence)))) designe = null;
  else if (!designe || t - designe.t > 12000) {
    const l = S ? S.joueurs.filter(x => !x.local && x.id !== S.hote).map(x => x.id) : [...signes.keys()];
    const id = l.find(x => x !== designe?.id && t - (signes.get(x) || 0) < 15000);
    designe = id ? { id, t } : null;
  }
  signaler();
}

function signaler() { lien.envoyer(BASE + code + "/tele", { hote: designe?.id ?? null, montre, t: Date.now() }) }

function afficher() {
  const g = S?.jeu === "undercover" ? S.g : null, cle = g && JEUX.undercover.tele(S);
  $("reseau").textContent = !relie ? "Connexion…" : S?.hote && S.jeu && hote.vu && hote.muet(12000) ? `${joueurDe(S, S.hote)?.nom ?? "L'hôte"} ne répond plus` : "";
  if (cle && cle !== montre && !neuf) {
    if (enCours === cle) return;
    enCours = cle;
    document.body.dataset.ecran = "revele";
    return Decor.reveler(S, () => { if (enCours === cle) { montre = cle; enCours = null; signaler(); afficher() } });
  }
  if (cle) montre = cle;
  enCours = null;
  ecran(!S?.jeu ? "salon" : !g ? "ailleurs" : g.phase);
}

function ecran(nom) {
  document.body.dataset.ecran = nom;
  Decor[nom](S);
}

setInterval(arbitrer, 4000);
setInterval(() => {
  if (S?.jeu === "undercover" && S.g.phase === "debat") Decor.temps(Math.max(0, S.g.fin - hote.heure()));
}, 100);

// Le Wi-Fi vient du paquet installé (construire.py), jamais du dépôt. Sans lui, pas de bouton.
const [btnWifi, btnSuivre] = $("boutons").children;
btnWifi.hidden = !window.WIFI_LOCAL;
let choisi = btnWifi.hidden ? btnSuivre : btnWifi;
function choisir(b) { choisi = b; for (const x of [btnWifi, btnSuivre]) x.classList.toggle("ici", x === b) }
choisir(choisi);
btnSuivre.onclick = () => { Object.assign(saisie, { ouverte: true, i: 0 }); saisie.montrer() };
btnWifi.onclick = () => {
  const w = window.WIFI_LOCAL, e = s => String(s).replace(/([\\;,:"])/g, "\\$1");
  $("wifi").innerHTML = `<p>Scanne pour te connecter à « ${esc(w.nom)} »</p><div class="carre">${Salle.qr(`WIFI:T:${w.cle ? "WPA" : "nopass"};S:${e(w.nom)};P:${e(w.cle)};;`)}</div><p>Le jeu marche aussi en 4G</p>`;
  $("wifi").hidden = false;
};

const saisie = {
  ouverte: false, l: [0, 0, 0, 0], i: 0,
  montrer() {
    $("saisie").hidden = !this.ouverte;
    $("lettres").innerHTML = this.l.map((x, i) => `<b class="${i === this.i ? "ici" : ""}">${LETTRES[x]}</b>`).join("");
  },
  touche(k) {
    if (k === 37 || k === 39) this.i = (this.i + (k === 39 ? 1 : 3)) % 4;
    if (k === 38 || k === 40) this.l[this.i] = (this.l[this.i] + (k === 40 ? 1 : LETTRES.length - 1)) % LETTRES.length;
    if (k === 13 && this.i < 3) this.i++;
    else if (k === 13) { this.ouverte = false; suivre(this.l.map(x => LETTRES[x]).join("")) }
    this.montrer();
  },
};
let sortie = 0;
document.addEventListener("keydown", e => {
  const k = e.keyCode, retour = k === 10009 || k === 27;
  if (retour || (k >= 37 && k <= 40) || k === 13) e.preventDefault();
  if (saisie.ouverte) {
    if (!retour) return saisie.touche(k);
    saisie.ouverte = false;
    return saisie.montrer();
  }
  if (!$("wifi").hidden) { if (retour || k === 13) { $("wifi").hidden = true; $("wifi").innerHTML = "" } return }
  if (!S?.jeu && k === 13) return choisi.click();
  if (!S?.jeu && (k === 38 || k === 40)) return choisir(k === 38 && !btnWifi.hidden ? btnWifi : btnSuivre);
  if (!retour) return;
  if (Date.now() - sortie < 4000) return quitter();
  sortie = Date.now();
  $("sortie").hidden = false;
  setTimeout(() => { $("sortie").hidden = true }, 4000);
});

// La partie continue sur les téléphones quand la télé s'en va.
function quitter() {
  lien.envoyer(BASE + code + "/tele", null);
  if (surTizen) setTimeout(() => tizen.application.getCurrentApplication().exit(), document.hidden ? 0 : 300);
}
document.addEventListener("visibilitychange", () => { if (document.hidden && surTizen) quitter() });
if (surTizen) try { webapis.appcommon.setScreenSaver(webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_OFF, () => {}, () => {}) } catch {}

function ouvrir() {
  let g = null;
  try { g = JSON.parse(localStorage.getItem("so-tele")) } catch {}
  suivre(/^[A-Z]{4}$/.test(g?.code) && Date.now() - g.t < 3 * 3600e3 ? g.code : nouveauCode());
}

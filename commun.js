const RELAIS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
const BASE = "soiree-q8m3/";
const JEUX = { __proto__: null };
const SOIREE = { a: "#c58cff", af: "#61008a" };

// Les relais sont publics : seul ce que les jeux fabriquent eux-mêmes est accepté.
const objet = v => !!v && typeof v === "object" && !Array.isArray(v);
const V = {
  nb: Number.isFinite,
  oui: v => typeof v === "boolean",
  txt: v => typeof v === "string" && v.length <= 400,
  id: v => typeof v === "string" && /^[a-z0-9]{1,8}$/.test(v),
  cle: v => typeof v === "string" && /^[\w+/=:-]{0,400}$/.test(v),
  parmi: (...l) => v => l.includes(v),
  ou: f => v => v == null || f(v),
  liste: f => v => Array.isArray(v) && v.every(x => f(x)),
  table: (cle, f) => v => objet(v) && Object.entries(v).every(([k, x]) => cle(k) && f(x)),
  forme: o => v => objet(v) && Object.entries(o).every(([k, f]) => f(v[k])),
};
V.ids = V.liste(V.id);
V.comptes = V.table(V.id, V.nb);
const messageOk = V.forme({ id: V.id, nom: V.txt, n: V.nb, r: V.table(V.cle, () => true), t: V.nb });
const salleOk = V.forme({
  code: v => V.txt(v) && /^[A-Z]{4}$/.test(v), n: V.nb, t: V.ou(V.nb), jeu: V.ou(V.cle), choix: V.ou(V.cle), opts: V.table(V.cle, objet),
  joueurs: V.liste(V.forme({ id: V.id, nom: V.txt, local: V.ou(V.oui), la: V.ou(V.oui) })),
});
const reglageOk = (r, v) => v === undefined || (r.type === "nombre" ? V.nb(v) : r.type === "bascule" ? V.oui(v) : r.choix.some(c => c[0] === v));
function soireeOk(S) {
  if (!salleOk(S)) return false;
  if (!S.jeu) return true;
  const j = JEUX[S.jeu], o = S.opts[S.jeu];
  return !!j && !!o && j.reglages.every(r => reglageOk(r, o[r.k])) && j.forme(S.g);
}

const app = document.getElementById("app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const melange = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const enc = s => [...btoa(unescape(encodeURIComponent(s)))].reverse().join("");
const dec = s => { try { return decodeURIComponent(escape(atob([...s].reverse().join("")))) } catch { return "?" } };
const garde = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch {} },
};
function hasard(graine) {
  let h = 2166136261;
  for (const c of String(graine)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = h + 0x6D2B79F5 | 0;
    let t = Math.imul(h ^ h >>> 15, 1 | h);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const mmss = ms => { const r = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0") };
const K = (S, ...p) => [S.n, ...p].join(":");
const joueurDe = (S, id) => S.joueurs.find(x => x.id === id);
const nomDe = (S, id) => esc(joueurDe(S, id)?.nom ?? "?");
const present = (S, id) => joueurDe(S, id) && joueurDe(S, id).la !== false;
const minuteur = (fin, txt = "") => `<div class="bloc centre" style="gap:4px">${txt ? `<span class="sur">${txt}</span>` : ""}<span class="minu" data-fin="${esc(fin)}">${mmss(fin - Date.now())}</span></div>`;
const btnR = (jid, cle, val, label, cls = "choix", pressed) => `<button class="${cls}" data-a="r" data-pour="${esc(jid)}" data-k="${esc(cle)}" data-v="${esc(typeof val === "string" ? val : JSON.stringify(val))}"${pressed !== undefined ? ` aria-pressed="${!!pressed}"` : ""}>${label}</button>`;
const btnH = (k, label, cls = "second", v = "") => `<button class="${cls}" data-a="h" data-k="${k}" data-v="${esc(v)}">${label}</button>`;

let moi = garde.get("so-moi");
if (moi && Date.now() - (moi.t || 0) > 12 * 3600e3) moi = null;
let st = moi?.hote ? garde.get("so-st") : null;
if (moi?.hote && !st) moi = null;
let pres = moi && !moi.hote ? garde.get("so-pres") : null;
let vu = null;
let clients = [], salle = null;
const vus = new Map();
const ui = { coupe: false, quitter: false, menu: false, erreur: "", attente: false, passe: null, ajout: false, anim: garde.get("so-anim"), carte: {}, z: {}, phase: null };

function entrer(code) {
  return new Promise((ok, ko) => {
    sortir();
    if (!window.mqtt) return ko(new Error("hors ligne"));
    const c = code.toUpperCase(), pre = BASE + c + "/";
    let fait = false;
    clients = RELAIS.map(url => {
      const cl = mqtt.connect(url, { clientId: "so_" + uid(), reconnectPeriod: 2000, connectTimeout: 8000, keepalive: 20 });
      cl.on("connect", () => {
        cl.subscribe(pre + "#", { qos: 1 });
        salle = c;
        if (moi?.hote && st) publier(); else envoyer();
        majCoupe();
        if (!fait) { fait = true; ok() }
      });
      cl.on("close", majCoupe);
      cl.on("error", () => {});
      cl.on("message", (t, b) => { if (t.startsWith(pre)) recu(t.slice(pre.length), b.toString()) });
      return cl;
    });
    setTimeout(() => { if (!fait) { fait = true; ko(new Error("délai")) } }, 10000);
  });
}

function sortir() {
  for (const c of clients) try { c.end(true) } catch {}
  clients = []; salle = null; vus.clear();
}

function majCoupe() {
  const c = !clients.some(x => x.connected);
  if (c !== ui.coupe) { ui.coupe = c; render() }
}

function diffuser(sujet, obj) {
  if (!salle) return;
  const s = BASE + salle + "/" + sujet, p = obj ? JSON.stringify({ ...obj, t: Date.now() }) : "";
  for (const c of clients) if (c.connected) c.publish(s, p, { qos: 1, retain: true });
}

function recu(sujet, texte) {
  let d = null;
  try { d = texte ? JSON.parse(texte) : null } catch { return }
  if (d && !(sujet === "etat" ? soireeOk(d) : messageOk(d) && sujet === "j/" + d.id)) return;
  if (d && Date.now() - (d.t || 0) > 8 * 3600e3) return;
  if (sujet === "etat" && !moi?.hote) {
    if (d && vu && d.code === vu.code && (d.t || 0) < (vu.t || 0)) return;
    vu = d && d.code === moi?.code ? d : null;
    if (vu) {
      ui.attente = false;
      if (pres.n !== vu.n) { pres.n = vu.n; pres.r = {}; garde.set("so-pres", pres); envoyer() }
    }
    render();
  } else if (sujet.startsWith("j/") && moi?.hote && st) {
    const id = sujet.slice(2);
    if (d) {
      if ((d.t || 0) < (vus.get(id)?.p.t || 0)) return;
      vus.set(id, { p: d, t: Date.now(), frais: Date.now() - (d.t || 0) < 60000 });
    } else vus.delete(id);
    lireJoueurs();
  }
}

setInterval(() => {
  if (!salle) return;
  if (moi?.hote && st) lireJoueurs(); else envoyer();
}, 10000);

function envoyer() { if (pres && moi && !moi.hote) diffuser("j/" + pres.id, pres) }

const nomPropre = n => String(n || "").trim().slice(0, 20) || "Sans nom";

function lireJoueurs() {
  let change = false;
  const presents = new Set();
  const j = JEUX[st.jeu];
  for (const [id, { p, t, frais }] of vus) {
    if (Date.now() - t < 30000) presents.add(id);
    let x = joueurDe(st, id);
    if (!x) {
      if (!frais || !presents.has(id) || st.joueurs.length >= 20) continue;
      x = { id, nom: nomPropre(p.nom) };
      st.joueurs.push(x);
      change = true;
    }
    if (!st.jeu && x.nom !== nomPropre(p.nom)) { x.nom = nomPropre(p.nom); change = true }
    if (j && p.r && p.n === st.n) for (const [cle, val] of Object.entries(p.r)) if (j.recevoir(st, id, cle, val)) change = true;
  }
  for (const x of st.joueurs) if (!x.local && x.id !== moi.id) { const la = presents.has(x.id); if (x.la !== la) { x.la = la; change = true } }
  if (change) publier();
}

function publier() {
  const j = JEUX[st.jeu];
  for (let i = 0; i < 6 && j?.avance?.(st); i++);
  garde.set("so-st", st);
  const { rl, ...pub } = st;
  diffuser("etat", pub);
  render();
}

function R(jid) {
  if (!moi) return {};
  if (!moi.hote) return jid === moi.id ? pres.r : {};
  if (jid === moi.id || joueurDe(st, jid)?.local) return (st.rl[jid] ??= {});
  return vus.get(jid)?.p.r || {};
}

function repondre(jid, cle, val) {
  if (moi.hote) {
    R(jid)[cle] = val;
    JEUX[st.jeu]?.recevoir(st, jid, cle, val);
    publier();
  } else {
    pres.r[cle] = val;
    const cles = Object.keys(pres.r);
    for (const k of cles.slice(0, Math.max(0, cles.length - 40))) delete pres.r[k];
    garde.set("so-pres", pres);
    envoyer();
    render();
  }
}

function nouveauCode() {
  const l = "ABCDEFGHJKMNPQRSTUVWXYZ";
  return Array.from({ length: 4 }, () => l[Math.floor(Math.random() * l.length)]).join("");
}

function creer() {
  const nom = nomPropre(document.getElementById("nom-in")?.value);
  if (!document.getElementById("nom-in")?.value.trim()) { ui.erreur = "Tape ton prénom d'abord."; return render() }
  garde.set("so-nom", nom);
  const id = uid();
  st = { code: nouveauCode(), n: 0, jeu: null, choix: null, joueurs: [{ id, nom }], opts: {}, g: null, rl: {} };
  moi = { id, nom, hote: true, code: st.code, t: Date.now() };
  garde.set("so-moi", moi);
  ui.erreur = "";
  history.replaceState(null, "", location.pathname);
  publier();
  entrer(st.code).then(publier).catch(() => render());
}

async function rejoindre() {
  const nom = nomPropre(document.getElementById("nom-in")?.value);
  const code = (document.getElementById("code-in")?.value || "").trim().toUpperCase();
  if (!document.getElementById("nom-in")?.value.trim()) { ui.erreur = "Tape ton prénom."; return render() }
  if (!/^[A-Z]{4}$/.test(code)) { ui.erreur = "Le code fait 4 lettres, il est sur le tel de l'hôte."; return render() }
  garde.set("so-nom", nom);
  const ancien = garde.get("so-moi");
  moi = { id: ancien && !ancien.hote && ancien.code === code ? ancien.id : uid(), nom, code, hote: false, t: Date.now() };
  garde.set("so-moi", moi);
  const p = garde.get("so-pres");
  pres = p && p.id === moi.id ? { ...p, nom } : { id: moi.id, nom, n: -1, r: {} };
  garde.set("so-pres", pres);
  ui.erreur = ""; ui.attente = true; render();
  try {
    await entrer(code);
    setTimeout(() => { if (!vu && moi && !moi.hote) { ui.attente = false; render() } }, 6000);
  } catch {
    ui.attente = false;
    ui.erreur = "Impossible de joindre la soirée : vérifie que ce tel a internet, puis réessaie.";
    moi = null; garde.set("so-moi", null); render();
  }
}

function quitter() {
  if (moi?.hote) diffuser("etat", null); else if (pres) diffuser("j/" + pres.id, null);
  const vieux = clients;
  clients = []; salle = null; vus.clear();
  setTimeout(() => vieux.forEach(c => { try { c.end() } catch {} }), 800);
  moi = null; st = null; vu = null; pres = null;
  garde.set("so-moi", null); garde.set("so-st", null); garde.set("so-pres", null);
  Object.assign(ui, { quitter: false, menu: false, passe: null, attente: false, carte: {}, z: {} });
  history.replaceState(null, "", location.pathname);
  render();
}

function optsDe(id) {
  const j = JEUX[id];
  const o = (st.opts[id] ??= {});
  for (const r of j.reglages || []) if (!(r.k in o)) o[r.k] = r.def;
  return o;
}

const actions = {
  creer, rejoindre,
  quitter() { if (ui.quitter) quitter(); else { ui.quitter = true; render(); setTimeout(() => { ui.quitter = false; render() }, 3000) } },
  ajout() { ui.ajout = !ui.ajout; render(); document.getElementById("nouveau")?.focus() },
  ajouter() {
    const nom = (document.getElementById("nouveau")?.value || "").trim().slice(0, 20);
    if (!nom || st.joueurs.length >= 20) return;
    st.joueurs.push({ id: uid(), nom, local: true });
    document.getElementById("nouveau").value = "";
    publier();
    document.getElementById("nouveau")?.focus();
  },
  retirer(id) { if (id !== moi.id) { st.joueurs = st.joueurs.filter(x => x.id !== id); publier() } },
  choisir(id) { st.choix = id; optsDe(id); publier() },
  retour() { st.choix = null; publier() },
  opt(k, b) {
    const o = optsDe(st.choix), r = JEUX[st.choix].reglages.find(x => x.k === k), v = b.dataset.v;
    if (r.type === "nombre") o[k] = Math.min(typeof r.max === "function" ? r.max(st) : r.max, Math.max(r.min, o[k] + Number(v) * (r.pas || 1)));
    else if (r.type === "bascule") o[k] = !o[k];
    else o[k] = v;
    publier();
  },
  lancer() {
    const j = JEUX[st.choix];
    if (st.joueurs.length < j.min) return;
    optsDe(j.id);
    st.n++; st.jeu = j.id; st.rl = {}; ui.carte = {}; ui.z = {};
    j.lancer(st);
    publier();
  },
  menu() {
    if (!ui.menu) { ui.menu = true; render(); setTimeout(() => { ui.menu = false; render() }, 3000); return }
    ui.menu = false; st.choix = st.jeu; st.jeu = null; st.g = null; publier();
  },
  passer(id) { ui.passe = { id, pret: false }; render() },
  pret() { ui.passe.pret = true; render() },
  rendre() { ui.passe = null; render() },
  carte(_, b) { const p = b.dataset.pour; ui.carte[p] = !ui.carte[p]; render() },
  son() { garde.set("so-son", sonOn() ? 0 : 1); render() },
  finAnim() { document.getElementById("anim").innerHTML = "" },
};

document.addEventListener("click", e => {
  const b = e.target.closest("[data-a]");
  if (!b || b.disabled) return;
  const { a, k, v, pour, champ } = b.dataset;
  if (a === "r") {
    let val = v;
    if (champ) val = (document.getElementById(champ)?.value || "").trim().slice(0, 40);
    else if (v && v[0] === "{") try { val = JSON.parse(v) } catch {}
    return repondre(pour || moi.id, k, val);
  }
  if (a === "h") { JEUX[st.jeu]?.actions[k]?.(st, v); return publier() }
  if (a === "u") { const S = moi?.hote ? st : vu; JEUX[S?.jeu]?.ui?.[k]?.(v, pour, b); return render() }
  actions[a]?.(k ?? v, b);
});
document.addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  if (e.target.id === "nouveau") actions.ajouter();
  if (e.target.id === "code-in" || (e.target.id === "nom-in" && location.hash)) actions.rejoindre();
  const envoi = e.target.dataset?.entree && document.getElementById(e.target.dataset.entree);
  if (envoi) envoi.click();
});

const sonOn = () => garde.get("so-son") !== 0;
let audio = null;
document.addEventListener("pointerdown", () => { try { audio ??= new AudioContext(); audio.resume() } catch {} }, { capture: true });
function bip() {
  if (!sonOn() || !audio) return;
  const t = audio.currentTime;
  for (const [f, d] of [[880, 0], [1320, 0.16]]) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + d);
    g.gain.exponentialRampToValueAtTime(0.3, t + d + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.28);
    o.connect(g).connect(audio.destination);
    o.start(t + d); o.stop(t + d + 0.3);
  }
}
const bipes = new Set();
setInterval(() => {
  for (const el of document.querySelectorAll("[data-fin]")) {
    const f = Number(el.dataset.fin), r = f - Date.now();
    el.textContent = el.dataset.format === "h" ? heureRestante(r) : mmss(r);
    if (r <= 0 && r > -2000 && !bipes.has(f)) { bipes.add(f); bip() }
  }
  if (moi?.hote && st?.jeu && JEUX[st.jeu].tic?.(st)) publier();
}, 500);
const heureRestante = ms => ms <= 0 ? "terminé" : ms < 3600e3 ? mmss(ms) : Math.floor(ms / 3600e3) + " h " + String(Math.floor(ms % 3600e3 / 60000)).padStart(2, "0");

function barre(S) {
  const j = JEUX[S?.jeu];
  return `<div class="barre"><b>${j ? j.titre : "Soi<em>rée</em>"}</b>
    <span>${moi && ui.coupe ? `<span class="tag non">réseau…</span>` : ""}${S?.code ? `<span class="tag">${esc(S.code)}</span>` : ""}
    <button class="petit" data-a="quitter">${ui.quitter ? "Sûr ?" : "Quitter"}</button></span></div>`;
}

function vueAccueil() {
  const code = (location.hash.match(/^#([a-zA-Z]{4})$/) || [])[1]?.toUpperCase() || "";
  const nom = esc(garde.get("so-nom") || "");
  const err = ui.erreur ? `<p class="alerte">${esc(ui.erreur)}</p>` : "";
  if (code) return `<div class="bloc" style="gap:10px"><p class="sur">On t'invite à une soirée</p><h1>Soi<em>rée</em></h1>
      <div class="code">${[...code].map(c => `<span>${c}</span>`).join("")}</div></div>
    <input id="nom-in" placeholder="Ton prénom" maxlength="20" autocomplete="off" value="${nom}">
    <input id="code-in" type="hidden" value="${code}">
    ${err}<button class="gros" data-a="rejoindre" ${ui.attente ? "disabled" : ""}>${ui.attente ? "Connexion…" : "Entrer dans la soirée"}</button>`;
  return `<div class="bloc" style="gap:10px"><p class="sur">Jeux à plusieurs · un tel chacun ou un seul</p><h1>Soi<em>rée</em></h1>
      <p class="aide">Un code pour toute la soirée, puis on choisit le jeu : ${Object.values(JEUX).map(j => esc(j.nom)).join(", ")}.</p></div>
    <input id="nom-in" placeholder="Ton prénom" maxlength="20" autocomplete="off" value="${nom}">
    ${err}<button class="gros" data-a="creer">Créer une soirée</button>
    <div class="bloc"><h2>Un ami a déjà créé la soirée ?</h2>
      <div class="ligne"><input id="code-in" placeholder="CODE" maxlength="4" autocapitalize="characters" autocomplete="off"><button class="second" data-a="rejoindre" ${ui.attente ? "disabled" : ""}>${ui.attente ? "…" : "Entrer"}</button></div></div>`;
}

function qr(texte) {
  if (!window.qrcode) return "";
  try { const q = qrcode(0, "M"); q.addData(texte); q.make(); return `<div class="qr">${q.createSvgTag({ cellSize: 3, margin: 0, scalable: true })}</div>` } catch { return "" }
}

function puces(S, gerer) {
  return `<div class="puces">${S.joueurs.map(x => `<span class="puce ${x.id === moi.id ? "moi" : ""} ${x.la === false ? "parti" : ""}">${esc(x.nom)}${x.local ? ` <small class="aide">ce tel</small>` : ""}${gerer && x.id !== moi.id && (x.local || x.la === false) ? `<button class="x" data-a="retirer" data-v="${esc(x.id)}" aria-label="Retirer ${esc(x.nom)}">×</button>` : ""}</span>`).join("")}${gerer ? `<button class="puce ajout" data-a="ajout">+ sans tel</button>` : ""}</div>
    ${gerer && ui.ajout ? `<div class="ligne"><input id="nouveau" placeholder="Prénom (joue sur ce tel)" maxlength="20"><button class="second" data-a="ajouter">Ajouter</button></div>` : ""}`;
}

function carteJeu(j) {
  return `<button class="jeu" data-a="choisir" data-v="${j.id}"><span class="ic" style="background:${j.couleur.af}">${j.lettre}</span><span><b>${esc(j.nom)}</b><small>${esc(j.resume)}</small></span><span class="tag">${j.min}-${j.max}</span></button>`;
}

function reglage(r, o) {
  const v = o[r.k];
  const aide = r.aide ? `<small>${r.aide}</small>` : "";
  if (r.type === "nombre") return `<div class="reglage"><span>${r.nom}${aide}</span><span class="pas"><button data-a="opt" data-k="${r.k}" data-v="-1" aria-label="Moins">−</button><output>${r.affiche ? r.affiche(v) : v}</output><button data-a="opt" data-k="${r.k}" data-v="1" aria-label="Plus">+</button></span></div>`;
  if (r.type === "bascule") { const ok = !r.si || r.si(st); return `<div class="reglage"><span>${r.nom}${ok ? aide : `<small>${r.sinon || ""}</small>`}</span><button class="bascule" data-a="opt" data-k="${r.k}" aria-pressed="${!!v && ok}" aria-label="${esc(r.nom)}" ${ok ? "" : "disabled"}></button></div>`; }
  return `<div style="display:flex;flex-direction:column;gap:8px"><p class="sur">${r.nom}</p><div class="niveau">${r.choix.map(([c, t, s]) => `<button data-a="opt" data-k="${r.k}" data-v="${c}" aria-pressed="${v === c}"><b>${t}</b>${s || ""}</button>`).join("")}</div></div>`;
}

function vueSalleHote() {
  let h = barre(st);
  if (st.choix) {
    const j = JEUX[st.choix], o = optsDe(j.id), n = st.joueurs.length;
    const rs = j.reglages || [];
    return h + `<div class="atoi"><p class="sur">${esc(j.resume)}</p><p class="t">${esc(j.nom)}</p><p>${j.accroche}</p></div>
      ${rs.filter(r => r.principal).map(r => reglage(r, o)).join("")}
      <button class="gros" data-a="lancer" ${n >= j.min ? "" : "disabled"}>${n >= j.min ? `Lancer · ${n} joueurs` : `Il faut au moins ${j.min} joueurs`}</button>
      ${rs.some(r => !r.principal) ? `<details class="bloc"><summary>Réglages</summary>${rs.filter(r => !r.principal).map(r => reglage(r, o)).join("")}</details>` : ""}
      <details class="bloc regles"><summary>Comment on joue</summary>${j.regles}</details>
      <div class="bloc"><p class="sur">Dans la soirée · ${n}</p>${puces(st, true)}</div>
      <button class="second" data-a="retour">← Autres jeux</button>`;
  }
  return h + `<div class="bloc salle"><div><p class="sur">${salle ? "Les amis scannent ou tapent" : "Ouverture de la soirée…"}</p><div class="code">${[...st.code].map(c => `<span>${c}</span>`).join("")}</div></div>${salle ? qr(location.origin + location.pathname + "#" + st.code) : ""}</div>
    <div class="bloc"><p class="sur">Déjà là · ${st.joueurs.length}</p>${puces(st, true)}
      <p class="aide">Lien à envoyer : <b style="color:var(--a);user-select:all;overflow-wrap:anywhere">${esc(location.origin + location.pathname)}#${st.code}</b></p></div>
    <p class="sur">On joue à quoi ?</p>
    ${Object.values(JEUX).map(carteJeu).join("")}
    <div class="reglage"><span class="aide">Son des minuteurs</span><button class="bascule" data-a="son" aria-pressed="${sonOn()}" aria-label="Son"></button></div>`;
}

function blocLocaux() {
  const j = JEUX[st.jeu];
  const l = st.joueurs.filter(x => x.local);
  if (!l.length) return "";
  return `<div class="bloc"><p class="sur">Sur ce tel (sans téléphone)</p><div class="puces">${l.map(x => {
    const b = j.besoin?.(st, x.id);
    return `<button class="puce ${b ? "moi" : ""}" data-a="passer" data-v="${esc(x.id)}">${esc(x.nom)}${b ? ` · ${b}` : ""}</button>`;
  }).join("")}</div></div>`;
}

function vueJeuHote() {
  const j = JEUX[st.jeu];
  let h = barre(st) + j.vue(st, moi.id, R(moi.id)) + blocLocaux();
  const c = j.hote(st);
  h += `<div class="bloc hote"><p class="sur">Commandes de l'hôte</p>${c}<button class="petit" data-a="menu">${ui.menu ? "Sûr ? Retoucher pour arrêter" : "Arrêter · menu des jeux"}</button></div>`;
  if (ui.passe) {
    const x = joueurDe(st, ui.passe.id);
    if (!x) ui.passe = null;
    else if (!ui.passe.pret) h += `<div class="voile"><div><p class="sur">Passe le tel à</p><p class="grand">${esc(x.nom)}</p><p class="aide">Les autres, on ne regarde pas.</p><button class="gros" data-a="pret">C'est moi, ${esc(x.nom)}</button><button class="second" data-a="rendre">Annuler</button></div></div>`;
    else h += `<div class="voile"><div><p class="sur">Pour ${esc(x.nom)} seulement</p>${j.vue(st, x.id, R(x.id))}<button class="second" data-a="rendre">Fini, je rends le tel</button></div></div>`;
  }
  return h;
}

function vueJoueur() {
  const h = barre(vu || moi);
  if (!vu) return h + `<div class="bloc"><p class="grand">${ui.attente ? "Connexion…" : "On attend l'hôte"}</p><p class="aide">${ui.attente ? "" : `Aucun tel n'ouvre la soirée ${esc(moi.code)} pour l'instant. Vérifie le code, ou attends que l'hôte rouvre la page.`}</p></div>`;
  const e = joueurDe(vu, moi.id);
  if (!e) return h + `<div class="bloc"><p class="grand">Tu arrives…</p><p class="aide">L'hôte va te voir apparaître dans quelques secondes.</p></div>`;
  if (!vu.jeu) {
    const j = JEUX[vu.choix];
    return h + `<div class="bloc"><p class="sur">Tu es dans la soirée</p><p class="grand">${esc(e.nom)}</p>${puces(vu, false)}</div>
      ${j ? `<div class="atoi"><p class="sur">L'hôte prépare</p><p class="t">${esc(j.nom)}</p><p>${j.accroche}</p></div><details class="bloc regles"><summary>Comment on joue</summary>${j.regles}</details>`
        : `<p class="aide centre">L'hôte choisit le jeu.</p>`}`;
  }
  return h + JEUX[vu.jeu].vue(vu, moi.id, pres.r);
}

function anim(S) {
  const a = S?.jeu && JEUX[S.jeu].anim?.(S);
  if (!a || a.cle === ui.anim) return;
  ui.anim = a.cle;
  garde.set("so-anim", a.cle);
  document.getElementById("anim").innerHTML = typo(`<div class="revele ${a.c || ""}" data-a="finAnim"><div>${a.html}<p class="aide rv-fin">Touche pour fermer</p></div></div>`);
  bip();
  setTimeout(() => { if (ui.anim === a.cle) actions.finAnim() }, 7000);
}

function auto(S) {
  const j = JEUX[S?.jeu];
  if (!j?.auto) return;
  const ids = moi.hote ? st.joueurs.filter(x => x.id === moi.id || x.local).map(x => x.id) : [moi.id];
  for (const id of ids) {
    const r = j.auto(S, id, R(id));
    if (r) return queueMicrotask(() => repondre(id, r[0], r[1]));
  }
}

const typo = h => h.replace(/« /g, "« ").replace(/ ([»:?!;])/g, " $1");

function render() {
  const S = moi?.hote ? st : vu;
  const j = JEUX[S?.jeu] || JEUX[S?.choix];
  const c = j?.couleur || SOIREE;
  document.documentElement.style.setProperty("--a", c.a);
  document.documentElement.style.setProperty("--af", c.af);
  const ph = S?.jeu && S.g ? S.n + ":" + (S.g.phase || "") + ":" + (S.g.rev || 0) : null;
  if (ph !== ui.phase) { ui.phase = ph; ui.carte = {} }
  const actif = document.activeElement?.id;
  const gardes = {};
  for (const i of app.querySelectorAll("input[id]")) gardes[i.id] = i.value;
  const pos = actif && document.activeElement.selectionStart;
  const presqueFinis = [...app.querySelectorAll("[data-fin]")].map(el => Number(el.dataset.fin)).filter(f => Math.abs(f - Date.now()) < 2000 && !bipes.has(f));
  app.innerHTML = typo(!moi ? vueAccueil() : moi.hote ? (st.jeu ? vueJeuHote() : vueSalleHote()) : vueJoueur());
  for (const f of presqueFinis) if (!app.querySelector(`[data-fin="${f}"]`)) { bipes.add(f); bip() }
  for (const [id, v] of Object.entries(gardes)) { const i = document.getElementById(id); if (i && v && i.type !== "hidden") i.value = v }
  if (actif) { const i = document.getElementById(actif); if (i) { i.focus(); try { i.setSelectionRange(pos, pos) } catch {} } }
  if (moi) { anim(S); auto(S) }
}

function demarrer() {
  if (moi?.hote && !soireeOk(st)) { moi = null; st = null }
  if (moi?.hote && st) entrer(st.code).then(publier).catch(() => render());
  else if (moi && !moi.hote) {
    const code = (location.hash.match(/^#([a-zA-Z]{4})$/) || [])[1]?.toUpperCase();
    if (code && code !== moi.code) { moi = null; pres = null }
    else {
      pres ??= { id: moi.id, nom: moi.nom, n: -1, r: {} };
      ui.attente = true; entrer(moi.code).then(() => setTimeout(() => { ui.attente = false; render() }, 6000)).catch(() => { ui.attente = false; render() }) }
  }
  render();
}

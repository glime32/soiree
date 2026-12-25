(() => {
const MOTS = `ananas|parapluie|girafe|Toulouse|chaussettes|dinosaure|brocoli|pingouin|moustache|volcan|trampoline|Napoléon|licorne|spaghetti|astronaute|sushi|camembert|kangourou|tracteur|piscine|fantôme|pirate|vampire|tortue|requin|éléphant|fusée|banane|croissant|mamie|zombie|karaoké|Titanic|chameau|igloo|raclette|pyjama|baguette|cactus|parachute|momie|loup-garou|rhinocéros|chewing-gum|lasagnes|hélicoptère|Batman|carotte|escargot|patate|flamant rose|papillon|dragon|ninja|cow-boy|sirène|robot|Picasso|Joconde|tour Eiffel|Australie|Japon|Mexique|Canada|Égypte|Islande|Marseille|boulanger|dentiste|pompier|guitare|trompette|saxophone|accordéon|bowling|ping-pong|sudoku|horoscope|yoga|moustique|hérisson|pieuvre|homard|avocat|noix de coco|pastèque|cornichon|mayonnaise|fondue|crêpe|gaufre|tiramisu|nougat|barbe à papa|bonhomme de neige|Père Noël|lapin de Pâques|soucoupe volante|machine à laver|aspirateur|télécommande|ventilateur|tondeuse|trottinette|sous-marin|montgolfière|château fort|pyramide|cerf-volant|boule de bowling|hamac|lampadaire`.split("|");
const GESTES = `Fais trinquer {c} avec toi=trinquer avec toi
Fais-toi taper dans la main par {c}=te taper dans la main
Fais lever {c} de sa chaise=se lever
Fais chanter {c}, même deux notes=chanter
Fais imiter un animal à {c}=imiter un animal
Fais complimenter tes chaussures par {c}=complimenter tes chaussures
Fais-toi servir à boire par {c}=te servir à boire
Fais prendre un selfie avec toi à {c}=un selfie avec toi
Fais-toi montrer une photo par {c}=te montrer une photo
Fais applaudir {c}=applaudir
Fais danser {c}, même dix secondes=danser
Fais goûter quelque chose de ton assiette à {c}=goûter ton assiette
Fais-toi prêter un objet par {c}=te prêter un objet
Fais deviner ton âge à {c}=deviner ton âge
Fais lever le pouce à {c}=lever le pouce
Fais-toi faire un câlin par {c}=te faire un câlin
Fais raconter un souvenir d'enfance à {c}=raconter un souvenir d'enfance
Fais rire {c} avec une blague nulle=rire à ta blague`.split("\n").map(l => l.split("="));
const geste = m => m.startsWith("!") ? GESTES.find(g => g[1] === m.slice(1)) : null;
const tirer = (r, gst) => gst ? "!" + GESTES[Math.floor(r() * GESTES.length)][1] : MOTS[Math.floor(r() * MOTS.length)];
const libelle = m => geste(m) ? "geste : " + esc(m.slice(1)) : `« ${esc(m)} »`;

const opts = S => S.opts.missions;
const M = S => K(S, "mis");
const finie = S => S.g.phase === "fin" || Date.now() >= S.g.fin;

function mission(S, jid, k, ok, j, par) {
  const r = hasard(S.g.seed + jid + ":" + k);
  const autres = S.joueurs.map(x => x.id).filter(id => id !== jid && present(S, id)).sort();
  const mot = tirer(r, r() < 0.2);
  return { k, mot: enc(mot), cible: autres.length ? autres[Math.floor(r() * autres.length)] : null, ok, j, par: par || null, t: Date.now() };
}

function points(S, id) {
  const g = S.g, e = g.etats[id];
  return (e?.ok || 0) + g.acc.filter(a => a.de === id && a.ok).length - g.acc.filter(a => a.de === id && !a.ok).length;
}

function leurres(S, cible) {
  const e = S.g.etats[cible];
  if (!e) return [];
  const vrai = dec(e.mot), r = hasard(S.g.seed + cible + ":l" + e.k);
  const l = new Set([vrai]);
  while (l.size < 3) l.add(tirer(r, !!geste(vrai)));
  return melange([...l], r);
}

function classement(S) {
  const ids = S.joueurs.map(x => x.id).sort((a, b) => points(S, b) - points(S, a));
  return `<ul class="score">${ids.map(id => `<li><span class="nom">${nomDe(S, id)}</span><span class="aide">${esc(S.g.etats[id]?.ok || 0)} réussie${(S.g.etats[id]?.ok || 0) > 1 ? "s" : ""}</span><b>${esc(points(S, id))}</b></li>`).join("")}</ul>`;
}

function journal(S) {
  const l = S.g.acc.slice(-4).reverse();
  if (!l.length) return "";
  return `<div class="bloc"><p class="sur">Derniers coups</p>${l.map(a => `<p class="aide">${a.ok ? `<b style="color:var(--vert)">${nomDe(S, a.de)} a grillé ${nomDe(S, a.cible)}</b> (sa mission : ${libelle(dec(a.mot))})` : `${nomDe(S, a.de)} a accusé ${nomDe(S, a.cible)} à tort (−1)`}</p>`).join("")}</div>`;
}

const flash = {};

JEUX.missions = {
  id: "missions", nom: "Missions secrètes", titre: "<em>Missions</em> secrètes", lettre: "M",
  couleur: { a: "#4fd18b", af: "#0b6b3a" },
  resume: "Pendant toute la soirée · 15 min à 4 h", min: 3, max: 20,
  accroche: "Chacun reçoit une mission discrète : faire dire un mot précis à quelqu'un, ou parfois lui faire faire un geste. Ça tourne en fond pendant que vous faites autre chose.",
  regles: `<p>Ton tel te donne une mission : « Fais dire <i>ananas</i> à Léo ». Tu ne dois pas dire le mot toi-même : amène la conversation pour que Léo le dise.</p>
    <p>Parfois c'est un geste : « Fais trinquer Léo avec toi ». Sans le lui demander directement.</p>
    <p>C'est fait ? Touche « Réussie » : +1 point et une nouvelle mission. Tu peux changer de mission avec un joker.</p>
    <p>Tu sens que quelqu'un essaie de te piéger ? Accuse-le et devine sa mission parmi 3 : juste = +1 pour toi et sa mission saute ; faux = −1.</p>
    <p>Pas besoin de garder le tel allumé : rouvre la page quand tu as réussi.</p>`,
  reglages: [
    { k: "duree", nom: "Durée", aide: "on peut prolonger ensuite", type: "nombre", principal: true, min: 15, max: 240, pas: 15, def: 60, affiche: v => v < 60 ? v + " min" : Math.floor(v / 60) + " h" + (v % 60 ? " " + v % 60 : "") },
    { k: "jokers", nom: "Jokers", aide: "changer de mission sans perdre de point", type: "nombre", min: 0, max: 5, def: 2 },
  ],

  forme: V.forme({
    phase: V.parmi("jeu", "fin"), seed: V.id, debut: V.nb, fin: V.nb,
    etats: V.table(V.id, V.forme({ k: V.nb, mot: V.cle, cible: V.ou(V.id), ok: V.nb, j: V.nb })),
    acc: V.liste(V.forme({ de: V.id, cible: V.id, mot: V.cle, ok: V.oui, k: V.nb, n: V.cle, t: V.nb })),
  }),

  lancer(S) {
    S.g = { seed: uid(), phase: "jeu", debut: Date.now(), fin: Date.now() + opts(S).duree * 60000, etats: {}, acc: [] };
  },

  auto(S, jid, r) {
    const g = S.g;
    if (!g || finie(S) || !joueurDe(S, jid)) return null;
    const cur = r[M(S)];
    if (!cur) return [M(S), mission(S, jid, 0, 0, 0)];
    const grille = g.acc.find(a => a.ok && a.cible === jid && a.k === cur.k);
    if (grille) return [M(S), mission(S, jid, cur.k + 1, cur.ok, cur.j, grille.de)];
    if (cur.cible && !joueurDe(S, cur.cible)) return [M(S), mission(S, jid, cur.k + 1, cur.ok, cur.j)];
    return null;
  },

  recevoir(S, jid, cle, val) {
    const g = S.g;
    if (!g || g.phase !== "jeu" || !objet(val) || !V.cle(val.mot) || !V.ou(V.id)(val.cible)) return false;
    if (cle === M(S)) {
      const e = { k: val.k | 0, mot: val.mot, cible: val.cible || null, ok: val.ok | 0, j: val.j | 0 };
      if (JSON.stringify(g.etats[jid]) === JSON.stringify(e)) return false;
      g.etats[jid] = e;
      return true;
    }
    if (cle.startsWith(K(S, "acc", ""))) {
      const n = cle.slice(K(S, "acc", "").length);
      if (g.acc.some(a => a.de === jid && a.n === n) || !val.cible || val.cible === jid) return false;
      const e = g.etats[val.cible];
      const ok = !!e && e.mot === val.mot && !g.acc.some(a => a.ok && a.cible === val.cible && a.k === e.k);
      g.acc.push({ de: jid, cible: val.cible, mot: val.mot, ok, k: e?.k ?? -1, n, t: Date.now() });
      if (g.acc.length > 200) g.acc.shift();
      return true;
    }
    return false;
  },

  tic(S) {
    if (S.g?.phase === "jeu" && Date.now() >= S.g.fin) { S.g.phase = "fin"; return true }
    return false;
  },

  besoin(S, jid) { return S.g.etats[jid] ? "" : "voir sa mission" },

  ui: {
    reussie(_, jid) {
      const S = moi.hote ? st : vu, cur = R(jid)[M(S)];
      if (!cur) return;
      flash[jid] = ["Bien joué ! +1. Voici ta nouvelle mission.", Date.now()];
      repondre(jid, M(S), mission(S, jid, cur.k + 1, cur.ok + 1, cur.j));
    },
    joker(_, jid) {
      const S = moi.hote ? st : vu, cur = R(jid)[M(S)];
      if (!cur || cur.j >= opts(S).jokers) return;
      flash[jid] = ["Mission changée.", Date.now()];
      repondre(jid, M(S), mission(S, jid, cur.k + 1, cur.ok, cur.j + 1));
    },
    accuser(v, jid) { ui.z.acc = v ? { jid, cible: v } : null },
    deviner(v, jid) {
      const S = moi.hote ? st : vu, a = ui.z.acc;
      if (!a) return;
      const n = Object.keys(R(jid)).filter(k => k.startsWith(K(S, "acc", ""))).length + 1;
      ui.z.acc = null;
      ui.z.attente = { jid, n: String(n) };
      repondre(jid, K(S, "acc", n), { cible: a.cible, mot: enc(v) });
    },
  },

  vue(S, jid, r) {
    const g = S.g;
    if (!g) return "";
    if (finie(S)) return `<div class="bloc annonce"><p class="sur">Missions terminées</p><p class="grand">Classement de la soirée</p></div>${classement(S)}${journal(S)}`;
    const cur = r[M(S)];
    if (!cur) return `<div class="bloc"><p class="grand">Ta mission arrive…</p></div>`;
    let h = "";
    if (cur.par && Date.now() - (cur.t || 0) < 600000) h += `<div class="flash non">${nomDe(S, cur.par)} t'a grillé ! Ta mission a sauté, en voici une nouvelle.</div>`;
    else if (flash[jid] && Date.now() - flash[jid][1] < 6000) h += `<div class="flash">${flash[jid][0]}</div>`;
    const att = ui.z.attente;
    if (att?.jid === jid) {
      const res = g.acc.find(a => a.de === jid && a.n === att.n);
      if (res) h += `<div class="flash ${res.ok ? "" : "non"}">${res.ok ? `Bien vu ! ${nomDe(S, res.cible)} est grillé, +1.` : `Raté : ce n'était pas sa mission, −1.`}</div>`;
      else h += `<div class="flash">Accusation envoyée : réponse dès que le tel de l'hôte la lit.</div>`;
    }
    const ouverte = ui.carte[jid];
    const mot = dec(cur.mot), gst = geste(mot);
    const texte = gst ? gst[0].replace("{c}", cur.cible ? nomDe(S, cur.cible) : "quelqu'un") : `Fais dire « ${esc(mot)} » à ${cur.cible ? nomDe(S, cur.cible) : "n'importe qui"}`;
    h += ouverte
      ? `<button class="atoi" data-a="carte" data-pour="${jid}" style="text-align:left"><span class="sur">Ta mission · ne la montre à personne</span><span class="t">${texte}</span><span>${gst ? "Sans le lui demander directement." : "Sans dire le mot toi-même."} Touche pour cacher.</span></button>`
      : `<button class="carte" data-a="carte" data-pour="${jid}"><span class="sur">Ta mission n° ${esc(cur.k + 1)}</span><span class="grand">Touche pour voir</span><span class="aide">Personne ne regarde ?</span></button>`;
    const jk = opts(S).jokers - cur.j;
    h += `<div class="grille"><button class="gros" data-a="u" data-k="reussie" data-pour="${jid}">Réussie !</button><button class="second" data-a="u" data-k="joker" data-pour="${jid}" ${jk > 0 ? "" : "disabled"}>Changer (${esc(jk)} joker${jk > 1 ? "s" : ""})</button></div>`;
    const a = ui.z.acc?.jid === jid ? ui.z.acc : null;
    const autres = S.joueurs.filter(x => x.id !== jid && g.etats[x.id]);
    if (autres.length) {
      h += `<div class="bloc"><h2>Tu as grillé quelqu'un ?</h2>`;
      if (!a) h += `<p class="aide">Choisis qui, puis devine sa mission parmi 3. Juste : +1 et sa mission saute. Faux : −1.</p><div class="grille">${autres.map(x => `<button class="choix" data-a="u" data-k="accuser" data-pour="${jid}" data-v="${esc(x.id)}">${esc(x.nom)}</button>`).join("")}</div>`;
      else h += `<p class="aide">Quelle est la mission de ${nomDe(S, a.cible)} ?</p>${leurres(S, a.cible).map((m, i) => `<button class="def" data-a="u" data-k="deviner" data-pour="${jid}" data-v="${esc(m)}"><b>${i + 1}</b>${libelle(m)}</button>`).join("")}<button class="second" data-a="u" data-k="accuser" data-pour="${jid}" data-v="">Annuler</button>`;
      h += `</div>`;
    }
    h += `<div class="bloc"><div class="reglage"><span class="sur">Fin dans</span><b class="minu" style="font-size:28px" data-fin="${esc(g.fin)}" data-format="h">${heureRestante(g.fin - Date.now())}</b></div>${classement(S)}</div>${journal(S)}`;
    return h;
  },

  hote(S) {
    const g = S.g;
    if (finie(S)) return btnH("rejouer", "Nouvelles missions", "gros");
    return `<p class="aide">Tu peux éteindre l'écran : les missions continuent. Rouvre la page de temps en temps pour que les points et les accusations soient comptés.</p>
      <div class="grille">${btnH("plus", "+15 min")}${btnH("finir", "Terminer")}</div>`;
  },

  actions: {
    plus: S => { S.g.fin = Math.max(S.g.fin, Date.now()) + 15 * 60000 },
    finir: S => { S.g.fin = Date.now(); S.g.phase = "fin" },
    rejouer: S => { S.n++; S.rl = {}; JEUX.missions.lancer(S) },
  },
};
})();

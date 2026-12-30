(() => {
const ENSEIGNES = [
  "M12 21C5 15.5 2 12 2 8.2A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 10 2.2C22 12 19 15.5 12 21Z",
  "M12 2l8 10-8 10L4 12Z",
  "M12 2C9 6.500 3 9.500 3 14a4.500 4.500 0 0 0 8 2.800C11 19 10 20.500 8.500 22h7C14 20.500 13 19 13 16.800A4.500 4.500 0 0 0 21 14c0-4.500-6-7.500-9-12Z",
  "M12 2a4.500 4.500 0 0 0-3.900 6.750A4.500 4.500 0 1 0 11 16c0 2.500-1 4.500-2.500 6h7C14 20.500 13 18.500 13 16a4.500 4.500 0 1 0 2.900-7.250A4.500 4.500 0 0 0 12 2Z",
];
const NOM_ENS = ["cœur", "carreau", "pique", "trèfle"];
const FIGURES = { 11: "V", 12: "D", 13: "R", 14: "A" };
const LONGS = { 11: "valet", 12: "dame", 13: "roi", 14: "as" };
const rang = c => 2 + c % 13;
const ens = c => Math.floor(c / 13);
const court = r => FIGURES[r] || r;
const long = r => LONGS[r] || String(r);
const pl = r => r > 13 || r < 11 ? long(r) : long(r) + "s";
const de = r => (r === 14 ? "d'" : "de ") + pl(r);
const au = r => r === 14 ? "à l'as" : r === 12 ? "à la dame" : "au " + long(r);

// [catégorie, rangs du plus au moins important], comparable case par case
function force(cs) {
  const n = {};
  for (const c of cs) n[rang(c)] = (n[rang(c)] || 0) + 1;
  const g = Object.keys(n).map(Number).sort((a, b) => n[b] - n[a] || b - a);
  const coul = cs.every(c => ens(c) === ens(cs[0]));
  const suite = g.length < 5 ? 0 : g[0] - g[4] === 4 ? g[0] : g[0] === 14 && g[1] === 5 ? 5 : 0;
  if (suite) return [coul ? 8 : 4, suite];
  if (coul) return [5, ...g];
  const cat = n[g[0]] === 4 ? 7 : n[g[0]] === 3 ? (g.length === 2 ? 6 : 3) : n[g[0]] === 2 ? (g.length === 3 ? 2 : 1) : 0;
  return [cat, ...g];
}
const compare = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0 };
const nomMain = ([c, a, b]) => [
  () => `Carte haute, ${long(a)}`, () => `Paire ${de(a)}`, () => `Double paire, ${pl(a)} et ${pl(b)}`, () => `Brelan ${de(a)}`,
  () => `Suite ${au(a)}`, () => `Couleur ${au(a)}`, () => `Full, ${pl(a)} par les ${pl(b)}`, () => `Carré ${de(a)}`, () => `Quinte flush ${au(a)}`,
][c]();

function meilleure(tapis, table) {
  let m = null;
  for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) {
    const f = force([...table, tapis[i], tapis[j]]);
    if (!m || compare(f, m.f) > 0) m = { f, c: [i, j] };
  }
  return m;
}

const opts = S => S.opts.memoire;
const cartes = n => v => {
  if (!V.cle(v)) return false;
  try { const l = JSON.parse(dec(v)); return V.liste(Number.isInteger)(l) && l.length === n } catch { return false }
};
const tapis = g => JSON.parse(dec(g.tapis));
const presents = S => S.g.ids.filter(id => present(S, id));
const choix = (S, id) => S.g.choix[id] || { c: [] };
const pts = n => n + (n > 1 ? " pts" : " pt");

function manche(S) {
  const g = S.g, c = melange([...Array(52).keys()]);
  Object.assign(g, {
    phase: "memo", fin: Date.now() + opts(S).memo * 1000, choix: {}, res: null,
    ids: S.joueurs.filter(x => x.la !== false).map(x => x.id),
    tapis: enc(JSON.stringify(c.slice(0, 16))), table: enc(JSON.stringify(c.slice(16, 19))),
  });
}

function retourner(S) {
  S.g.phase = "choix";
  S.g.fin = Date.now() + opts(S).temps * 1000;
}

function reveler(S) {
  const g = S.g, t = tapis(g), table = JSON.parse(dec(g.table)), top = meilleure(t, table);
  const l = g.ids.filter(id => choix(S, id).c.length === 2).map(id => ({ id, c: g.choix[id].c, f: force([...table, ...g.choix[id].c.map(i => t[i])]) }));
  l.sort((a, b) => compare(b.f, a.f));
  for (const x of l) {
    x.gagne = !compare(x.f, l[0].f);
    x.parfait = !compare(x.f, top.f);
    x.pt = x.gagne ? (x.parfait ? 2 : 1) : 0;
    g.score[x.id] = (g.score[x.id] || 0) + x.pt;
  }
  g.res = { l, top };
  g.phase = "revele";
}

const svg = e => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ENSEIGNES[e]}"/></svg>`;
const dessin = c => rang(c) > 10 && rang(c) < 14 ? `cartes/${"vdr"[rang(c) - 11]}${ens(c)}.webp` : "";
const face = (c, cls = "") => `<span class="cj ${ens(c) < 2 ? "rouge" : ""} ${dessin(c) && "figure"} ${cls}" role="img" aria-label="${long(rang(c))} de ${NOM_ENS[ens(c)]}">${dessin(c) && `<img src="${dessin(c)}" alt="">`}<span class="coin"><b>${court(rang(c))}</b>${svg(ens(c))}</span></span>`;
const L = i => "ABCDEFGHIJKLMNOP"[i];
const noires = () => garde.get("so-cartes") === "noires";
const chrono = (g, txt) => `<div class="chrono"><span class="sur">${txt}</span><span class="minu" data-fin="${esc(g.fin)}">${mmss(g.fin - heure())}</span></div>`;
const noms = (S, l) => { const n = l.map(x => nomDe(S, x.id)), fin = n.pop(); return n.length ? n.join(", ") + " et " + fin : fin };

function dos(jid, cle, sel, i) {
  const pris = sel.c.includes(i);
  const c = pris ? sel.c.filter(x => x !== i) : [...sel.c, i].slice(-2);
  return `<button class="cj dos" data-a="r" data-pour="${jid}" data-k="${esc(cle)}" data-v="${esc(JSON.stringify({ c }))}" aria-pressed="${pris}" aria-label="Carte ${L(i)}" ${sel.ok ? "disabled" : ""}>${L(i)}</button>`;
}

function classement(S) {
  const g = S.g, l = S.joueurs.filter(x => g.ids.includes(x.id) || x.id in g.score).sort((a, b) => (g.score[b.id] || 0) - (g.score[a.id] || 0));
  return `<ul class="score">${l.map(x => `<li><span class="nom">${esc(x.nom)}</span><b>${esc(g.score[x.id] || 0)}</b></li>`).join("")}</ul>`;
}

JEUX.memoire = {
  id: "memoire", nom: "Trou de mémoire", titre: "Trou de <em>mémoire</em>", lettre: "?",
  get couleur() { return noires() ? { a: "#6fb4ff", af: "#124a8a" } : { a: "#ff8a94", af: "#8a1226" } },
  resume: "Mémoire et poker · 5-15 min", min: 2, max: 20,
  accroche: "16 cartes à retenir en quelques secondes, puis on les cache. À toi de retrouver les deux qui font la meilleure main de poker.",
  regles: `<p>16 cartes s'affichent, les mêmes pour tout le monde. Retiens-en le plus possible : au bout du temps, elles se retournent et il ne reste qu'une lettre au dos de chacune, de A à P.</p>
    <p>Trois cartes communes apparaissent, visibles par tous. En secret, chacun choisit 2 des 16 cartes cachées : avec les 3 communes, elles font sa main de 5 cartes. Deux joueurs peuvent prendre la même carte. Une fois ton choix joué, il ne change plus.</p>
    <p>On a le droit de parler, donc de mentir : « la G, c'est un as, je suis sûr ».</p>
    <p>La meilleure main gagne 1 point, ou 2 points si aucune main plus forte n'était possible. À égalité parfaite, chacun marque. À la fin du temps, 2 cartes touchées comptent même sans avoir validé ; avec moins de 2, pas de main.</p>
    <p>De la plus forte à la plus faible : quinte flush (une suite, toute du même signe), carré (4 cartes de même valeur), full (un brelan et une paire), couleur (5 cartes du même signe), suite (5 valeurs qui se suivent), brelan (3 de même valeur), double paire, paire (2 de même valeur), carte haute (rien de tout ça).</p>
    <p>L'as est la plus haute carte ; il peut aussi commencer la suite as, 2, 3, 4, 5. Entre deux mains du même genre, les cartes les plus hautes l'emportent.</p>`,
  reglages: [
    { k: "memo", nom: "Temps pour retenir", type: "nombre", principal: true, min: 10, max: 60, pas: 5, def: 20, affiche: v => v + " s" },
    { k: "nb", nom: "Nombre de manches", aide: "≈ 1 min 30 par manche", type: "nombre", min: 1, max: 15, def: 5 },
    { k: "temps", nom: "Temps pour choisir", type: "nombre", min: 15, max: 120, pas: 15, def: 60, affiche: v => v + " s" },
  ],

  forme: V.forme({
    phase: V.parmi("memo", "choix", "revele", "fin"), rev: V.nb, fin: V.nb, ids: V.ids, score: V.comptes, tapis: cartes(16), table: cartes(3),
    choix: V.table(V.id, V.forme({ c: V.liste(V.nb), ok: V.ou(V.nb) })),
    res: V.ou(V.forme({
      l: V.liste(V.forme({ id: V.id, c: V.liste(V.nb), f: V.liste(V.nb), gagne: V.oui, parfait: V.oui, pt: V.nb })),
      top: V.forme({ f: V.liste(V.nb), c: V.liste(V.nb) }),
    })),
  }),

  lancer(S) {
    S.g = { rev: 1, score: {} };
    manche(S);
  },

  recevoir(S, jid, cle, val) {
    const g = S.g;
    if (g?.phase !== "choix" || cle !== K(S, "c", g.rev) || !g.ids.includes(jid) || !Array.isArray(val?.c)) return false;
    const v = { c: [...new Set(val.c)].filter(i => Number.isInteger(i) && i >= 0 && i < 16).slice(0, 2) };
    if (val.ok && v.c.length === 2) v.ok = 1;
    if (g.choix[jid]?.ok || JSON.stringify(v) === JSON.stringify(g.choix[jid])) return false;
    g.choix[jid] = v;
    return true;
  },

  avance(S) {
    if (S.g.phase !== "choix" || !presents(S).every(id => choix(S, id).ok)) return false;
    reveler(S);
    return true;
  },

  tic(S) {
    const g = S.g;
    if (g?.phase === "memo" && Date.now() >= g.fin) { retourner(S); return true }
    // une seconde de plus : le temps que le dernier choix arrive
    if (g?.phase === "choix" && Date.now() >= g.fin + 1000) { reveler(S); return true }
    return false;
  },

  besoin(S, jid) {
    return S.g.phase === "choix" && S.g.ids.includes(jid) && !choix(S, jid).ok ? "choisir" : "";
  },

  anim(S) {
    const g = S.g;
    if (g?.phase !== "revele" || !g.res.l.length) return null;
    const v = g.res.l.filter(x => x.gagne);
    return { cle: K(S, g.rev, "m"), html: `<p class="sur rv1">Meilleure main</p><p class="rv-nom rv1">${v.length > 3 ? v.length + " joueurs" : noms(S, v)}</p><p class="rv-pre">avec…</p><p class="rv-role">${esc(nomMain(v[0].f))}</p>` };
  },

  ui: { cartes: () => garde.set("so-cartes", noires() ? null : "noires") },

  vue(S, jid, r) {
    if (!S.g) return "";
    return `<div class="cartes ${noires() ? "noires" : ""}">${this.ecran(S, jid, r)}
      <button class="petit" data-a="u" data-k="cartes">${noires() ? "Cartes blanches" : "Cartes noires"}</button></div>`;
  },

  ecran(S, jid, r) {
    const g = S.g;
    const n = esc(`Manche ${g.rev}/${opts(S).nb}`);
    const dedans = g.ids.includes(jid), attend = dedans ? "" : `<p class="aide centre">Tu joueras à la prochaine ${g.rev < opts(S).nb ? "manche" : "partie"}.</p>`;
    if (g.phase === "memo") return chrono(g, `${n} · retiens tout`) + `<div class="tapis">${tapis(g).map(c => face(c)).join("")}</div>${attend}`;
    const table = JSON.parse(dec(g.table)).map(c => face(c)).join("");
    if (g.phase === "choix") {
      const cle = K(S, "c", g.rev), sel = r[cle] || choix(S, jid);
      const fait = presents(S).filter(id => choix(S, id).ok).length;
      return `<div class="communes">${table}${chrono(g, n)}</div>
        <div class="tapis">${[...Array(16).keys()].map(i => dos(jid, cle, dedans ? sel : { c: [], ok: 1 }, i)).join("")}</div>
        ${!dedans ? attend
          : sel.ok ? `<p class="aide centre">Cartes ${sel.c.map(L).join(" et ")} jouées. ${fait}/${presents(S).length} ont choisi.</p>`
          : sel.c.length === 2 ? btnR(jid, cle, { c: sel.c, ok: 1 }, `Jouer la ${L(sel.c[0])} et la ${L(sel.c[1])}`, "gros")
          : `<button class="gros" disabled>Choisis ${sel.c.length ? "encore 1 carte" : "2 cartes"}</button>`}`;
    }
    if (g.phase === "revele") {
      const { l, top } = g.res, t = tapis(g), mien = l.find(x => x.id === jid), pris = mien?.c || [], sans = g.ids.filter(id => !l.some(x => x.id === id));
      return `<p class="sur">${n} · cartes communes</p><div class="communes">${table}</div>
        <ul class="score mains">${l.map(x => `<li class="${x.gagne ? "gagne" : ""}"><span class="nom">${nomDe(S, x.id)}<small>${esc(nomMain(x.f))}</small></span>${x.c.map(i => face(t[i])).join("")}<b>${x.pt ? "+" + esc(x.pt) : ""}</b></li>`).join("")}
          ${sans.map(id => `<li><span class="nom">${nomDe(S, id)}<small>pas de main</small></span></li>`).join("")}</ul>
        <div class="bloc"><p class="sur">Le mieux possible</p><p class="question">${esc(nomMain(top.f))}</p><p class="aide">Par exemple la ${L(top.c[0])} et la ${L(top.c[1])}${l[0]?.parfait ? " : trouvé, 2 points !" : ". Personne ne l'a trouvé."}</p>
          <div class="tapis petit-tapis">${t.map((c, i) => face(c, top.c.includes(i) ? "top" : pris.includes(i) ? "pris" : "")).join("")}</div>
          <p class="aide legende"><i class="top"></i> le mieux possible${pris.some(i => !top.c.includes(i)) ? ` <i class="pris"></i> tes cartes` : ""}</p></div>
        <p class="sur">Classement</p>${classement(S)}`;
    }
    const max = Math.max(0, ...Object.values(g.score)), prem = Object.keys(g.score).filter(id => g.score[id] === max).map(id => ({ id }));
    return `<div class="bloc annonce"><p class="sur">Fin de la partie</p><p class="grand">${max ? `${noms(S, prem)} ${prem.length > 1 ? "gagnent" : "gagne"}` : "Personne n'a marqué"}</p><p class="aide">${max ? pts(max) + " en " + esc(opts(S).nb) + (opts(S).nb > 1 ? " manches" : " manche") : "Mémoire à revoir."}</p></div>${classement(S)}`;
  },

  hote(S) {
    const g = S.g;
    if (g.phase === "memo") return btnH("retourner", "Cacher les cartes maintenant");
    if (g.phase === "choix") return btnH("reveler", "Montrer les mains sans attendre");
    if (g.phase === "revele") return btnH("suivante", g.rev < opts(S).nb ? "Manche suivante" : "Voir le gagnant", "gros");
    return btnH("rejouer", "Nouvelle partie", "gros");
  },

  actions: {
    retourner: S => { if (S.g.phase === "memo") retourner(S) },
    reveler: S => { if (S.g.phase === "choix") reveler(S) },
    suivante: S => { const g = S.g; if (g.phase !== "revele") return; if (g.rev >= opts(S).nb) g.phase = "fin"; else { g.rev++; manche(S) } },
    rejouer: S => { S.n++; S.rl = {}; JEUX.memoire.lancer(S) },
  },
  calcul: { force, compare, meilleure, nomMain },
};
// en réserve avant les 20 secondes
addEventListener("load", () => { for (let c = 0; c < 52; c++) if (dessin(c)) new Image().src = dessin(c) });
})();

(() => {
const PAIRES = {
  f: "Chat/Chien|Pizza/Burger|Plage/Piscine|Vélo/Trottinette|Foot/Rugby|Pomme/Poire|Lion/Tigre|Café/Thé|Avion/Hélicoptère|Train/Métro|Crayon/Stylo|Lit/Canapé|Baskets/Bottes|Fourchette/Cuillère|Glace/Yaourt|Banane/Mangue|Frites/Chips|Téléphone/Tablette|Neige/Pluie|Soleil/Lune|Guitare/Piano|Pompier/Policier|Requin/Dauphin|Noël/Anniversaire|Ketchup/Mayonnaise|Lunettes/Jumelles|Tennis/Ping-pong|Voiture/Moto|Gâteau/Tarte|Hamster/Lapin|Montagne/Volcan|Cinéma/Théâtre|Sushi/Ramen|Pâtes/Riz|Poule/Canard|Bus/Tram|Fraise/Cerise|Citron/Pamplemousse|Pastèque/Melon|Baguette/Brioche|Limonade/Jus d'orange|Carotte/Radis|Éléphant/Rhinocéros|Papillon/Libellule|Mouton/Chèvre|Baleine/Orque|Chameau/Lama|Fourmi/Coccinelle|Âne/Poney|Marteau/Tournevis|Échelle/Tabouret|Casquette/Bonnet|Rideau/Volet|Bague/Boucle d'oreille|Allumettes/Briquet|Cave/Grenier|Restaurant/Cantine|Pont/Tunnel|Lac/Rivière|Cirque/Fête foraine|Plombier/Électricien|Photographe/Peintre|Acteur/Chanteur|Skateboard/Roller|Badminton/Squash|Cache-cache/Chat perché|Fantôme/Démon",
  n: "Crêpe/Gaufre|Raclette/Fondue|Kebab/Tacos|Croissant/Pain au chocolat|Loup/Renard|Abeille/Guêpe|Girafe/Zèbre|Hôpital/Pharmacie|Gare/Aéroport|Camping/Hôtel|Boîte de nuit/Bar|Zoo/Ferme|Ski/Snowboard|Boxe/Judo|Échecs/Dames|Karaoké/Concert|Vampire/Zombie|Sorcier/Magicien|Dragon/Dinosaure|Robot/Extraterrestre|Princesse/Reine|Chevalier/Ninja|Sirène/Fée|Pirate/Viking|Dentiste/Coiffeur|Youtubeur/Présentateur télé|DJ/Chef d'orchestre|Pilote/Astronaute|Parapluie/Parasol|Bougie/Lampe torche|Micro-ondes/Four|Savon/Shampoing|Valise/Sac à dos|Netflix/YouTube|Halloween/Carnaval|Selfie/Photo de classe|Escalade/Parkour|Méduse/Pieuvre|Lasagnes/Hachis parmentier|Miel/Sirop d'érable|Crème brûlée/Mousse au chocolat|Moules/Huîtres|Noix de coco/Ananas|Moutarde/Wasabi|Écureuil/Hérisson|Aigle/Vautour|Paon/Cygne|Phoque/Loutre|Autruche/Dindon|Couette/Sac de couchage|Frigo/Glacière|Poubelle/Panier à linge|Réveil/Minuteur|Enveloppe/Colis|Stade/Salle de concert|Phare/Moulin|Grotte/Mine|Balcon/Toit|Île déserte/Jungle|Serveur/Caissier|Chauffeur de taxi/Conducteur de train|Guide touristique/Moniteur de ski|Journaliste/Écrivain|Tatoueur/Maquilleur|Éboueur/Déménageur|Opticien/Bijoutier|Judo/Escrime|Handball/Water-polo|Équitation/Moto-cross|Saut à l'élastique/Parachute|Tir à l'arc/Fléchettes|Kayak/Voile|Musculation/Gymnastique|Escape game/Chasse au trésor|Génie de la lampe/Bonne fée|Loup-garou/Yéti|Film d'horreur/Film de guerre|Géant/Ogre|Château hanté/Labyrinthe|Journal télévisé/Météo|Soucoupe volante/Fusée|Boss final/Méchant de film",
  c: "Amphi/Cinéma|Partiel/Oral|BU/Salle d'attente|Fiche de révision/Antisèche|Nuit blanche/Grasse matinée|Rattrapage/Redoublement|Coloc/Famille|Mariage/Enterrement|Rêve/Souvenir|Jalousie/Envie|Secret/Mensonge|Prison/Internat|Ascenseur/Escalator|Miroir/Fenêtre|Horloge/Calendrier|Podcast/Radio|Mème/Blague|Story/Vlog|Influenceur/Politicien|Avocat/Vendeur de voitures|Arbitre/Juge|Magicien/Escroc|Détective/Journaliste|Grève/Vacances|Exposé/Débat|Stage/Colo|Cimetière/Musée|Désert/Banquise|Métro/Tunnel|Ombre/Reflet|Écho/Perroquet|Tatouage/Cicatrice|Clé/Mot de passe|Boussole/GPS|Recette/Mode d'emploi|Vocal de 4 minutes/Podcast|Thermomètre/Balance|Péage/Douane|Psychologue/Voyante|Maître-nageur/Garde du corps|Tricot/Origami|Machine à remonter le temps/Téléporteur|Jeu télévisé/Concours de chant|Appel vidéo/Message vocal|Carte étudiante/Carte d'identité|Emploi du temps/Horaires de bus|Appart étudiant/Chambre d'hôtel|Diplôme/Médaille|Retard/Absence|Mémoire de master/Roman|Rentrée/Premier rendez-vous|Machine à café/Fontaine à eau|Licence/Permis de conduire|Erasmus/Voyage de classe|Travail de groupe/Match d'équipe|Réveil du lundi/Alarme incendie|Moustique la nuit/Voisin qui perce|Abonnement à la salle de sport/Résolution du Nouvel An|Meuble en kit/Puzzle de 1000 pièces|Slow gênant/Câlin trop long|Chien qui pète/Fromage oublié au frigo|Wi-Fi qui coupe/Ascenseur en panne|Chanter sous la douche/Parler dans son sommeil|Valise qui ferme pas/Jean trop petit|Cheveux du matin/Nid d'oiseau|Batterie à 1 %/Envie pressante|Tata qui pince les joues/Dentiste qui pose des questions|Douche froide/Baignade en Bretagne",
};
const NIV = Object.fromEntries(Object.entries(PAIRES).map(([k, s]) => [k, s.split("|").map(p => p.split("/"))]));
const ROLE = { b: ["un Civil", "bande", "Civil", "vert"], l: ["un Undercover", "louche", "Undercover", "rouge"], f: ["Mr White", "fantome", "Mr White", ""] };
const EXEMPLE = { f: ["Chat", "« moustaches »"], n: ["Crêpe", "« Chandeleur »"], c: ["Amphi", "« gradins »"] };

const opts = S => S.opts.undercover;
const P = (S, id) => S.g.p[id];
const vivants = S => S.g.ids.filter(id => P(S, id).vivant);
const actifs = S => vivants(S).filter(id => present(S, id));
const cibleOk = (S, qui, t) => t !== qui && !!P(S, t)?.vivant && (!S.g.cand || S.g.cand.includes(t));

function distribuer(S) {
  const g = S.g, niv = opts(S).niveau || "n", l = NIV[niv];
  let libres = l.map((_, i) => niv + i).filter(k => !g.deja.includes(k));
  if (!libres.length) { g.deja = g.deja.filter(k => k[0] !== niv); libres = l.map((_, i) => niv + i) }
  const k = libres[Math.floor(Math.random() * libres.length)];
  g.deja.push(k);
  let [a, b] = l[Number(k.slice(1))];
  if (Math.random() < 0.5) [a, b] = [b, a];
  g.paire = [enc(a), enc(b)];
  for (const id of g.ids) { const p = P(S, id); p.mot = p.role === "b" ? g.paire[0] : p.role === "l" ? g.paire[1] : "" }
  g.rev++;
  g.vus = {};
  g.phase = "devoile";
}

function tour(S) {
  const g = S.g;
  const o = melange(vivants(S));
  while (P(S, o[0])?.role === "f" && o.length > 1) o.push(o.shift());
  Object.assign(g, { phase: "tour", ordre: o, i: 0, dit: {} });
  sauterAbsents(S);
}

function sauterAbsents(S) {
  const g = S.g;
  while (g.i < g.ordre.length && !present(S, g.ordre[g.i])) g.i++;
  if (g.i >= g.ordre.length) debat(S);
}

function debat(S) { Object.assign(S.g, { phase: "debat", fin: Date.now() + opts(S).debat * 60000 }) }

function vote(S) {
  const g = S.g;
  g.k = (g.k || 0) + 1;
  Object.assign(g, { phase: "vote", votes: {}, cle: g.manche + "-" + g.k });
}

function depouiller(S) {
  const g = S.g, compte = {};
  for (const t of Object.values(g.votes)) compte[t] = (compte[t] || 0) + 1;
  if (!Object.keys(compte).length) return;
  g.compte = compte;
  const max = Math.max(...Object.values(compte));
  const top = Object.keys(compte).filter(k => compte[k] === max);
  if (top.length > 1) { g.phase = "egalite"; g.cand = top } else eliminer(S, top[0]);
}

function eliminer(S, id) {
  const g = S.g;
  if (!P(S, id)) return;
  P(S, id).vivant = false;
  g.dernier = id;
  g.cand = null;
  g.phase = P(S, id).role === "f" ? "fantome" : "resultat";
}

function gagnant(S) {
  const v = vivants(S), b = v.filter(id => P(S, id).role === "b").length;
  if (v.length === b) return "bande";
  if (b <= 1) return "louches";
  return null;
}

function suite(S) {
  const g = S.g, w = gagnant(S);
  if (w) { g.gagnant = w; g.phase = "fin"; return }
  g.manche++;
  g.k = 0;
  if (opts(S).nouveauMot) distribuer(S); else tour(S);
}

function carte(S, jid) {
  const p = P(S, jid), ouverte = ui.carte[jid];
  if (!ouverte) return `<button class="carte" data-a="carte" data-pour="${jid}"><span class="sur">Ton mot</span><span class="grand">Touche pour voir</span><span class="aide">Personne ne regarde ?</span></button>`;
  if (p.role === "f") return `<button class="carte ouverte" data-a="carte" data-pour="${jid}"><span class="sur">Tu n'as pas de mot</span><span class="mot">Mr White</span><span>Écoute les autres et bluffe. Touche pour cacher.</span></button>`;
  return `<button class="carte ouverte" data-a="carte" data-pour="${jid}"><span class="sur">Ton mot</span><span class="mot">${esc(dec(p.mot))}</span><span>Touche pour cacher.</span></button>`;
}

function miniCarte(S, jid) {
  const p = P(S, jid);
  if (!ui.carte[jid]) return `<button class="carte mini" data-a="carte" data-pour="${jid}"><span class="sur">Revoir mon mot</span></button>`;
  return `<button class="carte mini ouverte" data-a="carte" data-pour="${jid}"><span class="mot">${p.role === "f" ? "Mr White" : esc(dec(p.mot))}</span><span class="sur">cacher</span></button>`;
}

function listeDit(S, jid) {
  const g = S.g;
  return `<ul class="ordre">${g.ordre.map((id, i) => {
    const cl = [i < g.i || g.phase !== "tour" ? "fait" : "", g.phase === "tour" && i === g.i ? "now" : "", P(S, id).vivant ? "" : "mort", id === jid ? "moi" : ""].join(" ");
    const dit = g.dit[id];
    return `<li class="${cl}"><span class="num">${i + 1}</span><span class="nom">${nomDe(S, id)}</span>${dit ? `<span class="dit">« ${esc(dit)} »</span>` : g.phase === "tour" && i === g.i ? `<span class="tag">parle</span>` : ""}</li>`;
  }).join("")}</ul>`;
}

function morts(S) {
  const m = S.g.ids.filter(id => !P(S, id).vivant);
  return m.length ? `<div class="bloc"><p class="sur">Éliminés</p><ul class="score">${m.map(id => `<li><span class="nom">${nomDe(S, id)}</span><span class="tag ${ROLE[P(S, id).role][1]}">${ROLE[P(S, id).role][2]}</span></li>`).join("")}</ul></div>` : "";
}

function annonce(S) {
  const id = S.g.dernier, p = P(S, id);
  if (!p) return "";
  const [txt, cl] = ROLE[p.role];
  return `<div class="bloc annonce"><p class="sur">Éliminé par le vote</p><p class="grand">${nomDe(S, id)}</p><p>C'était <b class="${cl}">${txt}</b>.</p></div>`;
}

function fin(S) {
  const g = S.g;
  const t = { bande: ["Les Civils gagnent", "Tous les intrus sont démasqués.", "bande"], louches: ["Les Undercovers gagnent", "Il ne reste qu'un Civil.", "louche"], fantome: ["Mr White gagne", "Il a deviné le mot des Civils.", "fantome"] }[g.gagnant] || ["Fin", "", ""];
  return `<div class="bloc annonce"><p class="sur">Partie terminée</p><p class="grand ${t[2]}">${t[0]}</p><p class="aide">${t[1]}</p></div>
    <div class="mots"><div><span class="sur bande">Civils</span><b>${esc(dec(g.paire[0]))}</b></div><div><span class="sur louche">Undercovers</span><b>${esc(dec(g.paire[1]))}</b></div></div>
    <ul class="score">${g.ids.map(id => `<li><span class="nom">${nomDe(S, id)}</span><span class="tag ${ROLE[P(S, id).role][1]}">${ROLE[P(S, id).role][2]}</span></li>`).join("")}</ul>`;
}

JEUX.undercover = {
  id: "undercover", nom: "Undercover", titre: "Under<em>cover</em>", lettre: "U",
  couleur: { a: "#c58cff", af: "#61008a" },
  resume: "Mots secrets · 10-30 min", min: 3, max: 20,
  accroche: "Presque tout le monde a le même mot. Un ou deux ont un mot voisin, sans le savoir. Chacun dit un mot, on débat, on vote.",
  regles: `<p>Les Civils reçoivent le même mot. Les Undercovers reçoivent un mot voisin et ne savent pas qu'ils sont Undercovers. Mr White (si on l'active) n'a aucun mot.</p>
    <p>Chacun son tour, ton tel te dit quand c'est à toi : tu dis UN mot sur ton mot, sans le prononcer. Ensuite, débat : on accuse, on se défend. Puis chacun vote sur son tel.</p>
    <p>Les Civils gagnent quand tous les intrus sont sortis. Les Undercovers gagnent s'il ne reste qu'un Civil. Mr White éliminé gagne s'il devine le mot des Civils.</p>`,
  reglages: [
    { k: "niveau", nom: "Les mots", type: "choix", principal: true, def: "n", choix: [["f", "Facile", "Chat / Lion"], ["n", "Normal", "Crêpe / Gaufre"], ["c", "Coriace", "Amphi / Cinéma"]] },
    { k: "louches", nom: "Undercovers", aide: "mot voisin", type: "nombre", min: 1, max: S => Math.max(1, Math.floor((S.joueurs.length - 1) / 2)), def: 1 },
    { k: "debat", nom: "Temps de débat", aide: "après le tour de parole", type: "nombre", min: 1, max: 10, def: 3, affiche: v => v + " min" },
    { k: "fantome", nom: "Mr White", aide: "un joueur sans mot", type: "bascule", def: false, si: S => S.joueurs.length >= 4, sinon: "à partir de 4 joueurs" },
    { k: "nouveauMot", nom: "Nouveau mot à chaque manche", aide: "mêmes rôles, nouvelle paire", type: "bascule", def: false },
  ],

  forme: V.forme({
    phase: V.parmi("devoile", "tour", "debat", "vote", "egalite", "resultat", "fantome", "fin"), ids: V.ids, ordre: V.ids, i: V.nb,
    p: V.table(V.id, V.forme({ role: V.parmi("b", "l", "f"), vivant: V.oui, mot: V.cle })), paire: V.liste(V.cle), deja: V.liste(V.cle),
    manche: V.nb, k: V.nb, rev: V.nb, vus: V.comptes, dit: V.table(V.id, V.txt), fin: V.ou(V.nb), cle: V.ou(V.cle),
    votes: V.table(V.id, V.id), compte: V.ou(V.comptes), cand: V.ou(V.ids), dernier: V.ou(V.id), gagnant: V.ou(V.parmi("bande", "louches", "fantome")),
  }),

  lancer(S) {
    const o = opts(S), ids = S.joueurs.map(x => x.id);
    const f = o.fantome && ids.length >= 4 ? 1 : 0;
    const l = Math.max(1, Math.min(o.louches, Math.floor((ids.length - 1 - f) / 2)));
    const p = {};
    melange(ids).forEach((id, i) => p[id] = { role: i < l ? "l" : i < l + f ? "f" : "b", vivant: true });
    S.g = { ids, p, manche: 1, k: 0, rev: 0, deja: S.g?.deja || [], votes: {}, cand: null, dernier: null, gagnant: null, ordre: [], i: 0, dit: {} };
    distribuer(S);
  },

  recevoir(S, jid, cle, val) {
    const g = S.g;
    if (!g || !P(S, jid)) return false;
    if (g.phase === "devoile" && cle === K(S, "vu", g.rev) && !g.vus[jid]) { g.vus[jid] = 1; return true }
    if (g.phase === "tour" && cle === K(S, "dit", g.manche, g.i) && g.ordre[g.i] === jid) {
      g.dit[jid] = typeof val === "string" ? val.slice(0, 40) : "";
      g.i++;
      sauterAbsents(S);
      return true;
    }
    if (g.phase === "vote" && cle === K(S, "vote", g.cle) && P(S, jid).vivant && V.id(val) && cibleOk(S, jid, val) && g.votes[jid] !== val) { g.votes[jid] = val; return true }
    return false;
  },

  avance(S) {
    const g = S.g;
    if (g.phase === "devoile" && g.ids.filter(id => present(S, id)).every(id => g.vus[id])) { tour(S); return true }
    if (g.phase === "vote" && actifs(S).every(id => g.votes[id])) { depouiller(S); return true }
    return false;
  },

  tic(S) {
    if (S.g?.phase === "debat" && Date.now() >= S.g.fin) { vote(S); return true }
    return false;
  },

  besoin(S, jid) {
    const g = S.g, p = P(S, jid);
    if (!p) return "";
    if (g.phase === "devoile" && !g.vus[jid]) return "voir son mot";
    if (g.phase === "vote" && p.vivant && !g.votes[jid]) return "voter";
    if (g.phase === "tour" && g.ordre[g.i] === jid) return "son tour de parler";
    return "";
  },

  anim(S) {
    const g = S.g;
    if (!g || !["resultat", "fantome"].includes(g.phase)) return null;
    const p = P(S, g.dernier);
    const [, , nom, c] = ROLE[p.role];
    return { cle: K(S, g.manche, g.dernier, g.cle), c, html: `<p class="sur rv1">Éliminé</p><p class="rv-nom rv1">${nomDe(S, g.dernier)}</p><p class="rv-pre">était…</p><p class="rv-role">${nom}</p>` };
  },

  // Ce que la télé dévoile elle-même, et que les téléphones attendent.
  tele(S) {
    const g = S.g;
    return g?.phase === "egalite" ? K(S, g.manche, "x", g.cle) : ["resultat", "fantome"].includes(g?.phase) ? K(S, g.manche, g.dernier, g.cle) : null;
  },

  vue(S, jid, r) {
    const g = S.g, p = P(S, jid);
    if (!g) return "";
    if (!p) return `<div class="bloc"><p class="grand">Partie en cours</p><p class="aide">Tu joueras à la prochaine. En attendant, écoute et débats quand même !</p></div>`;
    let h = !p.vivant && g.phase !== "fin" ? `<div class="flash non">Tu es éliminé : tu peux encore débattre, mais plus voter.</div>` : "";
    const nVus = g.ids.filter(id => g.vus[id]).length;
    if (g.phase === "devoile") {
      h += `${g.manche > 1 ? `<p class="sur">Nouveau mot !</p>` : ""}${carte(S, jid)}`;
      h += g.vus[jid] || r[K(S, "vu", g.rev)] ? `<p class="aide centre">C'est noté. On attend les autres (${nVus}/${g.ids.length}).</p>` : btnR(jid, K(S, "vu", g.rev), "1", "J'ai vu mon mot", "gros");
    } else if (g.phase === "tour") {
      const qui = g.ordre[g.i];
      if (qui === jid) {
        const [m, e] = EXEMPLE[opts(S).niveau || "n"];
        h += `<div class="atoi"><p class="sur">C'est ton tour</p><p class="t">${nomDe(S, jid)}, dis UN mot sur ton mot</p><p>À voix haute. Exemple pour « ${m} » : ${e}. Pas trop précis, pas trop flou.</p></div>
          <input id="dit" placeholder="Ce que tu as dit (pour la liste)" maxlength="40" autocomplete="off" data-entree="dit-ok">
          <button class="gros" id="dit-ok" data-a="r" data-pour="${jid}" data-k="${esc(K(S, "dit", g.manche, g.i))}" data-champ="dit">J'ai parlé · au suivant</button>`;
      } else h += `<div class="atoi calme"><p class="sur">Manche ${esc(g.manche)} · tour de parole</p><p class="t">C'est à ${nomDe(S, qui)}</p><p class="aide">Écoute bien : qui ne parle pas de la même chose ?</p></div>`;
      h += listeDit(S, jid) + miniCarte(S, jid);
    } else if (g.phase === "debat") {
      h += `<div class="bloc"><p class="sur">Ce qui a été dit</p>${listeDit(S, jid)}</div>
        <div class="atoi"><p class="sur">Débat</p><p class="t">Qui ne parle pas de la même chose ?</p><p>Accusez, défendez-vous, argumentez. À zéro, on vote.</p></div>
        ${minuteur(g.fin)}${miniCarte(S, jid)}`;
    } else if (g.phase === "vote") {
      const fait = actifs(S).filter(id => g.votes[id]).length, tot = actifs(S).length;
      if (p.vivant) {
        const mon = r[K(S, "vote", g.cle)] || g.votes[jid];
        const c = vivants(S).filter(id => cibleOk(S, jid, id));
        h += `<div class="bloc"><h2>${g.cand ? "Revote entre les ex æquo" : "Qui sort ?"} <span class="tag">${fait}/${tot}</span></h2><p class="aide">${mon ? "Vote envoyé. Tu peux encore changer." : "Ton vote reste secret jusqu'au résultat."}</p>
          <div class="grille">${c.map(id => btnR(jid, K(S, "vote", g.cle), id, nomDe(S, id), "choix", id === mon)).join("")}</div></div>`;
      } else h += `<div class="bloc"><h2>Vote en cours <span class="tag">${fait}/${tot}</span></h2></div>`;
      h += `<div class="bloc"><p class="sur">Ce qui a été dit</p>${listeDit(S, jid)}</div>${miniCarte(S, jid)}`;
    } else if (g.phase === "egalite") {
      h += `<div class="bloc annonce"><p class="sur">Égalité</p><p class="grand">${g.cand.map(id => nomDe(S, id)).join(" · ")}</p><p class="aide">Encore un peu de débat ? L'hôte relance un vote entre eux ou tranche.</p></div>${miniCarte(S, jid)}`;
    } else if (g.phase === "resultat" || g.phase === "fantome") {
      h += annonce(S);
      if (g.phase === "fantome") h += `<div class="atoi"><p class="sur">Dernière chance</p><p class="t">${g.dernier === jid ? "À toi : dis à voix haute le mot des Civils" : "Mr White tente de deviner le mot des Civils"}</p></div>`;
      else h += `<p class="aide centre">${gagnant(S) ? "La partie est finie : l'hôte affiche le résultat." : "L'hôte lance la manche suivante."}</p>`;
      h += miniCarte(S, jid);
    } else if (g.phase === "fin") h += fin(S);
    if (g.phase !== "fin") h += morts(S);
    return h;
  },

  hote(S) {
    const g = S.g;
    if (g.phase === "devoile") {
      const att = g.ids.filter(id => !g.vus[id] && present(S, id));
      return `<p class="aide">Ça démarre tout seul quand tout le monde a vu son mot.${att.length ? ` On attend : ${att.map(id => nomDe(S, id)).join(", ")}.` : ""}</p>${btnH("commencer", "Commencer sans attendre")}`;
    }
    if (g.phase === "tour") return btnH("suivant", `${nomDe(S, g.ordre[g.i])} a parlé (ou est absent) · suivant`, joueurDe(S, g.ordre[g.i])?.local ? "gros" : "second");
    if (g.phase === "debat") return `<div class="grille">${btnH("plus", "+1 min")}${btnH("voter", "On vote", "gros")}</div>`;
    if (g.phase === "vote") return `${Object.keys(g.votes).length ? btnH("depouiller", "Dépouiller sans attendre") : ""}
      <details><summary>Trancher à main levée</summary><div class="grille">${vivants(S).filter(id => !g.cand || g.cand.includes(id)).map(id => btnH("trancher", "Sortir " + nomDe(S, id), "choix", id)).join("")}</div></details>`;
    if (g.phase === "egalite") return `${btnH("revoter", "Revoter entre eux", "gros")}<div class="grille">${g.cand.map(id => btnH("trancher", "Sortir " + nomDe(S, id), "choix", id)).join("")}</div>`;
    if (g.phase === "resultat") return btnH("suite", gagnant(S) ? "Voir qui gagne" : opts(S).nouveauMot ? "Manche suivante, nouveau mot" : "Manche suivante", "gros");
    if (g.phase === "fantome") return `<p class="aide">Il a trouvé le mot des Civils ?</p><div class="grille">${btnH("devine", "Trouvé, il gagne", "choix", "1")}${btnH("devine", "Raté", "choix", "0")}</div>`;
    if (g.phase === "fin") return btnH("rejouer", "Rejouer (nouveaux rôles)", "gros");
    return "";
  },

  actions: {
    commencer: S => { if (S.g.phase === "devoile") tour(S) },
    suivant: S => { if (S.g.phase === "tour") { S.g.i++; sauterAbsents(S) } },
    plus: S => { if (S.g.phase === "debat") S.g.fin = Math.max(S.g.fin, Date.now()) + 60000 },
    voter: S => { if (S.g.phase === "debat") vote(S) },
    depouiller: S => { if (S.g.phase === "vote") depouiller(S) },
    trancher: (S, id) => { if (["vote", "egalite"].includes(S.g.phase)) eliminer(S, id) },
    revoter: S => { if (S.g.phase === "egalite") { const c = S.g.cand; vote(S); S.g.cand = c } },
    suite: S => { if (S.g.phase === "resultat") suite(S) },
    devine: (S, ok) => { if (S.g.phase !== "fantome") return; if (ok === "1") { S.g.gagnant = "fantome"; S.g.phase = "fin" } else suite(S) },
    rejouer: S => { S.n++; S.rl = {}; JEUX.undercover.lancer(S) },
  },
};
})();

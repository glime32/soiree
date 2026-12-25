(() => {
const QUESTIONS = `finirait en garde à vue pour un truc débile
survivrait le moins longtemps dans un film d'horreur
deviendrait célèbre pour une raison absurde
rate le plus souvent son réveil
a l'historique de recherche le plus gênant
pleurerait devant un dessin animé
dépenserait tout son salaire en une journée
se ferait arnaquer par un faux héritier milliardaire
serait le pire colocataire
parle à ses plantes
finirait ermite dans une cabane au fond des bois
serait élu président par erreur
enverrait un message à la mauvaise personne
mange le plus pendant les révisions
se perdrait dans son propre quartier
serait le premier éliminé d'une émission de survie
a le plus de photos inutiles dans son téléphone
chanterait faux le plus fort au karaoké
se marierait à Las Vegas sur un coup de tête
adopterait douze chats
ferait le pire prof
survivrait le mieux à une invasion de zombies
gagnerait un concours de mangeurs de hot-dogs
deviendrait milliardaire
ferait le meilleur espion
est le plus mauvais perdant
raconte les pires blagues
s'endormira le premier ce soir
posterait une story gênante ce soir
regarde la même série en boucle
se ferait virer de son premier job
écrirait une autobiographie que personne ne lirait
tomberait amoureux d'une IA
répondrait au téléphone en plein cinéma
partirait vivre à l'autre bout du monde sur un coup de tête
garde encore ses dents de lait dans une boîte
ferait un excellent méchant de film
connaît par cœur les paroles des pires chansons
investirait dans un truc douteux au pire moment
dit « j'arrive » en étant encore sous la douche
met le plus de temps à choisir au resto
confondrait le sel et le sucre
survivrait seul sur une île déserte
deviendrait une star des réseaux pour une vidéo ratée
tricherait au Monopoly
parlerait à un pigeon pour se faire un ami
irait en cours en pyjama sans s'en rendre compte
serait le premier à paniquer dans un ascenseur bloqué
a le rire le plus contagieux
ferait le meilleur parent
oublierait quelqu'un sur une aire d'autoroute
se ferait recaler à l'entrée d'une soirée
mentirait le mieux à ses parents
rejoindrait une secte par politesse
gagnerait un débat sans rien savoir du sujet
pourrait vivre une semaine sans téléphone
deviendrait le chouchou du prof
appellerait sa mère pour un truc ridicule
ferait la meilleure reconversion en clown
aurait le plus de chances de croiser une célébrité`.split("\n");
const GAGES = `Imite le prof de ton choix pendant 15 secondes
Parle avec un accent jusqu'à la prochaine question
Fais un compliment sincère à chaque juré
Chante le refrain choisi par le jury
Raconte ton moment le plus gênant de la semaine
Fais 10 squats en comptant à voix haute
Garde les bras croisés jusqu'à la prochaine question
Fais un discours de remerciement comme aux César
Imite un animal choisi par le jury
Parle de toi à la troisième personne jusqu'à la prochaine question
Danse 10 secondes sans musique
Dis l'alphabet à l'envers jusqu'à la lettre P
Vends un objet de la pièce comme à la télé
Fais une déclaration d'amour à ton verre
Raconte ta journée façon reportage animalier`.split("\n");

const opts = S => S.opts.tribunal;
const votants = S => S.g.ids.filter(id => present(S, id));
const jures = S => votants(S).filter(id => id !== S.g.accuse);

function question(S) {
  const g = S.g;
  g.ids = S.joueurs.filter(x => x.la !== false).map(x => x.id);
  Object.assign(g, { phase: "vote", votes: {}, jury: {}, compte: null, accuse: null, sort: false, gage: null });
}

function plaidoirie(S) {
  const g = S.g, compte = {};
  for (const t of Object.values(g.votes)) compte[t] = (compte[t] || 0) + 1;
  if (!Object.keys(compte).length) return false;
  const max = Math.max(...Object.values(compte));
  const top = Object.keys(compte).filter(k => compte[k] === max);
  g.compte = compte;
  g.accuse = top[Math.floor(Math.random() * top.length)];
  g.sort = top.length > 1;
  g.accus[g.accuse] = (g.accus[g.accuse] || 0) + 1;
  g.phase = "plaide";
  g.fin = Date.now() + opts(S).plaide * 1000;
  return true;
}

function sentence(S) {
  const g = S.g, v = Object.values(g.jury);
  const c = v.filter(x => x === "c").length;
  g.coupable = c > v.length - c;
  g.score = [c, v.length - c];
  if (g.coupable) {
    g.casier[g.accuse] = (g.casier[g.accuse] || 0) + 1;
    if (opts(S).gages) g.gage = GAGES[Math.floor(Math.random() * GAGES.length)];
  }
  g.phase = "sentence";
}

function barres(S) {
  const g = S.g;
  const l = Object.entries(g.compte).sort((a, b) => b[1] - a[1]);
  const max = l[0][1];
  return `<div class="barres">${l.map(([id, n]) => `<div><span>${nomDe(S, id)}</span><i style="width:${n / max * 100}%"></i><span>${esc(n)}</span></div>`).join("")}</div>`;
}

function enTete(S) {
  const g = S.g;
  return `<div class="bloc"><p class="sur">Question ${esc(g.q + 1)}/${g.qs.length} · qui de nous…</p><p class="question">Qui de nous ${esc(QUESTIONS[g.qs[g.q]])} ?</p>${g.compte && g.phase !== "vote" ? barres(S) : ""}</div>`;
}

function classement(S) {
  const g = S.g;
  const ids = S.joueurs.map(x => x.id).filter(id => g.casier[id] || g.accus[id] || g.ids.includes(id));
  ids.sort((a, b) => (g.casier[b] || 0) - (g.casier[a] || 0) || (g.accus[b] || 0) - (g.accus[a] || 0));
  return `<ul class="score">${ids.map(id => `<li><span class="nom">${nomDe(S, id)}</span><span class="aide">${esc(g.accus[id] || 0)} fois accusé</span><b>${esc(g.casier[id] || 0)}</b></li>`).join("")}</ul>`;
}

JEUX.tribunal = {
  id: "tribunal", nom: "Le Tribunal", titre: "Le <em>Tribunal</em>", lettre: "T",
  couleur: { a: "#ffb02e", af: "#8a4b00" },
  resume: "Vote et débat · 5-20 min", min: 3, max: 20,
  accroche: "« Qui de nous… ? » Tout le monde vote en secret. Le plus désigné plaide sa cause, puis le jury le déclare coupable ou acquitté.",
  regles: `<p>L'appli pose une question « Qui de nous… ? ». Chacun vote en secret sur son tel (on peut voter pour soi).</p>
    <p>Le plus désigné devient l'accusé : il a 30 secondes pour plaider sa cause. Les autres peuvent l'interrompre, le contredire, sortir des preuves.</p>
    <p>Puis le jury vote : coupable ou acquitté. Coupable = un gage. À la fin, le casier judiciaire de la soirée.</p>`,
  reglages: [
    { k: "nb", nom: "Nombre de questions", aide: "≈ 1 min 30 par question", type: "nombre", principal: true, min: 3, max: 30, pas: 1, def: 8 },
    { k: "plaide", nom: "Temps de plaidoirie", type: "nombre", min: 15, max: 120, pas: 15, def: 30, affiche: v => v + " s" },
    { k: "gages", nom: "Gages pour les coupables", aide: "petits défis tirés au sort", type: "bascule", def: true },
  ],

  forme: V.forme({
    phase: V.parmi("vote", "plaide", "verdict", "sentence", "fin"), qs: V.liste(V.nb), q: V.nb, ids: V.ids, fin: V.ou(V.nb),
    votes: V.table(V.id, V.id), jury: V.table(V.id, V.parmi("c", "a")), casier: V.comptes, accus: V.comptes, compte: V.ou(V.comptes),
    accuse: V.ou(V.id), sort: V.oui, coupable: V.ou(V.oui), score: V.ou(V.liste(V.nb)), gage: V.ou(V.txt),
  }),

  lancer(S) {
    S.g = { qs: melange([...QUESTIONS.keys()]).slice(0, opts(S).nb), q: 0, casier: {}, accus: {}, ids: [] };
    question(S);
  },

  recevoir(S, jid, cle, val) {
    const g = S.g;
    if (!g || !g.ids.includes(jid)) return false;
    if (g.phase === "vote" && cle === K(S, "q", g.q) && g.ids.includes(val) && g.votes[jid] !== val) { g.votes[jid] = val; return true }
    if (g.phase === "verdict" && cle === K(S, "v", g.q) && jid !== g.accuse && (val === "c" || val === "a") && g.jury[jid] !== val) { g.jury[jid] = val; return true }
    return false;
  },

  avance(S) {
    const g = S.g;
    if (g.phase === "vote" && votants(S).every(id => g.votes[id])) return plaidoirie(S);
    if (g.phase === "verdict" && jures(S).length && jures(S).every(id => g.jury[id])) { sentence(S); return true }
    return false;
  },

  tic(S) {
    if (S.g?.phase === "plaide" && Date.now() >= S.g.fin) { S.g.phase = "verdict"; return true }
    return false;
  },

  besoin(S, jid) {
    const g = S.g;
    if (!g.ids.includes(jid)) return "";
    if (g.phase === "vote" && !g.votes[jid]) return "voter";
    if (g.phase === "verdict" && jid !== g.accuse && !g.jury[jid]) return "juger";
    return "";
  },

  anim(S) {
    const g = S.g;
    if (g?.phase !== "sentence") return null;
    return { cle: K(S, g.q, "s"), c: g.coupable ? "rouge" : "vert", html: `<p class="sur rv1">Le jury a tranché</p><p class="rv-nom rv1">${nomDe(S, g.accuse)}</p><p class="rv-pre">est déclaré…</p><p class="rv-role">${g.coupable ? "Coupable" : "Acquitté"}</p>` };
  },

  vue(S, jid, r) {
    const g = S.g;
    if (!g) return "";
    const dedans = g.ids.includes(jid);
    let h = enTete(S);
    if (g.phase === "vote") {
      const fait = votants(S).filter(id => g.votes[id]).length, tot = votants(S).length;
      if (!dedans) return h + `<p class="aide centre">Tu voteras à la prochaine question.</p>`;
      const mon = r[K(S, "q", g.q)] || g.votes[jid];
      h += `<div class="grille">${g.ids.map(id => btnR(jid, K(S, "q", g.q), id, nomDe(S, id) + (id === jid ? " (moi)" : ""), "choix", id === mon)).join("")}</div>
        <p class="aide centre">${mon ? "Vote envoyé, anonyme. Tu peux encore changer." : "Vote anonyme."} ${fait}/${tot} ont voté.</p>`;
    } else if (g.phase === "plaide") {
      const moi_ = g.accuse === jid;
      h += `<div class="atoi"><p class="sur">${g.sort ? "Égalité : le sort a désigné l'accusé" : "Accusé, levez-vous"}</p><p class="t">${moi_ ? "C'est toi ! Plaide ta cause" : nomDe(S, g.accuse) + " plaide sa cause"}</p><p>${moi_ ? "Convaincs le jury que c'est faux (ou assume avec panache)." : "Coupez-le, contredisez-le, sortez des preuves."}</p></div>
        ${minuteur(g.fin, "Plaidoirie")}`;
    } else if (g.phase === "verdict") {
      const fait = jures(S).filter(id => g.jury[id]).length, tot = jures(S).length;
      if (g.accuse === jid) h += `<div class="atoi calme"><p class="sur">Verdict</p><p class="t">Le jury délibère…</p><p class="aide">${fait}/${tot} jurés ont voté.</p></div>`;
      else if (!dedans) h += `<p class="aide centre">Le jury délibère (${fait}/${tot}).</p>`;
      else {
        const mon = r[K(S, "v", g.q)] || g.jury[jid];
        h += `<div class="atoi"><p class="sur">Tu es juré · ${fait}/${tot}</p><p class="t">${nomDe(S, g.accuse)} : coupable ou acquitté ?</p></div>
          <div class="grille">${btnR(jid, K(S, "v", g.q), "a", "Acquitté", "choix", mon === "a")}${btnR(jid, K(S, "v", g.q), "c", "Coupable", "choix", mon === "c")}</div>`;
      }
    } else if (g.phase === "sentence") {
      h += `<div class="bloc annonce"><p class="sur">${esc(g.score[0])} coupable · ${esc(g.score[1])} acquitté</p><p class="grand ${g.coupable ? "louche" : "bande"}">${nomDe(S, g.accuse)} ${g.coupable ? "est coupable" : "est acquitté"}</p>
        ${g.gage ? `<p class="sur" style="margin-top:8px">Son gage</p><p class="question" style="font-size:22px">${esc(g.gage)}</p>` : ""}</div>
        <p class="aide centre">${g.q + 1 < g.qs.length ? "L'hôte passe à la question suivante." : "Dernière question : l'hôte affiche le casier judiciaire."}</p>`;
    } else if (g.phase === "fin") {
      const top = Object.entries(g.casier).sort((a, b) => b[1] - a[1])[0];
      return `<div class="bloc annonce"><p class="sur">Fin du procès</p><p class="grand">${top ? `${nomDe(S, top[0])}, ennemi public n° 1` : "Personne n'a été condamné"}</p><p class="aide">Casier judiciaire de la soirée (condamnations)</p></div>${classement(S)}`;
    }
    return h;
  },

  hote(S) {
    const g = S.g;
    if (g.phase === "vote") return `<p class="aide">Le résultat s'affiche quand tout le monde a voté.</p>${Object.keys(g.votes).length ? btnH("plaide", "Voir le résultat sans attendre") : ""}`;
    if (g.phase === "plaide") return btnH("verdict", "Passer au verdict");
    if (g.phase === "verdict") return Object.keys(g.jury).length ? btnH("sentence", "Rendre le verdict sans attendre") : `<p class="aide">On attend le jury.</p>`;
    if (g.phase === "sentence") return btnH("suivante", g.q + 1 < g.qs.length ? "Question suivante" : "Voir le casier judiciaire", "gros");
    if (g.phase === "fin") return btnH("rejouer", "Nouveau procès", "gros");
    return "";
  },

  actions: {
    plaide: S => { if (S.g.phase === "vote") plaidoirie(S) },
    verdict: S => { if (S.g.phase === "plaide") S.g.phase = "verdict" },
    sentence: S => { if (S.g.phase === "verdict" && Object.keys(S.g.jury).length) sentence(S) },
    suivante: S => { const g = S.g; if (g.phase !== "sentence") return; g.q++; if (g.q >= g.qs.length) g.phase = "fin"; else question(S) },
    rejouer: S => { S.n++; S.rl = {}; JEUX.tribunal.lancer(S) },
  },
};
})();

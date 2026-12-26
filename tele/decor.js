// Habillage provisoire, tout simple : il sera remplacé par le style choisi. Une fonction par écran, appelée à chaque état.
const Decor = (() => {
  const ROLES = { b: "innocent", l: "Undercover", f: "Mr White" };
  const nom = (S, id) => nomDe(S, id);
  const vivants = S => S.g.ids.filter(id => S.g.p[id].vivant);
  const la = (S, id) => joueurDe(S, id)?.la !== false;
  const mettre = (titre, corps = "") => { $("titre").innerHTML = titre; $("corps").innerHTML = corps };
  const gens = (S, ids, note) => `<ul class="gens">${ids.map(id => `<li class="${la(S, id) ? "" : "parti"}"><b>${nom(S, id)}</b><span>${la(S, id) ? note(id) : "réseau…"}</span></li>`).join("")}</ul>`;
  const dits = (S, id) => S.g.dit[id] ? "« " + esc(S.g.dit[id]) + " »" : "";
  return {
    salon(S) {
      const l = S?.joueurs || [];
      mettre(l.length ? `${l.length} dans la soirée` : "Scannez pour entrer",
        `<div class="porte"><div class="qr">${Salle.qr(`https://${PAGE}/#${code}`)}</div><div><p class="code">${code}</p><p>${PAGE}</p><p class="aide">OK : suivre une soirée déjà lancée</p></div></div>
        ${l.length ? gens(S, l.map(x => x.id), id => id === S.hote ? "hôte" : "") : ""}`);
    },
    ailleurs() { mettre("Tout se passe sur vos téléphones", `<p class="code">${code}</p>`) },
    devoile(S) { mettre("Regardez votre mot en secret", gens(S, S.g.ids, id => S.g.vus[id] ? "prêt" : "…")) },
    tour(S) { mettre(`C'est à ${nom(S, S.g.ordre[S.g.i])} de parler`, gens(S, S.g.ordre, id => dits(S, id) || (S.g.ordre[S.g.i] === id ? "parle" : ""))) },
    debat(S) { mettre("Débat", `<p id="temps">${mmss(S.g.fin - hote.heure())}</p>${gens(S, S.g.ordre, id => dits(S, id))}`) },
    temps(ms) { const e = $("temps"), t = mmss(ms); if (e && e.textContent !== t) e.textContent = t },
    vote(S) { mettre(S.g.cand ? "Revote" : "Qui sort ?", gens(S, vivants(S), id => S.g.votes[id] ? "a voté" : "…")) },
    egalite(S) { mettre("Égalité", gens(S, S.g.cand, id => (S.g.compte?.[id] || 0) + " voix")) },
    reveler(S, fini) {
      const id = S.g.dernier;
      mettre(`${nom(S, id)} était…`);
      setTimeout(() => { if (enCours) { mettre(`${nom(S, id)} était ${ROLES[S.g.p[id].role]}`); setTimeout(fini, 1500) } }, 3000);
    },
    resultat(S) { const id = S.g.dernier; mettre(`${nom(S, id)} était ${ROLES[S.g.p[id].role]}`, gens(S, S.g.ids, x => S.g.p[x].vivant ? "" : ROLES[S.g.p[x].role])) },
    fantome(S) { mettre(`${nom(S, S.g.dernier)} était Mr White`, "<p>Dernière chance : il dit le mot des innocents à voix haute.</p>") },
    fin(S) {
      mettre({ bande: "Les innocents gagnent", louches: "Les Undercovers gagnent", fantome: "Mr White gagne" }[S.g.gagnant] || "Fin",
        `<p class="mots">${esc(dec(S.g.paire[0]))} <i>contre</i> ${esc(dec(S.g.paire[1]))}</p>${gens(S, S.g.ids, id => ROLES[S.g.p[id].role])}`);
    },
  };
})();
ouvrir();

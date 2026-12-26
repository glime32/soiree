// Une fausse partie pour l'écran de la télé : essai.etat({ … }) l'envoie comme si un téléphone l'avait fait.
const essai = (() => {
  const NOMS = ["Léa", "Tom", "Inès", "Karim", "Jade", "Hugo", "Maxence", "Zoé", "Anne-Charlotte", "Bilal", "Chloé", "Dimitri", "Éva", "Farid", "Gabin", "Hanaé", "Ismaël", "Julie", "Kévin", "Lucie"];
  const MOTS = ["sucre", "carrés", "fine", "Nutella", "retourner", "poêle", "la fête foraine", "goûter", "ça se mange chaud le dimanche matin", "beurre", "pâte", "sirop", "crème", "chantilly", "rouler", "œufs", "farine", "dessert", "marché", "doré"];
  // ?piege dans l'adresse : tout ce qu'un joueur peut écrire devient une balise.
  if (location.search === "?piege") for (const l of [NOMS, MOTS]) l.forEach((_, i) => { l[i] = `<img src=x onerror="perce=1">${i}` });
  const coder = s => [...btoa(unescape(encodeURIComponent(s)))].reverse().join("");
  const id = i => "j" + i;
  let t = 0, base = null;
  function debut(n, louche = 1, blanc = -1) {
    const role = i => i === louche ? "l" : i === blanc ? "f" : "b";
    base = {
      n: 1, jeu: "undercover", choix: "undercover", hote: id(0), regne: 0, opts: { undercover: {} },
      joueurs: NOMS.slice(0, n).map((nom, i) => ({ id: id(i), nom, la: true })),
      g: {
        phase: "devoile", ids: NOMS.slice(0, n).map((_, i) => id(i)), ordre: [], i: 0, paire: location.search ? [coder(MOTS[0]), coder(MOTS[1])] : [coder("Crêpe"), coder("Gaufre")], deja: [], manche: 1, k: 0, rev: 1, vus: {}, dit: {}, votes: {},
        p: Object.fromEntries(NOMS.slice(0, n).map((_, i) => [id(i), { role: role(i), vivant: true, mot: role(i) === "f" ? "" : coder(role(i) === "l" ? "Gaufre" : "Crêpe") }])),
      },
    };
    neuf = false; relie = true; montre = null; S = null;
  }
  function etat(g = {}, reste = {}) {
    Object.assign(base, reste, { code, t: Date.now() + t++ });
    Object.assign(base.g, g);
    recu("etat", JSON.stringify(base));
  }
  const dire = n => Object.fromEntries(Array.from({ length: n }, (_, i) => [id(i), MOTS[i]]));
  const votes = v => Object.fromEntries(Object.entries(v).map(([a, b]) => [id(a), id(b)]));
  function sortir(i, v, phase = "resultat") {
    base.g.p[id(i)].vivant = false;
    etat({ phase, dernier: id(i), votes: votes(v), cle: "1-" + t, cand: null });
  }
  const tuer = l => { for (const i of l) base.g.p[id(i)].vivant = false };
  return { debut, etat, dire, votes, sortir, tuer, id, tous: () => base.joueurs };
})();

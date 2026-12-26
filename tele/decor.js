// Le commissariat : les suspects alignés contre le mur, l'horloge à volets, les votes qui tombent, le tampon.
// Tout bouge par transform et opacity, sur des images faites d'avance (tele/dessin).
const Decor = (() => {
  const ROLES = { b: ["Innocent", "#63c78f", "triste"], l: ["Undercover", "#e8412f", "louche"], f: ["Mr White", "#f4f1e6", "louche"] };
  const REBOND = "cubic-bezier(.3,1.7,.5,1)", SORT = "cubic-bezier(.2,.8,.2,1)", ENTRE = "cubic-bezier(.6,0,.9,.4)";
  const va = (e, k, delai, duree, easing = "ease", fill = "none") => e.animate(k, { delay: delai * 1000, duration: duree * 1000, easing, fill });
  const elem = (html, classe, ou) => { const e = document.createElement("div"); e.className = classe; e.innerHTML = html; ou.append(e); return e };
  const ecrire = (e, t) => { if (e.textContent !== t) e.textContent = t };
  const vivants = S => S.g.ids.filter(id => S.g.p[id].vivant);
  const nom = (S, id) => joueurDe(S, id)?.nom ?? "?";
  const liste = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " ou " + l[l.length - 1];
  let suivi = 0;
  const plus = []; // ce qui est prévu pour plus tard, annulé quand l'écran change
  const tard = (s, f) => plus.push(setTimeout(f, s * 1000));

  const toile = document.createElement("canvas").getContext("2d");
  function tenir(e, texte, police, taille, largeur, mini) {
    ecrire(e, texte);
    toile.font = police.replace("%", taille);
    const t = Math.max(mini, Math.min(taille, Math.floor(taille * largeur / toile.measureText(texte).width))) + "px";
    if (e.style.fontSize !== t) e.style.fontSize = t;
  }

  // Chaque joueur garde son personnage toute la soirée.
  const persos = new Map();
  function perso(id) {
    if (!persos.has(id)) {
      const pris = new Set(persos.values());
      let n = 0;
      while (pris.has(n) && n < 19) n++;
      persos.set(id, n);
      garder(...["calme", "peur", "tete-calme", "tete-peur"].map(h => `${n}-${h}`));
    }
    return persos.get(id);
  }
  const image = n => `gens/${n}.webp`;
  const gardees = new Map();
  const file = [];
  function garder(...noms) { for (const n of noms) if (!gardees.has(n)) { gardees.set(n, null); file.push(n) } if (file.length) charger() }
  let occupe = false;
  async function charger() {
    if (occupe) return;
    occupe = true;
    while (file.length) {
      const n = file.shift(), i = new Image();
      i.src = image(n);
      await i.decode().catch(() => {});
      gardees.set(n, i);
      await new Promise(ok => setTimeout(ok, 150));
    }
    occupe = false;
  }
  // Pendant que le salon est vide, les huit premiers suspects se chargent sans gêner personne.
  for (let n = 0; n < 8; n++) garder(`${n}-calme`, `${n}-peur`, `${n}-tete-calme`, `${n}-tete-peur`);

  // La rangée. Au-delà de huit, deux rangs : le second se voit entre les têtes du premier.
  const places = new Map();
  const COCHE = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#63c78f"/><path d="M11 21l6 6 12-13" fill="none" stroke="#17130f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function ranger(ids, x0, large) {
    const n = ids.length, deux = n > 8, fond = deux ? Math.floor(n / 2) : 0, devant = n - fond;
    const pas = Math.min(deux ? 230 : 280, large / (devant + (deux ? .5 : 0))), l = Math.min(250, pas * .9), k = l / 250;
    return new Map(ids.map((id, i) => {
      const derriere = i < fond, r = derriere ? i : i - fond, nb = derriere ? fond : devant;
      const x = x0 + (large - pas * nb) / 2 + r * pas;
      const pied = 993 - (derriere ? 525 * k * .84 : 0) - [0, 16, 0, 20, -6, 10][i % 6] * k;
      return [id, { x, pas, l, k, y: pied - 525 * k, un: !deux, i }];
    }));
  }
  function aligner(S, ids, note, { fait = () => false, x0 = 60, large = 1800 } = {}) {
    const ou = ranger(ids, x0, large), gens = $("gens");
    for (const [id, p] of places) if (!ou.has(id)) { p.e.remove(); places.delete(id) }
    for (const [id, o] of ou) {
      let p = places.get(id);
      if (!p) {
        const n = perso(id), e = elem(`<div class="suspect"><img src="${image(n + "-calme")}"><img src="${image(n + "-peur")}"><div class="pancarte seul"><b></b><span></span>${COCHE}</div></div>`, "place neuf", gens);
        p = { e, corps: e.firstChild, nom: e.querySelector("b"), note: e.querySelector("span"), carton: e.querySelector(".pancarte") };
        p.corps.style.animationDelay = -(suivi++ * 1.7 % 5) + "s";
        places.set(id, p);
        e.style.transform = `translate(2000px,${o.y}px) scale(${o.k})`;
        e.offsetWidth;
        e.classList.remove("neuf");
      }
      Object.assign(p, o);
      const t = `translate(${o.x + (o.pas - o.l) / 2}px,${o.y}px) scale(${o.k})`;
      if (p.e.style.transform !== t) p.e.style.transform = t;
      const x = joueurDe(S, id);
      tenir(p.nom, x?.nom ?? "?", "800 %px Titre", 58, 214, 26);
      const texte = x?.la === false ? "réseau…" : note(id), avant = p.note.textContent;
      if (texte !== avant) {
        tenir(p.note, texte, "600 %px Corps", 36, 214, 25);
        p.carton.classList.toggle("seul", !texte);
        if (texte) va(p.carton, [{ transform: "scaleX(0)" }, { transform: "none" }], 0, .25, REBOND);
      }
      p.e.classList.toggle("parti", x?.la === false);
      p.e.classList.toggle("fait", !!fait(id));
    }
    sortis(S);
  }
  // Les joueurs sortis, en petit sur le sol, avec leur rôle. À plus de cinq, la couleur du rôle passe sous le nom ;
  // à plus de neuf, sous la tête : il n'y a plus la place d'écrire.
  function sortis(S) {
    const l = S?.jeu === "undercover" ? S.g.ids.filter(id => !S.g.p[id].vivant && !places.has(id)) : [], cles = l.join();
    if ($("sortis").dataset.cles === cles) return;
    $("sortis").dataset.cles = cles;
    $("sortis").innerHTML = l.map(id => {
      const [role, couleur] = ROLES[S.g.p[id].role], n = esc(nom(S, id)), tete = image(perso(id) + "-tete-calme"), fond = `style="background:${couleur};color:#17130f"`;
      return `<p>${l.length > 9 ? `<img src="${tete}" ${fond}>` : `<img src="${tete}">` + (l.length > 5 ? `<span ${fond}>${n}</span>` : `<span>${n}</span><b>${role}</b>`)}</p>`;
    }).join("");
  }
  const peur = (ids, oui) => { for (const id of ids) places.get(id)?.e.classList.toggle("peur", oui) };
  const calmer = () => { $("gens").classList.remove("tremble"); peur(places.keys(), false) };

  // Une lampe par suspect. Sur deux rangs, une seule nuit, et ceux qu'on éclaire passent devant.
  let ombres = [];
  function eclairer(lus, force = .5) {
    const l = [...places.values()].sort((a, b) => a.i - b.i), un = l[0]?.un;
    const cles = un ? l.map(p => p.x + ":" + p.pas).join() : "nuit";
    if ($("ombres").dataset.cles !== cles) {
      $("ombres").dataset.cles = cles;
      $("ombres").innerHTML = "";
      ombres = (un ? l : [null]).map((p, i) => {
        const e = elem("", "ombre", $("ombres")), g = p && i ? Math.round(p.x) : 0, d = p && i < l.length - 1 ? Math.round(p.x + p.pas) : 1920;
        e.style.cssText = `left:${g}px;width:${d - g}px`;
        return e;
      });
    }
    let i = 0;
    for (const [id, p] of [...places].sort((a, b) => a[1].i - b[1].i)) {
      const la = !lus || lus.includes(id);
      p.e.style.zIndex = un || !lus ? "" : la ? 6 : "";
      if (un) ombres[i++].style.opacity = la ? 0 : force;
    }
    if (!un && ombres[0]) ombres[0].style.opacity = lus ? force : 0;
    $("entete").classList.toggle("plaque", !!lus);  }

  // L'horloge
  const cases = ["dizaines", "minutes", "dix", "secondes"].map(n => {
    const c = $(n);
    c.innerHTML = '<div class="volet">0</div><div class="volet bas"><span>0</span></div><div class="volet tombe">0</div><div class="volet bas tombe"><span>0</span></div>';
    const [h, b, h2, b2] = c.children;
    return { c, h, b: b.firstChild, h2, b2, t2: b2.firstChild, v: "0" };
  });
  function chiffre(k, v, net) {
    if (k.v === v) return;
    const avant = k.v;
    k.v = v;
    k.h.textContent = v;
    if (net) { k.b.textContent = v; return }
    k.h2.textContent = avant;
    k.t2.textContent = v;
    va(k.h2, [{ transform: "perspective(900px) rotateX(0)", opacity: 1 }, { transform: "perspective(900px) rotateX(-90deg)", opacity: 1 }], 0, .13, "ease-in");
    va(k.b2, [{ transform: "perspective(900px) rotateX(90deg)", opacity: 1 }, { transform: "none", opacity: 1 }], .13, .13, "ease-out").onfinish = () => { k.b.textContent = k.v };
  }
  let seconde = -1;
  function regler(s, net) {
    const t = [Math.floor(s / 600), Math.floor(s / 60) % 10, Math.floor(s % 60 / 10), s % 10];
    cases[0].c.hidden = !t[0];
    cases.forEach((k, i) => chiffre(k, String(t[i]), net));
  }
  const neon = (o, d) => { Sons.neon(); va($("penombre"), [{ opacity: 0 }, { opacity: o }, { opacity: o }, { opacity: 0 }], 0, d, "linear") };
  const FIN = { 10: [[0, .2, .1]], 8: [[0, .25, .1]], 6: [[0, .3, .14]], 5: [[.1, .35, .2]], 4: [[0, .3, .18], [.5, .4, .2]], 3: [[.1, .5, .26], [.6, .3, .2]], 2: [[.05, .6, .3], [.5, .4, .22]], 1: [[0, .55, .2], [.35, .6, .3], [.75, .5, .2]] };

  function titre(t, s = "") {
    const e = $("titre");
    if (e.textContent !== t) {
      tenir(e, t, "800 %px Titre", 130, document.body.dataset.ecran === "salon" ? 1240 : 1780, 60);
      $("panneau").style.visibility = t ? "" : "hidden";
      if (t) va($("panneau"), [{ transform: "translateY(-300px)" }, { transform: "none" }], 0, .5, SORT);
    }
    ecrire($("sous"), s);
  }

  // Les votes tombent un par un ; celui qui décide tombe en dernier.
  function ordre(S, elu) {
    const v = Object.entries(S.g.votes).filter(([a, b]) => places.has(a) && places.has(b)), pour = v.filter(x => x[1] === elu), autres = v.filter(x => x[1] !== elu);
    return [...pour.map((x, i) => [(i + 1) / pour.length, x]), ...autres.map((x, i) => [(i + .5) / autres.length, x])].sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }
  function voter(S, elu) {
    const l = ordre(S, elu), total = {}, vus = {}, pas = Math.min(.72, 8 / l.length);
    for (const [, vers] of l) total[vers] = (total[vers] || 0) + 1;
    $("pions").innerHTML = "";
    l.forEach(([de, vers], i) => {
      const c = places.get(vers), a = places.get(de), rang = vus[vers] = (vus[vers] || 0) + 1, k = Math.max(.62, Math.min(1, c.k * 1.1));
      const bas = c.y - 68 * c.k - 128 * k, ecart = Math.min(128 * k, (bas - 4) / Math.max(1, total[vers] - 1));
      const x = c.x + c.pas / 2 - 59 * k, y = bas - (rang - 1) * ecart, t = .3 + i * pas + (i && i === l.length - 1 ? .5 : 0);
      const p = elem(`<img src="${image(perso(de) + "-tete-calme")}">`, "pion", $("pions"));
      const la = `translate(${x}px,${y}px) scale(${k})`;
      p.style.transform = `translate(${x}px,-200px) scale(${k})`;
      va(p, [{ transform: p.style.transform }, { transform: la }], t, .3, "cubic-bezier(.5,0,1,.7)", "forwards");
      va(a.corps, [{ transform: "none" }, { transform: "translateY(-26px)" }, { transform: "none" }], Math.max(0, t - .1), .35, "ease-out");
      va(c.corps, [{ transform: "scale(1.07,.9)" }, { transform: "scale(.97,1.03)" }, { transform: "none" }], t + .3, .4, "ease-out");
      tard(t + .3, () => { c.e.classList.add("peur"); Sons.vote(i) });
      if (rang === 2 && y < 200) tard(t, () => titre(""));
    });
    return l.length ? .3 + (l.length - 1) * pas + (l.length > 1 ? .5 : 0) + .9 : 0;
  }

  function preparer(S, id) {
    const n = perso(id), [mot, fond, humeur] = ROLES[S.g.p[id].role], qui = nom(S, id), innocent = S.g.p[id].role === "b";
    garder(`${n}-grand-peur`, `${n}-grand-${humeur}`);
    for (const x of S.g.ids) garder(`${perso(x)}-rire`, `${perso(x)}-triste`);
    $("c-qui").src = image(`${n}-grand-peur`);
    $("v-qui").src = image(`${n}-grand-${humeur}`);
    tenir($("c-nom"), qui, "800 %px Titre", 210, 1090, 70);
    tenir($("v-phrase"), qui + " était", "800 %px Titre", 150, 1150, 60);
    $("verdict").style.background = fond;
    ecrire($("tampon"), mot);
    $("tampon").style.left = (S.g.p[id].role === "l" ? 592 : 660) + "px";
    $("lunettes").hidden = S.g.p[id].role !== "l";
    ecrire($("v-suite"), "");
    const autres = innocent ? vivants(S) : [], e = Math.min(215, 970 / Math.max(1, autres.length - 1));
    $("v-tetes").innerHTML = autres.map((x, i) => `<img src="${image(perso(x) + "-tete-peur")}" style="left:${i * e}px">`).join("");
  }
  const montrer = (id, oui) => $(id).classList.toggle("la", oui);

  function vider(finit) {
    for (const t of plus.splice(0)) clearTimeout(t);
    $("pions").innerHTML = "";
    for (const p of finit ? ["cellule"] : ["cellule", "verdict", "bilan"]) montrer(p, false);
    $("horloge").classList.remove("la");
    $("affiche").hidden = $("boutons").hidden = true;
    seconde = -1;
    calmer();
    $("ombres").dataset.cles = "";
    eclairer(null);
  }

  const dits = S => id => S.g.dit[id] || "";
  let avant = "";
  const ecrans = {
    salon(S) {
      const l = S?.joueurs || [];
      $("affiche").hidden = $("boutons").hidden = false;
      if ($("affiche").dataset.code !== code) {
        $("affiche").dataset.code = code;
        $("affiche").innerHTML = `<p>Scanne pour entrer</p><div class="qr">${Salle.qr(`https://${PAGE}/#${code}`)}</div><p class="code">${code}</p><p>${PAGE.replace("/", "/<br>")}</p>`;
      }
      const tient = S && joueurDe(S, S.hote);
      titre("Undercover", !l.length ? "Wi-Fi ou 4G, rien à installer" : `${l.length} suspect${l.length > 1 ? "s" : ""}${tient ? ` · ${tient.nom} lance la partie` : ""}`);
      aligner(S, l.map(x => x.id), () => "", { x0: 600, large: 1260 });
    },
    ailleurs(S) { titre("Tout se passe sur vos téléphones"); aligner(S, S.joueurs.map(x => x.id), () => "") },
    devoile(S) {
      const g = S.g, n = g.ids.filter(id => g.vus[id]).length;
      titre(g.manche > 1 ? "Nouveau mot !" : "Regarde ton mot", `En secret, sur ton téléphone · ${n} sur ${g.ids.length}`);
      aligner(S, vivants(S), () => "", { fait: id => g.vus[id] });
    },
    tour(S) {
      const g = S.g, q = g.ordre[g.i];
      titre(`À ${nom(S, q)}`, "Un seul mot, à voix haute");
      aligner(S, vivants(S), dits(S));
      eclairer([q]);
    },
    debat(S) {
      titre("");
      aligner(S, vivants(S), dits(S));
      if (avant !== "debat") { regler(Math.ceil(Math.max(0, S.g.fin - hote.heure()) / 1000), true); tard(2, () => { for (const id of vivants(S)) garder(`${perso(id)}-grand-peur`) }) }
      $("horloge").classList.add("la");
    },
    vote(S) {
      const g = S.g;
      if (avant === "debat") { va($("penombre"), [0, 1, 1, 0].map(opacity => ({ opacity })), 0, .45, "steps(6)"); va($("horloge"), [{ transform: "translate(-50%,0)" }, { transform: "translate(-50%,-340px)" }], .4, .4, ENTRE, "backwards"); Sons.zero() }
      aligner(S, vivants(S), dits(S), { fait: id => g.votes[id] });
      titre("Qui sort ?", g.cand ? `Égalité : ${liste(g.cand.map(id => nom(S, id)))}` : "");
      eclairer(g.cand || null);
    },
    egalite(S) { aligner(S, vivants(S), dits(S)); titre("Égalité"); eclairer(S.g.cand); peur(S.g.cand, true) },
    resultat(S) { aligner(S, vivants(S), dits(S)); if (!$("verdict").classList.contains("la")) preparer(S, S.g.dernier); montrer("verdict", true) },
    fantome(S) { ecrans.resultat(S); ecrire($("v-suite"), "Dernière chance : dis le mot des innocents à voix haute") },
    fin(S) {
      if (avant === "fin") return;
      const g = S.g, bon = { bande: "b", louches: "l", fantome: "f" }[g.gagnant];
      ecrire($("b-titre"), { b: "Les innocents gagnent", l: "Les Undercovers gagnent", f: "Mr White gagne" }[bon] || "Fin");
      $("bilan").style.background = ROLES[bon]?.[1] || "#dfe3d2";
      ecrire($("b-bon"), dec(g.paire[0]));
      ecrire($("b-autre"), dec(g.paire[1]));
      const ou = ranger(g.ids, 60, 1800);
      $("b-gens").innerHTML = "";
      for (const id of g.ids) {
        const o = ou.get(id), role = g.p[id].role, gagne = role === bon;
        const e = elem(`<div class="suspect"><img src="${image(perso(id) + (gagne ? "-rire" : "-triste"))}"><div class="pancarte"><b></b><span></span></div></div>`, "place", $("b-gens"));
        e.style.transform = `translate(${o.x + (o.pas - o.l) / 2}px,${o.y}px) scale(${o.k})`;
        tenir(e.querySelector("b"), nom(S, id), "800 %px Titre", 58, 214, 26);
        tenir(e.querySelector("span"), ROLES[role][0], "600 %px Corps", 36, 214, 25);
        if (gagne) for (let i = 0; i < 6; i++) va(e.firstChild, [{ transform: "none" }, { transform: "translateY(-46px)" }, { transform: "none" }], .6 + i * .62 + o.i * .07, .5, "ease-out");
      }
      // Le temps de se dessiner hors de l'écran ; le tampon reste affiché en attendant.
      tard(.3, () => { montrer("bilan", true); montrer("verdict", false); Sons.fin(bon) });
    },
  };

  // La révélation, aux mêmes instants que le film : votes, lampes, « Tom était… », noir, tampon.
  function reveler(S, fini) {
    const g = S.g, egal = g.phase === "egalite", id = egal ? g.cand[0] : g.dernier;
    const presents = egal ? vivants(S) : g.ids.filter(x => x === id || g.p[x].vivant);
    if (avant !== "vote" && avant !== "egalite") vider();
    aligner(S, presents, dits(S));
    peur(places.keys(), false);
    titre("Qui sort ?");
    let t = avant === "egalite" ? 0 : voter(S, id);
    if (egal) return tard(t, fini);
    preparer(S, id);
    const l = [...places].filter(([x]) => x !== id).map(x => x[1]), moi = places.get(id);
    tard(t, () => titre(""));
    if (moi.un) {
      l.sort((a, b) => Math.abs(b.i - moi.i) - Math.abs(a.i - moi.i));
      eclairer(null);
      l.forEach((p, k) => { const d = t + k * .26, o = ombres[p.i]; va(o, [0, .5, .25, .9].map(opacity => ({ opacity })), d, .14, "steps(3)", "forwards"); tard(d, () => Sons.lampe(k)) });
      t += l.length * .26;
    } else {
      [.45, .7, .92].forEach((f, k) => tard(t + k * .4, () => { eclairer([id], f); Sons.lampe(k) }));
      t += 1.2;
    }
    peur([id], true);
    tard(t + .3, () => celluler(S, id, fini));
  }
  function celluler(S, id, fini) {
    const role = S.g.p[id].role;
    montrer("cellule", true);
    Sons.suspense();
    va($("c-grand"), [{ transform: "scale(.62)" }, { transform: "none" }], 0, .8, SORT);
    va($("c-phrase"), [{ opacity: 0, transform: "translateX(60px)" }, { opacity: 1, transform: "none" }], .4, .4, SORT, "backwards");
    $("c-grand").animate([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], { delay: 1100, duration: 170, iterations: 10 });
    va($("c-noir"), [0, .8, .1, .9, 0, 0, .95, .2, 1, 1, 1].map(opacity => ({ opacity })), 1.9, 1.1, "steps(24)");
    va($("tampon"), [{ transform: "rotate(-5deg) scale(3)", opacity: 0 }, { transform: "rotate(-5deg) scale(.94)", opacity: 1, offset: .7 }, { transform: "rotate(-5deg)", opacity: 1 }], 3.25, .32, "ease-in", "backwards");
    if (role === "l") va($("lunettes"), [{ transform: "translateY(-1100px) rotate(-24deg)" }, { transform: "none" }], 3.75, .5, "cubic-bezier(.4,0,.6,1.25)", "backwards");
    [...$("v-tetes").children].forEach((e, i) => va(e, [{ transform: "translateY(300px)" }, { transform: "none" }], 3.7 + i * .07, .4, REBOND, "backwards"));
    tard(3, () => montrer("verdict", true));
    tard(3.5, () => {
      Sons.tampon(role);
      va($("v-tout"), [[0, 0], [-16, 10], [12, -8], [-7, 4], [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), 0, .32, "linear");
      fini();
    });
  }

  const API = {
    temps(ms) {
      const s = Math.ceil(ms / 1000);
      if (s === seconde) return;
      if (seconde >= 0) { regler(s); if (s <= 10) Sons.seconde(s) }
      seconde = s;
      for (const [d, o, l] of FIN[s] || []) tard(d, () => neon(o, l));
      const affole = s <= 3;
      if (affole !== $("gens").classList.contains("tremble")) { $("gens").classList.toggle("tremble", affole); peur(places.keys(), affole) }
    },
    reveler(S, fini) { reveler(S, fini); avant = "revele" },
    persos,
  };
  for (const [n, f] of Object.entries(ecrans)) API[n] = S => {
    const reste = avant === n || (n === "vote" && avant === "debat") || (avant === "revele" && ["resultat", "fantome", "egalite"].includes(n));
    if (!reste) vider(n === "fin");
    if (n === "vote" && avant === "debat") { $("horloge").classList.remove("la"); calmer() }
    f(S);
    avant = n;
  };
  return API;
})();

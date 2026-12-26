// Les bruits de la télé, fabriqués une fois au démarrage : les jouer ne coûte plus rien. Trois ambiances à choisir.
const Sons = (() => {
  let c, t0; // le contexte où l'on fabrique
  const env = (g, t, v, a, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d) };
  function note(t, f, d, v, { type = "sine", vers = f, a = .003, bas = 0, sweep = 0 } = {}) {
    const o = c.createOscillator(), g = c.createGain();
    t += t0;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (vers !== f) o.frequency.exponentialRampToValueAtTime(vers, t + a + d);
    env(g, t, v, a, d);
    if (bas) {
      const l = c.createBiquadFilter();
      l.type = "lowpass"; l.Q.value = sweep ? 4 : .7;
      l.frequency.setValueAtTime(bas, t);
      if (sweep) { l.frequency.linearRampToValueAtTime(sweep, t + d * .4); l.frequency.linearRampToValueAtTime(bas, t + d) }
      o.connect(l).connect(g);
    } else o.connect(g);
    g.connect(c.destination);
    o.start(t); o.stop(t + a + d + .02);
  }
  let blanc;
  function souffle(t, d, v, type, f, { q = .8, a = .001 } = {}) {
    if (!blanc || blanc.sampleRate !== c.sampleRate) { blanc = c.createBuffer(1, c.sampleRate, c.sampleRate); const x = blanc.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1 }
    const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain();
    t += t0;
    s.buffer = blanc; s.loop = true;
    l.type = type; l.frequency.value = f; l.Q.value = q;
    env(g, t, v, a, d);
    s.connect(l).connect(g).connect(c.destination);
    s.start(t, Math.random()); s.stop(t + a + d + .02);
  }
  const toc = (t, v, f = 220) => { note(t, f, .09, v, { vers: f * .6 }); souffle(t, .02, v * .6, "bandpass", 1100) };
  const choc = (t, v) => { note(t, 115, .5, v, { vers: 34 }); souffle(t, .13, v * .7, "lowpass", 700); souffle(t, .03, v * .5, "highpass", 3000) };
  const cuivres = (t, l, d, v, o = {}) => { for (const f of l) for (const e of [-3, 3]) note(t, f * 2 ** (e / 1200), d, v / l.length, { type: "sawtooth", a: .02, bas: 900, ...o }) };
  const lames = (t, f, v, d = .9) => { note(t, f, d, v); note(t, f * 4, d * .25, v * .25) };
  const basse = (t, f, v) => { note(t, f, .42, v, { type: "triangle", bas: 700 }); souffle(t, .012, v * .25, "bandpass", 1600) };
  const LIGNE = [82.4, 98, 110, 116.5, 123.5, 110, 98, 92.5, 87.3, 82.4];

  // nom : [durée, recette]
  const AMBIANCES = {
    commissariat: {
      seconde: [.2, () => { souffle(0, .025, .5, "bandpass", 2600); souffle(.03, .03, .35, "bandpass", 1400); note(0, 190, .05, .35, { vers: 120 }) }],
      neon: [.25, () => { for (const t of [0, .07, .12]) note(t, 120, .05, .16, { type: "sawtooth", bas: 3200 }) }],
      zero: [.9, () => { note(0, 100, .7, .3, { type: "sawtooth", vers: 28, bas: 600 }); note(0, 72, .4, .8, { vers: 40 }) }],
      vote: [.2, () => toc(0, .85)],
      lampe: [.6, () => { for (const [t, v] of [[0, .9], [.09, .28], [.2, .12]]) { souffle(t, .035, v * .8, "bandpass", 1300); note(t, 95, .16, v, { vers: 50 }) } }],
      suspense: [3.2, () => { for (let i = 0; i < 4; i++) for (const d of [0, .24]) note(.25 + i * .75 + d, 62, .15, d ? .5 : .75, { vers: 40 }); note(0, 55, .3, .22, { type: "sawtooth", a: 2.7, bas: 240 }) }],
      l: [1.6, () => { choc(0, 1); cuivres(.28, [110, 116.5, 164.8], 1, .5) }],
      b: [2, () => { choc(0, 1); [330, 294, 247].forEach((f, i) => note(.45 + i * .38, f, i === 2 ? .7 : .34, .28, { type: "triangle", a: .02 })) }],
      f: [1.6, () => { choc(0, 1); [1320, 1760, 2093].forEach((f, i) => lames(.35 + i * .13, f, .22)) }],
      gagne: [1.8, () => { cuivres(0, [196, 247, 294], .16, .5); cuivres(.2, [196, 247, 294], .16, .5); cuivres(.4, [262, 330, 392], 1.1, .6) }],
      perd: [1.8, () => { cuivres(0, [147, 175], .3, .5); cuivres(.36, [139, 165], .3, .5); cuivres(.72, [110, 131, 165], 1, .6) }],
    },
    polar: {
      ...Object.fromEntries(LIGNE.map((f, i) => ["seconde" + (10 - i), [.9, () => { basse(0, f, .85); souffle(.5, .05, .1, "highpass", 6000); if (i > 6) souffle(.75, .04, .09, "highpass", 6000) }]])),
      zero: [1.6, () => { basse(0, 41.2, 1); souffle(0, 1.3, .28, "highpass", 4500) }],
      ...Object.fromEntries([392, 466, 523, 587, 698, 784, 932, 1047].map((f, i) => ["vote" + i, [1, () => { lames(0, f, .45); souffle(0, .02, .12, "highpass", 3000) }]])),
      ...Object.fromEntries([196, 185, 175, 165, 156, 147, 139, 131].map((f, i) => ["lampe" + i, [.8, () => { note(0, f, .6, .4, { type: "triangle", bas: 900 }); note(0, f / 2, .7, .5) }]])),
      suspense: [3.05, () => { for (let t = 0; t < 3; t += .036) souffle(t, .05, .25 + 1.9 * (t / 3) ** 2, "bandpass", 1900, { q: .5 }) }],
      l: [2, () => { choc(0, .9); cuivres(.02, [131, 156, 185, 233], 1.5, .8, { bas: 1300 }) }],
      b: [2.4, () => { choc(0, .8); [311, 294, 277].forEach((f, i) => cuivres(.4 + i * .42, [f], i === 2 ? .9 : .36, .42, { bas: 500, sweep: 1900 })) }],
      f: [2, () => { choc(0, .8); [523, 622, 740, 880, 1047].forEach((f, i) => lames(.35 + i * .1, f, .3)) }],
      gagne: [2.2, () => { [262, 330, 392, 440, 587].forEach((f, i) => lames(i * .11, f, .3)); cuivres(.6, [262, 330, 440, 587], 1.3, .6, { bas: 1300 }); basse(.6, 65.4, .8) }],
      perd: [2.2, () => { [262, 311, 370, 440].forEach((f, i) => lames(i * .14, f, .3)); cuivres(.6, [131, 156, 185, 220], 1.3, .7); basse(.6, 55, .8) }],
    },
    discret: {
      ...Object.fromEntries([5, 4, 3, 2, 1].map(s => ["seconde" + s, [.15, () => toc(0, .4, 520)]])),
      zero: [1.4, () => { lames(0, 196, .4, 1.2) }],
      vote: [.2, () => toc(0, .5)],
      l: [.8, () => choc(0, .9)], b: [.8, () => choc(0, .9)], f: [.8, () => choc(0, .9)],
    },
  };

  let sortie = null, faits = {};
  async function charger(nom) {
    faits = {};
    for (const [n, [d, recette]] of Object.entries(AMBIANCES[nom] || {})) {
      c = new OfflineAudioContext(1, Math.ceil(d * 44100), 44100);
      t0 = 0;
      recette();
      faits[n] = await c.startRendering();
      await new Promise(ok => setTimeout(ok, 20));
    }
  }
  function jouer(n, v = 1) {
    if (!faits[n]) return;
    sortie ??= new AudioContext({ latencyHint: "interactive" });
    if (sortie.state === "suspended") sortie.resume();
    const s = sortie.createBufferSource(), g = sortie.createGain();
    s.buffer = faits[n];
    g.gain.value = v * .7;
    s.connect(g).connect(sortie.destination);
    s.start();
  }
  const rang = (n, i) => jouer(faits[n] ? n : n + Math.min(i, 7));
  return {
    charger, AMBIANCES, get faits() { return faits },
    seconde: s => jouer(faits.seconde ? "seconde" : "seconde" + s),
    neon: () => jouer("neon"), zero: () => jouer("zero"), vote: i => rang("vote", i), lampe: i => rang("lampe", i),
    suspense: () => jouer("suspense"), tampon: role => jouer(role), fin: bon => jouer(bon === "b" ? "gagne" : "perd"),
  };
})();

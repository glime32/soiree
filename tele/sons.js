// Les bruits du commissariat, fabriqués une fois au démarrage : les jouer ne coûte presque plus rien.
const Sons = (() => {
  let c; // le contexte où l'on fabrique
  const env = (g, t, v, a, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d) };
  function note(t, f, d, v, { type = "sine", vers = f, a = .003, bas = 0 } = {}) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (vers !== f) o.frequency.exponentialRampToValueAtTime(vers, t + a + d);
    env(g, t, v, a, d);
    if (bas) {
      const l = c.createBiquadFilter();
      l.type = "lowpass"; l.Q.value = .7; l.frequency.value = bas;
      o.connect(l).connect(g);
    } else o.connect(g);
    g.connect(c.destination);
    o.start(t); o.stop(t + a + d + .02);
  }
  const blanc = Float32Array.from({ length: 44100 }, () => Math.random() * 2 - 1);
  function souffle(t, d, v, type, f) {
    const b = c.createBuffer(1, blanc.length, c.sampleRate), s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain();
    b.copyToChannel(blanc, 0);
    s.buffer = b; s.loop = true;
    l.type = type; l.frequency.value = f; l.Q.value = .8;
    env(g, t, v, .001, d);
    s.connect(l).connect(g).connect(c.destination);
    s.start(t, Math.random()); s.stop(t + d + .021);
  }
  const choc = () => { note(0, 115, .5, 1, { vers: 34 }); souffle(0, .13, .7, "lowpass", 700); souffle(0, .03, .5, "highpass", 3000) };
  const cuivres = (t, l, d, v) => { for (const f of l) for (const e of [-3, 3]) note(t, f * 2 ** (e / 1200), d, v / l.length, { type: "sawtooth", a: .02, bas: 900 }) };

  // nom : [durée, recette]
  const RECETTES = {
    seconde: [.2, () => { souffle(0, .025, .5, "bandpass", 2600); souffle(.03, .03, .35, "bandpass", 1400); note(0, 190, .05, .35, { vers: 120 }) }],
    neon: [.25, () => { for (const t of [0, .07, .12]) note(t, 120, .05, .16, { type: "sawtooth", bas: 3200 }) }],
    zero: [.9, () => { note(0, 100, .7, .3, { type: "sawtooth", vers: 28, bas: 600 }); note(0, 72, .4, .8, { vers: 40 }) }],
    vote: [.2, () => { note(0, 220, .09, .85, { vers: 132 }); souffle(0, .02, .51, "bandpass", 1100) }],
    lampe: [.6, () => { for (const [t, v] of [[0, .9], [.09, .28], [.2, .12]]) { souffle(t, .035, v * .8, "bandpass", 1300); note(t, 95, .16, v, { vers: 50 }) } }],
    suspense: [3.2, () => { for (let i = 0; i < 4; i++) for (const d of [0, .24]) note(.25 + i * .75 + d, 62, .15, d ? .5 : .75, { vers: 40 }); note(0, 55, .3, .22, { type: "sawtooth", a: 2.7, bas: 240 }) }],
    l: [1.6, () => { choc(); cuivres(.28, [110, 116.5, 164.8], 1, .5) }],
    b: [2, () => { choc(); [330, 294, 247].forEach((f, i) => note(.45 + i * .38, f, i === 2 ? .7 : .34, .28, { type: "triangle", a: .02 })) }],
    f: [1.6, () => { choc(); [1320, 1760, 2093].forEach((f, i) => { note(.35 + i * .13, f, .9, .22); note(.35 + i * .13, f * 4, .225, .055) }) }],
    gagne: [1.8, () => { cuivres(0, [196, 247, 294], .16, .5); cuivres(.2, [196, 247, 294], .16, .5); cuivres(.4, [262, 330, 392], 1.1, .6) }],
    perd: [1.8, () => { cuivres(0, [147, 175], .3, .5); cuivres(.36, [139, 165], .3, .5); cuivres(.72, [110, 131, 165], 1, .6) }],
  };

  const faits = {};
  let sortie = null;
  function jouer(n) {
    if (!sortie) return;
    if (sortie.state === "suspended") sortie.resume();
    const s = sortie.createBufferSource(), g = sortie.createGain();
    s.buffer = faits[n];
    g.gain.value = .7;
    s.connect(g).connect(sortie.destination);
    s.start();
  }
  return {
    faits,
    async charger() {
      for (const [n, [d, recette]] of Object.entries(RECETTES)) {
        c = new OfflineAudioContext(1, Math.ceil(d * 44100), 44100);
        recette();
        faits[n] = await c.startRendering();
        await new Promise(ok => setTimeout(ok, 50));
      }
      sortie = new AudioContext({ latencyHint: "interactive" });
    },
    seconde: () => jouer("seconde"), neon: () => jouer("neon"), zero: () => jouer("zero"), vote: () => jouer("vote"), lampe: () => jouer("lampe"),
    suspense: () => jouer("suspense"), tampon: role => jouer(role), fin: bon => jouer(bon === "b" ? "gagne" : "perd"),
  };
})();

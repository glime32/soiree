// Ce que la page des téléphones et l'écran de télé ont en commun.
const RELAIS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
const BASE = "soiree-q8m3/";
const JEUX = { __proto__: null };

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
const battementOk = V.forme({ id: V.id, t: V.nb });
const teleOk = V.forme({ hote: V.ou(V.id), montre: V.ou(V.cle), t: V.nb });
const salleOk = V.forme({
  code: v => V.txt(v) && /^[A-Z]{4}$/.test(v), n: V.nb, t: V.ou(V.nb), jeu: V.ou(V.cle), choix: V.ou(V.cle), opts: V.table(V.cle, objet),
  hote: V.ou(V.id), regne: V.ou(V.nb),
  joueurs: V.liste(V.forme({ id: V.id, nom: V.txt, local: V.ou(V.oui), la: V.ou(V.oui) })),
});
const reglageOk = (r, v) => v === undefined || (r.type === "nombre" ? V.nb(v) : r.type === "bascule" ? V.oui(v) : r.choix.some(c => c[0] === v));
function soireeOk(S) {
  if (!salleOk(S)) return false;
  if (!S.jeu) return true;
  const j = JEUX[S.jeu], o = S.opts[S.jeu];
  return !!j && !!o && j.reglages.every(r => reglageOk(r, o[r.k])) && j.forme(S.g);
}
// Un hôte remplacé garde son ancien état : le règne dit lequel des deux compte, l'heure ne départage que dans un même règne.
const plusVieux = (a, b) => (a.regne || 0) - (b.regne || 0) || (a.t || 0) - (b.t || 0);

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dec = s => { try { return decodeURIComponent(escape(atob([...s].reverse().join("")))) } catch { return "?" } };
const mmss = ms => { const r = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0") };
const K = (S, ...p) => [S.n, ...p].join(":");
const joueurDe = (S, id) => S.joueurs.find(x => x.id === id);
const nomDe = (S, id) => esc(joueurDe(S, id)?.nom ?? "?");

// Les minuteurs suivent l'heure de l'hôte. Son battement arrivé le plus vite donne l'écart entre les deux horloges.
const hote = {
  id: null, vu: 0, ecarts: [],
  battre(d) {
    if (d.id !== this.id) { this.id = d.id; this.ecarts = [] }
    this.vu = Date.now();
    this.ecarts.push(Date.now() - d.t);
    if (this.ecarts.length > 12) this.ecarts.shift();
  },
  muet: ms => Date.now() - hote.vu > ms,
  heure: () => Date.now() - (hote.ecarts.length ? Math.min(...hote.ecarts) : 0),
};

// Les suspects, en aplats. dessiner.py en fait les images de tele/gens : la télé ne dessine rien elle-même.
const ENCRE = "#17130f", CREME = "#f4f1e6", ROUGE = "#e8463c";
// Douze modèles ; au-delà de douze joueurs, les huit premiers reviennent dans une autre couleur.
const GENS = [
  ["#ffbe3d", "#2f5d62"], ["#4b9bff", "#c9a36a"], ["#ff7059", "#24304f"], ["#35c295", "#7a3b2e"], ["#ff9cc4", "#3d4a2f"], ["#b4d455", "#4a4a55"],
  ["#4fd0d0", "#5b3f2a"], ["#ece2c6", "#2b2b33"], ["#b97a4b", "#8c2f39"], ["#c3ced4", "#5f6b3a"], ["#e0393e", "#2f4a63"], ["#ff9430", "#3b4f41"],
  ["#5fd0a0", "#7a3b2e"], ["#ffd24d", "#4a4a55"], ["#66b8ff", "#5b3f2a"], ["#ffab6b", "#24304f"], ["#d5dde0", "#8c2f39"], ["#ff8a80", "#2f5d62"], ["#f2c6de", "#2f4a63"], ["#7fd9e8", "#8a5a33"],
].map(([c, coat], i) => ({ c, coat, m: i % 12 }));
const TETES = [
  ['<rect x="42" y="36" width="116" height="126" rx="56"/>', 42, 158],
  ['<rect x="50" y="30" width="100" height="134" rx="32"/>', 50, 150],
  ['<ellipse cx="100" cy="100" rx="56" ry="62"/>', 46, 154],
  ['<rect x="34" y="46" width="132" height="116" rx="46"/>', 34, 166],
  ['<path d="M100 34c34 0 45 34 53 72 9 42-20 58-53 58s-62-16-53-58c8-38 19-72 53-72z"/>', 48, 152],
  ['<rect x="40" y="40" width="120" height="122" rx="38"/>', 40, 160],
];
const FORME = [0, 1, 2, 3, 4, 5, 5, 1, 0, 4, 3, 2];
const DERRIERE = {
  0: `<circle cx="100" cy="26" r="24" fill="${ENCRE}"/>`,
  2: `<path d="M100 26c48 0 72 34 70 82l-4 62h-26l-6-70H66l-6 70H34l-4-62c-2-48 22-82 70-82z" fill="#5a1f2b"/>`,
  4: `<path d="M150 74q34 6 30 46-14-4-30-22z" fill="${CREME}"/>`,
  8: `<g fill="${ENCRE}"><circle cx="30" cy="58" r="28"/><circle cx="170" cy="58" r="28"/></g>`,
  9: `<g fill="#fff"><circle cx="40" cy="84" r="22"/><circle cx="160" cy="84" r="22"/><circle cx="50" cy="52" r="26"/><circle cx="150" cy="52" r="26"/></g>`,
  11: `<path d="M150 74l40-14-8 24 10 22-40-16z" fill="${CREME}"/>`,
};
const DEVANT = [
  `<path d="M42 90c-4-36 22-60 58-60s62 24 58 60c-18-6-30-16-36-28-12 16-44 28-80 28z" fill="${ENCRE}"/>`,
  `<path d="M56 46C58 8 74 2 100 6c26-4 42 2 44 40z" fill="#8a5a33"/><path d="M55 36h90v14H55z" fill="${ENCRE}"/><path d="M22 52c22-14 134-14 156 0 6 8-4 14-18 12-40-6-80-6-120 0-14 2-24-4-18-12z" fill="#8a5a33"/>`,
  `<path d="M43 92c-2-40 24-60 57-60s59 20 57 60c-20 0-36-8-44-22-14 14-42 22-70 22z" fill="#7a2c3a"/>`,
  `<path d="M36 82c-4-46 26-66 64-66s68 20 64 66z" fill="${ROUGE}"/><path d="M30 72h140a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V78a6 6 0 0 1 6-6z" fill="#b8322a"/><circle cx="100" cy="14" r="13" fill="${CREME}"/>`,
  `<path d="M46 84c0-36 24-54 54-54s54 18 54 54c-34-14-74-14-108 0z" fill="${CREME}"/><g fill="${ROUGE}"><circle cx="74" cy="56" r="5"/><circle cx="100" cy="46" r="5"/><circle cx="126" cy="56" r="5"/></g>`,
  `<path d="M50 52C50 12 74 4 100 4s50 8 50 48z" fill="${ENCRE}"/><path d="M50 40h100v12H50z" fill="${ROUGE}"/><rect x="26" y="50" width="148" height="14" rx="7" fill="${ENCRE}"/>`,
  `<path d="M44 74C40 32 66 14 100 14s60 18 56 60z" fill="${CREME}"/><path d="M100 14v50" stroke="#c9c2a8" stroke-width="5"/><circle cx="100" cy="13" r="7" fill="${ROUGE}"/><path d="M42 64h114c22 0 38 7 42 17-20 7-48 4-68 1H42a9 9 0 0 1 0-18z" fill="${ROUGE}"/>`,
  `<path d="M70 58L56 14l24 16 6-26 16 24L120 2l4 28 24-14-18 42q-30-12-60 0z" fill="${ROUGE}"/><circle cx="50" cy="124" r="6" fill="#ffd24d"/>`,
  `<path d="M42 88c-4-38 24-60 58-60s62 22 58 60c-14-18-34-28-58-28s-44 10-58 28z" fill="${ENCRE}"/><g fill="#ffd24d"><rect x="46" y="46" width="12" height="22" rx="5" transform="rotate(38 52 57)"/><rect x="142" y="46" width="12" height="22" rx="5" transform="rotate(-38 148 57)"/></g>`,
  `<g fill="#fff"><circle cx="78" cy="40" r="26"/><circle cx="122" cy="40" r="26"/><circle cx="100" cy="30" r="24"/></g>`,
  `<path d="M56 48l10-36h68l10 36z" fill="#d8cfa8"/><path d="M24 80c8-20 20-32 32-36h88c12 4 24 16 32 36-46-14-106-14-152 0z" fill="#c2b88c"/>`,
  `<path d="M46 84c-6-42 20-60 54-60s60 18 54 60z" fill="${ENCRE}"/><path d="M42 68q58-12 116 0v18q-58-12-116 0z" fill="${CREME}"/>`,
];
const BARBE = `<path d="M34 108c6 14 14 18 26 18 12-8 68-8 80 0 12 0 20-4 26-18v12c0 34-28 52-66 52s-66-18-66-52z" fill="${ENCRE}"/>`;
const MOUSTACHE = `<path d="M100 122c-10-8-26-6-34 4-4 6-12 6-16 2 2 14 16 18 28 14 10-3 18-8 22-12 4 4 12 9 22 12 12 4 26 0 28-14-4 4-12 4-16-2-8-10-24-12-34-4z" fill="${ENCRE}"/>`;
const trait = (d, l, x = ENCRE) => `<path d="${d}" fill="none" stroke="${x}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
const BOUCHES = {
  calme: x => trait("M84 140q16 8 32 0", 6, x),
  peur: x => trait("M82 144q9-9 18 0t18 0", 6, x),
  louche: x => trait("M80 136q24 18 44-6", 7, x),
  triste: x => trait("M82 148q18-18 36 0", 7, x),
  rire: x => `<path d="M76 130h48c0 18-10 28-24 28s-24-10-24-28z" fill="${x === CREME ? "#b8322a" : ENCRE}"/><path d="M84 130h32v7H84z" fill="#fff"/>`,
};
function oeil(h, x, s, peau) {
  if (h === "rire") return trait(`M${x - 14} 106q14-18 28 0`, 7);
  const peur = h === "peur", r = peur ? 19 : 16;
  let t = `<ellipse cx="${x}" cy="102" rx="${r}" ry="${r + 2}" fill="#fff"/><circle cx="${x + (peur ? 0 : 1)}" cy="103" r="${peur ? 6 : 8.5}" fill="${ENCRE}"/>`;
  if (h === "louche") t += `<path d="M${x - 20} 82h40v${s > 0 ? 18 : 12}l-40 ${s > 0 ? -6 : 6}z" fill="${peau}"/>` + trait(`M${x - 19} ${s > 0 ? 94 : 100}l38 ${s > 0 ? 6 : -6}`, 7);
  if (h === "triste") t += trait(`M${x - 18} ${s > 0 ? 80 : 88}l34 ${s > 0 ? 8 : -8}`, 6) + `<path d="M${x + s * 4} 122c-8 12-9 20 0 21s8-9 0-21z" fill="#bfe6ff"/>`;
  return t;
}
function tete(i, h) {
  const { c, m } = GENS[i], [forme, a, z] = TETES[FORME[m]];
  return (DERRIERE[m] || "") + `<g fill="${c}"><circle cx="${a}" cy="108" r="14"/><circle cx="${z}" cy="108" r="14"/>${forme}</g>`
    + (m === 3 ? BARBE : "") + oeil(h, 76, -1, c) + oeil(h, 124, 1, c)
    + '<path d="M94 112q6 12 14 4" fill="none" stroke="#000" stroke-opacity=".32" stroke-width="6" stroke-linecap="round"/>'
    + (m === 5 && h !== "rire" ? MOUSTACHE + (h === "triste" ? trait("M88 152q12-10 24 0", 6) : "") : BOUCHES[h](m === 3 ? CREME : ENCRE))
    + DEVANT[m]
    + (m === 0 || m === 9 ? `<g fill="none" stroke="${ENCRE}" stroke-width="${m ? 4 : 6}"><circle cx="76" cy="103" r="${m ? 22 : 24}"/><circle cx="124" cy="103" r="${m ? 22 : 24}"/></g>` : "");
}
function corps(i) {
  const { c, coat } = GENS[i], revers = "M76 180l24 72-42-10-10-46zM124 180l-24 72 42-10 10-46z";
  return `<path d="M80 150h40v50H80z" fill="${c}"/><path d="M80 158h40v12q-20 14-40 0z" fill="#000" fill-opacity=".25"/>
    <path d="M56 380h34v30H44c0-10 4-14 12-16zM110 380h34v14c8 2 12 6 12 16h-46z" fill="${ENCRE}"/>
    <path d="M22 392c0-60-12-90-8-130 4-46 34-76 86-76s82 30 86 76c4 40-8 70-8 130z" fill="${coat}"/>
    <path d="M80 186h40l-20 62z" fill="${CREME}"/><path d="M95 200h10l5 40-10 12-10-12z" fill="${ENCRE}"/>
    <path d="${revers}" fill="${coat}"/><path d="${revers}" fill="#fff" fill-opacity=".16"/>
    <path d="M100 252v140" stroke="#000" stroke-opacity=".3" stroke-width="5"/><g fill="${ENCRE}"><circle cx="112" cy="282" r="5"/><circle cx="112" cy="316" r="5"/></g>
    <path d="M46 262c-2 40-2 60 2 96M154 262c2 40 2 60-2 96" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>`;
}
const LUNETTES = `<path d="M44 88h112v10c0 20-10 28-26 28-14 0-22-8-24-22h-12c-2 14-10 22-24 22-16 0-26-8-26-28z" fill="${ENCRE}"/><path d="M56 96h12l-10 18zM112 96h12l-12 20z" fill="#fff" fill-opacity=".85"/>`;
const svg = (dedans, boite) => `<svg viewBox="${boite}" xmlns="http://www.w3.org/2000/svg">${dedans}</svg>`;

// nom du fichier → [dessin, largeur, hauteur]
const PLANCHE = { "lunettes": [svg(LUNETTES, "0 0 200 420"), 400, 840] };
GENS.forEach((g, i) => {
  for (const h of ["calme", "peur", "rire", "triste"]) PLANCHE[`${i}-${h}`] = [svg(corps(i) + tete(i, h), "0 0 200 420"), 250, 525];
  for (const h of ["peur", "louche", "triste"]) PLANCHE[`${i}-grand-${h}`] = [svg(corps(i) + tete(i, h), "0 0 200 420"), 400, 840];
  for (const h of ["calme", "peur"]) PLANCHE[`${i}-tete-${h}`] = [svg(tete(i, h), "0 -8 200 200"), 190, 190];
});

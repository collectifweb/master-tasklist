// Carte de l'île 12×12 (r = rangée = v, c = colonne = u). Place du village au centre (4×4),
// cinq quartiers autour, séparés par deux routes qui se croisent sur la place (u = 6 et v = 6).
// Dans ce module, « secteur » désigne la zone de carte d'un quartier ; les identifiants sont ceux des quartiers.
//
//   écran : haut = fond de l'île (r et c petits), bas = premier plan (r et c grands)
//   ┌ quart arrière-gauche (r<6, c<6) : Garage au fond (c > r), École à gauche (c ≤ r)
//   ├ quart arrière-droit (r<6, c≥6) : Mairie, à droite
//   ├ quart avant-gauche  (r≥6, c<6) : Champs, à gauche
//   └ quart avant-droit   (r≥6, c≥6) : Atelier, au premier plan
// Le contenu (niveaux, caisses, Fanal) vient toujours de l'état du jeu, jamais d'ici.

import { rng } from './iso.js';

export const N = 12;
export const SECTOR_ORDER = ['place', 'champs', 'atelier', 'mairie', 'ecole', 'garage'];

/**
 * Bandes gagnées sur la forêt (lot F ; l'île qui grandit, décisions 53 et 54), une par rang (core/village.js, BANDES),
 * en grille comme les repères (rangées ou colonnes négatives : derrière le bord). Celle du Hameau longe le bord du fond
 * côté Garage et Mairie ; celle du Village, le bord côté Champs ; aucune n'atteint les coins, l'île garde son emprise.
 * Au Bourg, la forêt recule tout autour : l'île agrandie (ile : true) va de u = −6 à 16 et de v = −6 à 15, le village
 * d'origine au milieu, et contient les deux bandes. Une bande arrive vide ; les quartiers s'étendent sur la terre gagnée
 * (sectorAt vaut pour toute case).
 */
export const BANDES_ILE = {
  hameau: { r: -2, c: 2, h: 2, w: 8 },
  village: { r: 2, c: -2, h: 8, w: 2 },
  bourg: { r: -6, c: -6, h: 21, w: 22, ile: true },
};
const bandeDe = (id) => (Object.hasOwn(BANDES_ILE, id) ? BANDES_ILE[id] : null);
/** L'île agrandie (le Bourg), si elle est gagnée : { r, c, h, w } ; sinon null. */
export const ileAgrandie = (bandes = []) => bandes.map(bandeDe).find((b) => b?.ile) || null;

export function sectorAt(r, c) {
  if (r >= 4 && r <= 7 && c >= 4 && c <= 7) return 'place';
  if (r >= 6) return c >= 6 ? 'atelier' : 'champs';
  if (c >= 6) return 'mairie';
  return c > r ? 'garage' : 'ecole';
}

/** Cases de chaque secteur. */
export const CELLS = (() => {
  const out = Object.fromEntries(SECTOR_ORDER.map((id) => [id, []]));
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) out[sectorAt(r, c)].push([r, c]);
  return out;
})();

/** Centre visuel d'un secteur (grille) : sert aux anneaux, au fil de lumière et au cadrage. */
export const SECTOR_CENTER = {
  place: [6, 6],
  champs: [2.6, 8.9],
  atelier: [9.2, 9.2],
  mairie: [8.9, 2.6],
  ecole: [1.7, 3.6],
  garage: [4.1, 1.6],
};

/**
 * Ancre des plaques de secteur (grille). Les secteurs du premier plan accrochent leur plaque sous leur rebord,
 * sur la face du socle (hang) : elle ne cache ni les emplacements de construction ni les cultures. Celles du fond
 * (École, Garage) se posent sur la lisière d'arbres du bord, au-dessus des chalets et du convoi.
 */
export const PLAQUE_ANCHOR = {
  place: [5.0, 7.6],
  champs: [4.8, 11.95, 'hang'],
  atelier: [11.95, 11.95, 'hang'],
  mairie: [11.95, 5.0, 'hang'],
  ecole: [0.15, 3.0],
  garage: [3.0, 0.15],
};
/**
 * Bandes gagnées : au Hameau (lot B), la plaque du Garage suit la lisière replantée ; l'ancienne porte la scierie et la
 * tour. Au Bourg, les plaques restent près de leurs quartiers. La dernière bande gagnée qui en déplace une l'emporte.
 */
const PLAQUE_ANCHOR_BANDE = { hameau: { garage: [-0.4, -2.8] } };
export function plaqueAnchor(s, bandes = []) {
  for (const id of [...bandes].reverse()) if (PLAQUE_ANCHOR_BANDE[id]?.[s]) return PLAQUE_ANCHOR_BANDE[id][s];
  return PLAQUE_ANCHOR[s];
}

/** Contour d'un secteur en coordonnées de grille (polygone du bord des cases), pour les éclats. */
export function sectorOutline(id) {
  // arêtes de bord : celles qui séparent une case du secteur d'une case d'un autre secteur ou du vide
  const own = new Set(CELLS[id].map(([r, c]) => r * N + c));
  const has = (r, c) => r >= 0 && c >= 0 && r < N && c < N && own.has(r * N + c);
  const edges = [];
  for (const [r, c] of CELLS[id]) {
    if (!has(r - 1, c)) edges.push([[c, r], [c + 1, r]]);
    if (!has(r, c + 1)) edges.push([[c + 1, r], [c + 1, r + 1]]);
    if (!has(r + 1, c)) edges.push([[c + 1, r + 1], [c, r + 1]]);
    if (!has(r, c - 1)) edges.push([[c, r + 1], [c, r]]);
  }
  // chaînage des arêtes en un contour (les secteurs sont d'un seul tenant)
  const key = (p) => p[0] + ',' + p[1];
  const next = new Map(edges.map((e) => [key(e[0]), e]));
  const out = [];
  let e = edges[0];
  for (let guard = 0; e && guard < edges.length + 1; guard++) {
    out.push(e[0]);
    e = next.get(key(e[1]));
    if (e === edges[0]) break;
  }
  // retirer les points alignés
  return out.filter((p, i) => {
    const a = out[(i - 1 + out.length) % out.length], b = out[(i + 1) % out.length];
    return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) !== 0;
  });
}

// ---------------------------------------------------------------- repères fixes
// model, secteur, emprise (r, c, h = rangées, w = colonnes). Décor fixe ; les bâtiments du joueur sont dans EMPLACEMENTS.
export const LANDMARKS = [
  { id: 'lanterne-p1', model: 'lanterne', sector: 'place', r: 7, c: 4, h: 1, w: 1, village: true },
  { id: 'lanterne-p2', model: 'lanterne', sector: 'place', r: 6.15, c: 7, h: 1, w: 1, village: true },
  { id: 'etabli', model: 'etabli', sector: 'atelier', r: 7, c: 9, h: 1, w: 1 },
  { id: 'glaciere', model: 'glaciere', sector: 'atelier', r: 8, c: 7, h: 1, w: 1 },
  { id: 'lanterne-a1', model: 'lanterne', sector: 'atelier', r: 10, c: 8, h: 1, w: 1, village: true },
  { id: 'cloture-c1', model: 'cloture', sector: 'champs', r: 7.35, c: 0, h: 1, w: 1 },
  { id: 'cloture-c2', model: 'cloture', sector: 'champs', r: 7.35, c: 1, h: 1, w: 1 },
  { id: 'cloture-c3', model: 'cloture', sector: 'champs', r: 7.35, c: 2, h: 1, w: 1 },
  { id: 'cloture-c4', model: 'cloture', sector: 'champs', r: 7.35, c: 3, h: 1, w: 1, end: true },
  { id: 'lanterne-c1', model: 'lanterne', sector: 'champs', r: 6, c: 3, h: 1, w: 1, village: true },
  { id: 'lanterne-x1', model: 'lanterne', sector: 'mairie', r: 4, c: 10, h: 1, w: 1, village: true },
  { id: 'convoi', model: 'caisse', sector: 'garage', r: 2.4, c: 4.3, h: 1, w: 1 },
];

/**
 * Emplacements des bâtiments du joueur (core/batiments.js) : un par bâtiment possible, dans l'ordre des identifiants
 * (chalet-1, chalet-2…). Emprise en grille comme les repères. Un emplacement vide reste visible : chalet vide, atelier
 * abîmé, vieux quai, ou piquets d'un chantier possible. Le quai est posé sur le lac, au bout de la route avant
 * (lac : dessiné au niveau de l'eau, au pied du socle) ; il appartient à la Place, dont il est le front. bande : posé sur
 * une bande gagnée sur la forêt (BANDES_ILE), absent de l'île tant qu'elle ne l'est pas.
 */
// Au Bourg (étape 2a de l'île qui grandit, décision 56), des exemplaires en plus sur la terre gagnée (bande 'bourg'),
// hors de l'île de départ et des bandes du Hameau et du Village (leur décor ne change pas), des routes, des chantiers du
// Bourg et de la lisière replantée : deux chalets et une scierie au fond, devant la lisière (derrière tout : ils ne
// cachent rien de touchable) ; une éolienne à gauche, hors du boulevard, devant la lisière (au coin du fond, à 1280 px,
// le bandeau la couvrait aux neuf dixièmes à l'ouverture : mesuré le 25 décembre 2026) ; deux parcelles devant à gauche,
// sous la bande du Village, à côté des Champs (à plat) ; une petite serre à droite, côté Atelier.
export const EMPLACEMENTS = {
  chalet: [{ r: 4.2, c: 4.2, h: 1.2, w: 1.2 }, { r: 4.2, c: 6.7, h: 1.2, w: 1.2 }, { r: 4.2, c: 1.8, h: 1.2, w: 1.2 },
    { r: -5.05, c: -1.6, h: 1.2, w: 1.2, bande: 'bourg' }, { r: -5.05, c: 0, h: 1.2, w: 1.2, bande: 'bourg' }],
  parcelle: [{ r: 8.4, c: 0.4, h: 1.6, w: 1.6 }, { r: 10.3, c: 0.4, h: 1.6, w: 1.6 }, { r: 10.3, c: 2.4, h: 1.6, w: 1.6 },
    { r: 10.3, c: -2.6, h: 1.6, w: 1.6, bande: 'bourg' }, { r: 13.3, c: -2.6, h: 1.6, w: 1.6, bande: 'bourg' }],
  atelier: [{ r: 9, c: 9, h: 1, w: 2 }],
  serre: [{ r: 10.3, c: 9.7, h: 1.5, w: 1.9 }, { r: 7.2, c: 10.05, h: 1.5, w: 1.9 }, { r: 8.3, c: 13.4, h: 1.5, w: 1.9, bande: 'bourg' }],
  // au coin du fond, côté École (lot G) : rien de touchable derrière elle. Côté Mairie (r 0,5 c 10,6), son mât cachait
  // les trois quarts de la cabane à sucre ; tout le bord droit cachait la cabane ou le grenier (mesuré case par case)
  eolienne: [{ r: 1.5, c: 1.5, h: 1, w: 1 }, { r: 4, c: -5, h: 1, w: 1, bande: 'bourg' }],
  grenier: [{ r: 1, c: 8, h: 2, w: 2 }],
  quai: [{ r: 12, c: 5.5, h: 0.9, w: 1, lac: true, sector: 'place' }],
  // rang Village (lot B) : sur la bande du Hameau, devant la lisière replantée, de part et d'autre de la trouée de la
  // route ; ils n'existent sur l'île qu'avec leur bande (world/view.js)
  tour: [{ r: -1.15, c: 4.25, h: 0.9, w: 0.9, bande: 'hameau' }],
  scierie: [{ r: -1.2, c: 2.15, h: 1, w: 1.8, bande: 'hameau' }, { r: -5, c: 10.4, h: 1, w: 1.8, bande: 'bourg' }],
  poulailler: [{ r: -1.1, c: 6.85, h: 0.95, w: 1.15, bande: 'hameau' }],
  cabane: [{ r: -1.25, c: 8.35, h: 1.1, w: 1.4, bande: 'hameau' }],
  // les bâtiments du Bourg (étape 2b, décision 57) : à la place des piquets de leur chantier (CHANTIERS_BOURG, étape 1),
  // la centrale à gauche, côté Champs, le hangar à chasse-neige à droite, sur le nouveau bord côté Garage
  centrale: [{ r: -2.6, c: -2.8, h: 2, w: 2.6, bande: 'bourg' }],
  hangar: [{ r: -1.2, c: 13.4, h: 1.5, w: 2, bande: 'bourg' }],
  // l'école de métiers et le marché (v2.26, décision 59), à la place des derniers piquets, au fond de la terre gagnée
  metiers: [{ r: -5.05, c: 2.6, h: 1.2, w: 2, bande: 'bourg' }],
  marche: [{ r: -5.05, c: 6.75, h: 1.2, w: 2, bande: 'bourg' }],
};

/**
 * Coins à décorer (lot K) : où le joueur pose ses décors (core/decors.js, COINS : mêmes identifiants, même ordre). Case
 * entière (r, c), emprise 1 × 1 comme le décor fixe, hors des routes, de la Place, des emplacements, des repères, des
 * caisses, des imprévus, des fêtes et des postes des habitants. Quatre sont des bosquets du décor fixe (mairie-1, mairie-3,
 * atelier-1, atelier-2) : un décor posé y remplace le bosquet, qui revient quand on le range (decorFor). Choisis le 31
 * octobre 2026 parmi 24 cases libres et ces bosquets, mesurés dans le jeu aux trois largeurs avec un érable, puis une
 * épinette, sur chaque coin (tasks/todo.md, lot K) : les plus grandes boîtes recouvertes sont celle de la lanterne de la
 * Place par atelier-1 (42 %) et celle de la parcelle-1 par champs-1 (36 %), des boîtes bien plus larges que les dessins ;
 * à l'image, rien de touchable n'est masqué. Un décor ne se touche pas : il ne prend jamais le toucher d'un objet. Au
 * cadrage rapproché du téléphone, deux coins sont à 43 px au moins l'un de l'autre (mairie-1 et mairie-4).
 */
export const COINS_ILE = {
  'ecole-1': { r: 3, c: 2 },
  'garage-1': { r: 1, c: 4 },
  'mairie-1': { r: 2, c: 10 },
  'mairie-2': { r: 1, c: 11 },
  'mairie-3': { r: 4, c: 8 },
  'mairie-4': { r: 4, c: 11 },
  'champs-1': { r: 9, c: 2 },
  'champs-2': { r: 9, c: 4 },
  'champs-3': { r: 11, c: 4 },
  'atelier-1': { r: 7, c: 8 },
  'atelier-2': { r: 10, c: 7 },
};

/**
 * Grands travaux (lot O) : le phare, sur un rocher du lac au coin gauche de l'île, au bout du rivage du quai (lac :
 * dessiné au niveau de l'eau). À gauche du coin, rien de l'île n'est derrière lui : il ne cache rien de touchable.
 * Touchable, son emprise de 0,8 × 0,8 (et non 1 × 1, même dessin au même endroit) garde sa zone de toucher hors de celle
 * de la parcelle la plus proche, à 834 px (mesuré le 30 octobre 2026).
 */
export const OUVRAGES_ILE = { phare: { r: 11.85, c: -0.65, h: 0.8, w: 0.8, lac: true, sector: 'place' } };

/**
 * L'île qui grandit (décision 53) : au Bourg, le rivage avance de trois cases devant l'île ; le quai et le phare le
 * suivent, à la même place par rapport au bord (le quai au bout de la route avant, le phare au coin gauche). Le reste ne
 * change pas de place.
 */
const AU_RIVAGE_BOURG = {
  quai: [{ ...EMPLACEMENTS.quai[0], r: EMPLACEMENTS.quai[0].r + 3 }],
  phare: { ...OUVRAGES_ILE.phare, r: OUVRAGES_ILE.phare.r + 3, c: OUVRAGES_ILE.phare.c - 6 },
};
/** Emplacement i d'un bâtiment, avec ces bandes gagnées. */
export function emplacement(type, i, bandes = []) {
  return (ileAgrandie(bandes) && AU_RIVAGE_BOURG[type]?.[i]) || EMPLACEMENTS[type][i];
}
/** Place d'un ouvrage des Grands travaux, avec ces bandes gagnées. */
export function ouvrage(id, bandes = []) {
  return (ileAgrandie(bandes) && AU_RIVAGE_BOURG[id]) || OUVRAGES_ILE[id];
}

/**
 * Habitants au travail (lot E, world/habitants.js), en grille [u, v] comme FANAL_HOME. PORTES : où un habitant sort de
 * son chalet (devant la porte, face +v). POSTES : où il travaille, un par emplacement, toujours d'un côté visible du
 * bâtiment (une figurine derrière un dessin disparaît). POSTE_PLACE : sans lieu de travail bâti, près de Fanal.
 */
export const PORTES = { chalet: [[5.05, 5.6], [7.55, 5.6], [2.65, 5.6]] };
export const POSTES = {
  parcelle: [[1.28, 9.36], [1.28, 11.26], [3.28, 11.26]],
  serre: [[11.8, 11.2], [11.45, 8.88]],
  atelier: [[8.75, 10.05]],
  grenier: [[9.0, 3.25]],
};
export const POSTE_PLACE = [7.4, 6.45];

/** Objets-reflets : ancre de content/fr-CA/ancres.json → objet de la carte. Par défaut, le repère du quartier. */
export const ANCHOR_OBJECT = {
  glaciere: 'glaciere', garage: 'etabli', cloture: 'cloture-c1', poubelle: 'caisse:0', lit: 'chalet-3', jouets: 'chalet-3',
};
export const SECTOR_LANDMARK = {
  place: 'chalet-1', champs: 'cloture-c1', atelier: 'atelier-1', mairie: 'grenier-1', ecole: 'chalet-3', garage: 'convoi',
};

// ---------------------------------------------------------------- front de givre (lot H)
/**
 * Bord de l'île par où arrive un front de givre, selon le quartier visé : segment a → b sur le bord
 * (grille [u, v]), normale sortante n, `face` = le socle de ce bord est visible (le lac commence à son pied).
 * La Place n'a pas de bord : son front vient du quai. Une tempête annoncée (core/hiver.js) arrive par TEMPETE_BORD.
 */
export const AVIS_EDGE = {
  champs: { a: [0.5, 12], b: [5.5, 12], n: [0, 1], face: true },
  atelier: { a: [12, 6.5], b: [12, 11.5], n: [1, 0], face: true },
  mairie: { a: [12, 0.5], b: [12, 5.5], n: [1, 0], face: true },
  ecole: { a: [0, 0.5], b: [0, 5.5], n: [-1, 0], face: false },
  garage: { a: [0.5, 0], b: [5.5, 0], n: [0, -1], face: false },
  place: { a: [4.5, 12], b: [7.5, 12], n: [0, 1], face: true },
};
/** La tempête arrive par le bord de l'Atelier : la face avant droite, visible à toutes les largeurs, au pied des serres. */
export const TEMPETE_BORD = 'atelier';
/** Au Bourg, les fronts arrivent par les bords de l'île agrandie (u de −6 à 16, v de −6 à 15), au droit des quartiers. */
const AVIS_EDGE_BOURG = {
  champs: { a: [-5.5, 15], b: [5.5, 15], n: [0, 1], face: true },
  atelier: { a: [16, 6.5], b: [16, 14.5], n: [1, 0], face: true },
  mairie: { a: [16, -5.5], b: [16, 5.5], n: [1, 0], face: true },
  ecole: { a: [-6, -5.5], b: [-6, 5.5], n: [-1, 0], face: false },
  garage: { a: [-5.5, -6], b: [5.5, -6], n: [0, -1], face: false },
  place: { a: [4.5, 15], b: [7.5, 15], n: [0, 1], face: true },
};
/** Bord par où arrive le front visant ce quartier, avec ces bandes gagnées. */
export const avisEdge = (s, bandes = []) => (ileAgrandie(bandes) ? AVIS_EDGE_BOURG : AVIS_EDGE)[s];

/**
 * Caisses d'échéance : au bord de la route de droite (v = 6), de la Place vers le bord de l'île. Pas sur la route
 * avant : la plaque de la Place les y recouvrait (lot 4). Côté Mairie le long du chalet, puis côté Atelier une fois
 * passé l'établi, qui les cachait.
 */
export const CRATE_SPOTS = [[9.25, 5.5], [9.85, 5.5], [10.45, 5.5], [10.8, 6.45], [11.4, 6.45]];

/** Fanal, vieux robot de déneigement, sur la Place. */
export const FANAL_HOME = [6.85, 6.55];
/**
 * Sa ronde (n° 24 de Bugsmash, 28 décembre 2026) : de sa place au carrefour, puis un peu plus loin sur la route du fond,
 * entre les deux chalets, et chaque fois retour à sa place (world/habitants.js, promenadeFanal). Pas sur la route du quai
 * (la plaque de la Place l'y couvrirait), ni sur celle de la Mairie (il passerait derrière la lanterne). Les habitants ne
 * se postent pas sur ces points.
 */
export const FANAL_RONDE = [[6.05, 6.05], [6.05, 5.35]];

/**
 * Imprévus heureux du jour (lot I) : où l'île les montre, sur des cases que le décor laisse libres et qu'aucune plaque ne
 * couvre. L'orignal traverse la route des Champs devant le chalet du fond, la caisse de poissons attend au bout de la route
 * du quai, la pile de bois trouvée en forêt est rangée près du grenier (la lisière du fond est sous les plaques de
 * l'École et du Garage, ou derrière le grenier). L'aurore n'a pas de case : elle passe dans le ciel (world.js).
 */
export const IMPREVU_SPOTS = {
  orignal: { model: 'orignal', r: 5.35, c: 1.7, h: 0.9, w: 0.9 },
  peche: { model: 'poissons', r: 11.0, c: 4.9, h: 0.5, w: 0.5 },
  trouvaille: { model: 'bois', r: 3.15, c: 6.7, h: 0.6, w: 0.85 },
};

/**
 * Fêtes (lot N) : la tablée du repas de la semaine sur la Place, devant la lanterne et Fanal, dans le sens de la route du
 * quai : seul coin de la Place que sa plaque ne cache pas à 390 px ; la table de tire de la partie de
 * sucre devant la cabane à sucre quand elle est bâtie (à droite de la souche, au bord de la terre gagnée), sinon entre la
 * glacière et l'érable. L'île les montre la semaine du repas et le printemps de la partie (world/view.js : fetes).
 */
export const FETE_SPOTS = {
  repas: { model: 'tablee', r: 7.25, c: 7.55, h: 0.9, w: 0.5 },
  tire: { model: 'tire', r: 9.15, c: 6.85, h: 0.45, w: 1.0 },
  'tire-cabane': { model: 'tire', r: 0.12, c: 9.2, h: 0.45, w: 1.0 },
};

// ---------------------------------------------------------------- routes (lot D)
/**
 * Routes, en grille ([u, v] : colonne, rangée), de la Place vers les quatre bords. Aucune ne finit dans le vide : celle
 * de l'avant descend au quai par l'échelle de la falaise (world/terrain.js) ; celles du fond et des Champs butent sur la
 * lisière, dont les arbres se referment devant elles (isFree) ; celle de droite s'arrête au garde-fou du bord (DECOR).
 * bande : la route continue sur cette bande gagnée jusqu'à la lisière replantée.
 */
export const ROUTES = [
  { id: 'quai', de: [6, 6], a: [6, 11.95], bande: { bourg: [6, 14.95] } },
  { id: 'fond', de: [6, 6], a: [6, 0.85], bande: { hameau: [6, -1.15], bourg: [6, -5.15] } },
  { id: 'champs', de: [6, 6], a: [0.85, 6], bande: { village: [-1.15, 6], bourg: [-5.15, 6] } },
  { id: 'mairie', de: [6, 6], a: [11.3, 6], bande: { bourg: [15.3, 6] } },
];
/** Le boulevard du Bourg : il fait le tour du village d'origine, à deux cases et demie de son ancien bord. */
export const BOULEVARD = [[-3.5, -3.5], [12.7, -3.5], [12.7, 12.7], [-3.5, 12.7]];
const ROUTES_PAR_BANDES = new Map();
/**
 * Les routes avec ces bandes gagnées. ile : { seg: [[u0, v0], [u1, v1]], suite } ; une route qui continue sur une bande
 * va jusqu'au bord de l'île (suite : true, bout carré, que le bout de la bande prolonge). bandes : { id: [seg…] }, du
 * bord de l'île à la lisière replantée, dessinés avec la bande (world/terrain.js) pour monter avec elle.
 */
export function routes(bandes = []) {
  const k = bandes.join(',');
  if (!ROUTES_PAR_BANDES.has(k)) {
    const ile = [], surBandes = {};
    const grande = ileAgrandie(bandes);
    for (const r of ROUTES) {
      // l'île agrandie l'emporte : chaque route y va jusqu'au nouveau bord
      const id = grande && r.bande?.bourg ? 'bourg' : Object.keys(r.bande || {}).find((b) => bandes.includes(b) && bandeDe(b) && !bandeDe(b).ile);
      if (!id) { ile.push({ seg: [r.de, r.a], suite: false }); continue; }
      // bord de l'île d'origine au droit de la route : elle part du centre, droite, vers u ou v = 0 ou N
      const bord = r.a.map((x, i) => (x === r.de[i] ? x : x < r.de[i] ? 0 : N));
      ile.push({ seg: [r.de, bord], suite: true });
      (surBandes[id] ||= []).push([bord, r.bande[id]]);
    }
    if (grande) BOULEVARD.forEach((p, i) => surBandes.bourg.push([p, BOULEVARD[(i + 1) % 4]]));
    ROUTES_PAR_BANDES.set(k, { ile, bandes: surBandes });
  }
  return ROUTES_PAR_BANDES.get(k);
}
const distSeg = (u, v, [[u0, v0], [u1, v1]]) => {
  const du = u1 - u0, dv = v1 - v0, l2 = du * du + dv * dv;
  const t = l2 ? Math.max(0, Math.min(1, ((u - u0) * du + (v - v0) * dv) / l2)) : 0;
  return Math.hypot(u - u0 - t * du, v - v0 - t * dv);
};
/** (u, v) est-il à moins de m de l'axe d'une route, avec ces bandes gagnées ? */
export function surRoute(u, v, m, bandes = []) {
  const r = routes(bandes);
  return r.ile.some((x) => distSeg(u, v, x.seg) < m) || Object.values(r.bandes).some((l) => l.some((s) => distSeg(u, v, s) < m));
}

// ---------------------------------------------------------------- décor (arbres, buissons, rochers)
// Lisière boréale sur les deux bords du fond, quelques bouquets ailleurs. Déterministe. bandes : les routes qui y
// continuent vont jusqu'au bord de l'île.
function isFree(u, v, bandes = []) {
  return !surRoute(u, v, 0.6, bandes) && libre(u, v);
}
// Les routes d'avant le lot D, d'un bord à l'autre ; celles d'aujourd'hui passent toutes dans leur emprise.
const surAncienneRoute = (u, v) => Math.abs(u - 6) < 0.6 || Math.abs(v - 6) < 0.6;
// Les touffes d'herbe gardent ces routes-là : aucune ne bouge, et aucune ne pousse sur une route qui avance (bande).
const libreTouffe = (u, v) => !surAncienneRoute(u, v) && libre(u, v);
// hors des routes : ni sur la Place, ni sur un repère, un emplacement ou une caisse
function libre(u, v) {
  const r = Math.floor(v), c = Math.floor(u);
  if (r >= 4 && r <= 7 && c >= 4 && c <= 7) return false; // place
  for (const e of [...LANDMARKS, ...Object.values(EMPLACEMENTS).flat()]) if (v >= e.r - 0.2 && v < e.r + (e.h || 1) + 0.1 && u >= e.c - 0.2 && u < e.c + (e.w || 1) + 0.1) return false;
  for (const [cu, cv] of CRATE_SPOTS) if (Math.abs(u - cu) < 0.7 && Math.abs(v - cv) < 0.7) return false;
  return true;
}

// Graine d'un décor posé là où les routes d'avant le lot D allaient jusqu'au bord (u = 6 ou v = 6) : tirée de sa place, pas
// du tirage commun, pour que les autres décors gardent la leur, donc leur forme.
const graineLotD = (u, v) => (surAncienneRoute(u, v) ? { seed: Math.floor(rng(Math.round(u * 97 + v * 31) + 5)() * 1e6) } : {});

export const DECOR = (() => {
  const R = rng(77);
  const out = [];
  const add = (type, r, c, extra = {}) => {
    if (r < 0 || c < 0 || r >= N || c >= N) return;
    extra = { ...graineLotD(c + 0.5, r + 0.5), ...extra };
    out.push({ id: `d-${type}-${r}-${c}`, model: type, sector: sectorAt(Math.floor(r), Math.floor(c)), r, c, h: 1, w: 1, seed: extra.seed ?? Math.floor(R() * 1e6), ...extra });
  };
  // bord arrière-gauche (c = 0) et arrière-droit (r = 0) : épinettes et bouleaux dorés
  for (let r = 0; r < N; r++) {
    if (!isFree(0.5, r + 0.5) && r !== 0) continue;
    // la rangée 6, au bout de la route des Champs, ferme la lisière devant elle (lot D)
    if (r >= 7) { if (r % 3 === 1) add('epinette', r, 0, { s: 0.9 }); continue; }
    add(r % 2 ? 'arbre' : 'epinette', r, 0, { m: r % 4 === 1 ? 'gold' : 'leaf', s: 1.05 });
  }
  for (let c = 1; c < N; c++) {
    if (!isFree(c + 0.5, 0.5)) continue;
    add(c % 2 ? 'epinette' : 'arbre', 0, c, { m: c % 4 === 2 ? 'amber' : 'gold', s: 1 });
  }
  // bouquets intérieurs
  const spots = [
    ['buisson', 2, 2, 'leafb'], ['arbre', 2, 5, 'gold'], ['buisson', 4, 2, 'leaf'], ['epinette', 1, 1],
    ['arbre', 2, 10, 'amber'], ['buisson', 4, 8, 'leaf'], ['epinette', 3, 11], ['buisson', 5, 11, 'gold'],
    ['buisson', 11, 2, 'leafb'], ['rocher', 7, 4.3], ['rocher', 11, 7], ['buisson', 6, 1, 'leaf'],
    ['erable', 10, 7, 'maple'], ['erable', 11, 10, 'maple'], ['buisson', 7, 8, 'leafb'], ['rocher', 8, 11],
  ];
  for (const [t, r, c, m] of spots) if (isFree(c + 0.5, r + 0.5)) add(t, r, c, m ? { m } : {});
  // garde-fou en travers du bout de la route de droite, au bord de la falaise (lot D) ; décor, donc pas touchable
  add('cloture', 5.5, 11.2, { travers: true, end: true });
  return out;
})();

// ---------------------------------------------------------------- bandes gagnées sur la forêt (lot F)
/** Cases [r, c] des bandes gagnées, chacune une fois (l'île agrandie du Bourg contient les deux bandes : hors de l'île
 * d'origine, toutes ses cases). */
export function bandeCells(bandes = []) {
  const out = [], vu = new Set();
  for (const b of bandes.map(bandeDe).filter(Boolean)) {
    for (let r = b.r; r < b.r + b.h; r++) for (let c = b.c; c < b.c + b.w; c++) {
      if (b.ile && r >= 0 && c >= 0 && r < N && c < N) continue;
      if (!vu.has(r * 1000 + c)) { vu.add(r * 1000 + c); out.push([r, c]); }
    }
  }
  return out;
}

const ARBRES = new Set(['epinette', 'arbre', 'erable']);

/**
 * Chantiers à venir du Bourg (l'île qui grandit, étape 1) : les piquets des bâtiments du rang pas encore à bâtir, posés
 * sur la terre gagnée en décor ; ils ouvrent une fiche « à venir » (v2.23.1). Emprise en grille comme les emplacements,
 * hors des routes, du boulevard et de la lisière. La centrale et le hangar à chasse-neige (ancien chantier « garage »)
 * sont devenus des emplacements à l'étape 2b (EMPLACEMENTS), le marché et l'école de métiers à la v2.26 : il n'en reste
 * aucun. Le mécanisme reste pour les chantiers de la Ville (étape 3).
 */
export const CHANTIERS_BOURG = {};
const surChantier = (u, v, m = 0.3) => Object.values(CHANTIERS_BOURG).some((e) => v > e.r - m && v < e.r + e.h + m && u > e.c - m && u < e.c + e.w + m);
// bosquets de la terre gagnée au Bourg [modèle, r, c, matière]
const BOSQUETS_BOURG = [
  ['arbre', -4.4, -4.6, 'gold'], ['epinette', -4.7, 12.6], ['buisson', 1.2, -5.0, 'leafb'], ['erable', 13.4, -4.8],
  ['erable', 13.6, 9.6], ['buisson', -2.6, 14.8, 'leaf'], ['rocher', 14.0, 13.2], ['arbre', 4.0, 14.6, 'amber'],
  ['epinette', 8.6, -5.0], ['buisson', 10.6, 14.2, 'leafb'], ['rocher', -4.6, 9.8], ['arbre', 13.6, 2.2, 'gold'],
  ['buisson', 13.8, -1.6, 'leaf'], ['erable', 9.2, 13.6], ['epinette', -4.5, 0.6],
];

/**
 * Décor avec les bandes gagnées. La lisière recule : les arbres du bord, au droit de la bande, se replantent sur sa
 * rangée du fond (Hameau) ou sa colonne (Village), mêmes essences, même trouée pour la route ; des souches restent sur la
 * terre gagnée ; la bande du Village porte aussi une petite érablière. Au Bourg, la forêt recule tout autour : la lisière
 * se replante aux nouveaux bords, des souches marquent l'ancien, le garde-fou suit la route de droite au nouveau bord,
 * et la terre gagnée a ses bosquets et les piquets des chantiers à venir. Sans bande : DECOR.
 * pris : cases [r, c] des coins où le joueur a posé un décor (lot K), dont le bosquet est retiré.
 */
export function decorFor(bandes = [], pris = []) {
  // un décor posé par le joueur sur un coin (lot K) remplace le bosquet du décor fixe qui s'y trouvait
  let out = pris.length ? DECOR.filter((e) => !pris.some(([r, c]) => e.r === r && e.c === c)) : DECOR;
  for (const b of bandes.map(bandeDe).filter((x) => x && !x.ile)) {
    const fond = b.r + b.h <= 0; // la bande du fond (Hameau) ; sinon celle du côté des Champs (Village)
    const bord = fond ? b.r + b.h : b.c + b.w; // l'ancien bord de l'île, juste devant la bande
    const auDroit = (e) => (fond ? e.c >= b.c && e.c < b.c + b.w : e.r >= b.r && e.r < b.r + b.h);
    const coupes = out.filter((e) => ARBRES.has(e.model) && Math.floor(fond ? e.r : e.c) === bord && auDroit(e));
    out = out.filter((e) => !coupes.includes(e));
    const R = rng(fond ? b.c * 31 + b.w : 913);
    const add = (model, r, c, extra = {}) => out.push({ id: `d-${model}-${r}-${c}`, model, sector: sectorAt(Math.floor(r), Math.floor(c)), r, c, h: 1, w: 1, seed: extra.seed ?? Math.floor(R() * 1e6), ...extra });
    if (fond) {
      for (let c = b.c; c < b.c + b.w; c++) {
        if (!isFree(c + 0.5, b.r + 0.5, bandes)) continue;
        // l'ombre d'un arbre rond tombe à droite, dans l'eau au-delà du bord : sans voisin pour la couvrir (devant la
        // trouée de la route), c'est une épinette
        const voisin = c + 1 < b.c + b.w && isFree(c + 1.5, b.r + 0.5, bandes);
        add(c % 2 || !voisin ? 'epinette' : 'arbre', b.r, c, { m: c % 4 === 2 ? 'amber' : 'gold', s: 1, ...graineLotD(c + 0.5, b.r + 0.5) });
      }
      // une souche sur un arbre coupé sur deux, hors de la route qui avance, et deux au milieu de la bande là où rien
      // n'est posé (depuis le lot B, les emplacements de la tour de guet et du poulailler les recouvrent : isFree les écarte)
      coupes.filter((e, i) => i % 2 === 0 && isFree(e.c + 0.65, bord + 0.6, bandes)).forEach((e) => add('souche', bord + 0.1, e.c + 0.15, graineLotD(e.c + 0.5, e.r + 0.5)));
      for (const c of [b.c + 2.2, b.c + b.w - 2.6]) if (isFree(c + 0.5, b.r + 1.5, bandes)) add('souche', b.r + 1.2, c);
    } else {
      // la colonne du fond de la bande ; son ombre tombe sur la terre gagnée, pas dans l'eau
      for (let r = b.r; r < b.r + b.h; r++) if (isFree(b.c + 0.5, r + 0.5, bandes)) add(r % 2 ? 'arbre' : 'epinette', r, b.c, { m: r % 4 === 1 ? 'gold' : 'leaf', s: 1.05 });
      coupes.filter((e, i) => i % 2 === 0 && isFree(bord + 0.6, e.r + 0.65, bandes)).forEach((e) => add('souche', e.r + 0.15, bord + 0.1));
      // l'érablière de la cabane à sucre, et deux souches plus loin
      for (const r of [2.2, 3.15, 4.1]) add('erable', r, b.c + 1.05, { m: 'maple', erabliere: true });
      for (const r of [7.4, 8.9]) if (isFree(b.c + 1.5, r + 0.5, bandes)) add('souche', r, b.c + 1.2);
    }
  }
  const grande = ileAgrandie(bandes);
  if (grande) out = decorBourg(out, grande, bandes);
  return out;
}

// Au Bourg : la lisière d'avant (bords de l'île d'origine et des bandes) part, des souches la marquent, la lisière se
// replante aux nouveaux bords ; le garde-fou suit la route de droite ; bosquets et piquets sur la terre gagnée.
function decorBourg(avant, g, bandes) {
  const libreB = (u, v) => isFree(u, v, bandes) && !surChantier(u, v);
  const vieux = (e) => (ARBRES.has(e.model) && !e.erabliere && (e.r <= 0 || e.c <= 0)) || (e.model === 'cloture' && e.travers);
  const partis = avant.filter(vieux);
  const out = avant.filter((e) => !vieux(e) && !(e.model === 'souche' && surChantier(e.c + 0.5, e.r + 0.5)));
  const R = rng(4242);
  const add = (model, r, c, extra = {}) => out.push({ id: `d-${model}-${r}-${c}`, model, sector: sectorAt(Math.floor(r), Math.floor(c)), r, c, h: 1, w: 1, seed: extra.seed ?? Math.floor(R() * 1e6), ...extra });
  // une souche sur trois arbres partis, là où rien d'autre n'est posé
  partis.filter((e, i) => ARBRES.has(e.model) && i % 3 === 0 && libreB(e.c + 0.65, e.r + 0.6)).forEach((e) => add('souche', e.r + 0.1, e.c + 0.15));
  // la lisière aux nouveaux bords : la rangée du fond (r = g.r), puis la colonne de gauche (c = g.c)
  for (let c = g.c; c < g.c + g.w; c++) if (libreB(c + 0.5, g.r + 0.5)) add(c % 2 ? 'epinette' : 'arbre', g.r, c, { m: c % 4 === 2 ? 'amber' : 'gold', s: 1 });
  for (let r = g.r + 1; r < g.r + g.h; r++) if (libreB(g.c + 0.5, r + 0.5)) add(r % 2 ? 'arbre' : 'epinette', r, g.c, { m: r % 4 === 1 ? 'gold' : 'leaf', s: 1.05 });
  add('cloture', 5.5, g.c + g.w - 0.8, { travers: true, end: true });
  for (const [model, r, c, m] of BOSQUETS_BOURG) if (libreB(c + 0.5, r + 0.5)) add(model, r, c, m ? { m } : {});
  for (const [id, e] of Object.entries(CHANTIERS_BOURG)) out.push({ id: `d-chantier-${id}`, model: 'piquets', sector: sectorAt(Math.floor(e.r + e.h / 2), Math.floor(e.c + e.w / 2)), r: e.r, c: e.c, h: e.h, w: e.w, chantier: id });
  return out;
}

/** Touffes d'herbe et fleurs posées sur le sol, par secteur ; sur une bande gagnée, elles portent `bande`. */
export function groundDetails(seed = 9, bandes = []) {
  const R = rng(seed);
  const out = [];
  for (let i = 0; i < 260; i++) {
    const u = 0.3 + R() * 11.4, v = 0.3 + R() * 11.4;
    if (!libreTouffe(u, v)) continue;
    const flower = R() < 0.22;
    out.push({ u, v, flower, tone: Math.floor(R() * 3), sector: sectorAt(Math.floor(v), Math.floor(u)) });
  }
  // même densité sur la terre gagnée (260 essais pour 144 cases), hors de sa rangée d'arbres
  for (const id of bandes) {
    const b = bandeDe(id);
    if (!b) continue;
    const Rb = rng(seed + b.c * 17 + b.w);
    const n = Math.round((260 * (b.ile ? b.w * b.h - N * N : b.w * b.h)) / (N * N));
    for (let i = 0; i < n; i++) {
      let u, v;
      // hors de la rangée d'arbres : au fond pour le Hameau, à gauche pour le Village, aux deux pour le Bourg
      if (b.r + b.h <= 0) { u = b.c + 0.3 + Rb() * (b.w - 0.6); v = b.r + 1 + Rb() * (b.h - 1.3); }
      else { u = b.c + 1 + Rb() * (b.w - 1.3); v = b.r + (b.ile ? 1 : 0.3) + Rb() * (b.h - (b.ile ? 1.3 : 0.6)); }
      const flower = Rb() < 0.22, tone = Math.floor(Rb() * 3);
      if (b.ile && u > -0.3 && v > -0.3 && u < N + 0.3 && v < N + 0.3) continue;
      if (b.ile && (surRoute(u, v, 0.55, bandes) || surChantier(u, v))) continue;
      if (libreTouffe(u, v)) out.push({ u, v, flower, tone, sector: sectorAt(Math.floor(v), Math.floor(u)), bande: id });
    }
  }
  return out;
}

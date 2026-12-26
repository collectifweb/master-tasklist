// Bâtiments, cultures et habitants du village (bible §3 à §6, lot 4). Même forme que quests.js :
// (tasks, game, ledger, params, now) → { tasks, game, ops, entries, events }. Un refus lance une Error en français
// pour le joueur, et la même raison se lit sans rien faire par refusConstruire, refusSemer, refusRecolter et
// refusAccueillir (les fiches de l'interface l'écrivent sous le bouton).
// Construire, semer, récolter et accueillir n'écrivent rien au registre : ils dépensent ou convertissent ce qui a déjà
// été gagné (game.set suffit). L'éolienne et les producteurs du rang Village (PRODUCTION) y inscrivent leur production,
// une fois par jour de visite (lot J) ; un geste qui accomplit un premier pas ou l'objectif de la saison y inscrit son coup de
// pouce (objectifs.js) ; et l'accueil qui fait passer un nouveau rang y inscrit son permis (quartiers.js).
// Les nombres sont des exemples de départ (bible), réglés par la simulation de tests/core/simulation.test.mjs. Les
// niveaux de quartier changent cinq d'entre eux (quartiers.js) : récolte du potager et de la serre, jours de pousse,
// places par chalet, prix d'une famille, stockage ; ils se lisent par valeur(game, réglage), jamais en dur.
import { Ctx } from './quests.js';
import { gameDay, toISO } from './time.js';
import { round1 } from './reward.js';
import { hasKey, reverseKey } from './ledger.js';
import { rangDuVillage, RANGS } from './village.js';
import { suivreObjectifs, noterRecolteHiver } from './objectifs.js';
import { valeur, placesParChalet, permisDeRang, tourneeDe, tourneeOuverte } from './quartiers.js';
import { joursGeles, degatsALaRecolte, degatDe } from './imprevus.js';
import { soleilDuJour } from './meteo.js';

/**
 * Catalogue, dans l'ordre d'affichage. cout : { energy, materials } ; rang : identifiant de RANGS ; max : emplacements
 * sur l'île (world/layout.js, EMPLACEMENTS : un test vérifie qu'ils correspondent) ; rangParExemplaire : { n: rang }, le
 * rang qu'exige le n-ième exemplaire quand il diffère de `rang` (la 2e petite serre vient au Hameau) ; prerequis : un
 * autre bâtiment ; un : le nom avec son article, pour les raisons écrites ; loge : places par chalet ; culture : où l'on sème ;
 * coutParExemplaire : { n: cout }, le prix du n-ième exemplaire quand il diffère de `cout` (étape 2a de l'île qui grandit,
 * décision 56 : au Bourg, des exemplaires en plus sur la terre gagnée, chacun plus cher que le précédent ; la 2e éolienne et
 * la 2e scierie se remboursent en 5 semaines environ au rythme d'Alex en décembre, mesuré par la simulation (v)).
 */
export const BATIMENTS = {
  chalet: { rang: 'campement', cout: { energy: 0, materials: 15 }, max: 5, un: 'un chalet', loge: 2, rangParExemplaire: { 4: 'bourg', 5: 'bourg' }, coutParExemplaire: { 4: { energy: 0, materials: 60 }, 5: { energy: 0, materials: 90 } } },
  parcelle: { rang: 'campement', cout: { energy: 0, materials: 8 }, max: 5, un: 'une parcelle', culture: 'potager', rangParExemplaire: { 4: 'bourg', 5: 'bourg' }, coutParExemplaire: { 4: { energy: 0, materials: 20 }, 5: { energy: 0, materials: 30 } } },
  atelier: { rang: 'campement', cout: { energy: 4, materials: 20 }, max: 1, un: 'un atelier' },
  serre: { rang: 'campement', cout: { energy: 6, materials: 25 }, max: 3, un: 'une petite serre', prerequis: 'atelier', culture: 'serre', rangParExemplaire: { 2: 'hameau', 3: 'bourg' }, coutParExemplaire: { 3: { energy: 10, materials: 40 } } },
  eolienne: { rang: 'hameau', cout: { energy: 5, materials: 30 }, max: 2, un: 'une éolienne', prerequis: 'atelier', rangParExemplaire: { 2: 'bourg' }, coutParExemplaire: { 2: { energy: 20, materials: 60 } } },
  grenier: { rang: 'hameau', cout: { energy: 0, materials: 30 }, max: 1, un: 'un grenier' },
  quai: { rang: 'hameau', cout: { energy: 4, materials: 25 }, max: 1, un: 'un quai' },
  tour: { rang: 'village', cout: { energy: 4, materials: 30 }, max: 1, un: 'une tour de guet' },
  scierie: { rang: 'village', cout: { energy: 6, materials: 35 }, max: 2, un: 'une scierie', prerequis: 'atelier', rangParExemplaire: { 2: 'bourg' }, coutParExemplaire: { 2: { energy: 20, materials: 60 } } },
  poulailler: { rang: 'village', cout: { energy: 0, materials: 25 }, max: 1, un: 'un poulailler' },
  cabane: { rang: 'village', cout: { energy: 3, materials: 30 }, max: 1, un: 'une cabane à sucre' },
  // les bâtiments du Bourg (étape 2b, décision 57), sur la terre gagnée, à la place de leurs piquets : un de chaque
  centrale: { rang: 'bourg', cout: { energy: 25, materials: 75 }, max: 1, un: 'une centrale solaire', prerequis: 'atelier' },
  hangar: { rang: 'bourg', cout: { energy: 15, materials: 60 }, max: 1, un: 'un hangar à chasse-neige' },
  // l'école de métiers (`metiers`, pour ne pas la confondre avec le quartier de l'École) et le marché (v2.26, décision 59)
  metiers: { rang: 'bourg', cout: { energy: 20, materials: 60 }, max: 1, un: 'une école de métiers' },
  marche: { rang: 'bourg', cout: { energy: 20, materials: 60 }, max: 1, un: 'un marché' },
};
export const BATIMENT_IDS = Object.keys(BATIMENTS);

/** Déjà debout au départ (bible §2) : la parcelle du vieux potager. Les trois chalets vides, eux, sont à rebâtir. */
export const DEPART = { parcelle: 1 };

/**
 * Une culture mûrit après `jours` jours de visite (joursVisites, lot J) après celui du semis, et rapporte `recolte`. Valeurs
 * de départ : le Garage raccourcit la pousse, les Champs et l'Atelier font monter la récolte du potager et de la serre.
 */
export const CULTURE = { jours: 5, recolte: 4 };
/** Semis, en Énergie ; la petite serre se chauffe de novembre à avril (CHAUFFAGE en plus, choisi et affiché). */
export const SEMIS = { potager: 2, serre: 2 };
export const CHAUFFAGE = 3;
/** Nourriture gardée au plus, et ce que le grenier ajoute (la Place en ajoute encore, par niveau). */
export const STOCKAGE = 20;
export const GRENIER_STOCKAGE = 40;
/** Nourriture dépensée pour accueillir une famille (+1 habitant), au départ (la Mairie la fait baisser). */
export const ACCUEIL_NOURRITURE = 18;
/** Énergie d'une éolienne, par jour de visite (lot J). */
export const EOLIENNE_ENERGIE = 3;
/**
 * La centrale solaire (étape 2b, décision 57) : de l'Énergie par jour de visite, plus l'été. parMois : de janvier à
 * décembre, sans ville réglée (ou sans prévision qui serve) ; avec une ville, l'ensoleillement prévu du jour
 * (meteo.js, soleilDuJour) : une Énergie par `heures` heures de soleil, arrondie, entre `min` et `max` (un jour couvert
 * donne quand même `min`). Valeurs réglées par la simulation (w).
 */
export const SOLAIRE = { parMois: [2, 3, 3, 4, 5, 6, 6, 5, 4, 3, 2, 2], heures: 2, min: 1, max: 6 };
/** Énergie de la centrale ce jour-là : d'après les heures de soleil prévues (nombre), sinon d'après le mois. */
export function energieSolaire(day, heures = null) {
  if (typeof heures === 'number' && Number.isFinite(heures) && heures >= 0) {
    return Math.max(SOLAIRE.min, Math.min(SOLAIRE.max, Math.round(heures / SOLAIRE.heures)));
  }
  return SOLAIRE.parMois[Number(day.slice(5, 7)) - 1];
}
/**
 * Bâtiments du rang Village qui produisent les jours de visite (lot B, puis lot J), comme l'éolienne : ce qu'ils donnent par jour
 * ({ materials } ou { food }) ; mois : seulement ces mois-là (la cabane à sucre, au temps des sucres).
 */
export const PRODUCTION = {
  scierie: { materials: 3 },
  poulailler: { food: 1 },
  cabane: { food: 4, mois: [3, 4] },
};
/**
 * Le sirop (lot N, choix d'Alex du 9 octobre 2026) : ce que la cabane à sucre ne peut pas ranger dans une réserve pleine
 * part au marchand, `energie` Énergie par Nourriture, plus cher que son comptoir (1 Énergie pièce). Il faut le quai (le
 * marchand) ; sans lui, rien ne part. Le poulailler n'en fait pas.
 */
export const SIROP = { energie: 1.5 };
/**
 * L'école de métiers (v2.26, décision 59) : chaque exemplaire d'un bâtiment qui produit à la visite du jour (éolienne,
 * centrale solaire, ceux de PRODUCTION) donne `plus` de plus ce jour-là, la Nourriture jamais au-delà de la réserve. Ni les
 * récoltes, ni la tournée d'hiver, ni les quêtes. Une éolienne arrêtée ou une cabane hors saison ne donne rien, ni le plus.
 */
export const METIERS = { plus: 1 };
/** Ce que l'école de métiers ajoute à chaque exemplaire producteur (0 sans elle). */
export const plusMetiers = (game) => (compte(game, 'metiers') ? METIERS.plus : 0);
/** Ce que donne un exemplaire de l'éolienne ou d'un bâtiment de PRODUCTION, école de métiers comprise. */
export function parExemplaire(game, type) {
  const base = type === 'eolienne' ? EOLIENNE_ENERGIE : (PRODUCTION[type]?.materials || PRODUCTION[type]?.food || 0);
  return base ? base + plusMetiers(game) : 0;
}

const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
// Nombres entiers dans les phrases (l'état garde ses dixièmes ; on n'arrondit que ce qu'on écrit).
export const entierBas = (n) => Math.floor(round1(n)); // ce que le joueur possède
export const entierHaut = (n) => Math.ceil(round1(n)); // ce qu'il manque
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v.filter(isObj) : []);

// ───────── Lectures ─────────

/** Bâtiments debout : ceux du départ (parcelle-1…) puis ceux construits, sans doublon ni type inconnu. */
export function batimentsDuVillage(game) {
  const out = [];
  const seen = new Set();
  const add = (id, type) => { if (!seen.has(id)) { seen.add(id); out.push({ id, type }); } };
  for (const [type, n] of Object.entries(DEPART)) for (let k = 1; k <= n; k++) add(`${type}-${k}`, type);
  for (const b of list(game.batiments)) if (own(BATIMENTS, b.type) && typeof b.id === 'string') add(b.id, b.type);
  return out;
}

export const compte = (game, type) => batimentsDuVillage(game).filter((b) => b.type === type).length;
export const aBati = (game, id) => batimentsDuVillage(game).some((b) => b.id === id);

/** Logements : 2 places par chalet au départ (plus avec l'École, placesParChalet). */
export function logements(game) {
  const places = compte(game, 'chalet') * placesParChalet(game);
  const habitants = Math.max(0, Math.floor(Number(game.habitants) || 0));
  return { places, habitants, libres: Math.max(0, places - habitants) };
}

/** Nourriture gardée au plus, sans la Place : le départ et les greniers (l'objectif d'automne se mesure à lui). */
export const stockageBase = (game) => STOCKAGE + GRENIER_STOCKAGE * compte(game, 'grenier');
/** Nourriture gardée au plus : le stockage de base, plus la Place. */
export const stockage = (game) => stockageBase(game) + valeur(game, 'stockagePlace');

const mois = (day) => Number(day.slice(5, 7));
/** Le potager produit de mai à octobre ; il dort de novembre à avril. */
export const potagerOuvert = (day) => mois(day) >= 5 && mois(day) <= 10;

const lieuDe = (id) => {
  const type = String(id).replace(/-\d+$/, '');
  return own(BATIMENTS, type) ? BATIMENTS[type].culture ?? null : null;
};

/** Nourriture d'une récolte selon le lieu : le potager suit les Champs, la petite serre suit l'Atelier. */
export const recolteDe = (game, lieu) => valeur(game, lieu === 'serre' ? 'recolteSerre' : 'recoltePotager');
/** Nourriture pour accueillir une famille (Mairie). */
export const prixFamille = (game) => valeur(game, 'prixFamille');

/** Coût d'un semis à cette date : { energy (total), chauffage (part du chauffage, 0 hors saison froide) }. */
export function coutSemis(id, day) {
  const lieu = lieuDe(id);
  const chauffage = lieu === 'serre' && !potagerOuvert(day) ? CHAUFFAGE : 0;
  return { energy: (lieu === 'serre' ? SEMIS.serre : SEMIS.potager) + chauffage, chauffage };
}

/** Jours travaillés (au moins une quête payée, non remballée) après `apres` et jusqu'à `jusqua` inclus. */
export function joursTravailles(ledger, apres, jusqua) {
  const keys = new Set(ledger.map((e) => e.key));
  const days = new Set();
  for (const e of ledger) {
    if (e.type !== 'reward' || typeof e.day !== 'string' || e.day <= apres || e.day > jusqua) continue;
    if (!keys.has(reverseKey(e.taskId, e.occurrence))) days.add(e.day);
  }
  return days.size;
}

/**
 * Jours de visite (lot J) : jours avec une ligne d'ouverture au registre (bonus:ouverture:{jour}, lue sur la clé, donc
 * aussi pour une entrée de plus de 60 jours réduite à sa clé) ou une quête payée non remballée, après `apres` et
 * jusqu'à `jusqua` inclus.
 */
export function joursVisites(ledger, apres, jusqua) {
  const keys = new Set(ledger.map((e) => e.key));
  const days = new Set();
  for (const e of ledger) {
    let d = null;
    if (typeof e.key === 'string' && e.key.startsWith('bonus:ouverture:')) d = e.key.slice('bonus:ouverture:'.length);
    else if (e.type === 'reward' && typeof e.day === 'string' && !keys.has(reverseKey(e.taskId, e.occurrence))) d = e.day;
    if (d && d > apres && d <= jusqua) days.add(d);
  }
  return days.size;
}

/**
 * État d'un emplacement de culture : { id, lieu, semee, semeLe, jours, reste, mure }. Au potager, ce qui est en terre
 * mûrit d'un coup le 1er novembre (sans perte) ; la serre suit seulement les jours de visite. Un jour de visite pendant
 * un gel ou sous la neige (imprevus.js) ne compte pas.
 */
export function etatCulture(game, ledger, id, now) {
  const today = gameDay(now);
  const lieu = lieuDe(id);
  const c = list(game.parcelles).find((p) => p.id === id);
  if (!c || typeof c.semeLe !== 'string') return { id, lieu, semee: false, semeLe: null, jours: 0, reste: 0, mure: false };
  const jours = joursVisites(ledger, c.semeLe, today) - joursGeles(game, ledger, id, c.semeLe, today);
  const pousse = valeur(game, 'joursPousse');
  const gel = lieu === 'potager' && today >= `${c.semeLe.slice(0, 4)}-11-01`;
  const mure = gel || jours >= pousse;
  return { id, lieu, semee: true, semeLe: c.semeLe, jours, reste: mure ? 0 : pousse - jours, mure };
}

// ───────── Raisons écrites ─────────

/**
 * Ce qui manque pour payer `cout` ({ permis?, energy?, materials?, food? }), ressource par ressource, en entiers arrondis
 * vers le haut : { permis, energy, materials, food }, 0 quand il y en a assez (les pastilles de prix, lot L).
 */
export function manqueDetail(game, cout) {
  const reste = (n) => (n > 0 ? entierHaut(n) : 0);
  return {
    permis: Math.max(0, (cout.permis || 0) - Math.max(0, Math.floor(Number(game.permis?.dispo) || 0))),
    energy: reste(round1((cout.energy || 0) - game.resources.energy)),
    materials: reste(round1((cout.materials || 0) - game.resources.materials)),
    food: reste(round1((cout.food || 0) - (Number(game.resources.food) || 0))), // une commande de visiteur (visiteurs.js)
  };
}

/** Ce qui manque pour payer `cout`, en une phrase, ou null. Même ordre que le HUD et les prix : permis, Énergie, Matériaux, Nourriture. */
export function manque(game, cout) {
  const d = manqueDetail(game, cout);
  const parts = [];
  if (d.permis) parts.push(`${d.permis} permis`);
  if (d.energy) parts.push(`${d.energy} Énergie`);
  if (d.materials) parts.push(`${d.materials} ${d.materials < 2 ? 'Matériau' : 'Matériaux'}`);
  if (d.food) parts.push(`${d.food} Nourriture`);
  if (!parts.length) return null;
  return `Il manque ${parts.length > 2 ? `${parts.slice(0, -1).join(', ')} et ${parts.at(-1)}` : parts.join(' et ')}.`;
}

// Numéro (à partir de 1) d'un emplacement d'après son identifiant (serre-2 → 2), ou 0 s'il n'est pas de ce type.
const numeroDe = (type, id) => {
  const m = typeof id === 'string' && id.startsWith(`${type}-`) && /^\d+$/.test(id.slice(type.length + 1)) ? Number(id.slice(type.length + 1)) : 0;
  return id === `${type}-${m}` ? m : 0;
};

// Premier emplacement libre d'un type (numéro à partir de 1).
function premierLibre(game, type) {
  const pris = new Set(batimentsDuVillage(game).map((b) => b.id));
  let k = 1;
  while (pris.has(`${type}-${k}`)) k++;
  return k;
}

/** Rang qu'exige le n-ième exemplaire d'un bâtiment (identifiant de RANGS) : celui du catalogue, sauf règle propre à cet exemplaire. */
export const rangRequis = (type, n) => BATIMENTS[type].rangParExemplaire?.[n] ?? BATIMENTS[type].rang;
/** Exemplaires d'un bâtiment que ce nombre d'habitants permet (ceux dont le rang est atteint) : 3 chalets avant le Bourg, 5 dès lui. */
export function exemplairesPermis(type, habitants) {
  const p = rangDuVillage(habitants).palier;
  let n = 0;
  for (let k = 1; k <= BATIMENTS[type].max; k++) if (RANGS.findIndex((r) => r.id === rangRequis(type, k)) <= p) n++;
  return n;
}
/** Prix du n-ième exemplaire d'un bâtiment : celui du catalogue, sauf prix propre à cet exemplaire. */
export const coutDe = (type, n) => BATIMENTS[type].coutParExemplaire?.[n] ?? BATIMENTS[type].cout;
/** Numéro de l'exemplaire visé : celui de l'emplacement `id` (serre-3), sinon le premier libre. */
export const exemplaireVise = (game, type, id) => numeroDe(type, id) || premierLibre(game, type);

/**
 * Pourquoi on ne peut pas construire ce bâtiment maintenant (ou null). Ordre : maximum, rang, prérequis, coût. `id`
 * (facultatif) : l'emplacement visé (serre-2) ; sans lui, le premier libre. Le rang est celui de cet exemplaire.
 */
export function refusConstruire(game, type, id) {
  if (!own(BATIMENTS, type)) return 'Bâtiment inconnu.';
  const def = BATIMENTS[type];
  if (compte(game, type) >= def.max) return def.max === 1 ? `Il y a déjà ${def.un} au village.` : `Plus d’emplacement libre pour ${def.un}.`;
  const n = numeroDe(type, id) || premierLibre(game, type);
  const besoin = RANGS.find((r) => r.id === rangRequis(type, n));
  const h = logements(game).habitants;
  if (besoin && h < besoin.min) {
    const encore = `encore ${besoin.min - h} habitant${besoin.min - h > 1 ? 's' : ''}`;
    // règle propre à l'exemplaire : la phrase le nomme (« la 2e petite serre »), pour qu'on ne croie pas le bâtiment entier verrouillé
    const lequel = `${def.un.startsWith('une ') ? 'la' : 'le'} ${n}e ${def.un.replace(/^une? /, '')}`;
    return def.rangParExemplaire?.[n] ? `Il faut d’abord le rang ${besoin.name} pour ${lequel}\u00a0: ${encore}.` : `${besoin.name}\u00a0: ${encore}.`;
  }
  if (def.prerequis && !compte(game, def.prerequis)) return `Il faut d’abord ${BATIMENTS[def.prerequis].un}.`;
  return manque(game, coutDe(type, n));
}

/** Pourquoi on ne peut pas semer à cet emplacement maintenant (ou null). */
export function refusSemer(game, ledger, id, now) {
  const lieu = lieuDe(id);
  if (!lieu) return 'On ne sème pas ici.';
  if (!aBati(game, id)) return lieu === 'serre' ? 'Il faut d’abord une petite serre.' : 'Il faut d’abord une parcelle ici.';
  if (etatCulture(game, ledger, id, now).semee) return 'C’est déjà semé.';
  const day = gameDay(now);
  if (lieu === 'potager' && !potagerOuvert(day)) return 'Le potager dort de novembre à avril\u00a0: sème dans la petite serre.';
  return manque(game, { energy: coutSemis(id, day).energy });
}

/** Pourquoi on ne peut pas récolter maintenant (ou null). */
export function refusRecolter(game, ledger, id, now) {
  const st = etatCulture(game, ledger, id, now);
  if (!st.semee) return 'Rien n’est semé ici.';
  if (!st.mure) return `Pas encore mûr\u00a0: encore ${st.reste} jour${st.reste > 1 ? 's' : ''} de passage.`;
  return null; // réserve pleine : la récolte se fait quand même, ce qui ne tient pas est perdu (recolter)
}

/** Pourquoi on ne peut pas accueillir une famille maintenant (ou null). */
export function refusAccueillir(game) {
  const l = logements(game);
  if (!l.places) return 'Il faut d’abord un chalet.';
  if (!l.libres) return 'Aucun logement libre\u00a0: rebâtis un chalet.';
  const m = round1(prixFamille(game) - game.resources.food);
  return m > 0 ? `Il manque ${entierHaut(m)} Nourriture.` : null;
}

// ───────── Gestes ─────────

function pay(g, cout) {
  g.resources.energy = round1(g.resources.energy - (cout.energy || 0));
  g.resources.materials = round1(g.resources.materials - (cout.materials || 0));
}

/**
 * Construit. params : { type, id } ; id (facultatif) = l'emplacement touché sur la carte (chalet-3…), sinon le premier
 * libre. Événement { type: 'construction', id, batiment, cout }. Un producteur (éolienne, PRODUCTION) bâti pendant la
 * visite donne aussitôt sa part du jour (lot J), une fois par jour comme au passage du temps.
 */
export function construire(tasks, game, ledger, params, now) {
  const ctx = new Ctx(tasks, game, ledger, params, now);
  const type = params.type;
  const refus = refusConstruire(ctx.game, type, params.id);
  if (refus) throw new Error(refus);
  const taken = new Set(batimentsDuVillage(ctx.game).map((b) => b.id));
  let id = params.id;
  if (id !== undefined && id !== null) {
    const k = typeof id === 'string' && id.startsWith(`${type}-`) ? Number(id.slice(type.length + 1)) : NaN;
    if (!(Number.isInteger(k) && k >= 1 && k <= BATIMENTS[type].max && id === `${type}-${k}`)) throw new Error('Emplacement inconnu.');
    if (taken.has(id)) throw new Error('Cet emplacement est déjà bâti.');
  } else {
    let k = 1;
    while (taken.has(`${type}-${k}`)) k++;
    id = `${type}-${k}`;
  }
  const g = structuredClone(ctx.game);
  const cout = { ...coutDe(type, Number(id.slice(type.length + 1))) };
  pay(g, cout);
  g.batiments = [...list(g.batiments), { id, type }];
  ctx.game = g;
  ctx.events.push({ type: 'construction', id, batiment: type, cout });
  if (type === 'eolienne') produireEolienne(ctx, false);
  else if (type === 'centrale') produireCentrale(ctx);
  else if (Object.hasOwn(PRODUCTION, type)) produireBatiments(ctx);
  suivreObjectifs(ctx);
  return ctx.result();
}

/** Sème. params : { id } (parcelle-n ou serre-n). Événement { type: 'semis', id, lieu, cout, chauffage }. */
export function semer(tasks, game, ledger, params, now) {
  const ctx = new Ctx(tasks, game, ledger, params, now);
  const refus = refusSemer(ctx.game, ctx.ledger, params.id, now);
  if (refus) throw new Error(refus);
  const g = structuredClone(ctx.game);
  const { energy, chauffage } = coutSemis(params.id, ctx.day);
  const cout = { energy, materials: 0 };
  pay(g, cout);
  g.parcelles = [...list(g.parcelles).filter((p) => p.id !== params.id), { id: params.id, semeLe: ctx.day }];
  ctx.game = g;
  ctx.events.push({ type: 'semis', id: params.id, lieu: lieuDe(params.id), cout, chauffage });
  suivreObjectifs(ctx);
  return ctx.result();
}

/**
 * Récolte une culture mûre : +Nourriture, plafonnée par le stockage (`perdu` : ce qui n'a pas tenu, dit au joueur).
 * Réserve déjà pleine : la récolte se fait quand même, tout est perdu et la place se libère (décision d'Alex du 7 octobre
 * 2026 au soir : un village plein ne pouvait plus atteindre l'objectif d'hiver ; la fiche prévient avant le geste). Un ours
 * en visite (imprevus.js) prend sa part et repart.
 * Événement { type: 'recolte', id, lieu, nourriture, perdu, stock, max, ours? (Nourriture prise par l'ours) }.
 */
export function recolter(tasks, game, ledger, params, now) {
  const ctx = new Ctx(tasks, game, ledger, params, now);
  const refus = refusRecolter(ctx.game, ctx.ledger, params.id, now);
  if (refus) throw new Error(refus);
  const g = structuredClone(ctx.game);
  const max = stockage(g);
  const lieu = lieuDe(params.id);
  const { mange, degats } = degatsALaRecolte(g, params.id, recolteDe(g, lieu), now);
  const recolte = recolteDe(g, lieu) - mange;
  const nourriture = round1(Math.max(0, Math.min(recolte, max - g.resources.food))); // jamais négative, même au-dessus du stockage
  g.resources.food = round1(g.resources.food + nourriture);
  g.parcelles = list(g.parcelles).filter((p) => p.id !== params.id);
  if (Array.isArray(g.degats)) g.degats = degats;
  noterRecolteHiver(g, lieu, ctx.day); // objectif d'hiver : les récoltes de serre (objectifs.js)
  ctx.game = g;
  ctx.events.push({ type: 'recolte', id: params.id, lieu, nourriture, perdu: round1(recolte - nourriture), stock: g.resources.food, max, ...(mange ? { ours: mange } : {}) });
  suivreObjectifs(ctx);
  return ctx.result();
}

/**
 * Accueille une famille : −Nourriture, +1 habitant. Événements { type: 'famille', habitants, nourriture } et, au
 * changement de rang, { type: 'rang', id, name, habitants } suivi du permis du nouveau rang (permis:rang:{palier},
 * événement { type: 'permis', source: 'rang', dispo }).
 */
export function accueillir(tasks, game, ledger, params, now) {
  const ctx = new Ctx(tasks, game, ledger, params, now);
  const refus = refusAccueillir(ctx.game);
  if (refus) throw new Error(refus);
  const g = structuredClone(ctx.game);
  const prix = prixFamille(g);
  g.resources.food = round1(g.resources.food - prix);
  ctx.game = g;
  installerFamille(ctx, prix);
  suivreObjectifs(ctx);
  return ctx.result();
}

/**
 * Une famille s'installe, accueillie (accueillir) ou venue avec la commande de la famille du Sud (livrer, visiteurs.js) :
 * +1 habitant. La place libre se vérifie avant. Événements { type: 'famille', habitants, nourriture, ...extra } et, au
 * changement de rang, { type: 'rang', id, name, habitants } suivi du permis du nouveau rang (permisDeRang).
 */
export function installerFamille(ctx, nourriture, extra = {}) {
  const avant = rangDuVillage(logements(ctx.game).habitants);
  const habitants = logements(ctx.game).habitants + 1;
  ctx.game = { ...ctx.game, habitants };
  ctx.events.push({ type: 'famille', habitants, nourriture, ...extra });
  const apres = rangDuVillage(habitants);
  if (apres.palier > avant.palier) {
    ctx.events.push({ type: 'rang', id: apres.id, name: apres.name, habitants });
    permisDeRang(ctx, apres.palier);
  }
}

/** Énergie de l'éolienne qui reste acquise pour ce jour : productions moins reprises (0, ou celle d'un jour). */
export function eolienneDuJour(ledger, day) {
  return round1(ledger.filter((e) => e.type === 'prod' && e.batiment === 'eolienne' && e.day === day)
    .reduce((s, e) => s + (Number(e.energy) || 0), 0));
}

// Première clé libre de la série : base, puis base:2, base:3… (après une reprise d'avant le lot J).
function cleLibre(ledger, base) {
  if (!hasKey(ledger, base)) return base;
  let k = 2;
  while (hasKey(ledger, `${base}:${k}`)) k++;
  return `${base}:${k}`;
}

/**
 * Production de l'éolienne, appelée par advanceTime (quests.js) à chaque passage du temps (lot J) : le premier du jour
 * inscrit prod:eolienne:{jour} au registre. Jamais deux fois : rien si l'Énergie du jour est déjà acquise (une reprise
 * d'avant le lot J la fait reverser sous prod:eolienne:{jour}:2, :3…). Une éolienne en panne ou sous la neige
 * (imprevus.js) ne produit rien : au premier passage du jour (`premier`), événement { type: 'eolienne-arretee', energy
 * (ce qu'elle aurait donné), neige (vrai si toutes celles qui sont arrêtées sont sous la neige) }.
 */
export function produireEolienne(ctx, premier) {
  const eoliennes = batimentsDuVillage(ctx.game).filter((b) => b.type === 'eolienne');
  if (!eoliennes.length || eolienneDuJour(ctx.ledger, ctx.day) > 0) return;
  const arretees = eoliennes.map((b) => degatDe(ctx.game, b.id, ctx.now)).filter(Boolean);
  const enPanne = arretees.length;
  if (enPanne && premier) {
    ctx.events.push({ type: 'eolienne-arretee', energy: parExemplaire(ctx.game, 'eolienne') * enPanne, neige: arretees.every((d) => d.type === 'neige') });
  }
  const n = eoliennes.length - enPanne;
  if (!n) return;
  const key = cleLibre(ctx.ledger, `prod:eolienne:${ctx.day}`);
  ctx.append({ key, at: toISO(ctx.now), day: ctx.day, type: 'prod', batiment: 'eolienne', pe: 0, energy: parExemplaire(ctx.game, 'eolienne') * n, materials: 0 }, 'eolienne');
}

/**
 * Production de la centrale solaire, appelée par advanceTime (quests.js) comme celle de l'éolienne : le premier passage du
 * jour inscrit prod:centrale:{jour} au registre, une fois par jour. `ctx.params.meteo` : la prévision reçue du serveur
 * (sans elle, ou bâtie au cours d'un geste, le mois décide). La neige ne l'ensevelit pas.
 */
export function produireCentrale(ctx) {
  if (!compte(ctx.game, 'centrale') || aDonne(netDuJour(ctx.ledger, ctx.day, 'centrale'))) return;
  const energy = (energieSolaire(ctx.day, soleilDuJour(ctx.game, ctx.params.meteo, ctx.day)) + plusMetiers(ctx.game)) * compte(ctx.game, 'centrale');
  const key = cleLibre(ctx.ledger, `prod:centrale:${ctx.day}`);
  ctx.append({ key, at: toISO(ctx.now), day: ctx.day, type: 'prod', batiment: 'centrale', pe: 0, energy, materials: 0 }, 'centrale');
}

/**
 * La tournée d'hiver (Garage niveau 3, quartiers.js) : de novembre à avril, à la visite du jour, de la Nourriture en plus,
 * jamais au-delà de la réserve (réserve pleine : rien, le passage suivant du même jour réessaie, comme le poulailler).
 * Une fois par jour, au registre sous prod:tournee:{jour}, événement de récompense source 'tournee'.
 */
export function produireTournee(ctx) {
  const n = tourneeDe(ctx.game);
  if (!n || !tourneeOuverte(ctx.day) || aDonne(netDuJour(ctx.ledger, ctx.day, 'tournee'))) return;
  const food = round1(Math.min(n, Math.max(0, stockage(ctx.game) - ctx.game.resources.food)));
  if (!(food > 0)) return;
  const key = cleLibre(ctx.ledger, `prod:tournee:${ctx.day}`);
  ctx.append({ key, at: toISO(ctx.now), day: ctx.day, type: 'prod', batiment: 'tournee', pe: 0, energy: 0, materials: 0, food }, 'tournee');
}

/** Ce qu'un bâtiment producteur (PRODUCTION) a donné et qui reste acquis ce jour-là : productions moins reprises. */
export function productionDuJour(ledger, day, type) {
  return netDuJour(ledger, day, type)[PRODUCTION[type].materials ? 'materials' : 'food'];
}

/** Tout ce qu'un producteur a donné et qui reste acquis ce jour-là, ressource par ressource (le sirop compte en Énergie). */
export function netDuJour(ledger, day, type) {
  const net = { energy: 0, materials: 0, food: 0 };
  for (const e of ledger) if (e.type === 'prod' && e.batiment === type && e.day === day) for (const k of Object.keys(net)) net[k] += Number(e[k]) || 0;
  for (const k of Object.keys(net)) net[k] = round1(net[k]);
  return net;
}
const aDonne = (net) => net.energy > 0 || net.materials > 0 || net.food > 0;

/**
 * Ce que chaque producteur a donné et qui reste acquis ce jour-là, l'éolienne, la centrale, ceux de PRODUCTION puis la
 * tournée d'hiver, sans
 * ceux qui n'ont rien donné : [{ type, energy, materials, food }]. Le P.-S. de la lettre du matin le dit (lot J).
 */
export const PRODUCTEURS = ['eolienne', 'centrale', ...Object.keys(PRODUCTION), 'tournee']; // la tournée d'hiver n'est pas un bâtiment
export function productionsDuJour(ledger, day) {
  return PRODUCTEURS.map((type) => ({ type, ...netDuJour(ledger, day, type) })).filter(aDonne);
}

/** Vrai si ce bâtiment producteur travaille ce jour-là (la cabane à sucre dort hors du temps des sucres). */
export const produitCeJour = (type, day) => !PRODUCTION[type].mois || PRODUCTION[type].mois.includes(mois(day));

/**
 * Production des bâtiments du rang Village, appelée par advanceTime (quests.js), comme celle de l'éolienne : le
 * premier passage du temps du jour inscrit prod:{type}:{jour} au registre, une fois par jour (après une reprise d'avant le
 * lot J, :2, :3…). La Nourriture ne dépasse jamais la réserve : réserve pleine, rien n'est inscrit et le passage suivant
 * du même jour réessaie.
 */
export function produireBatiments(ctx) {
  for (const [type, def] of Object.entries(PRODUCTION)) {
    const n = compte(ctx.game, type);
    if (!n || !produitCeJour(type, ctx.day) || aDonne(netDuJour(ctx.ledger, ctx.day, type))) continue;
    let gain;
    const parJour = parExemplaire(ctx.game, type) * n; // école de métiers comprise
    if (def.materials) gain = { materials: parJour };
    else {
      const food = round1(Math.min(parJour, Math.max(0, stockage(ctx.game) - ctx.game.resources.food)));
      // le sirop : ce que la réserve ne prend pas part au marchand (il faut le quai)
      const sirop = type === 'cabane' && compte(ctx.game, 'quai') ? round1((parJour - food) * SIROP.energie) : 0;
      gain = { materials: 0, food, ...(sirop > 0 ? { energy: sirop } : {}) };
    }
    if (!aDonne({ energy: 0, materials: 0, food: 0, ...gain })) continue;
    const key = cleLibre(ctx.ledger, `prod:${type}:${ctx.day}`);
    ctx.append({ key, at: toISO(ctx.now), day: ctx.day, type: 'prod', batiment: type, pe: 0, energy: 0, ...gain }, type);
  }
}

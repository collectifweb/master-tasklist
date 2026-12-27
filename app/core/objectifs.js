// Objectifs du village (bible §10 et §11, lot 5) : les cinq premiers pas, l'objectif de la saison et le bandeau.
// Les premiers pas appartiennent au jeu, jamais à la liste : rien n'est écrit dans les tâches. Le bandeau les propose
// dans l'ordre, et chaque pas est un constat sur l'état (bâtiments, liste, registre), coché dès qu'il est vrai, même
// avant son tour (demande d'Alex, 7 octobre 2026). Chacun verse une seule fois un coup de pouce au registre sous pas:{id} ;
// l'objectif de saison, sous saison:{saison-année}. Clés uniques : rejouer, recharger ou migrer ne repaie jamais.
// Les gestes de batiments.js et quests.js appellent suivreObjectifs(ctx) à la fin de leur travail.
import { gameDay, weekStart, dayOnly, daysBetween } from './time.js';
import { round1 } from './reward.js';
import { findEntry, hasKey, reverseKey } from './ledger.js';
import { orderByCote } from './cote.js';
import { rangDuVillage } from './village.js';
import {
  batimentsDuVillage, compte, logements, stockage, stockageBase, potagerOuvert, refusConstruire, refusSemer, refusAccueillir,
  etatCulture,
} from './batiments.js';
import { IMPREVUS, degatsActifs } from './imprevus.js';
import { etatEscales } from './escales.js';
import { Ctx } from './quests.js';
import { annoncerPermisDeSaison } from './quartiers.js';
import { allureDe } from './allure.js';
import { familleDabord } from './nourriture.js';

/**
 * Les cinq premiers pas, dans l'ordre de la bible. recompense : { energy?, materials?, food? }, réglée par la
 * simulation (tests/core/simulation.test.mjs) pour qu'à rythme régulier la première famille arrive vers le 6e jour.
 * hiver : le coup de pouce quand le potager dort (novembre à avril). Le pas passe alors par l'atelier et la petite
 * serre, seule à nourrir le village : sans ce supplément, la première famille attendrait deux récoltes de la serre.
 */
export const PREMIERS_PAS = [
  { id: 'chalet', recompense: { materials: 5 } },
  { id: 'tache', recompense: { energy: 2 } },
  { id: 'terminer', recompense: { materials: 5 } },
  { id: 'semer', recompense: { food: 6 }, hiver: { food: 9 } },
  { id: 'famille', recompense: { energy: 3 } },
];
export const PAS_IDS = PREMIERS_PAS.map((p) => p.id);

/**
 * Objectif de chaque saison (récompense : { energy?, materials?, permis? }). L'automne : remplir le grenier ; l'hiver :
 * « Garder la serre allumée », `recoltes` récoltes de petite serre de décembre à février (10 : simulations (j) et (k),
 * mesuré le 7 octobre 2026 au soir, réserve pleine sans effet sur la récolte : du 12 au 31 janvier au rythme de l'essai, le
 * 19 janvier à une quête un jour sur deux, du 13 décembre au 2 janvier à deux ou trois par jour, avec deux serres et des
 * jours de pousse raccourcis par les niveaux). L'été s'affiche « à venir » ; le printemps est plus bas (lot N).
 * Au ralenti (allure.js, lot A), la cible est réduite, la récompense la même : `partRalenti` du grenier à l'automne,
 * `recoltesRalenti` récoltes l'hiver. Réglées par la simulation (k), mesuré le 7 octobre 2026 au soir : à 6 récoltes, le
 * joueur à une quête tous les quatre jours atteint l'objectif d'hiver le 29 janvier (départ du 1er juillet) ou le 20 février
 * (départ du 7 octobre, où il n'en fait jamais 10). À une quête par semaine, 2 à 4 récoltes. À l'automne, le grenier se remplit
 * d'ordinaire avant que l'allure puisse descendre ; à moitié, le joueur très lent parti l'été l'atteint le 1er septembre au
 * lieu du 19.
 * Le printemps : « Faire les sucres » (lot N, choix d'Alex du 9 octobre 2026), un geste du 1er mars au 30 avril, sans
 * cabane : le village entaille les érables de l'île. Son prix en Nourriture suit le stockage de base (`part`, au ralenti
 * `partRalenti`) ; avoir la Nourriture ne suffit pas, il faut la partie de sucre (faireLesSucres). L'été reste « à venir ».
 */
export const OBJECTIFS_SAISON = {
  automne: { id: 'grenier', partRalenti: 0.5, recompense: { energy: 3, materials: 10, permis: 1 } },
  hiver: { id: 'serre', recoltes: 10, recoltesRalenti: 6, recompense: { energy: 3, materials: 10, permis: 1 } },
  printemps: { id: 'sucres', part: 0.5, partRalenti: 0.25, recompense: { energy: 3, materials: 10, permis: 1 } },
};

/** Prix de la partie de sucre en Nourriture : la moitié du stockage de base (au ralenti, le quart), arrondi au-dessus. */
export const prixPartieDeSucre = (game, ralenti = false) => {
  const o = OBJECTIFS_SAISON.printemps;
  return Math.ceil(stockageBase(game) * (ralenti ? o.partRalenti : o.part));
};

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v.filter(isObj) : []);
const pasKey = (id) => `pas:${id}`;
const saisonKey = (cle) => `saison:${cle}`;

// Constat de chaque pas sur l'état : vrai dès que le joueur l'a fait, quel que soit le moment.
const CONSTATS = {
  chalet: (tasks, game) => compte(game, 'chalet') > 0,
  tache: (tasks) => tasks.length > 0,
  terminer: (tasks, game, ledger) => tasks.some((t) => t.status === 'done' || t.doneAt || t.lastDone)
    || ledger.some((e) => String(e.key).startsWith('reward:')),
  semer: (tasks, game) => list(game.parcelles).some((p) => typeof p.semeLe === 'string'),
  famille: (tasks, game) => logements(game).habitants > 0,
};

/** Récoltes de petite serre comptées pour l'hiver `cle` (hiver-AAAA), d'après game.recoltesHiver = { cle, n }. */
export function recoltesHiver(game, cle) {
  const r = game.recoltesHiver;
  return isObj(r) && r.cle === cle ? Math.max(0, Math.floor(Number(r.n)) || 0) : 0;
}

/** Récolte faite (recolter, batiments.js) : une récolte de serre en hiver compte pour l'objectif. Modifie `g` (une copie). */
export function noterRecolteHiver(g, lieu, day) {
  const s = saisonDe(day);
  if (lieu !== 'serre' || s.id !== 'hiver') return;
  g.recoltesHiver = { cle: s.cle, n: recoltesHiver(g, s.cle) + 1 };
}

// Avancée de chaque objectif de saison : { stock, max } ; atteint quand stock ≥ max. Le grenier se mesure au stockage de
// base (départ et greniers) : monter la Place ne rend pas l'objectif plus dur. `ralenti` : la cible réduite (allure).
// Les sucres : { stock, max, faite, geste, familles } ; la Nourriture prête sur le prix, mais atteint seulement une fois
// faite ; `familles` : une place libre au chalet garde d'abord la Nourriture de la prochaine famille (familleDabord).
const AVANCEE = {
  grenier: (game, cle, ralenti) => ({ stock: round1(game.resources.food), max: ralenti ? Math.ceil(stockageBase(game) * OBJECTIFS_SAISON.automne.partRalenti) : stockageBase(game) }),
  serre: (game, cle, ralenti) => ({ stock: recoltesHiver(game, cle), max: ralenti ? OBJECTIFS_SAISON.hiver.recoltesRalenti : OBJECTIFS_SAISON.hiver.recoltes }),
  sucres: (game, cle, ralenti) => {
    const max = prixPartieDeSucre(game, ralenti);
    const faite = game.sucres === cle;
    return { stock: faite ? max : Math.min(round1(game.resources.food), max), max, faite, geste: true, familles: !faite && !!familleDabord(game, max, '') };
  },
};
const auRalenti = (game, ledger, day) => allureDe(game, ledger, day).niveau === 'ralenti';
const atteint = (id, game, cle, ralenti) => { const a = AVANCEE[id](game, cle, ralenti); return a.geste ? a.faite : a.stock >= a.max; };

/** Saison du vrai calendrier pour un jour de jeu : { id, cle }. L'hiver de décembre 2026 à février 2027 est hiver-2026. */
export function saisonDe(day) {
  const y = Number(day.slice(0, 4));
  const m = Number(day.slice(5, 7));
  const id = m >= 9 && m <= 11 ? 'automne' : m === 12 || m <= 2 ? 'hiver' : m <= 5 ? 'printemps' : 'ete';
  return { id, cle: `${id}-${id === 'hiver' && m <= 2 ? y - 1 : y}` };
}

/**
 * Premiers pas : { courant (id du pas à faire, ou null), faits, total, pas: [{ id, fait (jour atteint, ou null) }] }.
 * Lecture pure de l'état noté (game.premiersPas), complétée par le registre si l'état a perdu sa mémoire.
 */
export function etatPremiersPas(tasks, game, ledger = []) {
  const notes = isObj(game.premiersPas) ? game.premiersPas : {};
  const pas = PAS_IDS.map((id) => ({ id, fait: typeof notes[id] === 'string' ? notes[id] : findEntry(ledger, pasKey(id))?.day ?? null }));
  return { courant: pas.find((p) => !p.fait)?.id ?? null, faits: pas.filter((p) => p.fait).length, total: PAS_IDS.length, pas };
}

// Première quête à faire, dans l'ordre de la Cote (celle que la liste montre en tête).
const premiereQuete = (tasks, now) => orderByCote(tasks.filter((t) => t.status === 'todo' && !t.readonly), now)[0] ?? null;

// Premier emplacement libre d'un type (chalet-1…).
function emplacementLibre(game, type) {
  const pris = new Set(batimentsDuVillage(game).map((b) => b.id));
  let k = 1;
  while (pris.has(`${type}-${k}`)) k++;
  return `${type}-${k}`;
}

/**
 * Prochain geste du pas courant : { pas, geste ('construire' | 'ajouter' | 'terminer' | 'semer' | 'accueillir'), cible
 * (emplacement ou identifiant de quête, ou null), raison (ce qui manque, écrit par le cœur, ou null) } ; null quand les
 * cinq pas sont faits. L'hiver, « semer » passe par l'atelier puis la petite serre.
 */
export function prochainGeste(tasks, game, ledger, now) {
  const { courant } = etatPremiersPas(tasks, game, ledger);
  if (!courant) return null;
  const out = (geste, cible, raison) => ({ pas: courant, geste, cible, raison: raison ?? null });
  if (courant === 'chalet') return out('construire', emplacementLibre(game, 'chalet'), refusConstruire(game, 'chalet'));
  if (courant === 'tache') return out('ajouter', null, null);
  if (courant === 'terminer') return out('terminer', premiereQuete(tasks, now)?.id ?? null, null);
  if (courant === 'semer') {
    if (potagerOuvert(gameDay(now))) {
      const p = batimentsDuVillage(game).find((b) => b.type === 'parcelle')?.id ?? 'parcelle-1';
      return out('semer', p, refusSemer(game, ledger, p, now));
    }
    for (const type of ['atelier', 'serre']) if (!compte(game, type)) return out('construire', `${type}-1`, refusConstruire(game, type));
    return out('semer', 'serre-1', refusSemer(game, ledger, 'serre-1', now));
  }
  const chalet = batimentsDuVillage(game).find((b) => b.type === 'chalet')?.id ?? null;
  return out('accueillir', chalet, refusAccueillir(game));
}

/**
 * Objectif de la saison en cours : { id, cle, objectif, atteint, stock, max, ralenti } (automne : la Nourriture sur le
 * stockage de base ; hiver : les récoltes de serre sur leur nombre ; au ralenti, la cible réduite), ou { id, cle, objectif:
 * null, atteint: false, aVenir: true } pour une saison qui n'en a pas encore.
 */
export function objectifSaison(game, ledger, now) {
  const day = gameDay(now);
  const s = saisonDe(day);
  const obj = OBJECTIFS_SAISON[s.id];
  if (!obj) return { id: s.id, cle: s.cle, objectif: null, atteint: false, aVenir: true };
  const ralenti = auRalenti(game, ledger, day);
  return { id: s.id, cle: s.cle, objectif: obj.id, atteint: hasKey(ledger, saisonKey(s.cle)), ...AVANCEE[obj.id](game, s.cle, ralenti), ralenti };
}

// Quêtes payées cette semaine (lundi à aujourd'hui, remballées exclues), jours où il y en a eu au moins une, et le compte
// de chaque jour, du lundi au dimanche (parJour : 7 nombres ; les jours à venir restent à 0), avec la place d'aujourd'hui.
function semaineDe(ledger, day) {
  const debut = weekStart(day);
  const keys = new Set(ledger.map((e) => e.key));
  const payees = ledger.filter((e) => e.type === 'reward' && typeof e.day === 'string' && e.day >= debut && e.day <= day
    && !keys.has(reverseKey(e.taskId, e.occurrence)));
  const parJour = [0, 0, 0, 0, 0, 0, 0];
  for (const e of payees) parJour[daysBetween(debut, e.day)] += 1;
  return { quetes: payees.length, jours: new Set(payees.map((e) => e.day)).size, parJour, aujourdhui: daysBetween(debut, day) };
}

/**
 * Ce qui se passe aujourd'hui au village (l'Orée simplifiée, case « Aujourd'hui » du bandeau), lecture pure, dans
 * l'ordre où le bandeau les montre :
 * - { id: 'echeances', n } : quêtes à faire dont l'échéance tombe aujourd'hui ou est passée (le filtre « Aujourd'hui ») ;
 * - { id: 'degat', type, cible } : un bâtiment touché (panne, ours, gel, neige), un par dégât en cours ;
 * - { id: 'escale' } : des plaisanciers attendent au phare ;
 * - { id: 'recoltes', n, cible } : cultures mûres à récolter (cible : la première) ;
 * - { id: 'imprevu', imprevu } : un bon imprévu reçu aujourd'hui (aurore, pêche, trouvaille, orignal).
 * La tempête annoncée a sa propre rangée ; la commande du visiteur, le repas et l'objectif de saison sont dans la fiche du rang.
 */
export function faitsDuJour(tasks, game, ledger, now) {
  const day = gameDay(now);
  const out = [];
  const echeances = tasks.filter((t) => t.status === 'todo' && dayOnly(t.deadline) && dayOnly(t.deadline) <= day).length;
  if (echeances) out.push({ id: 'echeances', n: echeances });
  for (const d of degatsActifs(game, now)) out.push({ id: 'degat', type: d.type, cible: d.cible });
  const esc = etatEscales(game, ledger, now);
  if (esc.debout && esc.escale === 'attend') out.push({ id: 'escale' });
  const mures = (Array.isArray(game.parcelles) ? game.parcelles : [])
    .filter((p) => p && typeof p.id === 'string' && etatCulture(game, ledger, p.id, now).mure).map((p) => p.id);
  if (mures.length) out.push({ id: 'recoltes', n: mures.length, cible: mures[0] });
  const vus = new Set();
  for (const e of ledger) {
    if (e && e.type === 'imprevu' && e.day === day && Object.hasOwn(IMPREVUS.bons, e.imprevu) && !vus.has(e.imprevu)) {
      vus.add(e.imprevu);
      out.push({ id: 'imprevu', imprevu: e.imprevu });
    }
  }
  return out;
}

/**
 * Bandeau d'objectifs (bible §10 ; l'Orée simplifiée, 26 décembre 2026), lecture pure : { aujourdhui, semaine, saison, rang }.
 * - aujourdhui : { kind: 'pas', …prochainGeste } tant que les premiers pas durent ; ensuite { kind: 'jour', faits }
 *   (faitsDuJour : ce qui se passe aujourd'hui, peut-être rien).
 * - semaine : { kind: 'pas', faits, total, courant, pas } tant que les premiers pas durent, puis { kind: 'semaine', quetes,
 *   jours, parJour, aujourdhui, ouvertes } (quêtes payées cette semaine, sur combien de jours, le compte de chaque jour,
 *   et les quêtes encore à faire).
 * - saison : objectifSaison (montré dans la fiche du rang).
 * - rang : { habitants, nom, suivant, min, cible, encore, part } (part : avancée de 0 à 1 vers le rang suivant).
 */
export function bandeau(tasks, game, ledger, now) {
  const etat = etatPremiersPas(tasks, game, ledger);
  const aujourdhui = etat.courant
    ? { kind: 'pas', ...prochainGeste(tasks, game, ledger, now) }
    : { kind: 'jour', faits: faitsDuJour(tasks, game, ledger, now) };
  const semaine = etat.courant
    ? { kind: 'pas', faits: etat.faits, total: etat.total, courant: etat.courant, pas: etat.pas }
    : { kind: 'semaine', ...semaineDe(ledger, gameDay(now)), ouvertes: tasks.filter((t) => t.status === 'todo').length };
  const h = logements(game).habitants;
  const r = rangDuVillage(h);
  const rang = { habitants: h, nom: r.name, suivant: r.suivant.name, min: r.min, cible: r.suivant.min, encore: r.suivant.encore, part: (h - r.min) / (r.suivant.min - r.min) };
  return { aujourdhui, semaine, saison: objectifSaison(game, ledger, now), rang };
}

// ───────── Suivi, appelé par les gestes ─────────

function suivrePremiersPas(ctx) {
  for (const p of PREMIERS_PAS) {
    const notes = isObj(ctx.game.premiersPas) ? ctx.game.premiersPas : {};
    if (typeof notes[p.id] === 'string') continue;
    const deja = findEntry(ctx.ledger, pasKey(p.id));
    if (deja) { // l'état a perdu sa mémoire : retrouvée au registre, sans repayer
      ctx.game = { ...ctx.game, premiersPas: { ...notes, [p.id]: typeof deja.day === 'string' ? deja.day : ctx.day } };
      continue;
    }
    if (!CONSTATS[p.id](ctx.tasks, ctx.game, ctx.ledger)) continue; // un pas pas encore fait n'empêche pas de cocher les suivants
    ctx.game = { ...ctx.game, premiersPas: { ...notes, [p.id]: ctx.day } };
    const r = p.hiver && !potagerOuvert(ctx.day) ? p.hiver : p.recompense;
    // la Nourriture ne dépasse jamais le stockage : ce qui ne tient pas n'est pas inscrit
    const food = round1(Math.min(r.food || 0, Math.max(0, stockage(ctx.game) - ctx.game.resources.food)));
    ctx.append({ key: pasKey(p.id), at: ctx.iso, day: ctx.day, type: 'pas', pas: p.id, pe: 0, energy: r.energy || 0, materials: r.materials || 0, food }, 'pas', { pas: p.id });
    ctx.events.push({ type: 'premier-pas', id: p.id, energy: r.energy || 0, materials: r.materials || 0, food });
  }
}

function suivreSaison(ctx) {
  const s = saisonDe(ctx.day);
  const obj = OBJECTIFS_SAISON[s.id];
  if (!obj || hasKey(ctx.ledger, saisonKey(s.cle)) || !atteint(obj.id, ctx.game, s.cle, auRalenti(ctx.game, ctx.ledger, ctx.day))) return;
  const r = obj.recompense;
  ctx.append({ key: saisonKey(s.cle), at: ctx.iso, day: ctx.day, type: 'saison', saison: s.cle, objectif: obj.id, pe: 0, energy: r.energy || 0, materials: r.materials || 0, food: 0, permis: r.permis || 0 }, 'saison', { objectif: obj.id });
  ctx.events.push({ type: 'objectif-saison', saison: s.id, cle: s.cle, objectif: obj.id, energy: r.energy || 0, materials: r.materials || 0, permis: r.permis || 0 });
  if (r.permis) annoncerPermisDeSaison(ctx);
}

/** Valide ce qui est devenu vrai : les premiers pas (chacun dès qu'il est vrai), puis l'objectif de la saison. */
export function suivreObjectifs(ctx) {
  suivrePremiersPas(ctx);
  suivreSaison(ctx);
}

// ───────── La partie de sucre (objectif de printemps) ─────────

/** Pourquoi on ne peut pas faire la partie de sucre maintenant (ou null). Ordre : saison, déjà faite, familles d'abord, Nourriture. */
export function refusFaireLesSucres(game, ledger, params, now) {
  const day = gameDay(now);
  const m = Number(day.slice(5, 7));
  if (m <= 2 || m === 12) return 'Le temps des sucres commence le 1er mars.';
  if (m > 4) return 'Le temps des sucres est fini\u00a0: il revient le 1er mars.';
  const { cle } = saisonDe(day);
  if (game.sucres === cle || hasKey(ledger, saisonKey(cle))) return 'La partie de sucre est déjà faite ce printemps.';
  const prix = prixPartieDeSucre(game, auRalenti(game, ledger, day));
  const manque = round1(prix - game.resources.food);
  return familleDabord(game, prix, 'pour la partie de sucre') ?? (manque > 0 ? `Il manque ${Math.ceil(manque)} Nourriture.` : null);
}

/**
 * Fait la partie de sucre : la Nourriture est payée (game.set), game.sucres = printemps-AAAA, puis l'objectif de la
 * saison est validé par suivreObjectifs (registre saison:printemps-AAAA, son permis). Événement { type: 'sucres', nourriture }.
 */
export function faireLesSucres(tasks, game, ledger, params, now) {
  const ctx = new Ctx(tasks, game, ledger, params, now);
  const refus = refusFaireLesSucres(ctx.game, ctx.ledger, params, now);
  if (refus) throw new Error(refus);
  const prix = prixPartieDeSucre(ctx.game, auRalenti(ctx.game, ctx.ledger, ctx.day));
  const g = structuredClone(ctx.game);
  g.resources.food = round1(g.resources.food - prix);
  g.sucres = saisonDe(ctx.day).cle;
  ctx.game = g;
  ctx.events.push({ type: 'sucres', nourriture: prix });
  suivreObjectifs(ctx);
  return ctx.result();
}

/** Tenue : les écrans d'accueil ont été vus (game.accueil = jour). Une seule fois ; ensuite, sans effet. */
export function voirAccueil(tasks, game, ledger, params, now) {
  const ctx = new Ctx(tasks, game, ledger, params, now);
  if (!ctx.game.accueil) ctx.game = { ...ctx.game, accueil: ctx.day };
  return ctx.result();
}

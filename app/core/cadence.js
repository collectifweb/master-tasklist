// Une cadence qui monte avec le village (bible, décisions 55 et 56) : ce qu'une quête rapporte en Énergie et en
// Matériaux grandit avec le rang, à partir du Bourg (le coup de pouce du rang), et chaque semaine trois vieilles quêtes
// valent un peu plus jusqu'au dimanche (la prime de la semaine). La valeur de base d'une quête (ses points d'effort,
// reward.js) ne change pas ; seuls ses gains sont multipliés, après le plafond quotidien. Avant le Bourg, rien ne change.
// Les valeurs se règlent par la simulation (tests/core/simulation.test.mjs, (v)).
import { daysUntil, gameDay, weekStart, weekEnd } from './time.js';
import { orderByCote, taskAgeDays } from './cote.js';
import { RANGS, rangDuVillage } from './village.js';

/** Le coup de pouce du rang : `pas` de plus à chaque rang à partir de `des` (Bourg ×1,25, Ville ×1,5, Ville +1 ×1,75…). */
export const COUP_DE_POUCE = { des: 'bourg', pas: 0.25 };

/**
 * La prime de la semaine : chaque semaine (du lundi au dimanche), les `n` quêtes les mieux classées par la Cote parmi
 * celles qui attendent depuis `ageMin` jours au moins, sans échéance à plus de `echeanceMax` jours (une échéance proche ou
 * dépassée compte) ni récurrence, valent `facteur` fois leurs gains. Ouverte au rang `des`.
 */
export const PRIME = { n: 3, facteur: 1.5, ageMin: 21, echeanceMax: 14, des: 'bourg' };

const palierDe = (id) => RANGS.findIndex((r) => r.id === id);

/** Multiplicateur du rang pour ce nombre d'habitants (1 avant le Bourg). */
export function coupDePouce(habitants) {
  const p = rangDuVillage(habitants).palier;
  const d = palierDe(COUP_DE_POUCE.des);
  return p < d ? 1 : Math.round((1 + COUP_DE_POUCE.pas * (p - d + 1)) * 100) / 100;
}

/** Vrai si une quête peut porter la prime : à faire, sans récurrence, assez vieille, sans échéance lointaine. */
export function eligiblePrime(task, now) {
  if (!task || task.status !== 'todo' || task.recurrence) return false;
  if (taskAgeDays(task, now) < PRIME.ageMin) return false;
  const j = daysUntil(task.deadline, now);
  return j === null || j <= PRIME.echeanceMax;
}

/** Les quêtes à prime d'une nouvelle semaine : identifiants, dans l'ordre de la Cote. */
export function choisirPrime(tasks, now) {
  return orderByCote((tasks || []).filter((t) => eligiblePrime(t, now)), now).slice(0, PRIME.n).map((t) => t.id);
}

/** La prime de la semaine de ce jour : { semaine, fin, ids } (ids vide hors de la semaine notée ou avant le Bourg). */
export function primeDeLaSemaine(game, day) {
  const p = game?.prime;
  const semaine = weekStart(day);
  const ids = p && p.semaine === semaine && Array.isArray(p.ids) ? p.ids.filter((x) => typeof x === 'string') : [];
  return { semaine, fin: weekEnd(day), ids };
}

/**
 * Au premier passage du temps d'une semaine (advanceTime, quests.js), au rang de la prime : note dans la partie les
 * quêtes de la semaine (game.prime = { semaine, ids }). Une fois notées, elles ne changent plus jusqu'au dimanche, même
 * si d'autres quêtes vieillissent ou si l'une d'elles est faite.
 */
export function suivrePrime(ctx) {
  if (palierDe(PRIME.des) > rangDuVillage(ctx.game.habitants).palier) return;
  const semaine = weekStart(ctx.day);
  if (ctx.game.prime?.semaine === semaine) return;
  ctx.game = { ...ctx.game, prime: { semaine, ids: choisirPrime(ctx.tasks, ctx.now) } };
}

/**
 * Multiplicateurs des gains d'une quête terminée (ou d'une étape cochée) ce jour-là : { rang, prime, total }. `prime`
 * vaut PRIME.facteur si la quête est à prime cette semaine, 1 sinon.
 */
export function facteursQuete(game, taskId, now) {
  const rang = coupDePouce(game?.habitants);
  const prime = primeDeLaSemaine(game, gameDay(now)).ids.includes(taskId) ? PRIME.facteur : 1;
  return { rang, prime, total: Math.round(rang * prime * 100) / 100 };
}

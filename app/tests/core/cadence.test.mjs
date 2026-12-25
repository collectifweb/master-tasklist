// Coup de pouce du rang et prime de la semaine (cadence.js, étape 2a de l'île qui grandit, bible décision 56).
// Quêtes fictives génériques, aucune donnée réelle.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  coupDePouce, eligiblePrime, choisirPrime, primeDeLaSemaine, facteursQuete, COUP_DE_POUCE, PRIME, RANGS,
  completeQuest, remballerQuest, advanceTime, openApp, toggleStep, gainPrevu,
} from '../../core/index.js';
import { fresh, step, task } from './helpers.mjs';

// lundi 7 décembre 2026, 10 h à Toronto
const LUNDI = '2026-12-07T15:00:00Z';
const JEUDI = '2026-12-10T15:00:00Z';
const LUNDI_SUIVANT = '2026-12-14T15:00:00Z';
const BOURG = RANGS.find((r) => r.id === 'bourg').min;

// une quête ouverte depuis `age` jours le 7 décembre
const vieille = (id, age, over = {}) => {
  const d = new Date(Date.parse('2026-12-07T12:00:00Z') - age * 864e5).toISOString().slice(0, 10);
  return task({ id, created: d, ...over });
};
const monde = (habitants, tasks) => {
  const w = fresh(tasks, LUNDI);
  w.game.habitants = habitants;
  w.game.premiersPas = { tache: '2026-10-05', terminer: '2026-10-05', semer: '2026-10-05', famille: '2026-10-05', chalet: '2026-10-05' };
  return w;
};
const passe = (w, now) => step(step(w, openApp, {}, now).world, advanceTime, {}, now).world;

test('coup de pouce du rang : rien avant le Bourg, +25 % au Bourg, puis +25 % de plus à chaque rang', () => {
  for (const h of [0, 2, 3, 6, 10]) assert.equal(coupDePouce(h), 1, `${h} habitants`);
  assert.equal(COUP_DE_POUCE.des, 'bourg');
  assert.equal(coupDePouce(BOURG), 1.25);
  assert.equal(coupDePouce(20), 1.25);
  assert.equal(coupDePouce(RANGS.find((r) => r.id === 'ville').min), 1.5);
});

test('prime : seulement une quête ouverte depuis 3 semaines, sans échéance ou à 14 jours au plus, ni répétée', () => {
  assert.equal(PRIME.ageMin, 21);
  assert.equal(eligiblePrime(vieille('a', 21), LUNDI), true);
  assert.equal(eligiblePrime(vieille('a', 20), LUNDI), false, 'trop récente');
  assert.equal(eligiblePrime(vieille('a', 60, { deadline: '2026-12-21' }), LUNDI), true, 'échéance dans 14 jours');
  assert.equal(eligiblePrime(vieille('a', 60, { deadline: '2026-12-22' }), LUNDI), false, 'échéance lointaine');
  assert.equal(eligiblePrime(vieille('a', 60, { deadline: '2026-11-30' }), LUNDI), true, 'échéance dépassée');
  assert.equal(eligiblePrime(vieille('a', 60, { status: 'done' }), LUNDI), false);
  assert.equal(eligiblePrime(vieille('a', 60, { recurrence: { every: 'week' } }), LUNDI), false);
});

test('prime : les 3 premières à la cote parmi les quêtes admises', () => {
  const tasks = [
    vieille('a', 90, { priority: 2 }), vieille('b', 30, { priority: 9 }), vieille('c', 60, { priority: 5 }),
    vieille('d', 40, { priority: 7 }), vieille('e', 5, { priority: 10 }), vieille('f', 80, { deadline: '2027-03-01', priority: 10 }),
  ];
  const ids = choisirPrime(tasks, LUNDI);
  assert.equal(ids.length, 3);
  assert.ok(!ids.includes('e') && !ids.includes('f'), ids.join());
  assert.deepEqual(choisirPrime([], LUNDI), []);
});

test('prime de la semaine : notée au premier passage de la semaine dès le Bourg, stable jusqu’au dimanche, renouvelée le lundi', () => {
  const tasks = [vieille('a', 90), vieille('b', 60), vieille('c', 40), vieille('d', 30)];
  // avant le Bourg : rien n'est noté
  assert.equal(passe(monde(BOURG - 1, tasks), LUNDI).game.prime, undefined);
  let w = passe(monde(BOURG, tasks), LUNDI);
  const p = w.game.prime;
  assert.equal(p.semaine, '2026-12-07');
  assert.equal(p.ids.length, 3);
  assert.deepEqual(primeDeLaSemaine(w.game, '2026-12-13'), { semaine: '2026-12-07', fin: '2026-12-13', ids: p.ids });
  // une nouvelle vieille quête en cours de semaine ne change rien
  w = { ...w, tasks: [...w.tasks, vieille('z', 200, { priority: 10 })] };
  w = passe(w, JEUDI);
  assert.deepEqual(w.game.prime, p);
  // la semaine suivante : nouveau tirage
  w = passe(w, LUNDI_SUIVANT);
  assert.equal(w.game.prime.semaine, '2026-12-14');
  assert.ok(w.game.prime.ids.includes('z'));
  // une prime d'une autre semaine ne vaut plus
  assert.deepEqual(primeDeLaSemaine({ prime: p }, '2026-12-14').ids, []);
});

test('gain d’une quête : avant le Bourg, aucun facteur ; au Bourg, ×1,25 ; en prime, ×1,5 de plus ; l’annulation rend tout', () => {
  const tasks = [vieille('a', 90), vieille('b', 60), vieille('c', 40), vieille('d', 30), vieille('n', 2)];
  // avant le Bourg : l'entrée n'a ni pouce ni prime (elle reste celle d'avant l'étape 2a)
  const avant = step(passe(monde(BOURG - 1, tasks), LUNDI), completeQuest, { id: 'n' }, LUNDI).r.entries.find((e) => e.type === 'reward');
  assert.equal(avant.pouce, undefined);
  assert.equal(avant.prime, undefined);
  let w = passe(monde(BOURG, tasks), LUNDI);
  // une quête neuve, hors prime : le coup de pouce seul
  const n = step(w, completeQuest, { id: 'n' }, LUNDI).r.entries.find((e) => e.type === 'reward');
  assert.equal(n.pouce, 1.25);
  assert.equal(n.prime, undefined);
  assert.equal(n.pe, avant.pe);
  assert.equal(n.energy, Math.round(avant.energy * 1.25 * 10) / 10);
  assert.equal(n.materials, Math.round(avant.materials * 1.25 * 10) / 10);
  // une quête en prime : les deux
  const id = w.game.prime.ids[0];
  assert.deepEqual(facteursQuete(w.game, id, LUNDI), { rang: 1.25, prime: 1.5, total: 1.88 });
  const avantStock = { ...w.game.resources };
  const fait = step(w, completeQuest, { id }, LUNDI);
  const e = fait.r.entries.find((x) => x.type === 'reward');
  assert.equal(e.pouce, 1.25);
  assert.equal(e.prime, 1.5);
  assert.ok(e.materials > n.materials, `${e.materials} > ${n.materials}`);
  const rouvert = step(fait.world, remballerQuest, { id }, LUNDI).world; // « Remballer » reprend exactement ce qui a été versé
  assert.deepEqual(rouvert.game.resources, avantStock);
});

test('étape cochée d’une quête en prime : payée avec les mêmes facteurs', () => {
  const t = vieille('a', 90, { steps: [{ id: 's1', text: 'Première partie', done: false }, { id: 's2', text: 'Seconde partie', done: false }] });
  const w = passe(monde(BOURG, [t]), LUNDI);
  assert.deepEqual(w.game.prime.ids, ['a']);
  const e = step(w, toggleStep, { id: 'a', stepId: 's1' }, LUNDI).r.entries.find((x) => x.type === 'step');
  assert.equal(e.pouce, 1.25);
  assert.equal(e.prime, 1.5);
});

test('gain prévu (« Pourquoi ? ») : exactement ce que « Fait » verse ensuite, étapes payées et plafond du jour compris', () => {
  const steps = [{ id: 's1', text: 'Première partie', done: false }, { id: 's2', text: 'Seconde partie', done: false }];
  const tasks = [vieille('a', 90, { steps, length: 9, difficulty: 9 }), vieille('b', 60, { length: 9, difficulty: 9 }),
    vieille('c', 40, { length: 9, difficulty: 9 }), vieille('n', 2, { length: 9, difficulty: 9 }), vieille('m', 2, { length: 9, difficulty: 9 })];
  let w = passe(monde(BOURG, tasks), LUNDI);
  w = step(w, toggleStep, { id: 'a', stepId: 's1' }, LUNDI).world; // une étape déjà payée
  assert.ok(w.game.prime.ids.includes('a'), 'a est en prime');
  const vus = {};
  for (const id of ['a', 'n', 'm', 'b']) { // au fil du jour, le plafond quotidien rabote les suivantes
    const t = w.tasks.find((x) => x.id === id);
    const prevu = gainPrevu(t, w.game, w.ledger, LUNDI);
    const fait = step(w, completeQuest, { id }, LUNDI);
    const e = fait.r.entries.find((x) => x.type === 'reward');
    assert.deepEqual([prevu.energy, prevu.materials], [e.energy, e.materials], id);
    assert.deepEqual([prevu.facteurs.rang, prevu.facteurs.prime], [e.pouce || 1, e.prime || 1], id);
    vus[id] = e;
    w = fait.world;
    assert.equal(gainPrevu(w.tasks.find((x) => x.id === id), w.game, w.ledger, LUNDI), null, `${id} faite : plus rien à prévoir`);
  }
  // le plafond a bien joué : m, la même quête que n, rapporte moins, faite après elle
  assert.ok(vus.m.materials < vus.n.materials, `${vus.m.materials} < ${vus.n.materials}`);
});

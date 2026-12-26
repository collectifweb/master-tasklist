// La tournée d'hiver (Garage, niveau 3 ; reportée le 5 octobre 2026, reprise le 25 décembre avec l'étape 2b, choix d'Alex) :
// de novembre à avril, chaque visite du jour donne 1 Nourriture de plus, jamais au-delà de la réserve, au registre sous
// prod:tournee:{jour}. Le niveau 3 garde 3 jours de pousse. Les fiches de quartier montrent la tournée au lieu de « 3 → 3 »,
// et la lettre du matin la dit, comme la centrale solaire. Titres fictifs génériques, aucune donnée réelle.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  TOURNEE, tourneeDe, valeur, coutNiveau, refusMonter, monterQuartier, openApp, advanceTime, stockage, addDays, PAS_IDS,
  calendrierImprevus,
} from '../../core/index.js';
import { fresh, step, task } from './helpers.mjs';

// Les modules d'interface lisent `document.baseURI` à l'import et leurs textes dans content/ (comme loadContent).
globalThis.document = { baseURI: 'file:///app/' };
const { content } = await import('../../js/content.js');
const lire = (f) => JSON.parse(readFileSync(new URL(`../../content/fr-CA/${f}`, import.meta.url), 'utf8'));
content.ui = lire('interface.json');
for (const [groupe, textes] of Object.entries(lire('batiments.json'))) for (const [k, v] of Object.entries(textes)) content.ui[`bat.${groupe}.${k}`] = v;
const { psProduction } = await import('../../js/ui/batiment.js');
const { compareModel, quartierModel, recompenseModel, effetText } = await import('../../js/ui/quartier.js');

const at = (day, h = 14) => `${day}T${String(h).padStart(2, '0')}:00:00Z`;
const nb = (s) => String(s).replace(/\u00a0/g, ' ');
const JANVIER = '2027-01-13', JUILLET = '2027-07-14';

// Un village sorti des premiers pas, vu la veille de `day`, Garage au niveau `garage`, sans imprévu cette semaine.
function village(day, garage = 3, types = []) {
  const w = fresh([task({ id: 'q1', created: '2026-10-01' })], at(day));
  w.game.habitants = 6;
  w.game.premiersPas = Object.fromEntries(PAS_IDS.map((id) => [id, '2026-01-01']));
  w.game.resources = { energy: 300, materials: 300, food: 10 };
  w.game.niveaux = { ...w.game.niveaux, garage };
  w.game.batiments = [{ id: 'chalet-1', type: 'chalet' }, { id: 'atelier-1', type: 'atelier' }, ...types.map((type) => ({ id: `${type}-1`, type }))];
  w.game.lastSeenDay = addDays(day, -1);
  w.game.lastOpenDay = addDays(day, -1);
  w.ledger = [...calendrierImprevus(day).creneaux.map((c) => ({ key: `imprevu:${c.jour}` })), { key: `tempete:${day}` }];
  return w;
}
const visite = (w, day, h = 14) => step(step(w, openApp, {}, at(day, h)).world, advanceTime, {}, at(day, h)).world;
const tournee = (ledger) => ledger.filter((e) => e.type === 'prod' && e.batiment === 'tournee');

test('catalogue : niveau 3 du Garage, 1 Nourriture par visite de novembre à avril ; les jours de pousse restent à 3', () => {
  assert.deepEqual(TOURNEE, { quartier: 'garage', niveau: 3, food: 1, mois: [11, 12, 1, 2, 3, 4] });
  assert.deepEqual([0, 1, 2, 3].map((n) => tourneeDe({ niveaux: { garage: n } })), [0, 0, 0, 1]);
  assert.equal(valeur({ niveaux: { garage: 3 } }, 'joursPousse'), 3);
  assert.deepEqual(coutNiveau(3), { permis: 3, energy: 240, materials: 180 });
});

test('tournée : +1 Nourriture à la visite du jour en janvier, une seule fois, au registre sous prod:tournee:{jour} ; rien en juillet ni au niveau 2', () => {
  let w = visite(village(JANVIER), JANVIER);
  assert.deepEqual(tournee(w.ledger).map((e) => [e.key, e.food, e.energy, e.materials]), [[`prod:tournee:${JANVIER}`, 1, 0, 0]]);
  assert.equal(w.game.resources.food - visite(village(JANVIER, 2), JANVIER).game.resources.food, 1);
  w = visite(w, JANVIER, 18);
  assert.equal(tournee(w.ledger).length, 1, 'un second passage le même jour ne redonne rien');
  w = visite(w, addDays(JANVIER, 1));
  assert.deepEqual(tournee(w.ledger).map((e) => e.day), [JANVIER, addDays(JANVIER, 1)]);
  assert.deepEqual(tournee(visite(village(JUILLET), JUILLET).ledger), []);
  assert.deepEqual(tournee(visite(village(JANVIER, 2), JANVIER).ledger), []);
  for (const [jour, donne] of [['2026-10-31', 0], ['2026-11-01', 1], ['2027-04-30', 1], ['2027-05-01', 0]]) {
    assert.equal(tournee(visite(village(jour), jour).ledger).length, donne, jour);
  }
});

test('tournée : réserve pleine, rien ; le passage suivant du même jour réessaie', () => {
  const w = village(JANVIER);
  w.game.resources.food = stockage(w.game);
  let v = visite(w, JANVIER);
  assert.deepEqual(tournee(v.ledger), []);
  v.game.resources = { ...v.game.resources, food: stockage(v.game) - 3 };
  v = visite(v, JANVIER, 18);
  assert.deepEqual(tournee(v.ledger).map((e) => e.food), [1]);
});

test('niveau 3 acheté pendant la visite du jour, l’hiver : la tournée donne aussitôt, une seule fois', () => {
  let w = visite(village(JANVIER, 2), JANVIER);
  w.game.permis = { dispo: 3, depuis: JANVIER };
  assert.equal(refusMonter(w.game, w.ledger, { quartier: 'garage' }), null);
  const r = step(w, monterQuartier, { quartier: 'garage', niveau: 3 }, at(JANVIER, 15));
  w = r.world;
  assert.equal(w.game.niveaux.garage, 3);
  assert.deepEqual(tournee(w.ledger).map((e) => e.food), [1]);
  assert.ok(r.r.events.some((e) => e.type === 'reward' && e.source === 'tournee' && e.food === 1));
  w = visite(w, JANVIER, 18);
  assert.equal(tournee(w.ledger).length, 1);
});

test('fiches : au Garage, la comparaison montre la tournée (0 → 1) et non « 3 → 3 », ses mois dans son titre, sans note hors saison', () => {
  const g = (n) => ({ ...village(JUILLET, n).game });
  const c2 = compareModel(g(2), 'garage', 2, 3);
  assert.deepEqual([c2.reglage, c2.picto, c2.avant, c2.apres], ['tournee', 'nourriture', '0', '1']);
  assert.equal(nb(c2.label), 'Tournée d’hiver : Nourriture par visite, de novembre à avril');
  const c3 = compareModel(g(3), 'garage', 3, 3);
  assert.deepEqual([c3.reglage, c3.avant, c3.apres], ['tournee', '1', null]);
  const c1 = compareModel(g(1), 'garage', 1, 3);
  assert.deepEqual([c1.reglage, c1.avant, c1.apres], ['joursPousse', '4', '3'], 'avant le niveau 2, les jours de pousse');
  assert.equal(nb(effetText('garage', 3)), 'Tournée d’hiver : 1 Nourriture à chaque visite du jour, de novembre à avril');
  const ctx = (n, day) => ({ game: village(day, n).game, ledger: [], tasks: [], now: new Date(at(day)) });
  for (const [n, jour] of [[2, JUILLET], [2, JANVIER], [3, JUILLET], [1, JUILLET]]) assert.equal(quartierModel(ctx(n, jour), 'garage').maintenant, '', `niveau ${n}, ${jour}`);
  assert.match(nb(quartierModel(ctx(2, JANVIER), 'garage').regle), /Aux niveaux 1, 2 et 3 : 4, 3 et 3\. Au niveau 3, en plus, la tournée d’hiver : 1 Nourriture à chaque visite du jour/);
  assert.doesNotMatch(nb(quartierModel(ctx(2, JANVIER), 'champs').regle), /tournée/);
  const rm = recompenseModel({ quartier: 'garage', niveau: 3 });
  assert.deepEqual([rm.picto, rm.avant, rm.apres], ['nourriture', '0', '1']);
  const r2 = recompenseModel({ quartier: 'garage', niveau: 2 });
  assert.deepEqual([r2.picto, r2.avant, r2.apres], ['calendar', '4', '3']);
});

test('lettre du matin : la centrale solaire et la tournée d’hiver ont leur ligne', () => {
  const w = village(JANVIER, 3, ['centrale']);
  w.game.habitants = 12;
  const v = visite(w, JANVIER);
  assert.equal(nb(psProduction(v.ledger, JANVIER)), 'P.-S. Le village a déjà fait sa part aujourd’hui : 2 Énergie de la centrale solaire et 1 Nourriture de la tournée d’hiver.');
});

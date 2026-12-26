// Bâtiments du Bourg de l'étape 2b, second envoi (bible, décision 59) : l'école de métiers et le marché.
// L'école de métiers fait donner 1 de plus à chaque exemplaire d'un bâtiment qui produit à la visite du jour (éolienne,
// centrale, scierie, poulailler, cabane à sucre), la Nourriture jamais au-delà de la réserve ; le marché permet un échange
// par jour parmi les quatre offres du marchand, à ses prix, et remplace alors l'échange du jour du quai. Titres fictifs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BATIMENTS, METIERS, plusMetiers, parExemplaire, openApp, advanceTime, refusConstruire, construire, stockage,
  MARCHAND, ECHANGE_DU_JOUR, MARCHE, visiteurDeLaSemaine, refusEchanger, marcheDuJour, refusMarche, echangerAuMarche,
  recolteDe, addDays, PAS_IDS, calendrierImprevus,
} from '../../core/index.js';
import { fresh, step, task } from './helpers.mjs';

const at = (day, h = 14) => `${day}T${String(h).padStart(2, '0')}:00:00Z`;
const ETE = '2027-07-12', SUCRES = '2027-03-15';

// Un village au rang Bourg, sorti des premiers pas, vu la veille de `day`, sans imprévu cette semaine. ids : 'eolienne-1'…
function bourg(day, ids = [], over = {}) {
  const w = fresh([task({ id: 'q1', created: '2026-10-01' })], at(day));
  w.game.habitants = 12;
  w.game.premiersPas = Object.fromEntries(PAS_IDS.map((id) => [id, '2026-01-01']));
  w.game.resources = { energy: 200, materials: 300, food: 10 };
  w.game.batiments = ['atelier-1', 'quai-1', ...ids].map((id) => ({ id, type: id.replace(/-\d+$/, '') }));
  w.game.lastSeenDay = addDays(day, -1);
  w.game.lastOpenDay = addDays(day, -1);
  Object.assign(w.game, over);
  w.ledger = calendrierImprevus(day).creneaux.map((c) => ({ key: `imprevu:${c.jour}` }));
  return w;
}
const visite = (w, day, h = 14) => step(step(w, openApp, {}, at(day, h)).world, advanceTime, {}, at(day, h)).world;
const prod = (w, type) => w.ledger.filter((e) => e.type === 'prod' && e.batiment === type)
  .reduce((s, e) => s + (Number(e.energy) || 0) + (Number(e.materials) || 0) + (Number(e.food) || 0), 0);

test('catalogue : l’école de métiers et le marché au rang Bourg, un de chaque, prix entiers', () => {
  for (const id of ['metiers', 'marche']) {
    const b = BATIMENTS[id];
    assert.equal(b.rang, 'bourg', id);
    assert.equal(b.max, 1, id);
    assert.ok(Number.isInteger(b.cout.energy) && Number.isInteger(b.cout.materials) && b.cout.materials > 0, id);
  }
  const w = bourg(ETE);
  w.game.habitants = 10;
  assert.equal(refusConstruire(w.game, 'metiers'), 'Bourg\u00a0: encore 1 habitant.');
  assert.equal(refusConstruire(w.game, 'marche'), 'Bourg\u00a0: encore 1 habitant.');
  w.game.habitants = 11;
  assert.equal(refusConstruire(w.game, 'metiers'), null);
  assert.equal(refusConstruire(w.game, 'marche'), null);
  assert.deepEqual(METIERS, { plus: 1 });
  assert.deepEqual(MARCHE, { parJour: 1 });
});

test('école de métiers : +1 par exemplaire à l’éolienne, la centrale, la scierie et le poulailler, à la visite du jour', () => {
  const ids = ['eolienne-1', 'eolienne-2', 'centrale-1', 'scierie-1', 'poulailler-1'];
  const sans = visite(bourg(ETE, ids), ETE);
  const avec = visite(bourg(ETE, [...ids, 'metiers-1']), ETE);
  assert.equal(plusMetiers(sans.game), 0);
  assert.equal(plusMetiers(avec.game), 1);
  assert.deepEqual(['eolienne', 'centrale', 'scierie', 'poulailler'].map((t) => prod(sans, t)), [6, 6, 3, 1]);
  assert.deepEqual(['eolienne', 'centrale', 'scierie', 'poulailler'].map((t) => prod(avec, t)), [8, 7, 4, 2], 'deux éoliennes : +1 chacune');
  assert.equal(parExemplaire(avec.game, 'eolienne'), 4);
  assert.equal(parExemplaire(avec.game, 'scierie'), 4);
  assert.equal(parExemplaire(sans.game, 'poulailler'), 1);
});

test('école de métiers : la cabane à sucre gagne 1 au temps des sucres, rien hors saison ; récoltes et quêtes inchangées', () => {
  const avec = visite(bourg(SUCRES, ['cabane-1', 'metiers-1']), SUCRES);
  assert.equal(prod(avec, 'cabane'), 5);
  const ete = visite(bourg(ETE, ['cabane-1', 'metiers-1']), ETE);
  assert.equal(prod(ete, 'cabane'), 0, 'hors saison : ni la cabane ni le plus');
  assert.equal(recolteDe(avec.game, 'potager'), recolteDe(bourg(SUCRES).game, 'potager'));
  assert.equal(recolteDe(avec.game, 'serre'), recolteDe(bourg(SUCRES).game, 'serre'));
});

test('école de métiers : la Nourriture ne dépasse jamais la réserve', () => {
  const w = bourg(ETE, ['poulailler-1', 'metiers-1']);
  w.game.resources.food = stockage(w.game) - 1;
  const apres = visite(w, ETE);
  assert.equal(prod(apres, 'poulailler'), 1, 'une seule place : 1 au lieu de 2');
  assert.equal(apres.game.resources.food, stockage(apres.game));
});

test('école de métiers bâtie dans la journée : rien de plus ce jour-là, le plus dès la visite du lendemain', () => {
  let w = visite(bourg(ETE, ['scierie-1']), ETE);
  assert.equal(prod(w, 'scierie'), 3);
  w = step(w, construire, { type: 'metiers', id: 'metiers-1' }, at(ETE, 15)).world;
  assert.equal(prod(w, 'scierie'), 3, 'la part du jour est déjà donnée');
  const lendemain = addDays(ETE, 1);
  w = visite(w, lendemain);
  assert.equal(prod(w, 'scierie'), 3 + 4);
});

test('marché : les quatre offres du marchand, à ses prix ; un échange par jour, le suivant demain', () => {
  const w = bourg(ETE, ['marche-1']);
  assert.equal(marcheDuJour(bourg(ETE).game, at(ETE)), null, 'sans marché, rien');
  const m = marcheDuJour(w.game, at(ETE));
  assert.deepEqual(m.offres.map(({ id, donne, recoit }) => ({ id, donne, recoit })), MARCHAND.offres);
  assert.equal(m.fait, null);
  const { world: w1, r } = step(w, echangerAuMarche, { offre: 'materiaux-energie' }, at(ETE, 15));
  assert.deepEqual(w1.game.resources, { energy: 215, materials: 285, food: 10 });
  assert.deepEqual(w1.game.marche, { jour: ETE, offre: 'materiaux-energie' });
  assert.ok(r.events.some((e) => e.type === 'echange' && e.visiteur === 'marche' && e.offre === 'materiaux-energie'));
  assert.equal(w1.ledger.length, w.ledger.length, 'rien au registre : il convertit ce qui est déjà gagné');
  assert.equal(marcheDuJour(w1.game, at(ETE, 16)).fait, 'materiaux-energie');
  assert.equal(refusMarche(w1.game, { offre: 'energie-materiaux' }, at(ETE, 16)), 'Déjà un échange aujourd’hui\u00a0: le marché rouvre demain.');
  assert.throws(() => step(w1, echangerAuMarche, { offre: 'energie-materiaux' }, at(ETE, 16)), /Déjà un échange/);
  const demain = at(addDays(ETE, 1), 15);
  assert.equal(marcheDuJour(w1.game, demain).fait, null);
  assert.equal(refusMarche(w1.game, { offre: 'materiaux-energie' }, demain), null, 'la même offre, le lendemain');
});

test('marché : refus dans l’ordre (pas de marché, jour passé, offre, manque, réserve)', () => {
  assert.equal(refusMarche(bourg(ETE).game, { offre: 'materiaux-energie' }, at(ETE)), 'Il faut d’abord bâtir le marché.');
  const w = bourg(ETE, ['marche-1']);
  assert.equal(refusMarche({ ...w.game, marche: { jour: addDays(ETE, 1), offre: 'materiaux-energie' } }, { offre: 'energie-materiaux' }, at(ETE)),
    'Le marché a déjà échangé depuis\u00a0: cet échange date d’un jour passé.');
  assert.equal(refusMarche(w.game, { offre: 'inconnue' }, at(ETE)), 'Offre inconnue.');
  assert.equal(refusMarche(w.game, { offre: ECHANGE_DU_JOUR.id }, at(ETE)), 'Offre inconnue.', 'le rachat du jour n’est pas au marché');
  assert.match(refusMarche({ ...w.game, resources: { energy: 5, materials: 300, food: 10 } }, { offre: 'energie-materiaux' }, at(ETE)), /^Il manque 25 Énergie/);
  assert.equal(refusMarche({ ...w.game, resources: { energy: 200, materials: 300, food: 4 } }, { offre: 'nourriture-energie' }, at(ETE)), 'Il manque 6 Nourriture.');
  const plein = { ...w.game, resources: { energy: 200, materials: 300, food: stockage(w.game) } };
  assert.match(refusMarche(plein, { offre: 'energie-nourriture' }, at(ETE)), /^La réserve est pleine/);
  // une marque abîmée n'en est pas une
  assert.equal(refusMarche({ ...w.game, marche: { jour: 'hier', offre: 'materiaux-energie' } }, { offre: 'materiaux-energie' }, at(ETE)), null);
});

test('marché bâti : il remplace l’échange du jour du quai ; le marchand garde ses offres de la semaine', () => {
  const sans = bourg(ETE);
  assert.ok(visiteurDeLaSemaine(sans.game, at(ETE)).duJour, 'sans marché, le rachat du jour reste au quai');
  assert.equal(refusEchanger(sans.game, { offre: ECHANGE_DU_JOUR.id }, at(ETE)), null);
  const w = bourg(ETE, ['marche-1']);
  const v = visiteurDeLaSemaine(w.game, at(ETE));
  assert.equal(v.duJour, null);
  assert.equal(v.offres.length, 4);
  assert.equal(refusEchanger(w.game, { offre: ECHANGE_DU_JOUR.id }, at(ETE)), 'Le marché a pris le relais\u00a0: c’est là que tu échanges chaque jour.');
  // l'offre prise au marché reste à prendre chez le marchand, et l'inverse
  const w1 = step(w, echangerAuMarche, { offre: 'materiaux-energie' }, at(ETE, 15)).world;
  assert.equal(visiteurDeLaSemaine(w1.game, at(ETE, 16)).offres.find((o) => o.id === 'materiaux-energie').prise, false);
  assert.equal(refusEchanger(w1.game, { offre: 'materiaux-energie' }, at(ETE, 16)), null);
});

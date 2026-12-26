// Bâtiments du Bourg de l'étape 2b (bible, décision 57), premier envoi : la centrale solaire et le hangar à chasse-neige.
// La centrale donne de l'Énergie à la visite du jour, selon le mois, ou selon l'ensoleillement prévu du jour avec une ville
// réglée ; le hangar fait partir chaque annonce de tempête avec un cran déjà rempli. Titres et ville fictifs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BATIMENTS, SOLAIRE, energieSolaire, HANGAR_CRANS, TEMPETE, openApp, advanceTime, construire, refusConstruire,
  productionsDuJour, preparation, alerteTempete, refusPreparer, completeQuest, tempetesDeLHiver, debutAnnonce, annonceDe,
  addDays, daysBetween, PAS_IDS, calendrierImprevus, isTruce,
} from '../../core/index.js';
import { fresh, step, task } from './helpers.mjs';

const at = (day, h = 14) => `${day}T${String(h).padStart(2, '0')}:00:00Z`;
const VILLE = { nom: 'Ville fictive', lat: 45.5, lon: -73.6 };
const ETE = '2027-07-12', HIVER = '2027-01-12';

// Un village au rang Bourg, sorti des premiers pas, vu la veille de `day`, sans imprévu cette semaine.
function bourg(day, types = [], over = {}) {
  const w = fresh([task({ id: 'q1', created: '2026-10-01' }), task({ id: 'q2', created: '2026-10-01' }), task({ id: 'q3', created: '2026-10-01' })], at(day));
  w.game.habitants = 12;
  w.game.premiersPas = Object.fromEntries(PAS_IDS.map((id) => [id, '2026-01-01']));
  w.game.resources = { energy: 200, materials: 300, food: 10 };
  w.game.batiments = [{ id: 'atelier-1', type: 'atelier' }, ...types.map((type) => ({ id: `${type}-1`, type }))];
  w.game.lastSeenDay = addDays(day, -1);
  w.game.lastOpenDay = addDays(day, -1);
  Object.assign(w.game, over);
  w.ledger = calendrierImprevus(day).creneaux.map((c) => ({ key: `imprevu:${c.jour}` }));
  return w;
}
const visite = (w, day, params = {}, h = 14) => step(step(w, openApp, params, at(day, h)).world, advanceTime, params, at(day, h));
const prod = (ledger, type) => ledger.filter((e) => e.type === 'prod' && e.batiment === type);
const meteo = (day, soleil, ville = VILLE) => ({ lat: ville.lat, lon: ville.lon, lue: at(day, 6), jours: {}, soleil: { [day]: soleil } });

test('catalogue : la centrale et le hangar au rang Bourg, un de chaque, prix entiers ; la centrale demande l’atelier', () => {
  for (const id of ['centrale', 'hangar']) {
    const b = BATIMENTS[id];
    assert.equal(b.rang, 'bourg', id);
    assert.equal(b.max, 1, id);
    assert.ok(Number.isInteger(b.cout.energy) && Number.isInteger(b.cout.materials) && b.cout.materials > 0, id);
  }
  assert.equal(BATIMENTS.centrale.prerequis, 'atelier');
  const w = bourg(ETE);
  w.game.habitants = 10;
  assert.equal(refusConstruire(w.game, 'centrale'), 'Bourg\u00a0: encore 1 habitant.');
  w.game.habitants = 11;
  assert.equal(refusConstruire(w.game, 'centrale'), null);
  assert.equal(refusConstruire(w.game, 'hangar'), null);
  w.game.batiments = [];
  assert.equal(refusConstruire(w.game, 'centrale'), 'Il faut d’abord un atelier.');
});

test('centrale : Énergie du mois sans ville, de 2 l’hiver à 6 l’été, une fois par jour de visite, au registre sous prod:centrale:{jour}', () => {
  assert.equal(SOLAIRE.parMois.length, 12);
  assert.equal(energieSolaire(HIVER), 2);
  assert.equal(energieSolaire(ETE), 6);
  let { world: w, r } = visite(bourg(ETE, ['centrale']), ETE);
  const p = prod(w.ledger, 'centrale');
  assert.deepEqual(p.map((e) => [e.key, e.energy, e.materials]), [[`prod:centrale:${ETE}`, 6, 0]]);
  assert.equal(w.game.resources.energy - visite(bourg(ETE), ETE).world.game.resources.energy, 6, 'la centrale ajoute ses 6 Énergie à celles de l’ouverture');
  assert.ok(r.events.some((e) => e.type === 'reward' && e.source === 'centrale' && e.energy === 6));
  assert.deepEqual(productionsDuJour(w.ledger, ETE).map((x) => [x.type, x.energy]), [['centrale', 6]]);
  w = visite(w, ETE, {}, 18).world; // un second passage le même jour ne redonne rien
  assert.equal(prod(w.ledger, 'centrale').length, 1);
  w = visite(w, addDays(ETE, 1)).world;
  assert.deepEqual(prod(w.ledger, 'centrale').map((e) => e.day), [ETE, addDays(ETE, 1)]);
  const hiver = visite(bourg(HIVER, ['centrale']), HIVER).world;
  assert.deepEqual(prod(hiver.ledger, 'centrale').map((e) => e.energy), [2]);
  // sans centrale, rien
  assert.deepEqual(prod(visite(bourg(ETE), ETE).world.ledger, 'centrale'), []);
});

test('centrale avec une ville : l’ensoleillement prévu du jour, une Énergie par 2 heures, de 1 à 6 ; sinon le mois', () => {
  const avec = (soleil, over = {}, m = meteo(HIVER, soleil)) => prod(visite(bourg(HIVER, ['centrale'], { reglages: { ville: VILLE }, ...over }), HIVER, { meteo: m }).world.ledger, 'centrale').map((e) => e.energy);
  assert.deepEqual(avec(7.4), [4], 'une belle journée d’hiver');
  assert.deepEqual(avec(0.3), [SOLAIRE.min], 'un jour couvert donne quand même le minimum');
  assert.deepEqual(avec(14), [SOLAIRE.max], 'jamais plus que le maximum');
  assert.deepEqual(avec(7.4, {}, meteo(HIVER, 7.4, { ...VILLE, lat: 10 })), [2], 'la prévision d’une autre ville ne sert pas : le mois');
  assert.deepEqual(avec(7.4, { reglages: {} }), [2], 'sans ville réglée : le mois');
  assert.deepEqual(avec(null, {}, { lat: VILLE.lat, lon: VILLE.lon, lue: at(HIVER, 6), jours: {} }), [2], 'un ancien fichier sans soleil : le mois');
});

test('centrale bâtie pendant la visite : sa part du jour aussitôt, une seule fois', () => {
  let w = visite(bourg(ETE), ETE).world;
  w = step(w, construire, { type: 'centrale' }, at(ETE, 15)).world;
  assert.deepEqual(prod(w.ledger, 'centrale').map((e) => [e.day, e.energy]), [[ETE, 6]]);
  w = visite(w, ETE, {}, 18).world;
  assert.equal(prod(w.ledger, 'centrale').length, 1);
  assert.equal(w.game.resources.energy - visite(bourg(ETE), ETE).world.game.resources.energy, 6 - BATIMENTS.centrale.cout.energy);
});

// La première tempête d'un hiver hors trêve, avec une annonce de trois jours entière.
function tempete() {
  for (let y = 2026; y <= 2060; y++) {
    for (const j of tempetesDeLHiver(`${y}-12-01`)) if (!isTruce(j) && !isTruce(addDays(j, -3)) && daysBetween(debutAnnonce(j, 3), j) === 3) return j;
  }
  throw new Error('aucune tempête');
}
const paye = (day, id = 'x') => ({ key: `reward:${id}-${day}:1`, at: at(day), day, type: 'reward', taskId: `${id}-${day}`, occurrence: 1, pe: 7, energy: 0, materials: 0, quartier: 'place' });

test('hangar : chaque annonce part avec un cran rempli ; deux jours travaillés suffisent pour tenir la tempête', () => {
  assert.equal(HANGAR_CRANS, 1);
  const j = tempete();
  const debut = debutAnnonce(j, annonceDe(bourg(j).game));
  const sans = bourg(debut), avec = bourg(debut, ['hangar']);
  assert.deepEqual(preparation(sans.game, sans.ledger, j, debut), { travailles: 0, achetes: 0, hangar: 0, crans: 0, max: TEMPETE.crans });
  assert.deepEqual(preparation(avec.game, avec.ledger, j, debut), { travailles: 0, achetes: 0, hangar: 1, crans: 1, max: TEMPETE.crans });
  const a = alerteTempete(avec.tasks, avec.game, avec.ledger, at(debut));
  assert.deepEqual([a.jour, a.hangar, a.crans], [j, 1, 1]);
  // deux jours travaillés de l'annonce : barre pleine avec le hangar, pas sans
  const ledger = [paye(debut), paye(addDays(debut, 1))];
  assert.equal(preparation(avec.game, ledger, j, j).crans, 3);
  assert.equal(preparation(sans.game, ledger, j, j).crans, 2);
  // la tempête se règle : tenue avec le hangar
  const w = bourg(j, ['hangar']);
  w.ledger = [...w.ledger, ...ledger];
  const fin = visite(w, j).world;
  assert.equal(fin.ledger.find((e) => e.key === `tempete:${j}`)?.resultat, 'tenue');
});

test('hangar : le cran offert ne change pas la limite des crans achetés (un par jour d’annonce écoulé) ; barre pleine, rien à acheter', () => {
  const j = tempete();
  const debut = debutAnnonce(j, 3);
  const w = bourg(debut, ['hangar']);
  // premier jour d'annonce, rien de travaillé : un cran s'achète (le hangar en donne déjà un)
  assert.equal(refusPreparer(w.tasks, w.game, w.ledger, { jour: j, n: 1 }, at(debut)), null);
  const g = { ...w.game, prepa: { jour: j, achetes: 1 } };
  assert.equal(refusPreparer(w.tasks, g, w.ledger, { jour: j, n: 2 }, at(debut)), 'Le prochain cran se gagne demain.');
  assert.equal(preparation(g, w.ledger, j, debut).crans, 2);
  // la veille : tout ce qui manque s'achète, jusqu'à la barre pleine
  const veille = addDays(j, -1);
  const g2 = { ...w.game, prepa: { jour: j, achetes: 2 } };
  assert.equal(preparation(g2, w.ledger, j, veille).crans, 3);
  assert.equal(refusPreparer(w.tasks, g2, w.ledger, { jour: j, n: 3 }, at(veille)), 'La barre est déjà pleine.');
});

test('hangar bâti au milieu d’une annonce : il compte aussitôt, comme la tour', () => {
  const j = tempete();
  const milieu = addDays(debutAnnonce(j, 3), 1);
  let w = visite(bourg(milieu), milieu).world;
  assert.equal(alerteTempete(w.tasks, w.game, w.ledger, at(milieu, 15)).crans, 0);
  w = step(w, construire, { type: 'hangar' }, at(milieu, 15)).world;
  assert.equal(alerteTempete(w.tasks, w.game, w.ledger, at(milieu, 16)).crans, 1);
  // une quête payée ce jour-là remplit le cran du jour, en plus de celui du hangar
  w = step(w, completeQuest, { id: 'q1' }, at(milieu, 17)).world;
  assert.equal(alerteTempete(w.tasks, w.game, w.ledger, at(milieu, 18)).crans, 2);
});

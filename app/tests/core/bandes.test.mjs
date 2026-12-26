// La bande de terrain du Hameau (bible §4, lot F) : la forêt du fond recule quand le village atteint le Hameau, et
// l'île gagne une bande de terre, vide pour l'instant. Rien n'est écrit dans la partie : la bande se lit dans le
// nombre d'habitants, qui ne baisse jamais. Logique pure du cœur, de la vue et de la carte de l'île.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BANDES, bandesGagnees, rangDuVillage, createInitialState } from '../../core/index.js';
import { deriveView } from '../../world/view.js';
import {
  N, CELLS, DECOR, EMPLACEMENTS, LANDMARKS, BANDES_ILE, bandeCells, decorFor, sectorAt, surRoute, routes, CHANTIERS_BOURG,
} from '../../world/layout.js';
import { P } from '../../world/iso.js';
import { promeneurs } from '../../world/habitants.js';

const NOW = new Date('2026-10-20T15:00:00Z');
const ARBRES = new Set(['epinette', 'arbre', 'erable']);
const key = ([r, c]) => `${r},${c}`;

test('bandes : une par rang du Hameau au Bourg (lot F, puis l’île qui grandit)', () => {
  assert.deepEqual(BANDES, [{ id: 'hameau', rang: 'hameau' }, { id: 'village', rang: 'village' }, { id: 'bourg', rang: 'bourg' }]);
});

test('bandes : aucune au Campement, le Hameau dès le 3e habitant, le Village dès le 6e, le Bourg dès le 11e, rien de plus après', () => {
  for (const n of [0, 1, 2]) assert.deepEqual(bandesGagnees(n), [], `${n} habitants`);
  for (const n of [3, 5]) assert.deepEqual(bandesGagnees(n), ['hameau'], `${n} habitants`);
  for (const n of [6, 10]) assert.deepEqual(bandesGagnees(n), ['hameau', 'village'], `${n} habitants`);
  for (const n of [11, 21, 40, 1e9]) assert.deepEqual(bandesGagnees(n), ['hameau', 'village', 'bourg'], `${n} habitants`);
  assert.equal(rangDuVillage(3).id, 'hameau');
  assert.equal(rangDuVillage(6).id, 'village');
  assert.equal(rangDuVillage(11).id, 'bourg');
});

test('bandes : un nombre d’habitants illisible ou négatif ne gagne rien', () => {
  for (const v of [undefined, null, -3, 'abc', NaN, 2.9]) assert.deepEqual(bandesGagnees(v), [], String(v));
});

test('vue de l’île : les bandes gagnées, lues dans les habitants, sans rien écrire dans la partie', () => {
  const g = createInitialState(NOW);
  assert.deepEqual(deriveView(g, [], { now: NOW }).bandes, []);
  const h = { ...g, habitants: 3 };
  const avant = JSON.stringify(h);
  assert.deepEqual(deriveView(h, [], { now: NOW }).bandes, ['hameau']);
  assert.equal(JSON.stringify(h), avant);
  assert.deepEqual(deriveView({}, [], { now: NOW }).bandes, [], 'partie vide');
});

test('carte : chaque bande du cœur a sa place sur l’île, et aucune autre', () => {
  assert.deepEqual(Object.keys(BANDES_ILE).sort(), BANDES.map((b) => b.id).sort());
});

test('carte : la bande du Hameau est au fond, hors de l’île de départ, au Garage et à la Mairie', () => {
  const cells = bandeCells(['hameau']);
  assert.equal(cells.length, 16); // deux rangées sur huit colonnes
  const depart = new Set(Object.values(CELLS).flat().map(key));
  assert.equal(depart.size, N * N);
  for (const cell of cells) assert.ok(!depart.has(key(cell)) && cell[0] < 0, `case ${key(cell)} déjà sur l’île`);
  // chaque case touche l'île ou une autre case de la bande : un seul tenant
  const tout = new Set([...depart, ...cells.map(key)]);
  for (const [r, c] of cells) assert.ok(tout.has(key([r + 1, c])), `case ${r},${c} détachée`);
  assert.deepEqual([...new Set(cells.map(([r, c]) => sectorAt(r, c)))].sort(), ['garage', 'mairie']);
  assert.deepEqual(bandeCells([]), []);
  assert.deepEqual(bandeCells(['inconnue']), []);
});

test('carte : avec la bande, l’île ne sort pas de son emprise actuelle à l’écran (sa taille ne change pas)', () => {
  const xs = [P(0, 0), P(N, 0), P(N, N), P(0, N)].map((p) => p[0]);
  const ys = [P(0, 0), P(N, 0), P(N, N), P(0, N)].map((p) => p[1]);
  for (const [r, c] of bandeCells(['hameau'])) {
    for (const [x, y] of [P(c, r), P(c + 1, r), P(c + 1, r + 1), P(c, r + 1)]) {
      assert.ok(x >= Math.min(...xs) && x <= Math.max(...xs) && y >= Math.min(...ys) && y <= Math.max(...ys), `case ${r},${c} : ${x}, ${y}`);
    }
  }
});

test('décor : sans bande, exactement celui d’aujourd’hui', () => {
  assert.deepEqual(decorFor([]), DECOR);
});

test('décor : avec la bande, la lisière a reculé au bord neuf, et rien ne sort de l’île', () => {
  const b = BANDES_ILE.hameau;
  const d = decorFor(['hameau']);
  const dans = (e, r0, r1) => e.r >= r0 && e.r < r1 && e.c >= b.c && e.c < b.c + b.w;
  // plus un arbre sur l'ancienne lisière, au droit de la bande
  assert.deepEqual(d.filter((e) => ARBRES.has(e.model) && dans(e, 0, 1)).map((e) => e.id), []);
  // la nouvelle lisière : des arbres sur la rangée du fond de la bande, sur toute sa longueur
  const lisiere = d.filter((e) => ARBRES.has(e.model) && dans(e, b.r, b.r + 1));
  assert.ok(lisiere.length >= b.w - 2, `${lisiere.length} arbres au bord neuf`);
  assert.ok(Math.min(...lisiere.map((e) => e.c)) <= b.c + 1 && Math.max(...lisiere.map((e) => e.c)) >= b.c + b.w - 2, 'toute la longueur');
  // des souches sur la terre gagnée
  assert.ok(d.some((e) => e.model === 'souche' && dans(e, b.r + 1, 1)), 'souches');
  // le reste du décor ne bouge pas
  const garde = DECOR.filter((e) => !(ARBRES.has(e.model) && dans(e, 0, 1)));
  for (const e of garde) assert.ok(d.some((x) => x.id === e.id && x.r === e.r && x.c === e.c), e.id);
  // tout est sur une case de l'île, identifiants uniques
  const ile = new Set([...Object.values(CELLS).flat(), ...bandeCells(['hameau'])].map(key));
  for (const e of d) assert.ok(ile.has(key([Math.floor(e.r), Math.floor(e.c)])), `${e.id} hors de l’île`);
  assert.equal(new Set(d.map((e) => e.id)).size, d.length);
  // le secteur d'un objet de la bande suit la règle des secteurs
  for (const e of d.filter((x) => x.r < 0)) assert.equal(e.sector, sectorAt(Math.floor(e.r), Math.floor(e.c)), e.id);
});

test('décor : rien de neuf sur un emplacement, un repère ou une route', () => {
  const avant = new Set(DECOR.map((e) => e.id));
  const neufs = decorFor(['hameau']).filter((e) => !avant.has(e.id));
  assert.ok(neufs.length > 0);
  const occupe = [...LANDMARKS, ...Object.values(EMPLACEMENTS).flat()];
  for (const e of neufs) {
    const u = e.c + 0.5, v = e.r + 0.5;
    for (const o of occupe) assert.ok(!(v >= o.r - 0.2 && v < o.r + (o.h || 1) + 0.1 && u >= o.c - 0.2 && u < o.c + (o.w || 1) + 0.1), `${e.id} sur ${o.id || o.r + ',' + o.c}`);
    assert.ok(!surRoute(u, v, 0.6, ['hameau']), `${e.id} sur la route du Garage`);
  }
});

test('habitants : aucun chemin ne passe sur la bande, l’été comme l’hiver (la grille des trajets s’arrête au bord de départ)', () => {
  const occupants = { 'chalet-1': 5, 'chalet-2': 5, 'chalet-3': 5 };
  const lieux = ['parcelle-1', 'parcelle-2', 'parcelle-3', 'serre-1', 'serre-2', 'atelier-1', 'grenier-1'];
  const batiments = [...Object.entries(occupants), ...lieux.map((id) => [id, 0])]
    .map(([id, n]) => ({ id, type: id.split('-')[0], bati: true, occupants: n }));
  for (const today of ['2026-07-10', '2026-12-10']) {
    const p = promeneurs({ today, bandes: ['hameau'], batiments });
    assert.equal(p.length, 15, today);
    // les points du chemin sont ses sommets, reliés en ligne droite : tous devant le bord r = 0, donc tout le chemin
    for (const x of p) for (const [u, v] of x.chemin) assert.ok(v >= 0, `${today} ${x.id} passe en ${u}, ${v}`);
  }
});

// ---- textes : la phrase lue et la réplique de Fanal du Hameau (js/main.js, js/ui/speech.js)
const lire = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const rep = lire('../../content/fr-CA/repliques.json');
const bat = lire('../../content/fr-CA/batiments.json');

test('réplique : le Hameau, le Village et le Bourg, qui gagnent une bande, ont la leur ; la Ville garde « permis.rang »', async () => {
  globalThis.document ??= { baseURI: 'http://localhost/' }; // content.js lit l'adresse de la page à l'import
  const { situationFor } = await import('../../js/ui/speech.js');
  const rang = (id) => [{ type: 'rang', id, name: 'x', habitants: 3 }, { type: 'permis', source: 'rang', dispo: 1 }];
  assert.equal(situationFor('accueillir', {}, [{ type: 'famille', habitants: 3 }, ...rang('hameau')]), 'permis.rang.bande');
  assert.equal(situationFor('accueillir', {}, [{ type: 'famille', habitants: 6 }, ...rang('village')]), 'permis.rang.village');
  assert.equal(situationFor('accueillir', {}, [{ type: 'famille', habitants: 11 }, ...rang('bourg')]), 'permis.rang.bourg');
  assert.equal(situationFor('accueillir', {}, [{ type: 'famille', habitants: 21 }, ...rang('ville')]), 'permis.rang');
  assert.equal(situationFor('livrer', {}, [{ type: 'commande', visiteur: 'famille' }, ...rang('hameau')]), 'permis.rang.bande');
  assert.equal(situationFor('accueillir', {}, [{ type: 'famille', habitants: 2 }]), 'famille.arrive');
});

test('réplique « permis.rang.bande » : 4 ou 5 variantes de Fanal, 20 mots et 86 caractères au plus, sans chiffre, {rang} seul gabarit', () => {
  const vs = rep.situations['permis.rang.bande'].variantes;
  assert.ok(vs.length >= 4 && vs.length <= 5, String(vs.length));
  for (const v of vs) {
    const s = v.texte.replace('{rang}', 'Hameau');
    assert.ok(v.id.startsWith('permis.rang.bande.') && v.voix === 'fanal', v.id);
    assert.ok(s.split(/\s+/).length <= rep.voix.fanal.motsMax && s.length <= 86, `${v.id} : ${s.length}`);
    assert.ok(!/\d/.test(s) && !/\{(?!rang\})/.test(v.texte) && v.texte.includes('{rang}'), v.id);
    assert.ok(!/village passe au rang/i.test(v.texte), v.id);
  }
  assert.equal(new Set(vs.map((v) => v.id)).size, vs.length);
});

test('phrase lue : « Nouveau rang : Hameau. » suivi de la forêt qui recule', () => {
  assert.equal(bat.sr.rang, 'Nouveau rang : {rang}.');
  assert.equal(bat.sr['rang.bande'], 'La forêt recule : l’île gagne une bande de terrain.');
});

// ───────── Lot B : les emplacements du rang Village sont posés sur la bande du Hameau ─────────
test('lot B : les emplacements posés sur une bande restent dans ses cases, hors de l’île de départ et de la route', () => {
  const surBande = Object.entries(EMPLACEMENTS).flatMap(([type, l]) => l.filter((s) => s.bande).map((s) => ({ type, ...s })));
  assert.deepEqual(surBande.map((s) => s.type).sort(),
    ['cabane', 'centrale', 'chalet', 'chalet', 'eolienne', 'hangar', 'marche', 'metiers', 'parcelle', 'parcelle', 'poulailler', 'scierie', 'scierie', 'serre', 'tour']);
  const chevauche = (a, b, m = 0) => a.r < b.r + b.h + m && b.r < a.r + a.h + m && a.c < b.c + b.w + m && b.c < a.c + a.w + m;
  for (const s of surBande) {
    const b = BANDES_ILE[s.bande];
    assert.ok(b, s.type);
    assert.ok(s.c >= b.c && s.c + s.w <= b.c + b.w && s.r >= b.r && s.r + s.h <= b.r + b.h, `${s.type} hors de sa bande`);
    if (b.ile) {
      // au Bourg (étape 2a) : sur la terre gagnée seulement, hors de l'île de départ et des bandes du Hameau et du Village
      // (leur décor et leurs touffes ne changent pas), des routes et des chantiers du Bourg, à une case au moins de la
      // lisière replantée (rangée et colonne -6)
      const id = `${s.type} (${s.r}, ${s.c})`;
      assert.ok(!chevauche(s, { r: 0, c: 0, h: N, w: N }), `${id} sur l'île de départ`);
      for (const x of ['hameau', 'village']) assert.ok(!chevauche(s, BANDES_ILE[x]), `${id} sur la bande ${x}`);
      for (const [k, e] of Object.entries(CHANTIERS_BOURG)) assert.ok(!chevauche(s, e, 0.3), `${id} sur le chantier ${k}`);
      assert.ok(s.r >= b.r + 0.9 && s.c >= b.c + 0.9, `${id} sur la lisière`);
      for (const [du, dv] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]]) {
        assert.ok(!surRoute(s.c + du * s.w, s.r + dv * s.h, 0.3, ['hameau', 'village', 'bourg']), `${id} sur une route`);
      }
      continue;
    }
    // l'île de départ n'en voit rien : ni décor ni touffes d'herbe ne bougent sans la bande (isFree garde 0,1 de marge)
    assert.ok(s.r + s.h + 0.1 <= 0, `${s.type} déborde sur la rangée 0`);
    assert.ok(s.c + s.w <= 5.4 || s.c >= 6.6, `${s.type} sur la trouée de la route`);
  }
});

test('lot B : la vue ne montre les emplacements d’une bande qu’une fois la bande gagnée, verrouillés jusqu’au Village', () => {
  const vue = (habitants) => {
    const g = createInitialState(NOW);
    g.habitants = habitants;
    g.resources = { energy: 500, materials: 500, food: 5 };
    g.batiments = [{ id: 'atelier-1', type: 'atelier' }];
    return deriveView(g, [], { now: NOW }).batiments;
  };
  const village = (l) => l.filter((b) => ['tour', 'scierie', 'poulailler', 'cabane'].includes(b.type));
  assert.deepEqual(village(vue(2)), []);
  assert.deepEqual(village(vue(3)).map((b) => [b.id, b.refus]), [
    ['tour-1', 'Village : encore 3 habitants.'], ['scierie-1', 'Village : encore 3 habitants.'],
    ['poulailler-1', 'Village : encore 3 habitants.'], ['cabane-1', 'Village : encore 3 habitants.'],
  ]);
  assert.deepEqual(village(vue(6)).map((b) => [b.id, b.refus]), [['tour-1', null], ['scierie-1', null], ['poulailler-1', null], ['cabane-1', null]]);
  // les autres emplacements ne bougent pas : même liste au Campement qu'avant le lot
  assert.equal(vue(2).length, 3 + 3 + 1 + 2 + 1 + 1 + 1);
});

// ───────── L'île qui grandit (décisions 53 et 54) : la bande du Village, l'île agrandie du Bourg ─────────
const TOUTES = ['hameau', 'village', 'bourg'];
const dans = (o, u, v) => v >= o.r - 0.2 && v < o.r + (o.h || 1) + 0.1 && u >= o.c - 0.2 && u < o.c + (o.w || 1) + 0.1;

test('île qui grandit : la vue lit les trois bandes au Bourg, sans rien écrire dans la partie', () => {
  const g = { ...createInitialState(NOW), habitants: 12 };
  const avant = JSON.stringify(g);
  assert.deepEqual(deriveView(g, [], { now: NOW }).bandes, TOUTES);
  assert.equal(JSON.stringify(g), avant);
});

test('île qui grandit : la bande du Village longe le bord côté Champs, hors des coins, et sa route s’arrête sur la lisière', () => {
  const b = BANDES_ILE.village;
  assert.ok(b.c + b.w === 0 && b.r > 0 && b.r + b.h < N, JSON.stringify(b));
  const cases = bandeCells(['village']);
  assert.equal(cases.length, b.w * b.h);
  assert.ok(cases.every(([r, c]) => c < 0 && r >= 0 && r < N));
  // la lisière replantée sur la colonne du fond de la bande ; des souches sur l'ancien bord ; l'érablière
  const d = decorFor(['hameau', 'village']);
  const arbres = d.filter((e) => ARBRES.has(e.model) && !e.erabliere);
  assert.ok(arbres.some((e) => e.c === b.c && e.r >= b.r && e.r < b.r + b.h));
  assert.ok(!arbres.some((e) => Math.floor(e.c) === 0 && e.r >= b.r && e.r < b.r + b.h), 'aucun arbre sur l’ancien bord au droit de la bande');
  assert.equal(d.filter((e) => e.erabliere).length, 3);
  const route = routes(['hameau', 'village']).bandes.village;
  assert.deepEqual(route, [[[0, 6], [-1.15, 6]]]);
  assert.ok(arbres.some((e) => e.c === b.c && Math.abs(e.r + 0.5 - 6) < 1.1), 'la route finit sur la lisière');
});

test('île qui grandit : au Bourg, l’île va de −6 à 16 en u et de −6 à 15 en v, l’île d’origine au milieu', async () => {
  const { ileAgrandie } = await import('../../world/layout.js');
  const g = ileAgrandie(TOUTES);
  assert.deepEqual({ ...g }, { r: -6, c: -6, h: 21, w: 22, ile: true });
  assert.equal(ileAgrandie(['hameau', 'village']), null);
  const cases = bandeCells(TOUTES);
  assert.equal(cases.length, 22 * 21 - N * N, 'toutes les cases hors de l’île d’origine, chacune une fois');
  assert.equal(new Set(cases.map(key)).size, cases.length);
  // chaque case gagnée a un quartier (le quartier s'étend sur la terre gagnée)
  for (const [r, c] of cases) assert.ok(['place', 'champs', 'atelier', 'mairie', 'ecole', 'garage'].includes(sectorAt(r, c)), `${r},${c}`);
});

test('île qui grandit : au Bourg, les quatre routes vont au nouveau bord, et le boulevard fait le tour du village', async () => {
  const { BOULEVARD } = await import('../../world/layout.js');
  const r = routes(TOUTES);
  assert.ok(r.ile.every((x) => x.suite), 'chaque route de l’île d’origine continue sur la terre gagnée');
  const bouts = r.bandes.bourg.slice(0, 4).map((s) => s[1]);
  assert.deepEqual(bouts, [[6, 14.95], [6, -5.15], [-5.15, 6], [15.3, 6]]);
  assert.equal(r.bandes.bourg.length, 8);
  for (const [u, v] of BOULEVARD) assert.ok((u < 0 || u > N) && (v < 0 || v > N), `${u},${v} hors de l’île d’origine`);
});

test('île qui grandit : au Bourg, le quai et le phare suivent le rivage ; ailleurs, rien ne change de place', async () => {
  const { emplacement, ouvrage, OUVRAGES_ILE } = await import('../../world/layout.js');
  assert.deepEqual(emplacement('quai', 0, ['hameau', 'village']), EMPLACEMENTS.quai[0]);
  assert.deepEqual(ouvrage('phare', ['hameau', 'village']), OUVRAGES_ILE.phare);
  assert.equal(emplacement('quai', 0, TOUTES).r, EMPLACEMENTS.quai[0].r + 3);
  assert.equal(emplacement('quai', 0, TOUTES).c, EMPLACEMENTS.quai[0].c);
  assert.deepEqual([ouvrage('phare', TOUTES).r, ouvrage('phare', TOUTES).c], [OUVRAGES_ILE.phare.r + 3, OUVRAGES_ILE.phare.c - 6]);
  for (const t of Object.keys(EMPLACEMENTS).filter((x) => x !== 'quai')) {
    EMPLACEMENTS[t].forEach((s, i) => assert.deepEqual(emplacement(t, i, TOUTES), s, `${t}-${i + 1}`));
  }
});

test('île qui grandit : au Bourg, la lisière recule aux nouveaux bords ; rien n’est posé sur une route, un repère ou un emplacement', async () => {
  const { CHANTIERS_BOURG } = await import('../../world/layout.js');
  const d = decorFor(TOUTES);
  const arbres = d.filter((e) => ARBRES.has(e.model) && !e.erabliere);
  const neufBord = (e) => e.r === -6 || e.c === -6;
  assert.ok(!arbres.some((e) => !neufBord(e) && (e.r === 0 || e.c === 0 || e.r === -2 || e.c === -2)), 'plus aucun arbre sur les anciens bords');
  assert.ok(arbres.filter((e) => e.r === -6).length >= 15 && arbres.filter((e) => e.c === -6).length >= 15, 'la lisière aux nouveaux bords');
  assert.equal(d.filter((e) => e.model === 'cloture' && e.travers).length, 1, 'un seul garde-fou, au bout de la route de droite');
  assert.equal(d.filter((e) => e.model === 'piquets').length, Object.keys(CHANTIERS_BOURG).length);
  assert.equal(new Set(d.map((e) => e.id)).size, d.length, 'identifiants uniques');
  const occupe = [...LANDMARKS, ...Object.values(EMPLACEMENTS).flat()];
  for (const e of d.filter((x) => !DECOR.some((y) => y.id === x.id) && x.model !== 'piquets' && x.model !== 'cloture')) {
    const u = e.c + 0.5, v = e.r + 0.5;
    assert.ok(!surRoute(u, v, 0.55, TOUTES), `${e.id} sur une route`);
    for (const o of occupe) assert.ok(!dans(o, u, v), `${e.id} sur ${o.id || o.r + ',' + o.c}`);
    for (const [id, c] of Object.entries(CHANTIERS_BOURG)) assert.ok(!dans(c, u, v), `${e.id} sur le chantier ${id}`);
  }
  // les chantiers ne touchent ni route ni repère
  for (const [id, c] of Object.entries(CHANTIERS_BOURG)) {
    for (let u = c.c; u <= c.c + c.w; u += 0.25) for (let v = c.r; v <= c.r + c.h; v += 0.25) assert.ok(!surRoute(u, v, 0.45, TOUTES), `chantier ${id} sur une route en ${u},${v}`);
  }
});

test('île qui grandit : le terrain et le cadrage s’élargissent au Bourg seulement', async () => {
  const { TERRAIN, BOUNDS, terrainBox, boundsFor, terrainSVG } = await import('../../world/terrain.js');
  assert.deepEqual(TERRAIN, { x: -560, y: -90, w: 1120, h: 690 });
  assert.deepEqual(BOUNDS, { x: -430, y: -150, w: 860, h: 640 });
  for (const b of [[], ['hameau'], ['hameau', 'village']]) {
    assert.deepEqual(terrainBox(b), TERRAIN);
    assert.deepEqual(boundsFor(b), BOUNDS);
  }
  const t = terrainBox(TOUTES), c = boundsFor(TOUTES);
  assert.ok(t.w > TERRAIN.w * 1.4 && t.h > TERRAIN.h * 1.3 && c.w > BOUNDS.w * 1.6, JSON.stringify([t, c]));
  // au Bourg, une seule bande dessinée, l'île agrandie ; l'île d'origine n'a plus de socle
  const svg = terrainSVG(TOUTES);
  assert.deepEqual([...svg.matchAll(/data-bande="(\w+)"/g)].map((m) => m[1]), ['bourg']);
  assert.ok(svg.includes(`viewBox="${t.x} ${t.y} ${t.w} ${t.h}"`));
  const village = terrainSVG(['hameau', 'village']);
  assert.deepEqual([...village.matchAll(/data-bande="(\w+)"/g)].map((m) => m[1]), ['hameau', 'village']);
});

test('île qui grandit : les fronts de givre arrivent par les bords de l’île agrandie au Bourg', async () => {
  const { avisEdge, AVIS_EDGE } = await import('../../world/layout.js');
  for (const s of Object.keys(AVIS_EDGE)) {
    assert.deepEqual(avisEdge(s, ['hameau', 'village']), AVIS_EDGE[s], s);
    const e = avisEdge(s, TOUTES);
    for (const [u, v] of [e.a, e.b]) assert.ok(u === -6 || u === 16 || v === -6 || v === 15, `${s} : ${u},${v}`);
  }
});

test('répliques du Village, du Bourg et de la reprise : variantes de Fanal courtes, sans chiffre, ids uniques', () => {
  for (const [id, min, gabarit] of [['permis.rang.village', 4, true], ['permis.rang.bourg', 4, true], ['ile.revue.village', 2, false], ['ile.revue.bourg', 2, false]]) {
    const vs = rep.situations[id].variantes;
    assert.ok(vs.length >= min && vs.length <= 5, `${id} : ${vs.length}`);
    for (const v of vs) {
      const s = v.texte.replace('{rang}', 'Bourg');
      assert.ok(v.id.startsWith(`${id}.`) && v.voix === 'fanal', v.id);
      assert.ok(s.split(/\s+/).length <= rep.voix.fanal.motsMax && s.length <= 86, `${v.id} : ${s.length}`);
      assert.ok(!/\d/.test(s) && !/\{(?!rang\})/.test(v.texte) && v.texte.includes('{rang}') === gabarit, v.id);
    }
    assert.equal(new Set(vs.map((v) => v.id)).size, vs.length);
  }
  for (const k of ['rang.village', 'rang.bourg', 'ile.village', 'ile.bourg']) assert.ok(/^La forêt/.test(bat.sr[k]), k);
});

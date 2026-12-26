// 58. Au Bourg, rien de touchable caché (26 décembre 2026), aux trois largeurs : le scénario 50 sur l'île de 22 × 21 cases.
//   A : le village du 50 au Bourg (12 habitants), les exemplaires du Bourg, la centrale, le hangar, l'école de métiers et
//       le marché (v2.26) encore en piquets ;
//   B : les mêmes bâtis, cinq parcelles et trois serres mûres (huit bulles de récolte).
// Mesuré à l'ouverture, puis la caméra amenée sur chaque emplacement du Bourg et chaque chantier (focus clavier) :
//   - chaque zone de toucher à l'écran est la première touchée sur au moins la moitié de ses points (14 × 14) ;
//   - aucune flèche au bord sur plus de 2 % de la zone d'un autre bâtiment, aucune sur une plaque, aucune plaque sur une
//     autre ; aucune bulle sur plus de 2 % d'un autre bâtiment à 834 et 1280 px. À 390 px, quand les cinq parcelles sont
//     mûres, il n'y a pas de place libre (au-dessus de la parcelle 2, 40 px entre ses voisines pour une bulle de 48, qu'on
//     ne réduit pas sous les 44 px d'une cible) : une bulle peut y prendre au plus 20 % d'une autre zone (8 à 15 % mesurés,
//     selon le moment de son flottement). Avant ce jour, à 390 px, les flèches couvraient 46 % de la 3e serre et 87 % du
//     chalet 2, la plaque Champs 62 % de l'atelier ; à 390 et 834 px, des flèches couvraient des plaques (62 à 82 %) et
//     Champs et Mairie s'empilaient ; aux trois largeurs, la bulle de la parcelle 2 prenait un coin de la parcelle 1 ;
//   - aucun défilement horizontal.
// Date fixe, un mercredi de juillet. Données fictives seulement.
const L = require('./lib.cjs');

function mercrediDeJuillet() {
  const now = new Date();
  let d = new Date(Date.UTC(now.getUTCFullYear(), 6, 8, 14));
  if (d <= now) d = new Date(Date.UTC(now.getUTCFullYear() + 1, 6, 8, 14));
  while (d.getUTCDay() !== 3) d.setUTCDate(d.getUTCDate() + 1);
  return d;
}
const NOW = mercrediDeJuillet();
const SEUIL = 50;
const BASE = ['chalet', 'chalet', 'chalet', 'parcelle', 'parcelle', 'parcelle', 'atelier', 'serre', 'serre', 'quai', 'eolienne', 'grenier', 'tour', 'scierie', 'poulailler', 'cabane'];
const BOURG = ['chalet', 'chalet', 'parcelle', 'parcelle', 'serre', 'eolienne', 'scierie', 'centrale', 'hangar', 'metiers', 'marche'];
const CIBLES_BOURG = ['chalet-4', 'chalet-5', 'parcelle-4', 'parcelle-5', 'serre-3', 'eolienne-2', 'scierie-2', 'centrale-1', 'hangar-1', 'metiers-1', 'marche-1'];

function partie(core, tout = false) {
  const g = L.quietState(core, NOW);
  const auj = core.gameDay(NOW);
  g.habitants = 12;
  g.niveaux = { ...g.niveaux, ecole: 2 };
  g.premiersPas = Object.fromEntries(core.PAS_IDS.map((id) => [id, core.addDays(auj, -30)]));
  g.resources = { energy: 60, materials: 80, food: 10 };
  const n = {};
  g.batiments = [...BASE, ...(tout ? BOURG : [])].map((t) => ({ id: `${t}-${(n[t] = (n[t] || 0) + 1)}`, type: t }));
  const cultures = tout ? ['parcelle-1', 'parcelle-2', 'parcelle-3', 'parcelle-4', 'parcelle-5', 'serre-1', 'serre-2', 'serre-3']
    : ['parcelle-1', 'parcelle-2', 'parcelle-3', 'serre-1', 'serre-2'];
  g.parcelles = cultures.map((id) => ({ id, semeLe: tout ? core.addDays(auj, -8) : auj }));
  if (tout) { g.lastOpenDay = core.addDays(auj, -1); g.lastSeenDay = core.addDays(auj, -1); }
  return g;
}
const registre = (core, tout = false) => [
  ...(tout ? Array.from({ length: 12 }, (_, i) => {
    const d = core.addDays(core.gameDay(NOW), i - 12);
    return { key: `bonus:ouverture:${d}`, at: `${d}T13:00:00.000Z`, day: d, type: 'bonus', bonus: 'ouverture', pe: 0, energy: 1, materials: 0 };
  }) : []),
  ...core.calendrierImprevus(core.gameDay(NOW)).creneaux.map((c) => ({
    key: `imprevu:${c.jour}`, at: NOW.toISOString(), day: core.addDays(core.gameDay(NOW), -7), type: 'imprevu', imprevu: 'orignal', pe: 0, energy: 0, materials: 0,
  })),
];

// même mesure que le 50, sur toutes les zones de toucher de la carte (bâtiments, piquets, chantiers)
const parts = (page, types) => page.evaluate((types) => {
  const out = {};
  for (const ent of document.querySelectorAll('.ow-ent[data-id]')) {
    const id = ent.dataset.id;
    if (!id.startsWith('d-chantier-') && !types.some((t) => new RegExp(`^${t}-\\d+$`).test(id))) continue; // les décors : hors du 50
    const hit = ent.querySelector('.ow-hit');
    if (!hit) continue;
    const r = hit.getBoundingClientRect();
    let pts = 0, siens = 0;
    const autres = {};
    for (let i = 0; i < 14; i++) for (let j = 0; j < 14; j++) {
      const x = r.left + (r.width * (i + 0.5)) / 14, y = r.top + (r.height * (j + 0.5)) / 14;
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
      const pile = document.elementsFromPoint(x, y);
      if (!pile.includes(hit)) continue;
      pts++;
      const top = pile.find((n) => n.classList?.contains('ow-hit') || n.closest?.('.ow-plaque, .ow-bulle, .ow-zbtn, .ow-bord, .hud, #panel, .bandeau'));
      if (top === hit) { siens++; continue; }
      const qui = top?.closest('.ow-ent')?.dataset.id || top?.closest('.ow-plaque')?.dataset.sector
        || (top?.closest('.ow-bulle') ? `ow-bulle ${top.closest('.ow-bulle').dataset.de}` : top?.closest('.ow-bord') ? 'ow-bord'
          : top?.closest('.bandeau') ? 'bandeau' : top?.closest('#panel') ? 'panel' : top?.closest('.hud') ? 'hud' : top?.closest('.ow-zbtn') ? 'zbtn' : '?');
      autres[qui] = (autres[qui] || 0) + 1;
    }
    if (pts) out[id] = { part: Math.round((100 * siens) / pts), pts, autres };
  }
  return out;
}, types);

const CHEV = [];
// flèches au bord sur une plaque (plus de 10 % de la plaque), plaques l'une sur l'autre
const chev = (page, vue) => page.evaluate((vue) => {
  const out = [], R = (e) => e.getBoundingClientRect();
  const bords = [...document.querySelectorAll('.ow-bord')].filter((b) => !b.hidden).map(R);
  for (const p of document.querySelectorAll('.ow-plaque')) {
    if (p.hidden || getComputedStyle(p).display === 'none') continue;
    const a = R(p);
    for (const b of bords) {
      const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)), y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      if (x * y > 0.1 * a.width * a.height) out.push([vue, p.dataset.sector, Math.round((100 * x * y) / (a.width * a.height))]);
    }
  }
  const pl = [...document.querySelectorAll('.ow-plaque')].filter((p) => !p.hidden && getComputedStyle(p).display !== 'none');
  for (let i = 0; i < pl.length; i++) for (let j = i + 1; j < pl.length; j++) {
    const a = R(pl[i]), b = R(pl[j]);
    const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)), y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    if (x * y > 0.1 * Math.min(a.width * a.height, b.width * b.height)) out.push([vue, pl[i].dataset.sector + '/' + pl[j].dataset.sector, 'plaques']);
  }
  return out;
}, vue);
async function vues(page, types) {
  const chantiers = await page.evaluate(() => [...document.querySelectorAll('.ow-ent[data-id^="d-chantier-"]')].map((n) => n.dataset.id));
  const lots = [['ouverture', await parts(page, types)]];
  CHEV.push(...(await chev(page, 'ouverture')));
  for (const id of [...CIBLES_BOURG, ...chantiers]) {
    if (!(await page.locator(`.ow-ent[data-id="${id}"]`).count())) { lots.push([id, null]); continue; }
    await page.focus(`.ow-ent[data-id="${id}"]`);
    await page.waitForTimeout(700);
    lots.push([id, await parts(page, types)]);
    CHEV.push(...(await chev(page, id)));
  }
  return lots;
}

L.runScenario('58 · au Bourg, rien de touchable caché (bulles, flèches au bord, plaques)', async ({ R, tag, core, newPage, srv, shot }) => {
  for (const tout of [false, true]) {
    const nom = tout ? 'bâtis, mûres' : 'piquets';
    const s = tout ? await L.startServer({ game: partie(core, true), ledger: registre(core, true) }) : srv;
    try {
      const { page } = await newPage();
      await page.clock.install({ time: NOW });
      await page.goto(s.url);
      await L.ready(page);
      await L.closeWelcome(page, 1200);
      await page.waitForTimeout(900);
      const presents = await page.evaluate((ids) => ids.filter((id) => document.querySelector(`.ow-ent[data-id="${id}"] .ow-hit`)), CIBLES_BOURG);
      R.check(`${nom} : les onze emplacements du Bourg sont sur la carte (${tag})`, presents.length === CIBLES_BOURG.length, presents.join(' '));
      await shot(page, tout ? '58-batis-ouverture' : '58-piquets-ouverture');
      const lots = await vues(page, core.BATIMENT_IDS);
      const absents = lots.filter(([, r]) => r === null).map(([id]) => id);
      R.check(`${nom} : chaque cible a pu être amenée à l'écran (${tag})`, absents.length === 0, absents.join(' '));
      const caches = [], pris = [], fleches = [], cibleVue = [];
      const TOL_BULLE = Number(tag) === 390 ? 0.2 : 0.02;
      for (const [vue, res] of lots) {
        if (!res) continue;
        const vus = Object.entries(res).filter(([, v]) => v.pts >= 20);
        if (vue !== 'ouverture') cibleVue.push([vue, !!res[vue] && res[vue].pts >= 20]);
        for (const [id, v] of vus) if (v.part < SEUIL) caches.push([vue, id, v]);
        for (const [id, v] of vus) {
          const de = (f) => Object.entries(v.autres).filter(([q]) => f(q)).reduce((n, [, k]) => n + k, 0) / v.pts;
          if (de((q) => q.startsWith('ow-bord')) > 0.02) fleches.push([vue, id, v]);
          if (de((q) => q.startsWith('ow-bulle ') && !q.endsWith(` ${id}`)) > TOL_BULLE) pris.push([vue, id, v]);
        }
      }
      const horsVue = cibleVue.filter(([, ok]) => !ok).map(([id]) => id);
      R.check(`${nom} : chaque cible est bien visible une fois amenée (${tag})`, horsVue.length === 0, horsVue.join(' '));
      const resume = (l) => { const m = {}; for (const [vue, id, v] of l) { const k = m[id] ||= { pire: 101, vues: [], autres: null }; k.vues.push(vue); if (v.part < k.pire) { k.pire = v.part; k.autres = v.autres; } } return JSON.stringify(m); };
      R.check(`${nom} : dans chaque vue, chaque zone à l'écran se touche sur au moins ${SEUIL} % (${tag})`, caches.length === 0, resume(caches));
      if (tout) {
        const nb = await page.evaluate(() => document.querySelectorAll('.ow-bulle[data-bulle="recolte"]').length);
        R.check(`${nom} : huit bulles de récolte (${tag})`, nb === 8, String(nb));
        R.check(`${nom} : aucune bulle sur plus de ${Math.round(TOL_BULLE * 100)} % d'une autre zone (${tag})`, pris.length === 0, resume(pris));
      }
      R.check(`${nom} : aucune flèche au bord sur plus de 2 % d'une zone (${tag})`, fleches.length === 0, resume(fleches));
      R.check(`${nom} : aucune flèche au bord sur une plaque, aucune plaque sur une autre (${tag})`, CHEV.length === 0, JSON.stringify(CHEV.splice(0)));
      R.check(`${nom} : aucun défilement horizontal (${tag})`, !(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)));
      await shot(page, tout ? '58-batis' : '58-piquets');
    } finally {
      if (tout) s.stop();
    }
  }
}, {
  game: (core) => partie(core),
  ledger: (core) => registre(core),
});

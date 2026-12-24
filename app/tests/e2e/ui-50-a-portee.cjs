// 50. Rien de touchable caché derrière un autre objet (lot G), aux trois largeurs. Un village fictif complet : chalets,
// parcelles et serres semées, atelier, quai, éolienne, grenier et les quatre bâtiments du rang Village.
//   - chaque bâtiment à l'écran est le premier touché sur au moins la moitié de sa zone de toucher (14 × 14 points de sa
//     boîte, comptés s'ils sont dans la zone et dans l'écran). À son ancienne place (r 0,5 c 10,6), le mât de l'éolienne
//     prenait les trois quarts de celle de la cabane à sucre (26 % lui restaient) ;
//   - aucun défilement horizontal ;
//   - le même village, les cinq cultures mûres (second serveur) : leurs bulles de récolte sont là, aucune bulle ni flèche
//     au bord ne prend plus de 2 % de la zone d'un autre bâtiment, et la règle de la moitié tient toujours. Avant le
//     24 décembre 2026, chaque bulle se posait au-dessus de son bâtiment : à 390 px, celle de la parcelle 3 et la flèche
//     au bord ne laissaient que 10 % de la parcelle 1, et celle de la serre 1 prenait la moitié de l'atelier.
// Date fixe, un mercredi de juillet : les cultures semées le jour même poussent (de novembre à décembre, tout ce qui est
// en terre au potager compte comme mûr), aucune neige ni tempête.
// Les imprévus de la semaine sont déjà tirés (l'orignal, sans effet). Données fictives seulement.
const L = require('./lib.cjs');

// un mercredi de juillet à venir, 10 h à Montréal
function mercrediDeJuillet() {
  const now = new Date();
  let d = new Date(Date.UTC(now.getUTCFullYear(), 6, 8, 14));
  if (d <= now) d = new Date(Date.UTC(now.getUTCFullYear() + 1, 6, 8, 14));
  while (d.getUTCDay() !== 3) d.setUTCDate(d.getUTCDate() + 1);
  return d;
}
const NOW = mercrediDeJuillet();

const SEUIL = 50;
const TYPES = ['chalet', 'chalet', 'chalet', 'parcelle', 'parcelle', 'parcelle', 'atelier', 'serre', 'serre', 'quai', 'eolienne', 'grenier', 'tour', 'scierie', 'poulailler', 'cabane'];

function partie(core, mures = false) {
  const g = L.quietState(core, NOW);
  const auj = core.gameDay(NOW);
  g.habitants = 6;
  g.premiersPas = Object.fromEntries(core.PAS_IDS.map((id) => [id, core.addDays(auj, -30)]));
  g.resources = { energy: 60, materials: 80, food: 10 };
  const n = {};
  g.batiments = TYPES.map((t) => ({ id: `${t}-${(n[t] = (n[t] || 0) + 1)}`, type: t }));
  g.parcelles = ['parcelle-1', 'parcelle-2', 'parcelle-3', 'serre-1', 'serre-2'].map((id) => ({ id, semeLe: mures ? core.addDays(auj, -8) : auj }));
  if (mures) { g.lastOpenDay = core.addDays(auj, -1); g.lastSeenDay = core.addDays(auj, -1); }
  return g;
}
// les imprévus de la semaine déjà tirés (l'orignal, sans effet) ; mûres : douze jours de visite avant aujourd'hui
const registre = (core, mures = false) => [
  ...(mures ? Array.from({ length: 12 }, (_, i) => {
    const d = core.addDays(core.gameDay(NOW), i - 12);
    return { key: `bonus:ouverture:${d}`, at: `${d}T13:00:00.000Z`, day: d, type: 'bonus', bonus: 'ouverture', pe: 0, energy: 1, materials: 0 };
  }) : []),
  ...core.calendrierImprevus(core.gameDay(NOW)).creneaux.map((c) => ({
    key: `imprevu:${c.jour}`, at: NOW.toISOString(), day: core.addDays(core.gameDay(NOW), -7), type: 'imprevu', imprevu: 'orignal', pe: 0, energy: 0, materials: 0,
  })),
];

/** Pour chaque bâtiment : points de sa zone de toucher dans l'écran, part où un toucher l'atteint, et qui prend le reste
 *  (le premier, dans la pile au point, des zones de toucher et de l'interface posée sur l'île). */
const parts = (page, ids) => page.evaluate((ids) => {
  const out = {};
  for (const id of ids) {
    const hit = document.querySelector(`.ow-ent[data-id="${id}"] .ow-hit`);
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
        || (top?.closest('.ow-bulle') ? `ow-bulle ${top.closest('.ow-bulle').dataset.de}` : top?.closest('.ow-bord') ? 'ow-bord' : '?');
      autres[qui] = (autres[qui] || 0) + 1;
    }
    if (pts) out[id] = { part: Math.round((100 * siens) / pts), pts, autres };
  }
  return out;
}, ids);

L.runScenario('50 · rien de touchable caché derrière un autre objet', async ({ R, srv, tag, core, newPage, shot }) => {
  const ids = partie(core).batiments.map((b) => b.id);
  const { page } = await newPage();
  await page.clock.install({ time: NOW });
  await page.goto(srv.url);
  await L.ready(page);
  await L.closeWelcome(page, 1200);
  await page.waitForTimeout(900);
  const res = await parts(page, ids);
  const vus = Object.entries(res).filter(([, v]) => v.pts >= 20);
  R.check(`au moins dix bâtiments à l'écran (${tag})`, vus.length >= 10, vus.map(([id]) => id).join(' '));
  const caches = vus.filter(([, v]) => v.part < SEUIL);
  R.check(`chaque bâtiment à l'écran se touche sur au moins ${SEUIL} % de sa zone (${tag})`, caches.length === 0, JSON.stringify(Object.fromEntries(caches)));
  R.check(`aucun défilement horizontal (${tag})`, !(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)));
  await shot(page, '50-a-portee');

  // le même village, les cultures mûres : les bulles de récolte ne couvrent pas les bâtiments voisins
  const srv2 = await L.startServer({ game: partie(core, true), ledger: registre(core, true) });
  try {
    const { page: p2 } = await newPage();
    await p2.clock.install({ time: NOW });
    await p2.goto(srv2.url);
    await L.ready(p2);
    await L.closeWelcome(p2, 1200);
    await p2.waitForTimeout(900);
    const nb = await p2.evaluate(() => document.querySelectorAll('.ow-bulle[data-bulle="recolte"]').length);
    R.check(`mûres : cinq bulles de récolte (${tag})`, nb === 5, String(nb));
    const res2 = await parts(p2, ids);
    const vus2 = Object.entries(res2).filter(([, v]) => v.pts >= 20);
    // part prise par la bulle d'un autre bâtiment ou par une flèche au bord
    const pris = vus2.map(([id, v]) => [id, Object.entries(v.autres).filter(([q]) => (q.startsWith('ow-bulle ') && !q.endsWith(` ${id}`)) || q.startsWith('ow-bord'))
      .reduce((n, [, k]) => n + k, 0) / v.pts]).filter(([, x]) => x > 0.02);
    R.check(`mûres : aucune bulle ni flèche au bord sur plus de 2 % d'un autre bâtiment (${tag})`, pris.length === 0,
      JSON.stringify(pris.map(([id]) => [id, res2[id]])));
    const caches2 = vus2.filter(([, v]) => v.part < SEUIL);
    R.check(`mûres : chaque bâtiment à l'écran se touche sur au moins ${SEUIL} % de sa zone (${tag})`, caches2.length === 0, JSON.stringify(Object.fromEntries(caches2)));
    await shot(p2, '50-mures');
  } finally {
    srv2.stop();
  }
}, {
  game: partie,
  ledger: (core) => registre(core),
});

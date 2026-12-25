// 56. L'île qui grandit, étape 2a (décision 56) : au Bourg, des exemplaires en plus sur la terre gagnée, le coup de pouce
//     du rang et la prime de la semaine, aux trois largeurs.
//   Partie A (partie au Bourg, 12 habitants, tout le rang Village bâti, quatre vieilles quêtes et une neuve) : à l'ouverture,
//     la prime de la semaine est notée (trois quêtes) ; ces trois-là portent « Prime +50 % jusqu'à dimanche » dans la
//     liste, la quête du Fil du jour aussi ; la neuve non. « Fait » sur celle du Fil : l'annonce dit « Prime de la
//     semaine », la phrase lue « Prime de la semaine comprise », le registre a la prime et le coup de pouce du rang.
//     Le catalogue montre le 4e chalet à 60 Matériaux et la 2e éolienne à 20 Énergie et 60 Matériaux ; sur la carte, les
//     piquets de la 4e parcelle ouvrent sa fiche « à bâtir » (20 Matériaux), et le 4e chalet s'y bâtit. La carte dépliée
//     du bandeau (au téléphone : à partir de 700 px, il n'y en a pas) dit ce que le rang ajoute aux quêtes. Aucun défilement
//     horizontal.
//   Partie B (même village au rang Village, 8 habitants) : ni prime ni marque ; le catalogue garde le chalet, verrouillé
//     « Il faut d'abord le rang Bourg pour le 4e chalet » ; le bandeau annonce le coup de pouce du Bourg.
// Date fixe, un mercredi de juillet (ni neige ni tempête) ; imprévus de la semaine déjà tirés. Données fictives seulement.
const path = require('node:path');
const fs = require('node:fs');
const L = require('./lib.cjs');

const sp = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const UI = JSON.parse(fs.readFileSync(path.join(L.REPO, 'app', 'content', 'fr-CA', 'interface.json'), 'utf8'));

function mercrediDeJuillet() {
  const now = new Date();
  let d = new Date(Date.UTC(now.getUTCFullYear(), 6, 8, 14));
  if (d <= now) d = new Date(Date.UTC(now.getUTCFullYear() + 1, 6, 8, 14));
  while (d.getUTCDay() !== 3) d.setUTCDate(d.getUTCDate() + 1);
  return d;
}
const NOW = mercrediDeJuillet();
const TYPES = ['parcelle', 'parcelle', 'parcelle', 'atelier', 'serre', 'serre', 'eolienne', 'grenier', 'quai', 'tour', 'scierie', 'poulailler', 'cabane'];

// 10 h à Toronto : le jour de jeu est la date UTC
const AUJ = NOW.toISOString().slice(0, 10);
const IL_Y_A_60 = new Date(NOW.getTime() - 60 * 864e5).toISOString().slice(0, 10);
function taches() {
  const vieille = (id, task, priority) => ({ id, task, domain: 'Maison', difficulty: 4, length: 3, priority, status: 'todo', created: IL_Y_A_60 });
  return [
    vieille('p1', 'Trier le garde-manger', 8), vieille('p2', 'Réparer la poignée', 7), vieille('p3', 'Vider le cabanon', 6),
    vieille('p4', 'Laver les fenêtres', 2),
    { id: 'n1', task: 'Ranger le vestibule', domain: 'Maison', difficulty: 4, length: 3, priority: 2, status: 'todo', created: AUJ },
  ];
}
function village(core, habitants) {
  const auj = core.gameDay(NOW);
  const g = L.quietState(core, NOW);
  g.resources = { energy: 200, materials: 400, food: 20 };
  g.habitants = habitants;
  g.niveaux = { ...g.niveaux, ecole: 2 };
  g.premiersPas = Object.fromEntries(core.PAS_IDS.map((id) => [id, core.addDays(auj, -60)]));
  const n = {};
  g.batiments = [...['chalet-1', 'chalet-2', 'chalet-3'].map((id) => ({ id, type: 'chalet' })), ...TYPES.map((t) => ({ id: `${t}-${(n[t] = (n[t] || 0) + 1)}`, type: t }))];
  return g;
}
const registre = (core) => core.calendrierImprevus(core.gameDay(NOW)).creneaux.map((c) => ({
  key: `imprevu:${c.jour}`, at: NOW.toISOString(), day: core.addDays(core.gameDay(NOW), -7), type: 'imprevu', imprevu: 'orignal', pe: 0, energy: 0, materials: 0,
}));

const marques = (page) => page.evaluate(() => [...document.querySelectorAll('#quest-list > li')].filter((li) => li.querySelector('.meta-item--prime'))
  .map((li) => li.dataset.taskId).sort().join(','));
const defile = (page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
const rangee = (page, type) => page.evaluate((ty) => {
  const li = document.querySelector(`#dlg-construire .cat-row[data-type="${ty}"]`);
  if (!li) return null;
  const b = li.querySelector('.cat-go');
  return { hidden: li.hidden, id: b.dataset.id || null, etat: li.dataset.etat, raison: li.querySelector('.cat-etat').textContent, cout: li.querySelector('.cat-cout').textContent };
}, type);
// la carte dépliée du bandeau, au téléphone seulement : à partir de 700 px, pas de carte à déplier (null)
const detailRang = async (page) => {
  if (!(await page.isVisible('.bandeau-more'))) return null;
  if (await page.getAttribute('.bandeau-more', 'aria-expanded') !== 'true') await page.click('.bandeau-more');
  await page.waitForTimeout(400);
  const d = await page.evaluate(() => { const el = document.querySelector('.bandeau-rang-detail'); return el && !el.hidden && getComputedStyle(el).display !== 'none' ? el.textContent : null; });
  await page.click('.bandeau-more');
  await page.waitForTimeout(300);
  return d;
};

L.runScenario('56 · au Bourg, les exemplaires en plus et la prime de la semaine', async ({ R, srv, core, newPage, tag, shot }) => {
  const { page } = await newPage();
  await page.addInitScript(L.VOICES);
  await page.clock.install({ time: NOW });
  await page.goto(srv.url);
  await L.ready(page);
  await L.closeWelcome(page, 1200);

  // ───── la prime de la semaine
  const prime = await L.waitFor(() => (srv.game().prime?.ids?.length === 3 ? srv.game().prime : null), 5000, 100).catch(() => null);
  R.check(`la prime de la semaine est notée : trois vieilles quêtes (${tag})`, !!prime && !prime.ids.includes('n1') && prime.semaine === core.weekStart(core.gameDay(NOW)), JSON.stringify(prime));
  await L.openPanel(page);
  R.check('la liste marque ces trois quêtes, pas la neuve', (await marques(page)) === [...(prime?.ids || [])].sort().join(','), await marques(page));
  const texte = sp(await page.evaluate(() => document.querySelector('#quest-list .meta-item--prime')?.textContent));
  R.check('la marque dit « Prime +50 % jusqu’à dimanche », en encre de lanterne', texte === sp(UI['quest.prime'].replace('{n}', '50'))
    && await page.evaluate(() => getComputedStyle(document.querySelector('#quest-list .meta-item--prime')).color === 'rgb(122, 82, 0)'), texte);
  const filId = await page.getAttribute('#fil-quest', 'data-task-id');
  R.check('la quête du Fil du jour est en prime et le dit', prime?.ids.includes(filId) && await page.locator('#fil-quest .meta-item--prime').count() === 1, filId);
  R.check('aucun défilement horizontal (liste)', !(await defile(page)));
  await shot(page, '56-prime');

  // ───── « Fait » sur la quête en prime
  await L.said(page, true);
  await page.click('#fil-quest [data-action="complete"]');
  const ann = await L.waitFor(() => page.evaluate(() => document.querySelector('#announce [data-prime]')?.textContent || null), 3000, 50).catch(() => null);
  R.check('l’annonce dit « Prime de la semaine », à la place du quartier', sp(ann) === sp(UI['announce.prime'])
    && await page.locator('#announce [data-quartier]').count() === 0, String(ann));
  const dits = (await L.said(page)).map((x) => sp(x.text));
  R.check('la phrase lue dit « Prime de la semaine comprise »', dits.some((d) => d.includes(sp(UI['sr.prime']))), JSON.stringify(dits));
  const e = await L.waitFor(() => srv.ledger().find((x) => x.key === `reward:${filId}:1`), 3000, 100).catch(() => null);
  R.check('au registre : la prime ×1,5 et le coup de pouce du Bourg ×1,25', !!e && e.prime === 1.5 && e.pouce === 1.25, JSON.stringify(e));
  await shot(page, '56-annonce');

  // ───── la carte dépliée du bandeau
  const d = await detailRang(page);
  if (d !== null) R.check('le bandeau déplié dit ce que le rang ajoute aux quêtes', sp(d) === sp(UI['bandeau.rang.pouce'].replace('{n}', '25').replace('{apres}', '50').replace('{rang}', 'Ville')), String(d));

  // ───── le catalogue : les exemplaires du Bourg et leur prix
  await page.click('[data-ow="build"]');
  await page.waitForSelector('#dlg-construire[open]');
  await page.waitForTimeout(450);
  const ch = await rangee(page, 'chalet');
  R.check('catalogue : le 4e chalet, à 60 Matériaux', !!ch && !ch.hidden && ch.id === 'chalet-4' && ch.etat === 'libre' && /60 Matériaux/.test(ch.cout), JSON.stringify(ch));
  const eo = await rangee(page, 'eolienne');
  R.check('catalogue : la 2e éolienne, à 20 Énergie et 60 Matériaux', !!eo && !eo.hidden && eo.id === 'eolienne-2' && /20 Énergie et 60 Matériaux/.test(eo.cout), JSON.stringify(eo));
  R.check('aucun défilement horizontal (catalogue)', !(await defile(page)));
  await shot(page, '56-catalogue');
  await page.keyboard.press('Escape');
  await L.waitFor(() => page.evaluate(() => !document.getElementById('dlg-construire').open), 2000);

  // ───── sur la carte : les piquets de la 4e parcelle ouvrent leur fiche ; le 4e chalet se bâtit
  const fiche = () => page.evaluate(() => {
    const dl = document.querySelector('#dlg-batiment');
    return dl?.open ? { titre: dl.querySelector('.bat-nom')?.textContent, corps: dl.querySelector('.bat-body')?.textContent, geste: !!dl.querySelector('[data-action="bat-geste"]') } : null;
  });
  await page.click('.ow-ent[data-id="parcelle-4"] .ow-hit');
  const fp = await L.waitFor(fiche, 3000, 50).catch(() => null);
  R.check('les piquets de la 4e parcelle ouvrent sa fiche « à bâtir », à 20 Matériaux', !!fp && fp.geste && /20 Matériaux/.test(sp(fp.corps)), JSON.stringify(fp));
  await page.keyboard.press('Escape');
  await L.waitFor(() => page.evaluate(() => !document.getElementById('dlg-batiment').open), 2000);
  await page.click('.ow-ent[data-id="chalet-4"] .ow-hit');
  await page.waitForSelector('#dlg-batiment[open] [data-action="bat-geste"]', { timeout: 3000 });
  await page.click('#dlg-batiment[open] [data-action="bat-geste"]');
  const bati = await L.waitFor(() => srv.game().batiments.some((b) => b.id === 'chalet-4'), 3000, 100).catch(() => false);
  R.check('le 4e chalet se bâtit sur la terre gagnée (60 Matériaux payés)', bati, JSON.stringify(srv.game().batiments.map((b) => b.id)));
  await page.waitForTimeout(600);
  R.check('aucun défilement horizontal (carte)', !(await defile(page)));
  await shot(page, '56-chalet');
  R.check('aucune erreur de la page', page.errors.length === 0, page.errors.join(' | '));
  await page.close();

  // ───── Partie B : au rang Village, rien de tout ça
  const sV = await L.startServer({ tasks: taches(), game: village(core, 8), ledger: registre(core) });
  try {
    const pV = (await newPage()).page;
    await pV.clock.install({ time: NOW });
    await pV.goto(sV.url);
    await L.ready(pV);
    await L.closeWelcome(pV, 1200);
    await pV.waitForTimeout(800);
    R.check('rang Village : aucune prime notée', sV.game().prime === undefined, JSON.stringify(sV.game().prime));
    await L.openPanel(pV);
    R.check('rang Village : aucune marque de prime', (await marques(pV)) === '');
    const dV = await detailRang(pV);
    if (dV !== null) R.check('rang Village : le bandeau annonce le coup de pouce du Bourg', sp(dV) === sp(UI['bandeau.rang.pouce.premier'].replace('{apres}', '25').replace('{rang}', 'Bourg')), String(dV));
    await pV.click('[data-ow="build"]');
    await pV.waitForSelector('#dlg-construire[open]');
    await pV.waitForTimeout(450);
    const chV = await rangee(pV, 'chalet');
    R.check('rang Village : le chalet reste au catalogue, verrouillé jusqu’au Bourg', !!chV && !chV.hidden && chV.etat === 'verrou' && /rang Bourg pour le 4e chalet/.test(sp(chV.raison)), JSON.stringify(chV));
    await shot(pV, '56-village');
    R.check('rang Village : aucune erreur de la page', pV.errors.length === 0, pV.errors.join(' | '));
    await pV.close();
  } finally {
    sV.stop();
  }
}, { tasks: taches(), game: (core) => village(core, 12), ledger: (core) => registre(core) });

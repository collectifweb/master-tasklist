// 56. L'île qui grandit, étape 2a (décision 56) : au Bourg, des exemplaires en plus sur la terre gagnée, le coup de pouce
//     du rang et la prime de la semaine, aux trois largeurs.
//   Partie A (partie au Bourg, 12 habitants, tout le rang Village bâti, quatre vieilles quêtes et une neuve) : à l'ouverture,
//     la prime de la semaine est notée (trois quêtes) ; ces trois-là portent « Prime +50 % jusqu'à dimanche » dans la
//     liste, la première de la liste aussi (l'Orée simplifiée : plus de Fil du jour) ; la neuve non. La coche de la
//     première : l'annonce dit « Prime de la semaine », la phrase lue « Prime de la semaine comprise », le registre a la
//     prime et le coup de pouce du rang. Avant la coche, le « Pourquoi ? » de cette quête (dans sa fiche) dit ce qu'elle
//     rapporte (pastilles Énergie et Matériaux) : les mêmes montants que ceux versés ensuite, avec les marques
//     « Bourg ×1,25 » et « Prime ×1,5 ».
//     Le catalogue montre le 4e chalet à 60 Matériaux et la 2e éolienne à 20 Énergie et 60 Matériaux ; sur la carte, les
//     piquets de la 4e parcelle ouvrent sa fiche « à bâtir » (20 Matériaux), et le 4e chalet s'y bâtit. Toucher la case du
//     rang, dans le bandeau, ouvre la fiche du rang : 12 → 21 habitants, gains des quêtes +25 % → +50 % (Ville) ; aucune
//     phrase du coup de pouce dans le bandeau (décision d'Alex du 25 décembre 2026 : moins de texte). Aucun défilement
//     horizontal.
//   Partie B (même village au rang Village, 8 habitants) : ni prime ni marque ; le catalogue garde le chalet, verrouillé
//     « Il faut d'abord le rang Bourg pour le 4e chalet » ; la fiche du rang montre 0 % → +25 % (Bourg).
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
// la fiche du rang, ouverte en touchant la case du rang (bandeau) : titre et « maintenant → suivant » de chaque ligne
const ficheRang = async (page) => {
  await page.click('.bandeau-rang');
  await page.waitForSelector('#dlg-rang[open]');
  await page.waitForTimeout(400);
  const f = await page.evaluate(() => {
    const d = document.querySelector('#dlg-rang');
    const lignes = [...d.querySelectorAll('.qrt-compare')].map((c) => ({
      t: c.querySelector('.qrt-compare-t').textContent, vals: [...c.querySelectorAll('.qrt-val b')].map((b) => b.textContent),
      suivant: c.querySelector('.qrt-legende--apres').textContent, fleche: Math.round(c.querySelector('.qrt-fleche').getBoundingClientRect().width),
    }));
    const row = [...d.querySelectorAll('.qrt-compare-row')].some((r) => r.scrollWidth > r.clientWidth + 1);
    return { titre: d.querySelector('#rang-t').textContent, lignes, deborde: row };
  });
  await page.keyboard.press('Escape');
  await L.waitFor(() => page.evaluate(() => !document.getElementById('dlg-rang').open), 2000);
  return f;
};
// le « Pourquoi ? » d'une quête : ses pastilles de gain et ses marques
const pourquoi = (page) => page.evaluate(() => {
  const d = document.querySelector('#dlg-why');
  const n = (res) => Number((d.querySelector(`.why-gains .pastille[data-res="${res}"] b`)?.textContent || '').replace(/[^\d,]/g, '').replace(',', '.'));
  return { energie: n('energie'), materiaux: n('materiaux'), marques: [...d.querySelectorAll('.why-bonus')].map((m) => m.textContent.replace(/\s+/g, ' ').trim()),
    deborde: d.querySelector('.sheet-body').scrollWidth > d.querySelector('.sheet-body').clientWidth + 1 };
});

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
  const vu = sp(await page.evaluate(() => [...document.querySelector('#quest-list .meta-item--prime').childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join('')));
  R.check('la marque montre la lueur et « +50 % », en encre de lanterne ; le lecteur d’écran entend « Prime de la semaine jusqu’à dimanche »',
    vu === sp(UI['quest.prime'].replace('{n}', '50')) && texte === sp(UI['quest.prime.sr'] + UI['quest.prime'].replace('{n}', '50'))
    && await page.locator('#quest-list .meta-item--prime use[href$="#i-lueur"]').count() > 0
    && await page.evaluate(() => getComputedStyle(document.querySelector('#quest-list .meta-item--prime')).color === 'rgb(122, 82, 0)'), texte);
  const filId = await page.getAttribute('#quest-list > li:first-child', 'data-task-id');
  R.check('la première quête de la liste est en prime et le dit', prime?.ids.includes(filId) && await page.locator('#quest-list > li:first-child .meta-item--prime').count() === 1, filId);
  R.check('aucun défilement horizontal (liste)', !(await defile(page)));
  await shot(page, '56-prime');

  // ───── le « Pourquoi ? » de la quête en prime (dans sa fiche) : ce qu'elle rapporte, avant la coche
  await page.click('#quest-list > li:first-child .quest-main');
  await page.waitForSelector('#dlg-fiche[open]');
  await page.waitForTimeout(400);
  await page.click('#dlg-fiche [data-action="why"].link-btn');
  await page.waitForSelector('#dlg-why[open]');
  await page.waitForTimeout(400);
  const pq = await pourquoi(page);
  R.check('« Pourquoi ? » : les marques « Bourg ×1,25 » et « Prime ×1,5 »', pq.marques.join(' | ') === 'Bourg ×1,25 | Prime ×1,5', JSON.stringify(pq.marques));
  R.check('« Pourquoi ? » : aucune phrase d’explication, aucun débordement', !pq.deborde && await page.locator('#dlg-why .why-note').count() === 0);
  await shot(page, '56-pourquoi');
  await page.keyboard.press('Escape');
  await L.waitFor(() => page.evaluate(() => !document.getElementById('dlg-why').open), 2000);
  await page.waitForTimeout(300);
  await page.keyboard.press('Escape'); // la fiche de la quête, restée dessous
  await L.waitFor(() => page.evaluate(() => !document.querySelector('dialog[open]')), 2000);

  // ───── la coche de la quête en prime
  await L.said(page, true);
  await page.click(`#quest-list > li[data-task-id="${filId}"] button.quest-check`);
  const ann = await L.waitFor(() => page.evaluate(() => document.querySelector('#announce [data-prime]')?.textContent || null), 3000, 50).catch(() => null);
  R.check('l’annonce dit « Prime de la semaine », à la place du quartier', sp(ann) === sp(UI['announce.prime'])
    && await page.locator('#announce [data-quartier]').count() === 0, String(ann));
  const dits = (await L.said(page)).map((x) => sp(x.text));
  R.check('la phrase lue dit « Prime de la semaine comprise »', dits.some((d) => d.includes(sp(UI['sr.prime']))), JSON.stringify(dits));
  const e = await L.waitFor(() => srv.ledger().find((x) => x.key === `reward:${filId}:1`), 3000, 100).catch(() => null);
  R.check('au registre : la prime ×1,5 et le coup de pouce du Bourg ×1,25', !!e && e.prime === 1.5 && e.pouce === 1.25, JSON.stringify(e));
  R.check('le « Pourquoi ? » annonçait exactement ce qui est versé', !!e && pq.energie === e.energy && pq.materiaux === e.materials, JSON.stringify({ pq, e }));
  await shot(page, '56-annonce');

  // la coche de la liste laisse le panneau ouvert : en compact, il couvre le bandeau et la carte, on le replie
  if (await page.evaluate(() => document.getElementById('app').dataset.panel === 'open') && await page.locator('.panel-toggle').isVisible()) {
    await page.click('.panel-toggle');
    await page.waitForTimeout(450);
  }

  // ───── la fiche du rang, en touchant sa case dans le bandeau ; plus de phrase du coup de pouce dans le bandeau
  R.check('le bandeau n’a plus de phrase du coup de pouce', await page.locator('.bandeau-rang-detail').count() === 0);
  const fr = await ficheRang(page);
  R.check('fiche du rang : « Rang Bourg », 12 → 21 habitants, gains +25 % → +50 % (Ville), flèches visibles, sans débordement',
    sp(fr.titre) === 'Rang Bourg' && fr.lignes.length === 2 && fr.lignes[0].vals.join('→') === '12→21' && sp(fr.lignes[1].vals.join('→')) === '+25 %→+50 %'
    && fr.lignes.every((l) => l.suivant === 'Ville' && l.fleche >= 24) && !fr.deborde, JSON.stringify(fr));
  await page.click('.bandeau-rang');
  await page.waitForSelector('#dlg-rang[open]');
  await page.waitForTimeout(400);
  await shot(page, '56-rang');
  await page.keyboard.press('Escape');
  await L.waitFor(() => page.evaluate(() => !document.getElementById('dlg-rang').open), 2000);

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
  await L.acheter(page, '#dlg-batiment[open] [data-action="bat-geste"]');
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
    const fV = await ficheRang(pV);
    R.check('rang Village : la fiche du rang montre 8 → 11 habitants et les gains 0 % → +25 % au Bourg', sp(fV.titre) === 'Rang Village'
      && fV.lignes[0].vals.join('→') === '8→11' && sp(fV.lignes[1]?.vals.join('→')) === '0 %→+25 %' && fV.lignes[1].suivant === 'Bourg', JSON.stringify(fV));
    await pV.click('[data-ow="build"]');
    await pV.waitForSelector('#dlg-construire[open]');
    await pV.waitForTimeout(450);
    const chV = await rangee(pV, 'chalet');
    R.check('rang Village : le chalet reste au catalogue, verrouillé jusqu’au Bourg', !!chV && !chV.hidden && chV.etat === 'verrou' && /rang Bourg pour le 4e chalet/.test(sp(chV.raison)), JSON.stringify(chV));
    await shot(pV, '56-village');
    await pV.keyboard.press('Escape');
    await L.waitFor(() => pV.evaluate(() => !document.getElementById('dlg-construire').open), 2000);
    await L.openPanel(pV); // le panneau ouvert couvre « Construire » au téléphone : la liste en dernier
    R.check('rang Village : aucune marque de prime', (await marques(pV)) === '');
    R.check('rang Village : aucune erreur de la page', pV.errors.length === 0, pV.errors.join(' | '));
    await pV.close();
  } finally {
    sV.stop();
  }
}, { tasks: taches(), game: (core) => village(core, 12), ledger: (core) => registre(core) });

// 57. Les bâtiments du Bourg de l'étape 2b (décision 57), premier envoi : la centrale solaire et le hangar à chasse-neige,
//     aux trois largeurs.
//   Partie A (partie au Bourg, 12 habitants, tout le rang Village bâti, un mercredi de juillet, sans ville) : le catalogue
//     montre la centrale (25 Énergie et 75 Matériaux, « Jusqu'à +6 par jour l'été ») et le hangar (15 Énergie et 60 Matériaux,
//     « +1 cran à chaque tempête ») ; sur la carte, plus aucun chantier à venir (v2.26 : le marché et l'école de métiers ont
//     leurs emplacements) ; les piquets de la
//     centrale ouvrent sa fiche « à bâtir » ; « Bâtir » la pose et elle donne aussitôt sa part du jour (6 Énergie en juillet),
//     au registre sous prod:centrale:{jour} ; sa fiche le dit. Aucun défilement horizontal.
//   Partie B (le premier jour de l'annonce d'une tempête de l'hiver prochain, hangar bâti, rien de travaillé) : la barre du
//     bandeau montre « 1 sur 3 », le premier cran rempli et rayé (le cran du hangar), la phrase lue le dit (« dont 1 du hangar
//     à chasse-neige ») ; la fiche du hangar dit qu'il a rempli un cran.
// Données fictives seulement.
const path = require('node:path');
const fs = require('node:fs');
const L = require('./lib.cjs');

const sp = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const BAT = JSON.parse(fs.readFileSync(path.join(L.REPO, 'app', 'content', 'fr-CA', 'batiments.json'), 'utf8'));

function mercrediDeJuillet() {
  const now = new Date();
  let d = new Date(Date.UTC(now.getUTCFullYear(), 6, 8, 14));
  if (d <= now) d = new Date(Date.UTC(now.getUTCFullYear() + 1, 6, 8, 14));
  while (d.getUTCDay() !== 3) d.setUTCDate(d.getUTCDate() + 1);
  return d;
}
const NOW = mercrediDeJuillet();
const at = (day, h = 15) => new Date(`${day}T${String(h).padStart(2, '0')}:00:00Z`); // 10 h ou 11 h à Toronto
const TYPES = ['parcelle', 'parcelle', 'parcelle', 'atelier', 'serre', 'serre', 'eolienne', 'grenier', 'quai', 'tour', 'scierie', 'poulailler', 'cabane'];
const taches = (ref) => Array.from({ length: 4 }, (_, k) => ({
  id: `t${k}`, task: `Petite quête ordinaire ${k + 1}`, domain: 'Maison', difficulty: 2, length: 2, priority: 8 - k, status: 'todo', created: ref,
}));

// le village au Bourg, vu la veille de `day`
function bourg(core, day, extra = []) {
  const g = L.quietState(core, at(day));
  g.resources = { energy: 200, materials: 400, food: 20 };
  g.habitants = 12;
  g.niveaux = { ...g.niveaux, ecole: 2 };
  g.premiersPas = Object.fromEntries(core.PAS_IDS.map((id) => [id, core.addDays(day, -60)]));
  g.lastSeenDay = core.addDays(day, -1);
  const n = {};
  g.batiments = [...['chalet-1', 'chalet-2', 'chalet-3'].map((id) => ({ id, type: 'chalet' })),
    ...[...TYPES, ...extra].map((t) => ({ id: `${t}-${(n[t] = (n[t] || 0) + 1)}`, type: t }))];
  return g;
}
// les imprévus des semaines en jeu, déjà tirés un mois plus tôt (orignal sans effet) ; `tempetes` : déjà réglées
const calme = (core, jours, tempetes = []) => {
  const out = [];
  for (const lundi of new Set(jours.map(core.weekStart))) {
    for (const c of core.calendrierImprevus(lundi).creneaux) {
      out.push({ key: `imprevu:${c.jour}`, at: at(core.addDays(lundi, -30)).toISOString(), day: core.addDays(lundi, -30), type: 'imprevu', imprevu: 'orignal', pe: 0, energy: 0, materials: 0 });
    }
  }
  for (const j of tempetes) out.push({ key: `tempete:${j}`, at: at(j).toISOString(), day: j, type: 'tempete', tempete: j, resultat: 'passee', raison: 'absent', pe: 0, energy: 0, materials: 0 });
  return out;
};

const defile = (page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
const rangee = (page, type) => page.evaluate((ty) => {
  const s = (x) => String(x || '').replace(/\s+/g, ' ').trim();
  const li = document.querySelector(`#dlg-construire .cat-row[data-type="${ty}"]`);
  if (!li) return null;
  const b = li.querySelector('.cat-go');
  return { hidden: li.hidden, id: b.dataset.id || null, etat: li.dataset.etat, nom: s(li.querySelector('.cat-nom').textContent),
    effet: s(li.querySelector('.cat-effet').textContent), cout: s(li.querySelector('.cat-cout').textContent), dessin: !!li.querySelector('.cat-thumb svg, .cat-thumb img') };
}, type);
const fiche = (page) => page.evaluate(() => {
  const s = (x) => String(x || '').replace(/\s+/g, ' ').trim();
  const d = document.getElementById('dlg-batiment');
  if (!d.open || d.classList.contains('is-closing')) return null;
  const b = d.querySelector('[data-action="bat-geste"]');
  return { id: d.dataset.batId || '', nom: s(d.querySelector('.bat-nom')?.textContent), corps: s(d.querySelector('.bat-body')?.textContent),
    now: s(d.querySelector('#bat-now')?.textContent), geste: b ? { label: s(b.textContent), off: b.getAttribute('aria-disabled') === 'true' } : null,
    deborde: d.querySelector('.sheet-body') ? d.querySelector('.sheet-body').scrollWidth > d.querySelector('.sheet-body').clientWidth + 1 : false };
});
const ouvrir = (page) => L.waitFor(() => fiche(page), 3000, 50).catch(() => null);
const fermer = async (page) => {
  await page.keyboard.press('Escape');
  await L.waitFor(() => page.evaluate(() => !document.querySelector('dialog[open]')), 3000);
};

L.runScenario('57 · au Bourg, la centrale solaire et le hangar à chasse-neige', async ({ R, srv, core, newPage, tag, shot }) => {
  const AUJ = core.gameDay(NOW);
  const { page } = await newPage();
  await page.clock.install({ time: NOW });
  await page.goto(srv.url);
  await L.ready(page);
  await L.closeWelcome(page, 1200);

  // ───── le catalogue
  await page.click('[data-ow="build"]');
  await page.waitForSelector('#dlg-construire[open]');
  await page.waitForTimeout(450);
  const ce = await rangee(page, 'centrale');
  R.check(`catalogue : la centrale solaire, libre, à 25 Énergie et 75 Matériaux, « Jusqu’à +6 par jour l’été » (${tag})`, !!ce && !ce.hidden && ce.id === 'centrale-1'
    && ce.nom === BAT.centrale.nom && /25 Énergie et 75 Matériaux/.test(ce.cout) && ce.effet === sp(BAT.catalogue['effet.centrale'].replace('{n}', '6')) && ce.dessin, JSON.stringify(ce));
  const ha = await rangee(page, 'hangar');
  R.check('catalogue : le hangar à chasse-neige, libre, à 15 Énergie et 60 Matériaux, « +1 cran à chaque tempête »', !!ha && !ha.hidden && ha.id === 'hangar-1'
    && ha.nom === BAT.hangar.nom && /15 Énergie et 60 Matériaux/.test(ha.cout) && ha.effet === sp(BAT.catalogue['effet.hangar'].replace('{n}', '1')) && ha.dessin, JSON.stringify(ha));
  R.check('aucun défilement horizontal (catalogue)', !(await defile(page)));
  await shot(page, '57-catalogue');
  await fermer(page);

  // ───── la carte : plus de chantier à venir (v2.26), les piquets de la centrale et du hangar
  const chantiers = await page.evaluate(() => [...document.querySelectorAll('.ow-ent[data-id^="d-chantier-"]')].map((e) => e.dataset.id).sort().join(','));
  R.check('carte : plus aucun chantier à venir (le marché et l’école de métiers ont leurs emplacements, v2.26)', chantiers === '', chantiers);
  R.check('carte : les emplacements de la centrale et du hangar sont sur l’île', await page.locator('.ow-ent[data-id="centrale-1"]').count() === 1
    && await page.locator('.ow-ent[data-id="hangar-1"]').count() === 1);
  await page.click('.ow-ent[data-id="centrale-1"] .ow-hit');
  const fv = await ouvrir(page);
  R.check('les piquets de la centrale ouvrent sa fiche « à bâtir », à 25 Énergie et 75 Matériaux', !!fv && fv.id === 'centrale-1' && !!fv.geste && !fv.geste.off
    && /25 Énergie/.test(fv.corps) && /75 Matériaux/.test(fv.corps) && !fv.deborde, JSON.stringify(fv));
  await shot(page, '57-centrale-vide');
  await L.acheter(page, '#dlg-batiment[open] [data-action="bat-geste"]');
  const e = await L.waitFor(() => srv.ledger().find((x) => x.key === `prod:centrale:${AUJ}`), 4000, 100).catch(() => null);
  R.check('« Bâtir » la pose et elle donne aussitôt 6 Énergie (juillet), au registre sous prod:centrale:{jour}',
    srv.game().batiments.some((b) => b.id === 'centrale-1') && !!e && e.energy === 6 && e.batiment === 'centrale', JSON.stringify(e));
  await page.waitForTimeout(600);
  await L.waitFor(() => page.evaluate(() => !document.querySelector('dialog[open]')), 3000).catch(() => null);
  if (await page.evaluate(() => !!document.querySelector('dialog[open]'))) await fermer(page);
  await page.click('.ow-ent[data-id="centrale-1"] .ow-hit');
  const fc = await ouvrir(page);
  R.check('sa fiche dit ce qu’elle a donné aujourd’hui', !!fc && fc.nom === BAT.centrale.nom && fc.now === sp(BAT.centrale['maintenant.fait'].replace('{n}', '6')), JSON.stringify(fc));
  await shot(page, '57-centrale');
  await fermer(page);
  await page.click('.ow-ent[data-id="hangar-1"] .ow-hit');
  const fh = await ouvrir(page);
  R.check('les piquets du hangar ouvrent sa fiche « à bâtir »', !!fh && fh.id === 'hangar-1' && !!fh.geste && !fh.geste.off && !fh.deborde, JSON.stringify(fh));
  await shot(page, '57-hangar-vide');
  await fermer(page);
  R.check('aucun défilement horizontal (carte)', !(await defile(page)));
  await page.close();

  // ───── Partie B : le premier jour de l'annonce d'une tempête, hangar bâti
  const auj = new Date().toISOString().slice(0, 10);
  let J = null;
  for (let y = Number(auj.slice(0, 4)); y < Number(auj.slice(0, 4)) + 3 && !J; y++) {
    J = core.tempetesDeLHiver(`${y}-12-01`).find((j) => j > core.addDays(auj, 7) && j >= `${y}-12-01` && ![0, 1, 2, 3, 4].some((k) => core.isTruce(core.addDays(j, -k)))) || null;
  }
  if (!J) throw new Error('aucune tempête trouvée dans les trois prochains hivers');
  const A = core.debutAnnonce(J, 6); // la tour est bâtie : l'annonce dure 6 jours
  const avant = core.tempetesDeLHiver(J).filter((j) => j < J);
  const gB = bourg(core, A, ['hangar']);
  const sB = await L.startServer({ tasks: taches(core.addDays(A, -3)), game: gB, ledger: calme(core, [A], avant) });
  try {
    const { page: pb, context: cb } = await newPage();
    await cb.addInitScript(L.VOICES);
    await pb.clock.install({ time: at(A) });
    await pb.goto(sB.url);
    await L.ready(pb);
    await L.closeWelcome(pb, 1500);
    const a = await L.waitFor(() => pb.evaluate(() => {
      const s = (x) => String(x || '').replace(/\s+/g, ' ').trim();
      const box = document.getElementById('bandeau-alerte');
      if (box.hidden) return null;
      return { ligne: s(box.querySelector('.bandeau-alerte-etat').textContent), aide: s(box.querySelector('.bandeau-alerte-aide').textContent),
        on: box.querySelectorAll('.bandeau-crans i[data-on]').length, raye: [...box.querySelectorAll('.bandeau-crans i')].map((i) => i.hasAttribute('data-hangar')).join(),
        motif: getComputedStyle(box.querySelector('.bandeau-crans i')).backgroundImage.includes('gradient') };
    }), 5000, 100).catch(() => null);
    R.check(`annonce du ${J}, hangar bâti : « 1 sur 3 », le premier cran rempli et rayé`, !!a && a.ligne === '1 sur 3' && a.on === 1 && a.raye === 'true,false,false' && a.motif, JSON.stringify(a));
    R.check('la phrase de la barre dit « dont 1 du hangar à chasse-neige »', !!a && a.aide.includes(sp(core.HANGAR_CRANS === 1 ? 'dont 1 du hangar à chasse-neige' : '')), JSON.stringify(a));
    await shot(pb, '57-tempete');
    await pb.click('.ow-ent[data-id="hangar-1"] .ow-hit');
    const fH = await ouvrir(pb);
    R.check('la fiche du hangar dit qu’il a rempli un cran', !!fH && fH.nom === BAT.hangar.nom && fH.now === sp(BAT.hangar['maintenant.annonce'].replace('{n}', '1')), JSON.stringify(fH));
    await shot(pb, '57-hangar');
    await fermer(pb);
    R.check('aucun défilement horizontal (tempête)', !(await defile(pb)));
    await pb.close();
  } finally {
    sB.stop();
  }
}, { tasks: taches(new Date(NOW.getTime() - 3 * 864e5).toISOString().slice(0, 10)), game: (core) => bourg(core, core.gameDay(NOW)), ledger: (core) => calme(core, [core.gameDay(NOW)]) });

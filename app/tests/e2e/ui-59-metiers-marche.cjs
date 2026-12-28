// 59. Les bâtiments du Bourg de l'étape 2b (décision 59), second envoi : l'école de métiers et le marché, aux trois largeurs.
//   Partie A (partie au Bourg, 12 habitants, tout le rang Village bâti, un mercredi de juillet) : le catalogue montre l'école
//     de métiers (20 Énergie et 60 Matériaux, « +1 par bâtiment qui produit ») et le marché (20 Énergie et 60 Matériaux,
//     « Un échange chaque jour ») ; il ne reste plus aucun chantier à venir sur la carte. L'école bâtie, sa fiche dit ce
//     qu'elle ajoute par jour de passage (1 Énergie, 1 Matériau et 1 Nourriture : une éolienne, une scierie, un poulailler,
//     la cabane hors saison), en trois pastilles. Avant le marché, le quai a son rachat du jour ; le marché bâti, sa fiche
//     montre les quatre offres du marchand, « Échanger » en prend une (notée dans la partie sous marche), elle passe « Fait
//     aujourd'hui » et les trois autres « Demain » ; le quai n'a plus de rachat du jour. Aucun défilement horizontal.
//   Partie B (le lendemain, l'école bâtie) : à la visite du jour, l'éolienne donne 4 Énergie et la scierie 4 Matériaux au
//     registre ; la fiche de la scierie montre « +4 ».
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
// les imprévus des semaines en jeu, déjà tirés un mois plus tôt (orignal sans effet)
const calme = (core, jours) => {
  const out = [];
  for (const lundi of new Set(jours.map(core.weekStart))) {
    for (const c of core.calendrierImprevus(lundi).creneaux) {
      out.push({ key: `imprevu:${c.jour}`, at: at(core.addDays(lundi, -30)).toISOString(), day: core.addDays(lundi, -30), type: 'imprevu', imprevu: 'orignal', pe: 0, energy: 0, materials: 0 });
    }
  }
  return out;
};

const defile = (page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
const rangee = (page, type) => page.evaluate((ty) => {
  const s = (x) => String(x || '').replace(/\s+/g, ' ').trim();
  const li = document.querySelector(`#dlg-construire .cat-row[data-type="${ty}"]`);
  if (!li) return null;
  const b = li.querySelector('.cat-go');
  return { hidden: li.hidden, id: b.dataset.id || null, nom: s(li.querySelector('.cat-nom').textContent),
    effet: s(li.querySelector('.cat-effet').textContent), cout: s(li.querySelector('.cat-cout').textContent), dessin: !!li.querySelector('.cat-thumb svg, .cat-thumb img') };
}, type);
const fiche = (page) => page.evaluate(() => {
  const s = (x) => String(x || '').replace(/\s+/g, ' ').trim();
  const d = document.getElementById('dlg-batiment');
  if (!d.open || d.classList.contains('is-closing')) return null;
  const b = d.querySelector('[data-action="bat-geste"]');
  const r = (e) => e.getBoundingClientRect();
  return { id: d.dataset.batId || '', nom: s(d.querySelector('.bat-nom')?.textContent), corps: s(d.querySelector('.bat-body')?.textContent),
    now: s(d.querySelector('#bat-now')?.textContent), geste: b ? { label: s(b.textContent), off: b.getAttribute('aria-disabled') === 'true', geste: b.dataset.geste, h: r(b).height } : null,
    plus: [...d.querySelectorAll('.bat-etat-plus .pastille--gain')].map((p) => `${p.dataset.res}:${s(p.textContent)}`),
    gain: s(d.querySelector('.bat-etat-gain .pastille--gain')?.textContent),
    titre: s(d.querySelector('.comptoir-titre')?.textContent),
    tuiles: [...d.querySelectorAll('.etal-offre')].map((o) => ({ id: o.dataset.offre, etat: o.dataset.etat, jour: o.classList.contains('etal-offre--jour'), texte: s(o.querySelector('.offre-fait, .offre-raison')?.textContent) })),
    fait: s(d.querySelector('.etal-fait')?.textContent),
    deborde: d.querySelector('.sheet-body') ? d.querySelector('.sheet-body').scrollWidth > d.querySelector('.sheet-body').clientWidth + 1 : false };
});
const ouvrir = (page) => L.waitFor(() => fiche(page), 3000, 50).catch(() => null);
const fermer = async (page) => {
  await page.keyboard.press('Escape');
  await L.waitFor(() => page.evaluate(() => !document.querySelector('dialog[open]')), 3000);
};
const toucher = async (page, id) => {
  await page.click(`.ow-ent[data-id="${id}"] .ow-hit`);
  const f = await ouvrir(page);
  await page.waitForTimeout(450); // la fiche finit de monter avant qu'on la mesure
  return f && (await fiche(page));
};
const batir = async (page, srv, id) => {
  await L.acheter(page, '#dlg-batiment[open] [data-action="bat-geste"]');
  await L.waitFor(() => srv.game().batiments.some((b) => b.id === id), 4000, 100).catch(() => null);
  await page.waitForTimeout(600);
  if (await page.evaluate(() => !!document.querySelector('dialog[open]'))) await fermer(page);
};

L.runScenario('59 · au Bourg, l’école de métiers et le marché', async ({ R, srv, core, newPage, tag, shot }) => {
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
  const me = await rangee(page, 'metiers');
  R.check(`catalogue : l’école de métiers, libre, à 20 Énergie et 60 Matériaux, « +1 par bâtiment qui produit » (${tag})`, !!me && !me.hidden && me.id === 'metiers-1'
    && me.nom === BAT.metiers.nom && /20 Énergie et 60 Matériaux/.test(me.cout) && me.effet === sp(BAT.catalogue['effet.metiers'].replace('{n}', '1')) && me.dessin, JSON.stringify(me));
  const ma = await rangee(page, 'marche');
  R.check('catalogue : le marché, libre, à 20 Énergie et 60 Matériaux, « Un échange chaque jour »', !!ma && !ma.hidden && ma.id === 'marche-1'
    && ma.nom === BAT.marche.nom && /20 Énergie et 60 Matériaux/.test(ma.cout) && ma.effet === sp(BAT.catalogue['effet.marche']) && ma.dessin, JSON.stringify(ma));
  R.check('aucun défilement horizontal (catalogue)', !(await defile(page)));
  await shot(page, '59-catalogue');
  await fermer(page);

  // ───── la carte : plus aucun chantier à venir, les deux emplacements
  const chantiers = await page.evaluate(() => document.querySelectorAll('.ow-ent[data-id^="d-chantier-"]').length);
  R.check('carte : plus aucun chantier à venir au Bourg', chantiers === 0, String(chantiers));
  R.check('carte : les emplacements de l’école de métiers et du marché sont sur l’île', await page.locator('.ow-ent[data-id="metiers-1"]').count() === 1
    && await page.locator('.ow-ent[data-id="marche-1"]').count() === 1);

  // ───── l'école de métiers
  const fv = await toucher(page, 'metiers-1');
  R.check('les piquets de l’école ouvrent sa fiche « à bâtir », à 20 Énergie et 60 Matériaux', !!fv && fv.id === 'metiers-1' && !!fv.geste && !fv.geste.off
    && /20 Énergie/.test(fv.corps) && /60 Matériaux/.test(fv.corps) && !fv.deborde, JSON.stringify(fv));
  await shot(page, '59-metiers-vide');
  await batir(page, srv, 'metiers-1');
  const fm = await toucher(page, 'metiers-1');
  R.check('l’école bâtie : « 1 Énergie, 1 Matériau et 1 Nourriture de plus » par jour de passage, en trois pastilles', !!fm && fm.nom === BAT.metiers.nom
    && fm.now === sp(BAT.metiers.maintenant.replace('{liste}', '1 Énergie, 1 Matériau et 1 Nourriture'))
    && fm.plus.join() === 'energie:+1,materiaux:+1,nourriture:+1' && !fm.deborde, JSON.stringify(fm));
  await shot(page, '59-metiers');
  await fermer(page);

  // ───── le quai, avant le marché : son rachat du jour
  const q0 = await toucher(page, 'quai-1');
  R.check('avant le marché : le quai a ses quatre offres et le rachat du jour', !!q0 && q0.tuiles.length === 5 && q0.tuiles.filter((x) => x.jour).length === 1, JSON.stringify(q0?.tuiles));
  await fermer(page);

  // ───── le marché
  const fv2 = await toucher(page, 'marche-1');
  R.check('les piquets du marché ouvrent sa fiche « à bâtir »', !!fv2 && fv2.id === 'marche-1' && !!fv2.geste && !fv2.geste.off && !fv2.deborde, JSON.stringify(fv2));
  await shot(page, '59-marche-vide');
  await batir(page, srv, 'marche-1');
  const f0 = await toucher(page, 'marche-1');
  R.check('le marché bâti : les quatre offres du marchand, aucune prise, « Échanger » au pied', !!f0 && f0.nom === BAT.marche.nom && f0.titre === BAT.marche.comptoir
    && f0.tuiles.map((x) => x.id).join() === core.MARCHAND.offres.map((o) => o.id).join() && f0.tuiles.every((x) => x.etat === 'libre')
    && !!f0.geste && f0.geste.geste === 'echangerAuMarche' && !f0.geste.off && f0.geste.h >= 44 && !f0.deborde, JSON.stringify(f0));
  await shot(page, '59-marche');
  const avant = { ...srv.game().resources };
  const o = core.MARCHAND.offres.find((x) => x.id === f0.tuiles[0].id);
  await L.acheter(page, '#dlg-batiment[open] [data-geste="echangerAuMarche"]');
  const g1 = await L.waitFor(() => (srv.game().marche?.jour === AUJ ? srv.game() : null), 4000, 100).catch(() => null);
  const [kd, nd] = Object.entries(o.donne)[0], [kr, nr] = Object.entries(o.recoit)[0];
  R.check(`« Échanger » prend l’offre au marché (${o.id}), notée dans la partie`, !!g1 && g1.marche.offre === o.id
    && Math.round(avant[kd] - g1.resources[kd]) === nd && Math.round(g1.resources[kr] - avant[kr]) === nr, JSON.stringify({ avant, apres: g1?.resources, marche: g1?.marche }));
  await page.waitForTimeout(500);
  const f1 = await fiche(page);
  R.check('après l’échange : « Fait aujourd’hui » sur la tuile et au pied, « Demain » sur les trois autres', !!f1
    && f1.tuiles[0].etat === 'fait' && f1.tuiles.slice(1).every((x) => x.etat === 'verrou' && x.texte === BAT.marche.demain)
    && /Fait/.test(f1.fait) && /aujourd’hui/.test(f1.fait) && !f1.deborde, JSON.stringify(f1));
  await shot(page, '59-marche-fait');
  await fermer(page);

  // ───── le quai, après le marché : plus de rachat du jour
  const q1 = await toucher(page, 'quai-1');
  R.check('le marché bâti : le quai n’a plus que les quatre offres de la semaine, sans rachat du jour', !!q1 && q1.tuiles.length === 4 && !q1.tuiles.some((x) => x.jour)
    && !q1.deborde, JSON.stringify(q1?.tuiles));
  await shot(page, '59-quai');
  await fermer(page);
  R.check('aucun défilement horizontal (carte)', !(await defile(page)));
  await page.close();

  // ───── Partie B : le lendemain, l'école bâtie
  const J = core.addDays(AUJ, 1);
  const sB = await L.startServer({ tasks: taches(core.addDays(J, -3)), game: bourg(core, J, ['metiers']), ledger: calme(core, [J]) });
  try {
    const { page: pb } = await newPage();
    await pb.clock.install({ time: at(J) });
    await pb.goto(sB.url);
    await L.ready(pb);
    await L.closeWelcome(pb, 1500);
    const e = await L.waitFor(() => {
      const l = sB.ledger();
      const eo = l.find((x) => x.key === `prod:eolienne:${J}`), sc = l.find((x) => x.key === `prod:scierie:${J}`);
      return eo && sc ? { eo: eo.energy, sc: sc.materials } : null;
    }, 5000, 100).catch(() => null);
    R.check('le lendemain : l’éolienne donne 4 Énergie et la scierie 4 Matériaux (3 et 1 de l’école)', !!e && e.eo === 4 && e.sc === 4, JSON.stringify(e));
    const fs1 = await toucher(pb, 'scierie-1');
    R.check('la fiche de la scierie montre « +4 »', !!fs1 && fs1.gain === '+4', JSON.stringify(fs1));
    await shot(pb, '59-scierie');
    await fermer(pb);
    await pb.close();
  } finally {
    sB.stop();
  }
}, { tasks: taches(new Date(NOW.getTime() - 3 * 864e5).toISOString().slice(0, 10)), game: (core) => bourg(core, core.gameDay(NOW)), ledger: (core) => calme(core, [core.gameDay(NOW)]) });

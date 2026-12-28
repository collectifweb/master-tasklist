// 55. L'île qui grandit (décisions 53 et 54, étape 1) : au Bourg, la forêt recule tout autour et l'île devient bien plus
//     grande, le village d'origine au milieu ; le quai et le phare suivent le rivage.
//   Partie A (appareil neuf, partie déjà au Bourg) : à l'ouverture, la carte retient l'île agrandie (seule la bande du
//     Hameau est dessinée), puis la montre une fois par son moment : la carte s'éloigne, la terre gagnée monte, la phrase
//     « La forêt a reculé tout autour » est lue une fois, et Fanal dit une réplique de la reprise ; l'appareil le note.
//     Rouverte, la carte dessine l'île agrandie d'emblée, sans moment, et le village garde sa taille à l'écran (largeur
//     de la Place égale à celle d'une partie au rang Village) ; aucun défilement horizontal de la page.
//   Partie B (partie à 10 habitants, appareil qui a déjà tout vu) : la 11e famille accueillie au chalet fait passer le
//     village au Bourg ; la fiche se range, l'île agrandie monte, la phrase lue dit le rang et la forêt qui recule tout
//     autour, et Fanal dit une réplique du Bourg.
//   Partie D (même page rouverte) : les piquets du marché sur la terre gagnée se touchent et ouvrent leur fiche (v2.23.1 :
//     « à venir » ; depuis la v2.26 : « à bâtir », le nom de l'emplacement, son prix et « Bâtir ») ; Échap la ferme et rend
//     le focus aux piquets ; ceux de l'école de métiers s'ouvrent aussi au clavier (Entrée).
//   Partie C (mouvement réduit, appareil neuf) : l'île agrandie vient en fondu, sans déplacement. Données fictives seulement.
const path = require('node:path');
const fs = require('node:fs');
const L = require('./lib.cjs');

const sp = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const REP = JSON.parse(fs.readFileSync(path.join(L.REPO, 'app', 'content', 'fr-CA', 'repliques.json'), 'utf8'));
const BAT = JSON.parse(fs.readFileSync(path.join(L.REPO, 'app', 'content', 'fr-CA', 'batiments.json'), 'utf8'));
const variantes = (id) => REP.situations[id].variantes.map((v) => sp(v.texte));
const TYPES = ['parcelle', 'parcelle', 'parcelle', 'atelier', 'serre', 'serre', 'eolienne', 'grenier', 'quai', 'tour', 'scierie', 'poulailler', 'cabane'];
const TASKS = [{ id: 'b1', task: 'Ranger le cabanon', domain: 'Terrain', difficulty: 3, length: 2, priority: 6, status: 'todo', created: new Date().toISOString().slice(0, 10) }];

function village(core, habitants) {
  const now = new Date();
  const day = core.gameDay(now);
  const g = L.quietState(core, now);
  g.resources = { energy: 60, materials: 60, food: 80 };
  g.habitants = habitants;
  g.niveaux = { ...g.niveaux, ecole: 3 };
  g.premiersPas = Object.fromEntries(core.PAS_IDS.map((id) => [id, core.addDays(day, -60)]));
  const n = {};
  g.batiments = [...['chalet-1', 'chalet-2', 'chalet-3'].map((id) => ({ id, type: 'chalet' })), ...TYPES.map((t) => ({ id: `${t}-${(n[t] = (n[t] || 0) + 1)}`, type: t }))];
  g.lastSeenDay = day;
  return g;
}

// ───── lectures de l'écran
const etat = (page) => page.evaluate(() => ({
  bandes: [...document.querySelectorAll('.ow-terrain [data-bande]')].map((b) => b.dataset.bande).join(','),
  joue: document.querySelector('.ow')?.dataset.joue === '1',
  s: Number(getComputedStyle(document.querySelector('.ow')).getPropertyValue('--ow-s')),
  cle: localStorage.getItem('oree.ile.v1'),
}));
const placeLarge = (page) => page.evaluate(() => Math.round(document.querySelector('.ow-ground[data-sector="place"]').getBoundingClientRect().width));
const defile = (page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
const bandeBouge = (page) => page.evaluate(() => {
  const b = document.querySelector('[data-bande="bourg"]');
  return !!b && b.getAnimations().some((a) => a.effect.getKeyframes().some((k) => k.transform && k.transform !== 'none'));
});
const fanal = (page) => page.evaluate(() => (document.getElementById('speech')?.hidden ? '' : document.querySelector('#speech .speech-text')?.textContent || ''));

L.runScenario('55. L’île qui grandit au Bourg', async ({ R, srv, newPage, size, core }) => {
  // ───── Partie A : appareil neuf, partie déjà au Bourg
  const { page } = await newPage({}, { ileNeuve: true });
  await page.addInitScript(L.VOICES);
  await page.goto(srv.url);
  await L.ready(page);
  const e0 = await etat(page);
  R.check('à l’ouverture : l’île agrandie est retenue, seule la bande du Hameau est dessinée', e0.bandes === 'hameau' && !e0.cle, JSON.stringify(e0));
  const s0 = e0.s;
  const joue = await L.waitFor(async () => { const e = await etat(page); return e.joue && e.bandes === 'bourg' ? e : null; }, 5000, 50);
  R.check('le moment joue : l’île agrandie arrive pendant le moment', !!joue, JSON.stringify(await etat(page)));
  R.check('la carte s’éloigne pour montrer l’île entière', !!joue && joue.s < s0 - 0.05, JSON.stringify([s0, joue && joue.s]));
  const fini = await L.waitFor(async () => { const e = await etat(page); return !e.joue ? e : null; }, 8000, 100);
  R.check('le moment finit ; l’appareil note les bandes vues', !!fini && fini.bandes === 'bourg' && /bourg/.test(fini.cle || '') && /village/.test(fini.cle || ''), JSON.stringify(fini));
  const dits = (await L.said(page)).map((x) => sp(x.text)).filter((x) => /forêt/i.test(x));
  R.check('« La forêt a reculé tout autour » est lu une fois', dits.length === 1 && dits[0] === sp(BAT.sr['ile.bourg']), JSON.stringify(dits));
  const f = sp(await fanal(page));
  R.check('Fanal dit une réplique de la reprise du Bourg', variantes('ile.revue.bourg').includes(f), f);
  R.check('aucun défilement horizontal de la page', !(await defile(page)));
  await page.screenshot({ path: `${L.SHOTS}/55-bourg-loin-${size[0]}.png` });

  // rouverte : l'île agrandie d'emblée, sans moment, et le village garde sa taille à l'écran
  await page.reload();
  await L.ready(page);
  const e1 = await etat(page);
  await page.waitForTimeout(1500);
  const e2 = await etat(page);
  R.check('rouverte : l’île agrandie d’emblée, sans moment', e1.bandes === 'bourg' && e2.bandes === 'bourg' && !e1.joue && !e2.joue, JSON.stringify([e1, e2]));
  const largeBourg = await placeLarge(page);
  R.check('aucun défilement horizontal de la page (rouverte)', !(await defile(page)));
  await page.screenshot({ path: `${L.SHOTS}/55-bourg-${size[0]}.png` });

  // ───── Partie D : les piquets du marché et de l'école de métiers ouvrent leur fiche « à bâtir » (v2.26)
  await L.closeWelcome(page);
  const fiche = () => page.evaluate(() => {
    const d = document.querySelector('#dlg-batiment');
    return d?.open ? { titre: d.querySelector('.bat-nom')?.textContent, ligne: d.querySelector('.bat-ligne')?.textContent,
      verrou: d.querySelector('.bat-raison')?.textContent, cadenas: !!d.querySelector('.bat-raison svg'), boutons: d.querySelectorAll('.bat-body button, .bat-foot button').length,
      pied: d.querySelector('.bat-foot')?.hidden, dessin: !!d.querySelector('.bat-thumb svg') } : null;
  });
  await page.click('.ow-ent[data-id="marche-1"] .ow-hit');
  const fm = await L.waitFor(fiche, 3000, 50).catch(() => null);
  R.check('les piquets du marché se touchent : leur fiche s’ouvre, avec leur dessin', !!fm && fm.titre === BAT.marche.vide && fm.dessin, JSON.stringify(fm));
  R.check('elle dit ce qu’il fera, son prix et « Bâtir » au pied', !!fm && (await page.textContent('#dlg-batiment .bat-body')).includes(sp(BAT.marche.fait))
    && /20 Énergie et 60 Matériaux/.test(await page.textContent('#dlg-batiment .bat-body')) && !fm.pied
    && (await page.textContent('#dlg-batiment .bat-foot')).includes(BAT.marche.geste), JSON.stringify(fm));
  await page.screenshot({ path: `${L.SHOTS}/55-chantier-${size[0]}.png` });
  await page.keyboard.press('Escape');
  const ferme = await L.waitFor(() => page.evaluate(() => !document.querySelector('#dlg-batiment')?.open && document.activeElement?.dataset?.id), 3000, 50).catch(() => null);
  R.check('Échap la ferme et rend le focus aux piquets', ferme === 'marche-1', String(ferme));
  await page.focus('.ow-ent[data-id="metiers-1"]');
  await page.keyboard.press('Enter');
  const fe = await L.waitFor(fiche, 3000, 50).catch(() => null);
  R.check('au clavier, ceux de l’école de métiers s’ouvrent aussi', !!fe && fe.titre === BAT.metiers.vide, JSON.stringify(fe));
  await page.keyboard.press('Escape');

  // la même carte au rang Village : la Place a la même largeur à l'écran (l'île grandit, le village garde sa taille)
  const sV = await L.startServer({ tasks: TASKS, game: village(core, 8), ledger: L.imprevusTires(core) });
  try {
    const pV = (await newPage({}, {})).page;
    await pV.goto(sV.url);
    await L.ready(pV);
    await pV.waitForTimeout(600);
    const eV = await etat(pV);
    R.check('rang Village : les bandes du Hameau et du Village, sans moment', eV.bandes === 'hameau,village' && !eV.joue, JSON.stringify(eV));
    const largeV = await placeLarge(pV);
    R.check('au Bourg, la Place garde sa largeur à l’écran', Math.abs(largeV - largeBourg) <= 1, `${largeV} → ${largeBourg}`);
    await pV.close();
  } finally {
    sV.stop();
  }

  // ───── Partie B : la 11e famille accueillie, en direct
  const sB = await L.startServer({ tasks: TASKS, game: village(core, 10), ledger: L.imprevusTires(core) });
  try {
    const pB = (await newPage({}, {})).page;
    await pB.addInitScript(L.VOICES);
    await pB.goto(sB.url);
    await L.ready(pB);
    await pB.waitForTimeout(600);
    R.check('à 10 habitants : pas encore d’île agrandie', (await etat(pB)).bandes === 'hameau,village');
    await L.said(pB, true);
    // la bulle « famille » est sur le premier chalet qui a une place : elle ouvre sa fiche
    const ouvert = await pB.evaluate(() => { const b = document.querySelector('.ow-bulle[data-bulle="famille"]'); if (!b) return false; b.click(); return true; });
    R.check('la bulle « famille » se touche', ouvert);
    await pB.waitForSelector('#dlg-batiment[open] [data-action="bat-geste"]', { timeout: 5000 });
    await L.acheter(pB, '#dlg-batiment[open] [data-action="bat-geste"]');
    const range = await L.waitFor(() => pB.evaluate(() => !document.getElementById('dlg-batiment').open), 2000);
    R.check('la fiche du chalet se range : le moment se voit sur la carte', !!range);
    const monte = await L.waitFor(() => bandeBouge(pB), 5000, 50);
    R.check('l’île agrandie monte (une animation la déplace)', !!monte);
    await L.waitFor(async () => !(await etat(pB)).joue, 8000, 100);
    const gB = sB.game();
    R.check('11 habitants, rang Bourg ; l’île agrandie reste', gB.habitants === 11 && (await etat(pB)).bandes === 'bourg', JSON.stringify([gB.habitants, await etat(pB)]));
    const ditsB = (await L.said(pB)).map((x) => sp(x.text));
    R.check('la phrase lue dit le rang et la forêt qui recule tout autour', ditsB.some((t) => t.includes(sp(`Nouveau rang : Bourg. ${BAT.sr['rang.bourg']}`))), JSON.stringify(ditsB));
    const fB = sp(await fanal(pB));
    R.check('Fanal dit une réplique du Bourg', variantes('permis.rang.bourg').map((m) => m.replace('{rang}', 'Bourg')).includes(fB), fB);
    await pB.close();
  } finally {
    sB.stop();
  }

  // ───── Partie C : mouvement réduit, appareil neuf
  const { page: pC } = await newPage({}, { ileNeuve: true, reducedMotion: 'reduce' });
  await pC.goto(srv.url);
  await L.ready(pC);
  let bouge = false;
  const vu = await L.waitFor(async () => { bouge = bouge || await bandeBouge(pC); const e = await etat(pC); return e.bandes === 'bourg' ? e : null; }, 5000, 50);
  await pC.waitForTimeout(1200);
  R.check('mouvement réduit : l’île agrandie vient sans se déplacer', !!vu && !bouge && !(await bandeBouge(pC)), JSON.stringify(vu));
  await pC.close();
}, { tasks: TASKS, game: (core) => village(core, 12), ledger: (core) => L.imprevusTires(core) });

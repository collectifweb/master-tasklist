// 60. L'Orée simplifiée, envoi 2 (décision 60) : le bandeau en trois cases, les objectifs dans la fiche du rang, les filtres
//   du panneau, le bilan et les Réglages en icônes, la carte en liste retirée, aux trois largeurs.
//   Partie aux premiers pas faits, un mercredi de juillet ; cinq quêtes fictives, dont une à faire aujourd'hui, une en retard,
//   une pour vendredi et une du Garage ; trois quêtes payées cette semaine (deux lundi, une aujourd'hui) ; un orignal au village aujourd'hui.
//   - Aujourd'hui : « 2 échéances », « Un orignal au village » dessous, le calendrier dans le disque ; le toucher ouvre le
//     panneau filtré sur « Aujourd'hui » (les deux quêtes à échéance) ;
//   - Cette semaine : « 3 faites », « 5 ouvertes », sept barres (mercredi marqué, jeudi à dimanche à venir, mardi vide), le
//     compte de chaque jour pour le lecteur d'écran ; en compact, dans la carte dépliée seulement, qui passe devant une
//     réplique de Fanal (la bulle s'efface tant que la carte est ouverte et revient à sa fermeture) ;
//   - la case « Cette saison » n'existe plus ; la fiche du rang montre « Cette saison » (l'été, « à venir ») ;
//   - les quartiers derrière l'entonnoir : ouverts, un quartier choisi remplit l'entonnoir ; refermés, le filtre s'en va ;
//   - le bilan de la semaine s'ouvre par l'icône de l'en-tête du panneau, les Réglages par le bas de la colonne de la carte ;
//   - « Vue » ne déplie plus que trois boutons : plus de carte en liste. Aucun défilement horizontal.
// Données fictives seulement.
const path = require('node:path');
const fs = require('node:fs');
const L = require('./lib.cjs');

const sp = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const I = JSON.parse(fs.readFileSync(path.join(L.REPO, 'app', 'content', 'fr-CA', 'interface.json'), 'utf8'));

function mercrediDeJuillet() {
  const now = new Date();
  let d = new Date(Date.UTC(now.getUTCFullYear(), 6, 8, 15));
  if (d <= now) d = new Date(Date.UTC(now.getUTCFullYear() + 1, 6, 8, 15));
  while (d.getUTCDay() !== 3) d.setUTCDate(d.getUTCDate() + 1);
  return d;
}
const NOW = mercrediDeJuillet();
const at = (day, h = 15) => new Date(`${day}T${String(h).padStart(2, '0')}:00:00Z`).toISOString(); // 11 h à Toronto

// le jour de jeu : 15 h UTC tombe le même jour à Toronto, bien après le changement de jour du jeu
const jour = (d, n = 0) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const AUJ = NOW.toISOString().slice(0, 10);
const LUNDI = jour(AUJ, -2);
const quete = (id, extra = {}) => ({ id, task: `Quête fictive ${id}`, domain: 'Maison', difficulty: 3, length: 2, priority: 5, status: 'todo', created: '2026-06-01', ...extra });

function partie(core) {
  if (core.gameDay(NOW) !== AUJ || core.weekStart(AUJ) !== LUNDI) throw new Error(`jour de jeu inattendu : ${core.gameDay(NOW)}`);
  const g = L.quietState(core, new Date(at(AUJ)));
  g.premiersPas = Object.fromEntries(core.PAS_IDS.map((id) => [id, core.addDays(AUJ, -40)]));
  g.lastSeenDay = AUJ; // déjà vu aujourd'hui : pas de visite du jour qui écrirait au registre
  return g;
}
function registre(core) {
  const paye = (day, id) => ({ key: `reward:${id}:1`, at: at(day), day, type: 'reward', taskId: id, occurrence: 1, pe: 7, energy: 1, materials: 1, quartier: 'atelier' });
  const out = [paye(LUNDI, 'a1'), paye(LUNDI, 'a2'), paye(AUJ, 'a3')];
  // les imprévus de la semaine, déjà tirés (un orignal, sans effet) : celui d'aujourd'hui est le seul du jour
  for (const c of core.calendrierImprevus(LUNDI).creneaux) {
    if (c.jour !== AUJ) out.push({ key: `imprevu:${c.jour}`, at: at(core.addDays(LUNDI, -30)), day: core.addDays(LUNDI, -30), type: 'imprevu', imprevu: 'orignal', pe: 0, energy: 0, materials: 0 });
  }
  out.push({ key: `imprevu:${AUJ}`, at: at(AUJ, 13), day: AUJ, type: 'imprevu', imprevu: 'orignal', pe: 0, energy: 0, materials: 0 });
  return out;
}

const defile = (page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
const visible = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.checkVisibility(); }, sel);
const ids = (page) => page.evaluate(() => [...document.querySelectorAll('#quest-list li.quest')].map((li) => li.dataset.taskId).sort().join(','));
const fermer = async (page) => {
  await page.keyboard.press('Escape');
  await L.waitFor(() => page.evaluate(() => !document.querySelector('dialog[open]:not(.is-closing)')), 3000);
  await page.waitForTimeout(350);
};
const bandeau = (page) => page.evaluate(() => {
  const s = (x) => String(x || '').replace(/\s+/g, ' ').trim();
  const q = (sel) => document.querySelector(sel);
  const r = (e) => e.getBoundingClientRect();
  const jours = [...document.querySelectorAll('.bandeau-jours .bandeau-jour')];
  return {
    kind: q('.bandeau-today').dataset.kind, texte: s(q('#bandeau-today').textContent),
    second: q('.bandeau-raison').hidden ? null : s(q('.bandeau-raison').textContent),
    picto: q('.bandeau-mark use').getAttribute('href'), aria: s(q('.bandeau-today').getAttribute('aria-label')),
    faites: s(q('#bandeau-semaine').textContent), ouvertes: s(q('#bandeau-ouvertes').textContent),
    jours: jours.map((j) => (j.dataset.jour || '') + (j.dataset.vide ? ':vide' : '')),
    lettres: jours.map((j) => s(j.querySelector('b').textContent)).join(''),
    sr: s(q('#bandeau-jours-sr').textContent),
    semaineVue: q('#bandeau-semaine-item').checkVisibility(),
    saison: !!q('#bandeau-saison-item, .bandeau-saison'),
    h: Math.round(r(q('#bandeau')).height),
    cases: [...q('#bandeau').children].filter((c) => c.classList.contains('bandeau-item') && c.checkVisibility()).length,
  };
});

L.runScenario('60 · l’Orée simplifiée, envoi 2', async ({ R, srv, core, newPage, tag, size, shot }) => {
  const { page } = await newPage();
  await page.clock.install({ time: NOW });
  await page.goto(srv.url);
  await L.ready(page);
  await L.closeWelcome(page, 1200);
  await page.waitForTimeout(500);
  const large = size[0] >= 700;

  // ───── le bandeau
  const b = await bandeau(page);
  R.check(`Aujourd’hui : « 2 échéances », l’orignal dessous, le calendrier dans le disque (${tag})`, b.kind === 'echeances'
    && b.texte === I['bandeau.jour.echeances.other'].replace('{n}', '2') && b.second === I['bandeau.jour.imprevu.orignal']
    && /#i-calendar$/.test(b.picto) && b.aria.includes(b.texte) && b.aria.includes(b.second), JSON.stringify(b));
  R.check('Cette semaine : « 3 faites », « 5 ouvertes »', b.faites === I['bandeau.semaine.faites.other'].replace('{n}', '3')
    && b.ouvertes === I['bandeau.semaine.ouvertes.other'].replace('{n}', '5'), JSON.stringify(b));
  R.check('Cette semaine : sept barres, lundi à dimanche, mardi vide, mercredi marqué, jeudi à dimanche à venir', b.lettres === 'LMMJVSD'
    && b.jours.join() === ',:vide,aujourdhui,avenir:vide,avenir:vide,avenir:vide,avenir:vide', JSON.stringify(b.jours));
  R.check('Cette semaine : le compte de chaque jour, pour le lecteur d’écran', b.sr === sp(I['bandeau.semaine.sr'].replace('{liste}', 'lundi 2, mardi 0, mercredi 1')), b.sr);
  R.check('plus de case « Cette saison » dans le bandeau', !b.saison);
  R.check(`bandeau : ${large ? 'trois cases sur la rangée, 60 px' : 'Aujourd’hui et le rang, 48 px ; la semaine dans la carte dépliée'}`,
    large ? b.cases === 3 && b.semaineVue && b.h === 60 : b.cases === 2 && !b.semaineVue && b.h === 48, JSON.stringify({ cases: b.cases, vue: b.semaineVue, h: b.h }));
  R.check('aucun défilement horizontal (bandeau)', !(await defile(page)));
  await shot(page, '60-bandeau');
  if (!large) {
    // une réplique de Fanal à l'écran (posée à la main : seule sa place compte ici)
    const bulle = () => page.evaluate(() => { const e = document.getElementById('speech'); return !e.hidden && getComputedStyle(e).visibility === 'visible'; });
    await page.evaluate(() => { const e = document.getElementById('speech'); e.innerHTML = '<span class="speech-name">Fanal</span><span class="speech-text">Réplique d’essai.</span>'; e.hidden = false; });
    await page.click('.bandeau-more');
    await page.waitForTimeout(350);
    R.check('compact : la carte dépliée montre Cette semaine', await visible(page, '#bandeau-semaine-item .bandeau-jours'));
    R.check('compact : la bulle de Fanal s’efface tant que la carte est dépliée', !(await bulle()));
    await shot(page, '60-bandeau-deplie');
    await page.click('.bandeau-more');
    await page.waitForTimeout(350);
    R.check('compact : la carte repliée, la bulle de Fanal revient', await bulle());
    await page.evaluate(() => { const e = document.getElementById('speech'); e.hidden = true; e.textContent = ''; });
  }

  // ───── la fiche du rang : les objectifs
  await page.click('[data-action="rang-go"]');
  await page.waitForSelector('#dlg-rang[open]');
  await page.waitForTimeout(450);
  const rang = await page.evaluate(() => [...document.querySelectorAll('#dlg-rang .rang-objs')].map((s) => ({
    titre: s.querySelector('.rang-objs-t').textContent.trim(),
    lignes: [...s.querySelectorAll('.rang-obj-texte > span')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()),
  })));
  const saison = rang.find((s) => s.titre === I['bandeau.saison']);
  R.check('fiche du rang : « Cette saison », l’été « à venir »', !!saison && saison.lignes.join() === sp(I['bandeau.saison.avenir'].replace('{saison}', I['saison.ete'])), JSON.stringify(rang));
  await shot(page, '60-rang');
  await fermer(page);

  // ───── Aujourd'hui : la liste filtrée sur « Aujourd'hui »
  await page.click('.bandeau-today');
  await L.waitFor(() => page.evaluate(() => document.getElementById('app').dataset.panel === 'open'), 3000).catch(() => null);
  await page.waitForTimeout(450);
  const filtre = await page.evaluate(() => document.querySelector('.chip[data-filter="today"]').getAttribute('aria-pressed'));
  R.check('toucher Aujourd’hui : panneau ouvert, filtre « Aujourd’hui », les deux quêtes à échéance', filtre === 'true' && (await ids(page)) === 'q0,q1', `${filtre} ${await ids(page)}`);
  await shot(page, '60-aujourdhui');
  await page.click('.chip[data-filter="today"]');
  await page.waitForTimeout(250);
  R.check('le filtre retiré : les cinq quêtes', (await ids(page)) === 'q0,q1,q2,q3,q4', await ids(page));

  // ───── les quartiers derrière l'entonnoir
  const ent = '[data-action="quartiers-filtre"]';
  const etat = () => page.evaluate((s) => {
    const e = document.querySelector(s); const r = e.getBoundingClientRect();
    return { exp: e.getAttribute('aria-expanded'), actif: e.dataset.actif || null, cache: document.getElementById('chips-quartiers').hidden, w: r.width, h: r.height };
  }, ent);
  const e0 = await etat();
  R.check('entonnoir : 44 px au moins, quartiers cachés au départ', e0.exp === 'false' && e0.cache && e0.w >= 44 && e0.h >= 44, JSON.stringify(e0));
  await page.click(ent);
  await page.waitForTimeout(250);
  await page.click('.chip[data-quartier="garage"]');
  await page.waitForTimeout(250);
  const e1 = await etat();
  R.check('quartiers ouverts, Garage choisi : l’entonnoir rempli, la quête du Garage seule', e1.exp === 'true' && !e1.cache && e1.actif === 'true'
    && (await ids(page)) === 'q3', `${JSON.stringify(e1)} ${await ids(page)}`);
  await shot(page, '60-quartiers');
  await page.click(ent);
  await page.waitForTimeout(250);
  const e2 = await etat();
  const garage = await page.getAttribute('.chip[data-quartier="garage"]', 'aria-pressed');
  R.check('entonnoir refermé : le filtre du quartier s’en va', e2.exp === 'false' && e2.cache && !e2.actif && garage === 'false'
    && (await ids(page)) === 'q0,q1,q2,q3,q4', `${JSON.stringify(e2)} ${garage} ${await ids(page)}`);

  // ───── le bilan, en icône dans l'en-tête du panneau
  const bilan = '.panel-head [data-action="open-review"]';
  const bb = await page.evaluate((s) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, nom: e.getAttribute('aria-label') }; }, bilan);
  R.check('bilan de la semaine : une icône de 44 px dans l’en-tête, nommée', bb.w >= 44 && bb.h >= 44 && /Bilan/.test(bb.nom || ''), JSON.stringify(bb));
  await page.click(bilan);
  await page.waitForSelector('#dlg-review[open]');
  R.check('l’icône ouvre le bilan de la semaine', true);
  await fermer(page);

  // ───── les Réglages, en bas de la colonne de la carte
  const col = await page.evaluate(() => [...document.querySelectorAll('.ow-zoom > .ow-zbtn')].map((x) => x.dataset.ow));
  R.check('colonne de la carte : Construire, Quêtes, Vue, Réglages', col.join() === 'build,quetes,vue,reglages', col.join());
  await L.openSettings(page);
  R.check('Réglages ouverts depuis la colonne de la carte', true);
  await shot(page, '60-reglages');
  await fermer(page);

  // ───── « Vue » : plus de carte en liste
  await page.click('[data-ow="vue"]');
  await page.waitForTimeout(300);
  const vue = await page.evaluate(() => ({
    zoom: [...document.querySelectorAll('.ow-zrow .ow-zbtn')].filter((x) => x.checkVisibility()).map((x) => x.dataset.zoom).join(),
    plan: document.querySelectorAll('[data-ow="plan"], #dlg-plan').length,
  }));
  R.check('« Vue » : Rapprocher, Éloigner, Toute l’île, et plus de carte en liste', vue.zoom === 'in,out,fit' && vue.plan === 0, JSON.stringify(vue));
  await page.click('[data-ow="vue"]');
  R.check('aucun défilement horizontal', !(await defile(page)));
}, {
  tasks: [
    quete('q0', { deadline: AUJ }), quete('q1', { deadline: jour(AUJ, -3) }), quete('q2', { deadline: jour(AUJ, 2) }),
    quete('q3', { domain: 'Véhicule' }), quete('q4'),
  ],
  game: partie,
  ledger: registre,
});

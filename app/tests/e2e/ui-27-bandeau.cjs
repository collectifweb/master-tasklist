// 27. Bandeau d'objectifs (bible §10 ; l'Orée simplifiée : trois cases, Aujourd'hui, Cette semaine, Prochain rang) :
// toujours visible sous la voie d'annonce, lisible aux trois largeurs (aucun texte coupé, police d'au moins 12 px, cibles
// de 44 px), sans défilement horizontal, compact à 390 (la carte reste dominante) où « Voir tous les objectifs » le déplie
// en carte ; à partir de 700 px, les trois cases sur la rangée ; plus de case « Cette saison ». Mis à jour après un geste
// (chalet rebâti, quête faite). L'hiver, le pas « semer » passe par l'atelier et la petite serre (texte le plus long du
// geste, lu en entier). La fiche du rang (toucher « Prochain rang ») n'a pas d'objectifs pendant les premiers pas ; ensuite,
// elle montre l'objectif de la saison que montrait le bandeau : « Grenier : 5 sur 20 » en octobre, « Bâtir une petite
// serre » en décembre sans serre, avec la précision en petit. Le détail du bandeau après les premiers pas (faits du jour,
// barres des jours) est vérifié par le scénario 60. Dates fixes (un mardi d'octobre, un mardi de décembre). Titres fictifs.
const L = require('./lib.cjs');
const OCT = new Date('2026-10-20T14:00:00Z');
const DEC = new Date('2026-12-08T14:00:00Z');
const TASKS = [
  { id: 'b1', task: 'Ranger le garde-manger', domain: 'Maison', difficulty: 2, length: 2, priority: 8, status: 'todo', created: '2026-10-15' },
  { id: 'b2', task: 'Arroser les plates-bandes', domain: 'Terrain', difficulty: 2, length: 2, priority: 5, status: 'todo', created: '2026-10-16' },
];

/** Mesures du bandeau : textes, cases visibles, textes coupés, tailles de police, cibles, place prise à l'écran. */
const lire = (page) => page.evaluate(() => {
  const root = document.getElementById('bandeau');
  const tx = (sel) => (root.querySelector(sel)?.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  const shown = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const r = root.getBoundingClientRect();
  const lane = document.querySelector('.announce-lane')?.getBoundingClientRect();
  const hud = document.querySelector('.hud')?.getBoundingClientRect();
  // textes visibles du bandeau : coupés (points de suspension ou lignes de trop) ? police ?
  const coupes = [], petits = [];
  for (const e of root.querySelectorAll('.bandeau-label, .bandeau-value, #bandeau-today, .bandeau-raison, .bandeau-ouvertes, .bandeau-pas')) {
    if (!shown(e) || !e.textContent.trim()) continue;
    if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) coupes.push(e.textContent.trim().slice(0, 40));
    if (parseFloat(getComputedStyle(e).fontSize) < 12) petits.push(e.textContent.trim().slice(0, 40));
  }
  const box = (sel) => { const e = root.querySelector(sel); if (!shown(e)) return null; const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; };
  return {
    today: tx('#bandeau-today'), semaine: tx('#bandeau-semaine'), ouvertes: tx('#bandeau-ouvertes'), rangNom: tx('#bandeau-rang-nom'), rang: tx('#bandeau-rang'),
    saisonCase: !!root.querySelector('#bandeau-saison-item, .bandeau-saison'),
    label: root.querySelector('.bandeau-today').getAttribute('aria-label').replace(/\u00a0/g, ' '),
    titre: document.getElementById(root.getAttribute('aria-labelledby'))?.textContent.trim(),
    visibles: ['.bandeau-today', '.bandeau-semaine', '.bandeau-rang', '.bandeau-more'].filter((s) => shown(root.querySelector(s))),
    lit: root.dataset.lit, open: root.dataset.open === 'true', expanded: root.querySelector('.bandeau-more').getAttribute('aria-expanded'),
    coupes, petits, today44: box('.bandeau-today'), more44: box('.bandeau-more'),
    rect: { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), h: Math.round(r.height) },
    sousAnnonce: lane ? r.top >= lane.bottom - 1 : true, sousHud: hud ? r.top >= hud.bottom : true,
    part: (r.width * r.height) / (innerWidth * innerHeight),
    dansEcran: r.left >= 0 && r.right <= innerWidth + 0.5,
    barre: !!root.querySelector('.bandeau-bar > i') && shown(root.querySelector('.bandeau-bar')),
    pas: [...root.querySelectorAll('.bandeau-pas')].map((li) => ({ fait: li.classList.contains('is-done'), now: li.classList.contains('is-now'), tx: li.textContent.replace(/\s+/g, ' ').trim() })),
    deborde: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  };
});

/** La fiche du rang : ouverte ? ses sections d'objectifs (titre, et chaque ligne : texte, précision, geste, atteinte). */
const fiche = (page) => page.evaluate(() => {
  const d = document.getElementById('dlg-rang');
  const tx = (e) => (e?.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  return {
    open: d.open && !d.classList.contains('is-closing'),
    sections: [...d.querySelectorAll('.rang-objs')].map((sec) => ({
      titre: tx(sec.querySelector('.rang-objs-t')),
      lignes: [...sec.querySelectorAll(':scope > ul > li')].map((li) => ({
        texte: tx(li.querySelector('.rang-obj-texte > span')), detail: tx(li.querySelector('.rang-obj-texte > small')),
        go: !!li.querySelector('button.rang-obj--go'), fait: li.matches('.rang-obj[data-fait]'),
      })),
    })),
  };
});
async function ouvrirRang(page) {
  await page.click('[data-action="rang-go"]');
  return L.waitFor(async () => { const f = await fiche(page); return f.open ? f : null; }, 3000);
}
async function fermerRang(page) {
  await page.keyboard.press('Escape');
  await L.waitFor(() => page.evaluate(() => !document.getElementById('dlg-rang').open), 2000);
  await page.waitForTimeout(250);
}

L.runScenario('27. bandeau d’objectifs : visible, lisible, compact à 390, suit les gestes', async ({ R, srv, newPage, tag, shot, core }) => {
  const { page } = await newPage();
  await page.clock.install({ time: OCT });
  await page.goto(srv.url);
  await L.ready(page);
  await L.closeWelcome(page, 1200);
  await page.waitForTimeout(500);
  const compact = tag < 700;

  let b = await lire(page);
  R.check('visible et allumé, sous la voie d’annonce, dans l’écran', b.lit === 'true' && b.visibles.includes('.bandeau-today') && b.sousAnnonce && b.sousHud && b.dansEcran, JSON.stringify(b.rect));
  R.check('titre de la région pour les lecteurs d’écran : « Objectifs »', b.titre === 'Objectifs', b.titre);
  // la liste a déjà des quêtes : « Ajouter ta première vraie tâche » est coché dès l'ouverture (un pas se coche même avant son tour)
  R.check('contenu : Aujourd’hui « Rebâtis un chalet », premiers pas 1 sur 5, prochain rang Hameau ; plus de case « Cette saison »', b.today === 'Rebâtis un chalet' && b.semaine === 'Premiers pas : 1 sur 5' && !b.ouvertes && b.rangNom === 'Hameau' && b.rang === 'encore 3 habitants' && !b.saisonCase, JSON.stringify(b));
  R.check('« Aujourd’hui » se lit en entier : « Aujourd’hui : Rebâtis un chalet »', b.label === 'Aujourd’hui : Rebâtis un chalet', b.label);
  R.check('la barre du rang est doublée par le texte « encore 3 habitants »', b.barre && b.rang === 'encore 3 habitants');
  R.check('aucun texte coupé, aucune police sous 12 px', !b.coupes.length && !b.petits.length, JSON.stringify([b.coupes, b.petits]));
  R.check('cible « Aujourd’hui » de 44 px de haut au moins', b.today44 && b.today44[1] >= 44, JSON.stringify(b.today44));
  R.check('aucun défilement horizontal', !b.deborde);
  if (compact) {
    R.check('390 : compact (Aujourd’hui, prochain rang, déplier), au plus 48 px de haut et 7 % de l’écran', b.visibles.join() === '.bandeau-today,.bandeau-rang,.bandeau-more' && b.rect.h <= 48 && b.part <= 0.07, JSON.stringify([b.visibles, b.rect.h, b.part.toFixed(3)]));
    R.check('390 : « Voir tous les objectifs » fait 44 × 44 px au moins', b.more44 && b.more44[0] >= 44 && b.more44[1] >= 44, JSON.stringify(b.more44));
  } else {
    R.check(`${tag} : les trois cases sur la rangée, rien à déplier, au plus 60 px de haut`, b.visibles.join() === '.bandeau-today,.bandeau-semaine,.bandeau-rang' && b.rect.h <= 60, JSON.stringify([b.visibles, b.rect.h]));
  }
  await shot(page, '27-bandeau');

  // ───── 390 : la carte dépliée
  if (compact) {
    await page.click('.bandeau-more');
    await page.waitForTimeout(350);
    b = await lire(page);
    R.check('390 déplié : les trois cases, aria-expanded vrai', b.open && b.expanded === 'true' && b.visibles.join() === '.bandeau-today,.bandeau-semaine,.bandeau-rang,.bandeau-more', JSON.stringify(b.visibles));
    R.check('390 déplié : les cinq premiers pas, le premier « maintenant », seul « Ajouter ta première vraie tâche » coché, sans texte coupé ni défilement', b.pas.length === 5 && b.pas[0].now && b.pas.filter((p) => p.fait).length === 1 && b.pas[1].fait && !b.coupes.length && !b.deborde && b.dansEcran, JSON.stringify([b.pas, b.coupes]));
    await shot(page, '27-bandeau-deplie');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    b = await lire(page);
    R.check('Échap replie la carte', !b.open && b.expanded === 'false', JSON.stringify([b.open, b.expanded]));
  }

  // ───── la fiche du rang, pendant les premiers pas : les habitants et les gains, pas d'objectifs
  let f = await ouvrirRang(page);
  R.check('« Prochain rang » ouvre sa fiche ; pendant les premiers pas, aucun objectif de semaine ni de saison', f && f.sections.length === 0
    && await page.evaluate(() => document.querySelector('#dlg-rang .rang-objectifs')?.children.length === 0), JSON.stringify(f));
  await fermerRang(page);

  // ───── après un geste : chalet rebâti depuis « Aujourd'hui »
  await page.click('.bandeau-today');
  R.check('« Aujourd’hui » ouvre la fiche du premier chalet', await L.waitFor(() => page.evaluate(() => { const d = document.getElementById('dlg-batiment'); return d.open && d.dataset.batId === 'chalet-1'; }), 3000));
  await L.acheter(page, '#dlg-batiment [data-action="bat-geste"]');
  await L.waitFor(() => srv.ledger().some((e) => e.key === 'pas:chalet'), 5000);
  await page.evaluate(() => document.querySelector('#dlg-batiment [data-close]').click());
  await L.waitFor(() => page.evaluate(() => !document.getElementById('dlg-batiment').open), 2000);
  b = await L.waitFor(async () => { const x = await lire(page); return x.semaine === 'Premiers pas : 2 sur 5' ? x : null; }, 4000);
  R.check('chalet rebâti : le bandeau suit (« Termine une vraie tâche », 2 sur 5 : la liste avait déjà des tâches)', b && b.today === 'Termine une vraie tâche', JSON.stringify(b || await lire(page)));
  R.check('… et rien n’est coupé ni ne déborde', b && !b.coupes.length && !b.deborde, JSON.stringify(b && b.coupes));

  // ───── après un autre geste : une quête faite
  await L.openPanel(page); // le panneau part caché (lot G5)
  await page.click('#quest-list > li:first-child button.quest-check');
  b = await L.waitFor(async () => { const x = await lire(page); return x.semaine === 'Premiers pas : 3 sur 5' ? x : null; }, 5000);
  R.check('quête faite : le bandeau suit (« Sème le vieux potager », 3 sur 5)', b && b.today === 'Sème le vieux potager', JSON.stringify(b || await lire(page)));
  if (compact) {
    await page.click('.bandeau-more');
    await page.waitForTimeout(350);
    R.check('390 : déplier le bandeau cache le panneau ouvert (sa carte passerait dessous)', await page.getAttribute('#app', 'data-panel') === 'cache', await page.getAttribute('#app', 'data-panel'));
    b = await lire(page);
    R.check('390 déplié : trois pas cochés, « Semer ta première parcelle » maintenant', b.pas.filter((p) => p.fait).length === 3 && /Semer ta première parcelle/.test(b.pas.find((p) => p.now)?.tx || ''), JSON.stringify(b.pas));
    await page.click('.bandeau-more');
  }
  await L.closeWelcome(page, 600);

  // ───── l'hiver, trois pas faits : semer passe par l'atelier (pas de tempête pendant les premiers pas)
  const fait = core.gameDay(DEC);
  const hiver = { ...L.quietState(core, DEC), batiments: [{ id: 'chalet-1', type: 'chalet' }], premiersPas: { chalet: fait, tache: fait, terminer: fait } };
  const srv2 = await L.startServer({ tasks: TASKS, game: hiver });
  try {
    const { page: p2 } = await newPage();
    await p2.clock.install({ time: DEC });
    await p2.goto(srv2.url);
    await L.ready(p2);
    await L.closeWelcome(p2, 1200);
    const h = await lire(p2);
    R.check('hiver : aucune alerte de tempête pendant les premiers pas', await p2.evaluate(() => document.getElementById('bandeau-alerte').hidden && !document.getElementById('bandeau').hasAttribute('data-alerte')));
    R.check('hiver : semer passe par l’atelier (« Bâtis l’atelier, pour la serre »), 3 sur 5', h.today === 'Bâtis l’atelier, pour la serre' && h.semaine === 'Premiers pas : 3 sur 5', JSON.stringify([h.today, h.semaine]));
    R.check('hiver : rien de coupé, aucun défilement horizontal', !h.coupes.length && !h.deborde, JSON.stringify(h.coupes));
    if (!compact) await shot(p2, '27-bandeau-hiver');
  } finally {
    srv2.stop();
  }

  // ───── les premiers pas faits : la fiche du rang montre l'objectif de la saison (octobre : le grenier ; décembre, sans
  // serre : en bâtir une, l'atelier d'abord), une ligne sans geste ; sans famille ni visiteur, pas de section « Cette semaine »
  const SAISONS = [
    { date: OCT, nom: 'octobre', texte: 'Grenier : 5 sur 20', detail: 'Remplir le grenier. La Nourriture au plafond du stockage, sans compter la Place, une fois cet automne.' },
    { date: DEC, nom: 'décembre', texte: 'Bâtir une petite serre', detail: 'Garder la serre allumée. Les récoltes de la petite serre, de décembre à février.' },
  ];
  for (const S of SAISONS) {
    const j = core.addDays(core.gameDay(S.date), -10);
    const g = { ...L.quietState(core, S.date), batiments: [{ id: 'chalet-1', type: 'chalet' }], premiersPas: Object.fromEntries(core.PAS_IDS.map((id) => [id, j])) };
    const srv3 = await L.startServer({ tasks: TASKS, game: g });
    try {
      const { page: p3 } = await newPage();
      await p3.clock.install({ time: S.date });
      await p3.goto(srv3.url);
      await L.ready(p3);
      await L.closeWelcome(p3, 1200);
      const c = await lire(p3);
      R.check(`premiers pas faits (${S.nom}) : « Cette semaine » compte les quêtes faites et ouvertes, rien de coupé`, c.semaine === '0 faite' && c.ouvertes === '2 ouvertes' && !c.coupes.length && !c.petits.length && !c.deborde, JSON.stringify([c.semaine, c.ouvertes, c.coupes, c.petits]));
      f = await ouvrirRang(p3);
      const sa = f && f.sections.find((x) => x.titre === 'Cette saison');
      R.check(`fiche du rang (${S.nom}) : une seule section, « Cette saison »`, f && f.sections.map((x) => x.titre).join() === 'Cette saison', JSON.stringify(f));
      R.check(`fiche du rang (${S.nom}) : « ${S.texte} », la précision en petit, sans geste ni coche`, sa && sa.lignes.length === 1 && sa.lignes[0].texte === S.texte
        && sa.lignes[0].detail.startsWith(S.detail) && !sa.lignes[0].go && !sa.lignes[0].fait, JSON.stringify(sa));
      R.check(`fiche du rang (${S.nom}) : aucun défilement horizontal`, !(await p3.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)));
      await shot(p3, `27-rang-${S.nom}`);
    } finally {
      srv3.stop();
    }
  }
}, {
  tasks: TASKS,
  game: (core) => L.quietState(core, OCT),
});

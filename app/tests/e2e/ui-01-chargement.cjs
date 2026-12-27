// 1. Premier chargement : liste des quêtes rendue, la première ligne conforme à topCards (tri par Cote) ; le panneau part
//    caché (lot G5), « Quêtes » l'ouvre et la liste s'y lit (l'Orée simplifiée : il commence à « Toutes les quêtes »).
const L = require('./lib.cjs');
L.runScenario('1. premier chargement', async ({ R, srv, newPage, core, size, shot }) => {
  const { page } = await newPage();
  const t0 = Date.now();
  await page.goto(srv.url);
  await page.waitForSelector('#quest-list > li', { state: 'attached' });
  const elapsed = Date.now() - t0;
  const tasks = core.normalizeTasks(srv.readTasks(), new Date());
  const cards = core.topCards(tasks, new Date());
  const first = '#quest-list > li:first-child';
  const title = (await page.textContent(`${first} .quest-title`)).trim();
  R.check('la première quête de la liste est celle de topCards', title === cards.first.task, `${title} / ${cards.first.task}`);
  const coteShown = (await page.textContent(`${first} .cote-value`)).trim();
  R.check('la Cote affichée est celle du cœur', coteShown === String(core.cote(cards.first, new Date())), coteShown);
  R.check('liste des quêtes rendue rapidement (< 2 s)', elapsed < 2000, elapsed + ' ms');
  // l'île (et sa colonne « Construire », « Quêtes », « Vue ») s'installe après la liste : environ 240 ms plus tard, mesuré le
  // 30 octobre 2026 avec chrome-headless-shell 151
  await page.waitForSelector('[data-ow="quetes"]', { state: 'attached', timeout: 5000 });
  R.check('au lancement, le panneau est caché et « Quêtes » le dit fermé', await page.evaluate(() => document.getElementById('app').dataset.panel === 'cache'
    && document.querySelector('[data-ow="quetes"]').getAttribute('aria-expanded') === 'false'));
  await L.openPanel(page);
  // mesure sur une page posée : police chargée, panneau arrivé (sous charge, une police de repli ou une transition décale la coche)
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(document.querySelector('.panel').getAnimations().map((a) => a.finished.catch(() => {})));
  });
  for (const sel of [`${first} .quest-title`, `${first} .meta`, `${first} button.quest-check`]) {
    const r = await L.rect(page, sel);
    const vh = size[1];
    R.check(`visible dans l'écran : ${sel}`, r && r.w > 0 && r.h > 0 && r.y >= 0 && r.b <= vh + 0.5, JSON.stringify(r));
  }
  const coche = (await page.getAttribute(`${first} button.quest-check`, 'aria-label')) || '';
  R.check('la coche de la première quête la nomme (« Marquer … comme faite »)', coche.includes(title) && /comme faite/.test(coche), coche);
  // la liste a déjà des quêtes : le pas « Ajouter ta première vraie tâche » se coche à l'ouverture (+2 Énergie, depuis le
  // 7 octobre 2026 un pas se coche même avant son tour) ; le compteur défile encore un instant : on attend sa valeur finale
  await L.waitFor(async () => (await L.resValue(page, 'energie')) === 13, 3000);
  const vals = await Promise.all(['energie', 'materiaux', 'nourriture', 'habitants'].map((n) => L.resValue(page, n)));
  R.check('ressources affichées (Énergie 13 = 10 + bonus d’ouverture + coup de pouce du pas « tâche », 20 Matériaux, 5 Nourriture, 0 Habitant)', vals[0] === 13 && vals[1] === 20 && vals[2] === 5 && vals[3] === 0, JSON.stringify(vals));
  // l'écran est mis à jour avant la fin de l'écriture : on attend qu'elle arrive au registre
  await L.waitFor(() => srv.ledger().some((e) => e.bonus === 'ouverture'), 3000);
  const led = srv.ledger();
  R.check('bonus d’ouverture au registre, une seule fois', led.filter((e) => e.bonus === 'ouverture').length === 1, JSON.stringify(led.map((e) => e.key)));
  await shot(page, '01-panneau');
  // rechargement : aucun nouveau bonus
  await page.reload();
  await L.ready(page);
  await page.waitForTimeout(500);
  R.check('rechargement : pas de second bonus d’ouverture', srv.ledger().filter((e) => e.bonus === 'ouverture').length === 1);
  // le panneau ouvert montre la liste, et plus de quête mise en avant ni d'autres choix (l'Orée simplifiée)
  await L.openPanel(page);
  const rows = await page.locator('#quest-list > li').count();
  R.check('la liste montre les 10 quêtes à faire', rows === 10, String(rows));
  R.check('plus de quête mise en avant ni d’autres choix', await page.locator('#fil-quest, #alts').count() === 0);
  await shot(page, '01-liste');
});

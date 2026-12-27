// 6. Hors ligne : action, indicateur hors ligne, retour en ligne, lot envoyé une seule fois.
const L = require('./lib.cjs');
L.runScenario('6. hors ligne', async ({ R, srv, newPage, shot }) => {
  const { context, page } = await newPage();
  const posts = [];
  page.on('request', (r) => { if (r.method() === 'POST' && /api\.php/.test(r.url())) posts.push({ at: Date.now(), body: r.postData() }); });
  await page.goto(srv.url);
  await L.ready(page);
  await L.openPanel(page); // le panneau part caché (lot G5) : « Quêtes » l'ouvre
  await page.waitForTimeout(600);
  const base = posts.length;
  const first = '#quest-list > li:first-child';
  const id = await page.getAttribute(first, 'data-task-id');
  const e0 = await L.resValue(page, 'energie');
  await context.setOffline(true);
  await page.waitForTimeout(200);
  await page.click(`${first} button.quest-check`);
  await page.waitForTimeout(800);
  R.check('l’indicateur hors ligne s’affiche', await page.isVisible('#sync[data-sync="offline"]'), await page.getAttribute('#sync', 'data-sync'));
  R.check('le texte hors ligne dit combien de changements attendent', /1 changement/.test(await page.textContent('#sync')), await page.textContent('#sync'));
  R.check('l’action est visible tout de suite (ressources en hausse)', (await L.resValue(page, 'energie')) > e0);
  R.check('rien n’est parti vers le serveur', posts.length === base && !srv.ledger().some((e) => e.key === `reward:${id}:1`) && srv.readTasks().find((t) => t.id === id).status === 'todo');
  // la quête, plus la tenue du jeu qui la suit (passage du temps) : seule la quête compte comme changement
  const q = await page.evaluate(() => JSON.parse(localStorage.getItem('oree.queue.v2') || '[]').map((e) => e.name));
  R.check('la file d’attente est gardée dans localStorage (une quête faite)', q.filter((n) => n === 'completeQuest').length === 1 && q.every((n) => ['completeQuest', 'advanceTime'].includes(n)), q.join());
  await shot(page, '06-hors-ligne');
  await context.setOffline(false);
  // serveur injoignable au démarrage (la page est déjà là, l'API non) : l'app se reconstruit depuis la copie locale
  await page.route('**/api/api.php', (r) => r.abort('internetdisconnected'));
  await page.reload();
  const up = await L.waitFor(() => page.locator('#quest-list > li').count(), 6000);
  R.check('API injoignable au démarrage : la liste des quêtes se reconstruit depuis la copie locale', !!up);
  R.check('et l’indicateur hors ligne le dit', await L.waitFor(() => page.isVisible('#sync[data-sync="offline"]'), 3000));
  await shot(page, '06-copie-locale');
  await page.unroute('**/api/api.php');

  // serveur en panne au démarrage (hébergement saturé : 503) : même repli sur la copie locale, indicateur d'erreur
  page.expected.push(/status of 503/);
  await page.route('**/api/api.php', (r) => r.fulfill({ status: 503, contentType: 'text/html', body: '<h1>Service indisponible</h1>' }));
  await page.reload();
  const up503 = await L.waitFor(() => page.locator('#quest-list > li').count(), 6000);
  R.check('API en 503 au démarrage : la liste des quêtes vient de la copie locale (pas d’écran d’échec)', !!up503 && await page.evaluate(() => document.getElementById('load-error').hidden));
  R.check('… et l’indicateur dit que le serveur ne répond pas', await L.waitFor(() => page.isVisible('#sync[data-sync="error"]'), 3000) && /serveur ne répond pas/.test(await page.textContent('#sync')), await page.textContent('#sync'));
  await page.unroute('**/api/api.php');
  await page.reload();
  await L.ready(page);
  await L.openPanel(page);
  await page.waitForTimeout(800);

  // stockage de l'appareil plein (d'autres pages du site l'ont rempli) : le geste est refusé, et le message le dit
  const id2 = await page.getAttribute(first, 'data-task-id');
  const e2 = await L.resValue(page, 'energie');
  await page.evaluate(() => {
    let n = 0;
    for (const size of [1 << 20, 1 << 16, 1 << 12, 1 << 8, 1 << 4, 1]) {
      const s = 'x'.repeat(size);
      for (;;) { try { localStorage.setItem('autre-app-' + n++, s); } catch { break; } }
    }
  });
  await page.click(`${first} button.quest-check`);
  await page.waitForTimeout(800);
  const notice = await page.evaluate(() => { const n = document.getElementById('notice'); return n.hidden ? '' : n.textContent.trim(); });
  R.check('stockage plein : « Fait » est refusé, avec un message clair', /stockage de cet appareil est plein/.test(notice), notice);
  R.check('… la quête reste à faire, rien n’est gagné, rien n’est en file', await page.locator(`#quest-list > li[data-task-id="${id2}"][data-state="todo"]`).count() === 1 && (await L.resValue(page, 'energie')) === e2 && await page.evaluate(() => JSON.parse(localStorage.getItem('oree.queue.v2') || '[]').length === 0) && srv.readTasks().find((t) => t.id === id2).status === 'todo');
  await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('autre-app-')) localStorage.removeItem(k); });
});

// 54. Le repas en vue (lot W), le 17 juin : village sans quai, chalets pleins, réserve pleine (un grenier) ; le repas de la
//   semaine peut être servi. Une bulle sur la lanterne du milieu de la Place (picto du bol, nom lu) ; la case « Cette
//   semaine » du bandeau dit « Repas de la semaine à servir », se touche en entier et garde le compte des quêtes dessous ;
//   la ligne et la bulle ouvrent la fiche de la Place, le repas en tête ; servi, la bulle part et la case redevient le
//   compte de la semaine. Données fictives seulement.
const path = require('node:path');
const L = require('./lib.cjs');

const sp = (s) => String(s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
const at = (day, h = 15) => new Date(`${day}T${String(h).padStart(2, '0')}:00:00Z`); // 11 h à Montréal
const TASKS = (ref) => Array.from({ length: 3 }, (_, k) => ({
  id: `r${k}`, task: `Petite quête ordinaire ${k + 1}`, domain: 'Maison', difficulty: 2, length: 2, priority: 9 - k, status: 'todo', created: ref,
}));

const fermer = async (page) => {
  for (let k = 0; k < 3 && await page.evaluate(() => !!document.querySelector('dialog[open]')); k++) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(350);
  }
  await L.waitFor(() => page.evaluate(() => !document.querySelector('dialog[open]')), 3000);
};
// la case « Cette semaine » : la ligne du repas, le texte ordinaire, le compte dessous, la cible
const semaine = (page) => page.evaluate(() => {
  const s = (x) => String(x || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
  const b = document.querySelector('.bandeau-repas');
  const r = b.closest('.bandeau-item').getBoundingClientRect();
  const touche = b.checkVisibility() && [[r.left + 6, r.top + 6], [r.left + r.width / 2, r.top + 8], [r.right - 6, r.bottom - 6]]
    .every(([x, y]) => document.elementFromPoint(x, y)?.closest('.bandeau-repas') === b);
  const d = document.querySelector('.bandeau-semaine-detail');
  return {
    repas: !b.hidden, vu: b.checkVisibility(), texte: s(b.textContent), label: b.getAttribute('aria-label'), picto: b.querySelector('use')?.getAttribute('href'),
    h: Math.round(r.height), touche, ordinaire: !document.getElementById('bandeau-semaine').hidden, detail: d.hidden ? null : s(d.textContent),
    commande: !document.querySelector('.bandeau-visiteur').hidden,
  };
});
// la bulle du repas : où elle est posée, son genre, son nom lu
const bulle = (page) => page.evaluate(() => {
  const b = document.querySelector('.ow-bulle[data-bulle="repas"]');
  return b ? { de: b.dataset.de, label: b.getAttribute('aria-label'), picto: !!b.querySelector('.ow-bulle-rond svg') } : null;
});
// la bulle du repas, touchable : en touchant une flèche au bord tant qu'elle n'est pas à l'écran (comme le scénario 53)
async function pointBulle(page) {
  for (let i = 0; i < 4; i++) {
    const x = await page.evaluate(() => {
      const touche = (n) => { const b = n.getBoundingClientRect(); const h = document.elementFromPoint(b.left + b.width / 2, b.top + 24); return h && n.contains(h) ? [b.left + b.width / 2, b.top + 24] : null; };
      const bu = document.querySelector('.ow-bulle[data-bulle="repas"]');
      if (bu && touche(bu)) return { bulle: touche(bu) };
      const bord = [...document.querySelectorAll('.ow-bord')].find((n) => !n.hidden && n.getBoundingClientRect().width);
      if (!bord) return null;
      const b = bord.getBoundingClientRect();
      return { bord: [b.left + b.width / 2, b.top + b.height / 2] };
    });
    if (!x) return null;
    if (x.bulle) return x.bulle;
    await page.mouse.click(...x.bord);
    await page.waitForTimeout(1100);
  }
  return null;
}
// la fiche ouverte : laquelle, l'ordre de ses blocs (le repas en tête), le bouton du repas
const fiche = (page) => L.waitFor(() => page.evaluate(() => {
  const d = document.getElementById('dlg-quartier');
  if (!d.open || d.classList.contains('is-closing')) return null;
  const corps = d.querySelector('.qrt-body, .sheet-body') || d;
  return {
    quartier: d.dataset.quartier, ordre: [...corps.querySelectorAll('.fete--repas, .fete--sucres, .qrt-compare')].map((n) => n.classList.contains('qrt-compare') ? 'niveau' : n.classList.contains('fete--repas') ? 'repas' : 'sucres'),
    servir: !!d.querySelector('[data-geste="servirRepas"]:not([aria-disabled="true"])'),
  };
}), 3000);

(async () => {
  const core = await import(require('node:url').pathToFileURL(path.join(L.REPO, 'app', 'core', 'index.js')).href);
  const { addDays, weekStart, calendrierImprevus, gameDay } = core;
  const auj = gameDay(new Date());
  const C = `${Number(auj.slice(0, 4)) + (auj.slice(5) >= '06-17' ? 1 : 0)}-06-17`; // le 17 juin qui suit aujourd'hui

  const village = () => {
    const g = L.quietState(core, at(C));
    g.premiersPas = Object.fromEntries(core.PAS_IDS.map((id) => [id, addDays(C, -30)]));
    g.batiments = [...['chalet-1', 'chalet-2', 'chalet-3'].map((id) => ({ id, type: 'chalet' })), { id: 'atelier-1', type: 'atelier' }, { id: 'grenier-1', type: 'grenier' }];
    g.habitants = core.logements(g).places; // chalets pleins : « les familles d'abord » ne retient rien
    g.lastSeenDay = addDays(C, -1);
    g.resources = { energy: 20, materials: 40, food: 0 };
    g.resources.food = core.stockage(g); // réserve pleine
    return g;
  };
  // les créneaux d'imprévus de la semaine, déjà tirés (orignal sans effet)
  const calme = () => calendrierImprevus(weekStart(C)).creneaux.map((c) => ({ key: `imprevu:${c.jour}`, at: at(addDays(C, -30)).toISOString(), day: addDays(C, -30), type: 'imprevu', imprevu: 'orignal', pe: 0, energy: 0, materials: 0 }));

  await L.runScenario('54. le repas en vue : la bulle de la Place et la ligne de « Cette semaine »', async ({ R, srv, newPage, shot, tag }) => {
    const g0 = srv.game();
    R.check('départ : pas de quai, et le cœur permet le repas', !core.commandeDeLaSemaine(g0, srv.ledger(), at(C)) && !core.refusServirRepas(g0, srv.ledger(), {}, at(C)),
      JSON.stringify(core.refusServirRepas(g0, srv.ledger(), {}, at(C))));
    const { page } = await newPage();
    await page.addInitScript(L.VOICES);
    await page.clock.install({ time: at(C) });
    await page.goto(srv.url);
    await L.ready(page);
    await L.closeWelcome(page, 1500);
    await page.waitForTimeout(800);

    // ───── la bulle sur la Place
    const b0 = await bulle(page);
    R.check('une bulle « repas » sur la lanterne du milieu de la Place, avec son picto', b0 && b0.de === 'lanterne-p2' && b0.picto, JSON.stringify(b0));
    R.check('son nom lu : « Place du village : le repas de la semaine est à servir »', b0 && sp(b0.label) === 'Place du village : le repas de la semaine est à servir', b0 && b0.label);

    // ───── la case « Cette semaine »
    if (tag < 700) await page.click('.bandeau-more'); // téléphone : le bandeau compact cache « Cette semaine »
    await page.waitForTimeout(350);
    const s0 = await semaine(page);
    R.check('« Cette semaine » : « Repas de la semaine à servir », avec le bol, à la place du compte', s0.repas && s0.vu && s0.texte === 'Repas de la semaine à servir' && /#i-repas$/.test(s0.picto) && !s0.ordinaire && !s0.commande, JSON.stringify(s0));
    R.check('le compte des quêtes passe dessous', s0.detail === 'Aucune quête faite encore', s0.detail);
    R.check('son nom lu mène à la fiche de la Place', sp(s0.label) === 'Cette semaine : repas de la semaine à servir. Ouvrir la fiche de la Place.', s0.label);
    R.check('toute la case (au moins 44 px) se touche', s0.h >= 44 && s0.touche, JSON.stringify(s0));
    await shot(page, '54-bandeau');
    await page.click('.bandeau-repas');
    const f0 = await fiche(page);
    R.check('toucher la ligne ouvre la fiche de la Place, le repas en tête', f0 && f0.quartier === 'place' && f0.ordre[0] === 'repas' && f0.servir, JSON.stringify(f0));
    await shot(page, '54-place');
    await fermer(page);

    // ───── la bulle ouvre la même fiche, sans rien servir
    await page.waitForTimeout(400);
    const p = await pointBulle(page);
    R.check('la bulle se touche (au besoin par une flèche au bord)', !!p);
    if (!p) return;
    const food0 = srv.game().resources.food;
    await page.mouse.click(...p);
    const f1 = await fiche(page);
    R.check('toucher la bulle ouvre la fiche de la Place, sans servir', f1 && f1.quartier === 'place' && f1.servir && srv.game().resources.food === food0, JSON.stringify([f1, food0, srv.game().resources.food]));
    if (!f1) return;

    // ───── servi : la bulle part, la case redevient le compte de la semaine
    await page.click('#dlg-quartier [data-geste="servirRepas"]');
    const servi = await L.waitFor(() => srv.ledger().some((e) => e.key === `repas:${weekStart(C)}`), 5000);
    R.check('le repas est servi (registre)', !!servi);
    await fermer(page);
    await page.waitForTimeout(600);
    R.check('servi : la bulle part', !(await bulle(page)));
    if (tag < 700) { await page.click('.bandeau-more'); await page.waitForTimeout(350); }
    const s1 = await semaine(page);
    R.check('servi : la case redit le compte de la semaine, sans la ligne du repas', !s1.repas && s1.ordinaire && s1.detail === null, JSON.stringify(s1));
    R.check('aucun défilement horizontal', !(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)));
    await shot(page, '54-apres');
  }, { tasks: TASKS(C), game: () => village(), ledger: calme() });
})();

// 54. Le repas en vue (lot W), le 17 juin : village sans quai, chalets pleins, réserve pleine (un grenier) ; le repas de la
//   semaine peut être servi. Une bulle sur la lanterne du milieu de la Place (picto du bol, nom lu) ; la fiche du rang
//   (l'Orée simplifiée : la ligne a quitté le bandeau, qui garde le compte des quêtes) dit, sous « Cette semaine »,
//   « Repas de la semaine à servir », une ligne qui se touche en entier ; la ligne et la bulle ouvrent la fiche de la
//   Place, le repas en tête ; servi, la bulle part et la ligne quitte la fiche du rang. Données fictives seulement.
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
// la fiche du rang (« Prochain rang », au bandeau), ouverte si besoin : les lignes de « Cette semaine », la ligne du repas
// et sa cible ; et le compte des quêtes, au bandeau
async function semaine(page) {
  if (!await page.evaluate(() => document.getElementById('dlg-rang').open)) {
    await page.click('[data-action="rang-go"]');
    await L.waitFor(() => page.evaluate(() => { const d = document.getElementById('dlg-rang'); return d.open && !d.classList.contains('is-closing'); }), 2000);
    await page.waitForTimeout(300);
  }
  return page.evaluate(() => {
    const s = (x) => String(x || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
    const sec = [...document.querySelectorAll('#dlg-rang .rang-objs')].find((x) => s(x.querySelector('.rang-objs-t')?.textContent) === 'Cette semaine');
    const lignes = [...(sec?.querySelectorAll('.rang-obj') || [])].map((o) => s(o.querySelector('.rang-obj-texte')?.textContent));
    const b = document.querySelector('#dlg-rang [data-action="repas-go"]');
    let r = null, touche = false;
    if (b) {
      b.scrollIntoView({ block: 'nearest' });
      r = b.getBoundingClientRect();
      touche = b.checkVisibility() && [[r.left + 6, r.top + 6], [r.left + r.width / 2, r.top + r.height / 2], [r.right - 6, r.bottom - 6]]
        .every(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-action="repas-go"]') === b);
    }
    return {
      lignes, repas: !!b, texte: s(b?.querySelector('.rang-obj-texte')?.textContent), picto: b?.querySelector('.rang-obj-picto use')?.getAttribute('href') || null,
      h: r ? Math.round(r.height) : 0, touche, compte: s(document.getElementById('bandeau-semaine').textContent),
    };
  });
}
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

    // ───── la fiche du rang, « Cette semaine »
    const s0 = await semaine(page);
    R.check('fiche du rang, « Cette semaine » : la seule ligne « Repas de la semaine à servir », avec le bol (pas de quai, pas de commande)',
      s0.repas && s0.lignes.length === 1 && s0.texte === 'Repas de la semaine à servir' && /#i-repas$/.test(s0.picto), JSON.stringify(s0));
    R.check('le bandeau garde le compte des quêtes : « 0 faite »', s0.compte === '0 faite', s0.compte);
    R.check('toute la ligne (au moins 44 px) se touche', s0.h >= 44 && s0.touche, JSON.stringify(s0));
    const nomRepas = await page.locator('#dlg-rang [data-action="repas-go"]').ariaSnapshot();
    R.check('son nom lu dit où elle mène : « … Ouvre la fiche de la Place. »', /button "Repas de la semaine à servir\s+Ouvre la fiche de la Place\."/.test(nomRepas), nomRepas);
    await shot(page, '54-rang');
    await page.click('#dlg-rang [data-action="repas-go"]');
    const f0 = await fiche(page);
    R.check('toucher la ligne ouvre la fiche de la Place, le repas en tête, par-dessus la fiche du rang', f0 && f0.quartier === 'place' && f0.ordre[0] === 'repas' && f0.servir
      && await page.evaluate(() => document.getElementById('dlg-rang').open), JSON.stringify(f0));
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

    // ───── servi : la bulle part, la ligne quitte la fiche du rang
    await L.acheter(page, '#dlg-quartier [data-geste="servirRepas"]');
    const servi = await L.waitFor(() => srv.ledger().some((e) => e.key === `repas:${weekStart(C)}`), 5000);
    R.check('le repas est servi (registre)', !!servi);
    await fermer(page);
    await page.waitForTimeout(600);
    R.check('servi : la bulle part', !(await bulle(page)));
    const s1 = await semaine(page);
    R.check('servi : la fiche du rang n’a plus la ligne du repas', !s1.repas && !s1.lignes.some((x) => /Repas/.test(x)), JSON.stringify(s1));
    await fermer(page);
    R.check('aucun défilement horizontal', !(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)));
    await shot(page, '54-apres');
  }, { tasks: TASKS(C), game: () => village(), ledger: calme() });
})();

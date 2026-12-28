// Outils communs des scénarios navigateur : serveur PHP sur une COPIE temporaire, Chromium, collecte des erreurs.
// Jamais de donnée réelle : tasks.example.json copié dans un dossier temporaire.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');

const PW_CORE = process.env.PW_CORE || path.join(os.homedir(), '.npm/_npx/361ceb562f3b3235/node_modules/playwright-core');
const PW_CHROME = process.env.PW_CHROME || path.join(os.homedir(), '.cache/ms-playwright/chromium-1234/chrome-linux64/chrome');
const { chromium } = require(PW_CORE);

const REPO = path.resolve(__dirname, '..', '..', '..');
const SHOTS = process.env.SHOTS || path.join(os.tmpdir(), 'oree-ui-shots');
fs.mkdirSync(SHOTS, { recursive: true });

const SIZES = [[390, 844], [834, 1112], [1280, 900]];
const only = process.env.ONLY_WIDTH ? process.env.ONLY_WIDTH.split(',').map(Number) : null;
const sizes = only ? SIZES.filter((s) => only.includes(s[0])) : SIZES;

function freePort() {
  return new Promise((res, rej) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); });
    s.on('error', rej);
  });
}

/**
 * État de jeu « calme » pour les scénarios qui ne testent pas l'accueil : écrans d'accueil déjà vus, lettre du jour
 * déjà montrée. Sans lui, l'accueil puis la lettre du matin (feuilles modales) s'ouvriraient au premier lancement.
 */
/**
 * Registre où les imprévus de la semaine de `now` sont déjà tirés (l'orignal, sans effet, noté 30 jours plus tôt) : un
 * scénario qui suit la date réelle n'a ainsi aucun imprévu le jour où il fonctionne. Sans ça, le 28 décembre 2026, une
 * trouvaille en forêt donnait des Matériaux et une phrase de plus (scénarios 55 et 61, réussis la veille).
 */
function imprevusTires(core, now = new Date()) {
  const day = core.gameDay(now), avant = core.addDays(day, -30);
  return core.calendrierImprevus(core.weekStart(day)).creneaux.map((c) => ({
    key: `imprevu:${c.jour}`, at: `${avant}T15:00:00.000Z`, day: avant, type: 'imprevu', imprevu: 'orignal', pe: 0, energy: 0, materials: 0,
  }));
}

function quietState(core, now = new Date(), { letters = true, accueil = true } = {}) {
  const g = core.createInitialState(now);
  if (accueil) g.accueil = core.gameDay(now);
  if (letters) {
    const lt = JSON.parse(fs.readFileSync(path.join(REPO, 'app', 'content', 'fr-CA', 'lettres.json'), 'utf8'));
    const day = core.gameDay(now);
    for (const k of ['matin', 'matinSansQuete', 'retour']) for (const l of lt[k] || []) g.letters[l.id] = day;
  }
  return g;
}

/**
 * sandbox: true = version d'essai (réglage OREE_SANDBOX de l'API : bouton « Jour suivant ») ; jamais par défaut.
 * meteoUrl : adresse de la prévision (OREE_METEO_URL) ; par défaut un port fermé, pour qu'aucun scénario n'appelle le vrai
 * Open-Meteo (une prévision se pose dans data/meteo.json avant le premier appel).
 * Mise à jour depuis GitHub (lot U) : OREE_MAJ_REFS et OREE_MAJ_ARCHIVE visent aussi un port fermé, sauf si le scénario
 * les a posés dans process.env (un faux GitHub local, scénario 48).
 */
async function startServer({ tasks, game, ledger, meteo, sandbox = false, meteoUrl = 'http://127.0.0.1:9/v1/forecast' } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'oree-ui-'));
  fs.cpSync(path.join(REPO, 'app'), path.join(root, 'app'), {
    recursive: true,
    filter: (src) => !/[\\/]app[\\/](tests|api[\\/]data)([\\/]|$)/.test(src) && !/api[\\/]config\.php$/.test(src),
  });
  const tasksFile = path.join(root, 'tasks.json');
  if (tasks) fs.writeFileSync(tasksFile, JSON.stringify(tasks, null, 4) + '\n');
  else fs.copyFileSync(path.join(REPO, 'tasks.example.json'), tasksFile);
  // état du jeu et registre de départ, posés avant le premier appel à l'API
  const dataDir = path.join(root, 'app', 'api', 'data');
  if (game || ledger || meteo) fs.mkdirSync(dataDir, { recursive: true });
  if (meteo) fs.writeFileSync(path.join(dataDir, 'meteo.json'), JSON.stringify(meteo)); // prévision gardée (lot Q)
  if (game) fs.writeFileSync(path.join(dataDir, 'game-state.json'), JSON.stringify(game));
  if (ledger) fs.writeFileSync(path.join(dataDir, 'ledger.jsonl'), ledger.map((e) => JSON.stringify(e)).join('\n') + (ledger.length ? '\n' : ''));
  const port = await freePort();
  const proc = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', root], {
    env: { ...process.env, PHP_CLI_SERVER_WORKERS: '8', OREE_SANDBOX: sandbox ? '1' : '', OREE_METEO_URL: meteoUrl,
      OREE_MAJ_REFS: process.env.OREE_MAJ_REFS || 'http://127.0.0.1:9/refs', OREE_MAJ_ARCHIVE: process.env.OREE_MAJ_ARCHIVE || 'http://127.0.0.1:9/archive/' },
    stdio: 'ignore',
  });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    try { await fetch(base + '/app/api/api.php'); break; } catch { await new Promise((r) => setTimeout(r, 50)); }
  }
  return {
    base, url: base + '/app/', root, tasksFile,
    api: base + '/app/api/api.php',
    readTasks: () => JSON.parse(fs.readFileSync(tasksFile, 'utf8')),
    writeTasks: (t) => fs.writeFileSync(tasksFile, JSON.stringify(t, null, 4) + '\n'),
    ledger: () => {
      const f = path.join(root, 'app', 'api', 'data', 'ledger.jsonl');
      return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
    },
    game: () => {
      const f = path.join(root, 'app', 'api', 'data', 'game-state.json');
      return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
    },
    stop() { try { proc.kill('SIGKILL'); } catch {} fs.rmSync(root, { recursive: true, force: true }); },
  };
}

async function launch() {
  return chromium.launch({ executablePath: PW_CHROME });
}

/**
 * Contrôle commun, exécuté dans la page : le panneau des quêtes est-il cohérent ? (Depuis l'Orée simplifiée, il commence
 * par « Toutes les quêtes » : plus de quête mise en avant.)
 * - sans filtre ni recherche, sur « À faire » : une ligne par quête à faire, autant que le compteur du statut ;
 * - une liste vide montre son état vide, une liste pleine le cache ; chaque ligne a un titre, et sa coche le nomme ;
 * - la coquille (#app) et le panneau replié ne défilent jamais tout seuls ;
 * - panneau caché (bouton « Quêtes » de la carte) : il doit être inert.
 * Renvoie la liste des anomalies (vide = tout va bien).
 */
const FIL_CHECK = () => {
  const errs = [];
  const $ = (id) => document.getElementById(id);
  if (!$('fil-skeleton').hidden || !$('load-error').hidden) return errs; // chargement ou échec de chargement : autre état
  const app = $('app'), ps = $('panel-scroll'), list = $('quest-list'), empty = $('list-empty');
  if (app.scrollTop || document.documentElement.scrollTop || document.body.scrollTop) errs.push(`la coquille a défilé (${app.scrollTop})`);
  const peek = app.dataset.panel === 'peek' && getComputedStyle(ps).overflowY !== 'auto'; // replié ET en disposition compacte (le panneau latéral défile)
  if (app.dataset.panel === 'cache' && !$('panel').inert) errs.push('panneau caché mais pas inert');
  if (peek && ps.scrollTop) errs.push(`le panneau replié a défilé (${ps.scrollTop})`);
  const rows = [...list.querySelectorAll(':scope > li')];
  const statut = (document.querySelector('input[name="statut"]:checked') || {}).value;
  const filtered = $('search').value !== '' || document.querySelector('.chip[aria-pressed="true"]');
  const aFaire = Number((document.querySelector('[data-count="todo"]') || {}).textContent);
  if (!filtered && statut === 'todo' && rows.length !== aFaire) errs.push(`liste : ${rows.length} lignes pour ${aFaire} quêtes à faire`);
  if (rows.length && list.hidden) errs.push('liste cachée alors qu’elle a des quêtes');
  if (!rows.length && empty.hidden) errs.push('liste vide sans son état vide');
  if (rows.length && !empty.hidden) errs.push('état vide affiché avec des quêtes');
  for (const li of rows) {
    const tx = (li.querySelector('.quest-title')?.textContent || '').trim();
    if (!tx) errs.push('ligne sans titre');
    const c = li.querySelector('button.quest-check');
    if (c && !(c.getAttribute('aria-label') || '').includes(tx)) errs.push(`coche qui ne nomme pas sa quête (${tx})`);
  }
  return errs;
};

/** Enveloppe les actions d'une page : après chacune, le contrôle FIL_CHECK doit passer (au plus 900 ms de tolérance). */
function guardPage(page) {
  page.invariants = [];
  page.invariantRuns = 0;
  const after = async (what) => {
    if (page.isClosed()) return;
    try {
      await page.waitForTimeout(120);
      let errs = [];
      for (let i = 0; i < 8; i++) {
        errs = await page.evaluate(FIL_CHECK);
        if (!errs.length) break;
        await page.waitForTimeout(100);
      }
      page.invariantRuns++;
      if (errs.length) page.invariants.push(`${what} : ${errs.join(' ; ')}`);
    } catch (e) { if (process.env.DEBUG_GUARD) console.log('guard', e.message.slice(0, 200)); }
  };
  const ACTIONS = ['click', 'dblclick', 'fill', 'selectOption', 'check', 'uncheck', 'press', 'type', 'dragTo'];
  const wrap = (obj, name, label) => {
    const orig = obj[name].bind(obj);
    obj[name] = async (...a) => { const r = await orig(...a); await after(`${label}.${name}(${String(a[0]).slice(0, 40)})`); return r; };
  };
  const guardLoc = (loc, label) => {
    for (const n of ACTIONS) if (typeof loc[n] === 'function') wrap(loc, n, label);
    for (const n of ['first', 'last', 'nth', 'locator', 'filter']) {
      if (typeof loc[n] !== 'function') continue;
      const o = loc[n].bind(loc);
      loc[n] = (...a) => guardLoc(o(...a), label);
    }
    return loc;
  };
  for (const n of ACTIONS) if (typeof page[n] === 'function') wrap(page, n, 'page');
  wrap(page.keyboard, 'press', 'clavier');
  wrap(page.keyboard, 'type', 'clavier');
  const loc = page.locator.bind(page);
  page.locator = (...a) => guardLoc(loc(...a), String(a[0]).slice(0, 40));
}

/** Contexte + page avec collecte des erreurs console. */
async function newPage(browser, [w, h], { ileNeuve = false, ...opts } = {}) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, ...opts });
  // l'île qui grandit (js/main.js, oree.ile.v1) : un appareil d'essai a déjà vu les bandes du Village et du Bourg, sauf
  // pour le scénario qui essaie leur reprise (ileNeuve)
  if (!ileNeuve) await context.addInitScript(() => { try { if (localStorage.getItem('oree.ile.v1') === null) localStorage.setItem('oree.ile.v1', '["village","bourg"]'); } catch { /* sans stockage */ } });
  const page = await context.newPage();
  page.errors = [];
  page.expected = [];
  guardPage(page);
  page.on('pageerror', (e) => page.errors.push('pageerror: ' + e.message));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const loc = m.location() || {};
    if (/ERR_INTERNET_DISCONNECTED/.test(m.text())) return; // coupure de réseau provoquée par le scénario (journal du navigateur, pas de l'app)
    if (/status of 409/.test(m.text())) return; // conflit 409 : réponse normale du protocole (game_conflict), le navigateur la journalise
    if (page.expected.some((re) => re.test(m.text()))) return; // erreur provoquée par le scénario (serveur en panne…)
    page.errors.push('console: ' + m.text() + ' ' + (loc.url || ''));
  });
  page.on('requestfailed', (r) => { if (!/INTERNET_DISCONNECTED|ABORTED/.test(r.failure().errorText)) page.errors.push('requestfailed: ' + r.url() + ' ' + r.failure().errorText); });
  return { context, page };
}

/** Compteur de résultats : check(nom, condition, détail). */
function reporter(name) {
  const results = [];
  const r = {
    results,
    check(label, ok, detail = '') {
      results.push({ label, ok: !!ok, detail });
      console.log(`  ${ok ? 'OK ' : 'ÉCHEC'}  ${label}${ok ? '' : detail ? ' : ' + detail : ''}`);
    },
    failed: () => results.filter((x) => !x.ok).length,
  };
  console.log(`\n=== ${name}`);
  return r;
}

async function waitFor(fn, ms = 8000, step = 100) {
  const t0 = Date.now();
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() - t0 > ms) return false;
    await new Promise((r) => setTimeout(r, step));
  }
}

/** Attend que l'app ait fini son premier rendu (liste rendue ; le panneau, lui, part caché depuis le lot G5). */
async function ready(page) {
  await page.waitForSelector('#fil-skeleton[hidden]', { timeout: 10000, state: 'attached' });
  await page.waitForTimeout(150);
}

/**
 * Ferme ce que l'accueil a pu ouvrir (écrans d'accueil, lettre, bilan), une feuille après l'autre ; les écrans d'accueil
 * se ferment par « Passer ». Renvoie la liste des feuilles fermées (ex. ['dlg-letter']).
 */
async function closeWelcome(page, ms = 2500) {
  const closed = [];
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const id = await page.evaluate(() => { const d = document.querySelector('#dlg-accueil[open], #dlg-letter[open], #dlg-review[open]'); return d ? d.id : null; });
    if (!id) { await page.waitForTimeout(150); continue; }
    await page.evaluate((x) => document.querySelector(`#${x} .sheet-foot [data-close]`).click(), id);
    closed.push(id);
    await page.waitForTimeout(500);
  }
  return closed;
}

/** Ouvre le panneau en compact (la liste n'est visible qu'ouverte) ; caché par « Quêtes », il revient d'abord. */
async function openPanel(page) {
  if (await page.evaluate(() => document.getElementById('app').dataset.panel === 'cache')) {
    await page.click('[data-ow="quetes"]');
    await page.waitForTimeout(450);
  }
  const open = await page.evaluate(() => document.getElementById('app').dataset.panel === 'open');
  const visible = await page.locator('.panel-toggle').isVisible();
  if (visible && !open) await page.click('.panel-toggle');
  await page.waitForTimeout(450);
}

/**
 * Ouvre les Réglages par leur bouton de la colonne de la carte (l'Orée simplifiée : ils ne sont plus dans le panneau). En
 * compact, le panneau ouvert couvre la colonne : il se replie d'abord (« Fermer » le cache).
 */
async function openSettings(page) {
  await page.waitForSelector('[data-ow="reglages"]', { timeout: 8000 });
  if (await page.evaluate(() => document.getElementById('app').dataset.panel === 'open') && await page.locator('.panel-toggle').isVisible()) {
    await page.click('.panel-toggle');
    await page.waitForTimeout(450);
  }
  await page.click('[data-ow="reglages"]');
  await page.waitForSelector('#dlg-settings[open]');
}

/** Le bilan du dimanche est déjà passé sur cet appareil aujourd'hui (scénarios « calmes »). */
const QUIET_REVIEW = (day) => { try { if (!localStorage.getItem('oree.recycle.v1')) localStorage.setItem('oree.recycle.v1', JSON.stringify({ shown: day })); } catch {} };

/**
 * Lance fn pour chacune des 3 largeurs, avec un serveur neuf à chaque fois.
 * Options : tasks ; game (objet ou fonction (core) → objet) ; ledger ; fresh: true = premier lancement réel
 * (aucun état posé : écrans d'accueil, lettre et bilan peuvent s'ouvrir). Par défaut, état « calme » (quietState).
 * quietReview (vrai sauf avec fresh) : le bilan du dimanche est noté comme déjà vu sur l'appareil.
 * sandbox : serveur en version d'essai (voir startServer).
 */
async function runScenario(name, fn, { tasks, game, ledger, meteo, fresh = false, quietReview = !fresh, sandbox = false } = {}) {
  const R = reporter(name);
  const b = await launch();
  const core = await import(require('node:url').pathToFileURL(path.join(REPO, 'app', 'core', 'index.js')).href);
  for (const size of sizes) {
    console.log(`-- ${size[0]}x${size[1]}`);
    const seed = typeof game === 'function' ? game(core) : game || (fresh ? null : quietState(core));
    const srv = await startServer({ tasks, game: seed, ledger: typeof ledger === 'function' ? ledger(core) : ledger, meteo: typeof meteo === 'function' ? meteo(core) : meteo, sandbox });
    const pages = [];
    const mk = async (opts, ctxOpts) => {
      const c = await newPage(b, size, ctxOpts);
      if (quietReview) await c.context.addInitScript(QUIET_REVIEW, core.gameDay(new Date()));
      pages.push(c.page);
      return c;
    };
    try {
      await fn({ R, srv, browser: b, size, tag: size[0], core, newPage: mk, shot: async (page, n) => { await page.waitForTimeout(500); return page.screenshot({ path: `${SHOTS}/${n}-${size[0]}.png` }); } });
    } catch (e) {
      R.check('exception : ' + e.message, false, e.stack);
    }
    for (const p of pages) R.check(`aucune erreur console (${size[0]})`, p.errors.length === 0, p.errors.join(' | '));
    for (const p of pages) R.check(`panneau cohérent après chaque action (${p.invariantRuns} contrôles, ${size[0]})`, p.invariants.length === 0, p.invariants.slice(0, 3).join(' | '));
    srv.stop();
  }
  await b.close();
  const f = R.failed();
  console.log(f ? `RESULTAT ${name} : ECHEC (${f} verifications)` : `RESULTAT ${name} : REUSSI (${R.results.length} verifications)`);
  process.exit(f ? 1 : 0);
}

/**
 * Journal des voix (script d'initialisation) : chaque texte écrit dans une région lue (#live, #live-world et leurs
 * doubles dans les feuilles) est noté dans window.__said : { voice: 'live' | 'live-world', sheet: feuille qui porte la région,
 * open: feuilles ouvertes à cet instant, text }.
 */
const VOICES = () => {
  window.__said = [];
  const note = () => {
    for (const r of document.querySelectorAll('#live, #live-world, dialog > [data-live]')) {
      const tx = r.textContent.trim();
      if (tx && r.__last !== tx) {
        // feuilles ouvertes au moment d'écrire (une feuille qui se ferme est encore modale : « (fermeture) »)
        const open = [...document.querySelectorAll('dialog[open]')].map((d) => d.id + (d.classList.contains('is-closing') ? ' (fermeture)' : ''));
        window.__said.push({ voice: r.id || r.dataset.live, sheet: r.closest('dialog')?.id || '', open, text: tx });
      }
      r.__last = tx;
    }
  };
  new MutationObserver(note).observe(document, { subtree: true, childList: true, characterData: true });
};
/** Annonces notées par VOICES depuis la dernière remise à zéro (reset : vide le journal après lecture). */
const said = (page, reset = false) => page.evaluate((r) => { const s = window.__said || []; if (r) window.__said = []; return s; }, reset);

/**
 * Dernière annonce d'une voix (#live ou #live-world, ou son double dans une feuille) : la feuille qui la porte et si un
 * lecteur d'écran la reçoit (arbre d'accessibilité de Chromium : ignored = inerte derrière une feuille, cachée…).
 */
async function voice(page, id = 'live') {
  const at = await page.evaluate((id) => {
    const el = [document.getElementById(id), ...document.querySelectorAll(`dialog > [data-live="${id}"]`)].find((e) => e.textContent.trim());
    if (!el) return null;
    const d = el.closest('dialog');
    return { text: el.textContent.trim(), sheet: d ? d.id : '', sel: d ? `#${d.id} > [data-live="${id}"]` : `#${id}` };
  }, id);
  if (!at) return { text: '', sheet: '', ignored: null, reasons: [] };
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send('Accessibility.enable');
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: at.sel });
    const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
    return { text: at.text, sheet: at.sheet, ignored: nodes[0].ignored, reasons: (nodes[0].ignoredReasons || []).map((r) => r.name) };
  } finally {
    await cdp.detach().catch(() => {});
  }
}

/** Valeur numérique affichée d'une ressource du HUD. */
const resValue = (page, name) => page.evaluate((n) => {
  const t = document.querySelector(`.res[data-res="${n}"] .res-value`).firstChild.nodeValue;
  return Number(t.replace(/\s/g, '').replace(',', '.'));
}, name);

/**
 * Un achat se confirme d'un deuxième toucher (js/ui/achat.js) : premier toucher qui arme le bouton, attente de plus que
 * CONFIRME_MIN_MS (450 ms), second toucher qui paie. cible : sélecteur, locator ou { x, y } (toucher par coordonnées, pour
 * un bouton verrouillé que locator.click() attendrait sans fin). { clavier: true } : Entrée deux fois, le focus mis sur le
 * bouton d'abord. Le bouton doit pouvoir payer : un bouton verrouillé ne s'arme pas.
 */
async function acheter(page, cible, { clavier = false, attente = 520 } = {}) {
  const loc = typeof cible === 'string' ? page.locator(cible).first() : cible;
  const toucher = async () => {
    if (clavier) await page.keyboard.press('Enter');
    else if (loc && typeof loc.click === 'function') await loc.click();
    else await page.mouse.click(cible.x, cible.y);
  };
  if (clavier && loc && typeof loc.focus === 'function') await loc.focus();
  await toucher();
  // un bouton sans prix (récolter) ne s'arme pas : un seul toucher, comme avant ; un bouton verrouillé non plus
  const arme = loc && typeof loc.evaluate === 'function'
    ? await loc.evaluate((b) => b.hasAttribute('data-confirmer'), null, { timeout: 1500 }).catch(() => false)
    : true;
  if (!arme) return false;
  await page.waitForTimeout(attente);
  await toucher();
  return true;
}

/** Rectangle d'un élément ou null. */
const rect = (page, sel) => page.evaluate((s) => {
  const e = document.querySelector(s);
  if (!e) return null;
  const r = e.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom };
}, sel);

module.exports = { FIL_CHECK, acheter, runScenario, resValue, rect, SIZES: sizes, SHOTS, REPO, startServer, launch, newPage, reporter, waitFor, ready, openPanel, openSettings, chromium, quietState, imprevusTires, closeWelcome, VOICES, said, voice };

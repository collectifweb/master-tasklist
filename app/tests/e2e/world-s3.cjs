// Monde v2 (app/world/demo.html, état fictif) aux trois largeurs : six quartiers ouverts avec leur niveau, plus rien de
// la v1 (cendre, brume, braseros, givre, germes, personnages autres que Fanal), front de givre en sommeil, quête qui
// compte sans monter de niveau, niveau acheté joué (quartier-monte), « Construire » sans pastille de permis,
// sélections typées (onSelect), cibles de 44 px, plaques « Champs · niv. 1 » entières à côté
// de la colonne des commandes (Construire, Quêtes, Vue, et la rangée « Vue » dépliée), « Quêtes » qui cache le panneau,
// focusEntity (quai hors grille, parcelle du départ), bouton « Passer l'animation » touchable panneau ouvert et jamais
// sur la colonne, mouvement réduit, aucune image demandée au repos, aucune erreur console.
//
//   python3 -m http.server 8791 --bind 127.0.0.1      (depuis la racine du dépôt)
//   PW_CORE=<chemin>/node_modules/playwright-core PW_CHROME=<chemin>/chrome node app/tests/e2e/world-s3.cjs
//
// Variables : PW_CORE, PW_CHROME, BASE (adresse du serveur), OUT (dossier des captures ; par défaut un dossier
// temporaire, jamais le dépôt). Sortie : rapport JSON, code 1 si une vérification échoue.
const os = require('os');
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PW_CORE || path.join(os.homedir(), '.npm/_npx/361ceb562f3b3235/node_modules/playwright-core'));

function latestChrome() {
  const base = path.join(os.homedir(), '.cache/ms-playwright');
  const dirs = fs.existsSync(base) ? fs.readdirSync(base).filter((d) => /^chromium-\d+$/.test(d)) : [];
  dirs.sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));
  return dirs.length ? path.join(base, dirs[0], 'chrome-linux64/chrome') : undefined;
}
const CHROME = process.env.PW_CHROME || latestChrome();
const BASE = process.env.BASE || 'http://127.0.0.1:8791';
const OUT = process.env.OUT || path.join(os.tmpdir(), 'oree-monde-v2');
fs.mkdirSync(OUT, { recursive: true });
const URL = `${BASE}/app/world/demo.html`;
const VIEWS = [[390, 844], [834, 1112], [1280, 900]];

const checks = [];
function check(name, ok, detail) { checks.push({ name, ok: !!ok, ...(detail === undefined ? {} : { detail }) }); }

// compte les requestAnimationFrame demandés par la page
const INIT = () => {
  window.__raf = 0;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (fn) => { window.__raf++; return raf(fn); };
};

async function open(nav, w, h, opts = {}) {
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, hasTouch: !!opts.touch, isMobile: !!opts.touch, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.addInitScript(INIT);
  await page.goto(URL);
  await page.waitForFunction(() => window.__world && document.querySelectorAll('.ow-plaque').length === 6);
  await page.waitForTimeout(400);
  return { page, errors, close: () => ctx.close() };
}
const idle = (page) => page.waitForFunction(() => !window.__world.playing, null, { timeout: 30000 });
const act = (page, name) => page.evaluate((n) => { window.__demo.actions[n](document.querySelector(`[data-demo="${n}"]`)); }, name);
async function run(page, name) { await act(page, name); await page.waitForTimeout(30); await idle(page); await page.waitForTimeout(120); }
async function focus(page, s) { await page.evaluate((x) => window.__world.focusSector(x), s); await page.waitForTimeout(700); }

/** Point touchable d'un objet : un point de sa zone de toucher que rien d'autre ne recouvre. */
function hitPoint(page, id) {
  return page.evaluate((id) => {
    const el = document.querySelector(`.ow-ent[data-id="${id}"]`);
    const hit = el && el.querySelector('.ow-hit');
    if (!hit) return null;
    const r = hit.getBoundingClientRect();
    for (const gy of [0.5, 0.6, 0.4, 0.7, 0.3, 0.8, 0.2, 0.9, 0.12]) {
      for (const gx of [0.5, 0.4, 0.6, 0.3, 0.7]) {
        const x = r.left + r.width * gx, y = r.top + r.height * gy;
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
        const at = document.elementFromPoint(x, y);
        if (at && at.closest('.ow-ent') === el) return [x, y];
      }
    }
    return null;
  }, id);
}

async function targets(page) {
  return page.evaluate(() => {
    const vw = innerWidth, vh = innerHeight;
    const visible = (r) => r.width > 0 && r.right > 0 && r.bottom > 0 && r.left < vw && r.top < vh;
    const items = [...document.querySelectorAll('.ow-plaque, .ow-zbtn, .ow-skip:not([hidden])')].map((n) => [n, n.getBoundingClientRect()]);
    if (document.querySelector('.ow').dataset.lod !== 'loin') for (const n of document.querySelectorAll('.ow-ent.is-btn .ow-hit')) items.push([n.closest('.ow-ent'), n.getBoundingClientRect()]);
    const small = [];
    let n = 0;
    for (const [el, r] of items) {
      if (!visible(r)) continue;
      n++;
      // 43,99 : une position au dixième de pixel peut donner 44 − 1/65 536 px (arrondi du moteur), pas une cible plus petite
      if (r.width < 43.99 || r.height < 43.99) small.push(`${el.dataset.id || el.dataset.sector || el.className} ${r.width.toFixed(0)}×${r.height.toFixed(0)}`);
    }
    return { n, small, lod: document.querySelector('.ow').dataset.lod };
  });
}

/** Plaques : entières dans le monde, jamais sous la colonne des commandes ni sous la rangée « Vue » dépliée, texte non coupé. */
async function plaques(page) {
  return page.evaluate(() => {
    const ow = document.querySelector('.ow').getBoundingClientRect();
    const boxes = [...document.querySelectorAll('.ow-zoom, .ow-zrow:not([hidden])')].map((e) => e.getBoundingClientRect());
    const bad = [];
    for (const b of document.querySelectorAll('.ow-plaque')) {
      const r = b.getBoundingClientRect();
      const name = `${b.dataset.sector} « ${b.innerText.replace(/\s+/g, ' ').trim()} »`;
      if (r.left < ow.left - 1 || r.right > ow.right + 1 || r.top < ow.top - 1) bad.push(`${name} hors du monde`);
      for (const z of boxes) if (r.right > z.left && r.left < z.right && r.bottom > z.top && r.top < z.bottom) bad.push(`${name} sous la colonne des commandes`);
      if (b.scrollWidth > b.clientWidth + 1) bad.push(`${name} texte coupé`);
    }
    return bad;
  });
}

/** Plaque d'un quartier : étiquette (espaces normalisées), niveau acheté et ligne « niv. n ». */
const plaque = (page, s) => page.evaluate((s) => { const b = document.querySelector(`.ow-plaque[data-sector="${s}"]`); return { label: b.getAttribute('aria-label').replace(/\s+/g, ' '), niveau: b.dataset.niveau, line: b.querySelector('.ow-plaque-val').textContent }; }, s);
const lastSel = (page) => page.evaluate(() => window.__selections.at(-1) || null);
async function tap(page, id) { const p = await hitPoint(page, id); if (p) { await page.mouse.click(p[0], p[1]); await page.waitForTimeout(150); } return p; }

(async () => {
  const nav = await chromium.launch({ executablePath: CHROME });
  const report = {};

  for (const [w, h] of VIEWS) {
    const tag = `${w}`;
    const { page, errors, close } = await open(nav, w, h);
    const r = {};
    await page.screenshot({ path: `${OUT}/${tag}-01-depart.png` });

    // ---- six quartiers ouverts, leur niveau sur la plaque ; plus rien de la v1 ; front de givre en sommeil
    r.start = await page.evaluate(() => ({
      plaques: [...document.querySelectorAll('.ow-plaque')].map((b) => `${b.dataset.sector}:${b.dataset.niveau}`),
      v1: document.querySelectorAll('.ow-veil, .ow-mist, .ow-pips, .ow-plaque-avis, .ow-ent.m-brasero, .ow-ent.m-givre, .ow-ent.m-culture, .ow-ent.m-chantier, .ow-ent.m-relais, .ow-ent.m-tunnel, .ow-ent.m-solene, .ow-ent.m-milo, .ow-germ').length,
      chars: [...document.querySelectorAll('.ow-ent[data-id]')].filter((e) => e.querySelector('.ow-char-bob')).map((e) => e.dataset.id),
      front: document.querySelector('.ow-front').hasAttribute('hidden'),
    }));
    check(`${tag} six plaques de quartier avec leur niveau`, r.start.plaques.join() === 'place:0,champs:1,atelier:0,mairie:0,ecole:0,garage:0', r.start.plaques);
    check(`${tag} plus aucun élément de la v1 sur l'île`, r.start.v1 === 0, r.start.v1);
    check(`${tag} Fanal seul personnage`, r.start.chars.join() === 'fanal', r.start.chars);
    check(`${tag} front de givre en sommeil (caché)`, r.start.front, r.start.front);
    r.champs = await plaque(page, 'champs');
    check(`${tag} plaque des Champs : « niv. 1 », lue « Champs : niveau 1. »`, r.champs.line === 'niv.\u00a01' && r.champs.label === 'Champs : niveau 1.', r.champs);
    r.badge = await page.evaluate(() => { const b = document.querySelector('[data-ow="build"]'); return { pastille: !!b.querySelector('.ow-badge'), label: b.getAttribute('aria-label') }; });
    check(`${tag} « Construire » sans pastille : son nom ne dit plus de chiffre (les permis sont dans la barre des ressources)`, !r.badge.pastille && r.badge.label === 'Construire', r.badge);

    // ---- sélections typées : plaque, repère, caisse, Fanal ; retoucher rappelle onSelect ; clearSelection()
    await page.click('.ow-plaque[data-sector="mairie"]');
    await page.waitForTimeout(800);
    r.selPlaque = await lastSel(page);
    check(`${tag} toucher une plaque → onSelect sector`, r.selPlaque && r.selPlaque.type === 'sector' && r.selPlaque.id === 'mairie' && r.selPlaque.sector === 'mairie', r.selPlaque);
    await tap(page, 'grenier-1');
    r.selMairie = await lastSel(page);
    check(`${tag} toucher l'emplacement du grenier → onSelect batiment du quartier`, r.selMairie && r.selMairie.type === 'batiment' && r.selMairie.id === 'grenier-1' && r.selMairie.sector === 'mairie', r.selMairie);
    r.tagMairie = await page.evaluate(() => document.querySelector('.ow-tag').textContent);
    check(`${tag} étiquette du bâtiment : son nom et son état`, /^Emplacement du grenier, /.test(r.tagMairie), r.tagMairie);
    await page.evaluate(() => window.__world.clearSelection());
    await focus(page, 'place');
    await tap(page, 'fanal');
    r.selFanal = await lastSel(page);
    check(`${tag} toucher Fanal → onSelect object fanal`, r.selFanal && r.selFanal.type === 'object' && r.selFanal.model === 'fanal' && r.selFanal.taskId === null, r.selFanal);
    const nSel = await page.evaluate(() => window.__selections.length);
    await tap(page, 'fanal');
    r.retap = await page.evaluate((n) => ({ calls: window.__selections.length - n, last: window.__selections.at(-1) || null }), nSel);
    check(`${tag} retoucher Fanal → onSelect à nouveau`, r.retap.calls === 1 && r.retap.last?.id === 'fanal', r.retap);
    await page.evaluate(() => window.__world.clearSelection());
    r.cleared = await page.evaluate(() => ({ tagHidden: document.querySelector('.ow-tag').hidden, sel: document.querySelectorAll('.ow-ent.is-sel').length }));
    check(`${tag} clearSelection() : plus d'étiquette ni d'objet sélectionné`, r.cleared.tagHidden && r.cleared.sel === 0, r.cleared);
    // une caisse touchable (les plaques peuvent en recouvrir certaines selon la largeur)
    const crates = await page.evaluate(() => [...document.querySelectorAll('.ow-ent.m-caisse.is-btn[data-id^="caisse-"]')].map((e) => ({ id: e.dataset.id, sector: e.closest('.ow-ents').dataset.sector })));
    if (crates.length) await focus(page, crates[0].sector);
    let crate = null;
    for (const c of crates) if (await hitPoint(page, c.id)) { crate = c; break; }
    const n0 = await page.evaluate(() => window.__selections.length);
    const pCrate = crate && await tap(page, crate.id);
    r.selCrate = await page.evaluate((n) => (window.__selections.length > n ? window.__selections.at(-1) : null), n0);
    check(`${tag} toucher une caisse d'échéance → onSelect object avec sa quête`, crate && r.selCrate && r.selCrate.type === 'object' && r.selCrate.id === crate.id && /^demo-/.test(r.selCrate.taskId || ''), { crate, point: pCrate, sel: r.selCrate });
    await page.evaluate(() => window.__world.clearSelection());

    // ---- une quête à la Mairie : le quartier ne monte pas tout seul ; puis le niveau de l'Atelier s'achète et se joue
    const a0 = await plaque(page, 'atelier');
    await run(page, 'q-mairie');
    r.mairie = await plaque(page, 'mairie');
    r.mairieEvents = await page.evaluate(() => (window.__lastEvents || []).map((e) => e.type));
    check(`${tag} quête à la Mairie : la plaque ne bouge pas (les niveaux s'achètent)`, r.mairie.niveau === '0' && r.mairie.label === 'Mairie : niveau 0.' && !r.mairieEvents.some((x) => /^quartier-/.test(x)), { plaque: r.mairie, ev: r.mairieEvents });
    await act(page, 'niveau');
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/${tag}-02-niveau.png` });
    await idle(page);
    r.atelier = await plaque(page, 'atelier');
    r.niveauEvents = await page.evaluate(() => (window.__lastEvents || []).map((e) => e.type));
    r.badgeApres = await page.evaluate(() => { const b = document.querySelector('[data-ow="build"]'); return b.querySelector('.ow-badge') ? 'pastille' : b.getAttribute('aria-label'); });
    check(`${tag} niveau acheté à l'Atelier : événement du cœur, plaque à jour, toujours aucune pastille sur « Construire »`, r.niveauEvents.includes('quartier-monte') && a0.niveau === '0' && r.atelier.niveau === '1' && r.atelier.line === 'niv.\u00a01' && r.atelier.label === 'Atelier : niveau 1.' && r.badgeApres === 'Construire', { a0, a1: r.atelier, ev: r.niveauEvents, badge: r.badgeApres });

    // ---- événements sans dessin et type inconnu : ignorés sans erreur
    await run(page, 'muets');

    // ---- plaques entières, jamais sous la colonne de zoom (vue par défaut et rapprochée)
    r.plaques = await plaques(page);
    check(`${tag} plaques entières (vue par défaut)`, !r.plaques.length, r.plaques);
    await focus(page, 'atelier');
    r.plaquesNear = await plaques(page);
    await page.screenshot({ path: `${OUT}/${tag}-03-atelier.png` });
    check(`${tag} plaques entières (vue rapprochée)`, !r.plaquesNear.length, r.plaquesNear);

    // ---- commandes de la carte : colonne Construire, Quêtes, Vue, Réglages ; « Vue » déplie la rangée du cadrage
    r.ctl = await page.evaluate(() => ({
      col: [...document.querySelectorAll('.ow-zoom > .ow-zbtn')].map((b) => b.dataset.ow),
      row: [...document.querySelectorAll('.ow-zrow > .ow-zbtn')].map((b) => b.dataset.zoom || b.dataset.ow),
    }));
    check(`${tag} colonne : Construire, Quêtes, Vue, Réglages ; rangée : Rapprocher, Éloigner, Toute l'île`, r.ctl.col.join() === 'build,quetes,vue,reglages' && r.ctl.row.join() === 'in,out,fit', r.ctl);
    await page.click('[data-ow="vue"]');
    await page.waitForTimeout(250);
    r.vue = await page.evaluate(() => {
      const c = document.querySelector('.ow-zoom').getBoundingClientRect(), w = document.querySelector('.ow-zrow').getBoundingClientRect();
      return { open: document.querySelector('[data-ow="vue"]').getAttribute('aria-expanded'), col: [c.left, c.top, c.right, c.bottom].map(Math.round), row: [w.left, w.top, w.right, w.bottom].map(Math.round) };
    });
    r.plaquesVue = await plaques(page);
    await page.screenshot({ path: `${OUT}/${tag}-03b-vue.png` });
    check(`${tag} « Vue » dépliée : aucune plaque sous la colonne ni sous la rangée`, r.vue.open === 'true' && r.vue.row[2] > 0 && !r.plaquesVue.length, { vue: r.vue, bad: r.plaquesVue });
    r.targetsVue = await targets(page);
    check(`${tag} « Vue » dépliée : cibles de 44 px`, r.targetsVue.small.length === 0, r.targetsVue);
    await page.click('[data-ow="vue"]');
    await page.click('[data-ow="quetes"]');
    await page.waitForTimeout(450);
    r.quetes = await page.evaluate(() => ({ panel: document.getElementById('app').dataset.panel, inert: document.getElementById('panel').inert, exp: document.querySelector('[data-ow="quetes"]').getAttribute('aria-expanded'), calls: window.__controls.slice() }));
    r.plaquesCache = await plaques(page);
    await page.click('[data-ow="quetes"]');
    await page.waitForTimeout(450);
    check(`${tag} « Quêtes » cache le panneau (inert, aria-expanded=false), plaques toujours entières`, r.quetes.panel === 'cache' && r.quetes.inert && r.quetes.exp === 'false' && r.quetes.calls.includes('quests') && !r.plaquesCache.length, { q: r.quetes, bad: r.plaquesCache });
    // focusEntity : un objet hors grille (le quai) et la parcelle du départ viennent dans la zone libre
    for (const eid of ['quai-1', 'parcelle-1']) {
      await page.evaluate((x) => window.__world.focusEntity(x), eid);
      await page.waitForTimeout(800);
      const v = await page.evaluate((x) => {
        const e = document.querySelector(`.ow-ent[data-id="${x}"]`).getBoundingClientRect(), ow = document.querySelector('.ow').getBoundingClientRect();
        const probe = (n) => [...document.querySelectorAll('.ow > .ow-probe')].find((p) => p.style.height.includes(n)).offsetHeight;
        let top = probe('--world-safe-top'), bottom = probe('--world-cover-bottom');
        if (top + bottom > ow.height * 0.55) { const k = ow.height * 0.55 / (top + bottom); top *= k; bottom *= k; }
        const cx = e.left + e.width / 2 - ow.left, cy = e.top + e.height / 2 - ow.top;
        const t = document.querySelector('.ow-tag');
        return { cx: Math.round(cx), cy: Math.round(cy), ok: cx > 0 && cx < ow.width && cy > top && cy < ow.height - bottom, tag: t.hidden ? '' : t.textContent };
      }, eid);
      check(`${tag} focusEntity('${eid}') : l'objet est dans la zone libre, nommé par l'étiquette`, v.ok && v.tag.length > 0, v);
    }
    await page.evaluate(() => window.__world.clearSelection());

    // ---- cibles de 44 px
    r.targets = await targets(page);
    check(`${tag} cibles d'au moins 44 px`, r.targets.small.length === 0 && r.targets.n > 0, r.targets);

    // ---- bouton « Passer l'animation » touchable pendant la veille, panneau ouvert
    await page.evaluate(() => { if (document.querySelector('#app').dataset.panel !== 'open') document.querySelector('[data-demo="panel"]').click(); });
    await page.waitForTimeout(500);
    await act(page, 'veille');
    await page.waitForTimeout(450);
    r.skip = await page.evaluate(() => {
      const b = document.querySelector('.ow-skip');
      const rr = b.getBoundingClientRect();
      const pts = [[rr.left + rr.width / 2, rr.top + rr.height / 2], [rr.left + 8, rr.top + rr.height / 2], [rr.right - 8, rr.top + rr.height / 2]];
      const c = document.querySelector('.ow-zoom').getBoundingClientRect();
      return { hidden: b.hidden, box: [rr.left, rr.top, rr.width, rr.height].map(Math.round), col: [c.left, c.top, c.right, c.bottom].map(Math.round), hits: pts.map(([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && b.contains(e); }) };
    });
    await page.screenshot({ path: `${OUT}/${tag}-04-veille-saut.png` });
    if (!r.skip.hidden) await page.mouse.click(r.skip.box[0] + r.skip.box[2] / 2, r.skip.box[1] + r.skip.box[3] / 2);
    const tSkip = Date.now();
    await idle(page);
    r.skipMs = Date.now() - tSkip;
    check(`${tag} « Passer l'animation » touchable, panneau ouvert`, !r.skip.hidden && r.skip.hits.every(Boolean) && r.skip.box[3] >= 44, r.skip);
    check(`${tag} « Passer l'animation » jamais sur la colonne des commandes`, !(r.skip.box[0] + r.skip.box[2] > r.skip.col[0] && r.skip.box[0] < r.skip.col[2] && r.skip.box[1] + r.skip.box[3] > r.skip.col[1] && r.skip.box[1] < r.skip.col[3]), r.skip);
    check(`${tag} le saut termine en moins de 400 ms`, r.skipMs < 400, r.skipMs);
    await page.evaluate(() => { document.querySelector('[data-demo="panel"]').click(); });

    // ---- au repos, en économie de batterie : aucune image demandée après 12 s, aucune animation en cours (l'île vivante,
    //      réglage par défaut, garde ses boucles CSS : vérifiée par ui-41)
    await page.evaluate(() => window.__world.setEconomie(true));
    await page.waitForTimeout(12000);
    r.idle = await page.evaluate(async () => {
      const r0 = window.__raf;
      await new Promise((res) => setTimeout(res, 2000));
      return { raf: window.__raf - r0, running: document.getAnimations().filter((a) => a.playState === 'running').length };
    });
    check(`${tag} au repos (économie de batterie) : 0 requestAnimationFrame et 0 animation après 12 s`, r.idle.raf === 0 && r.idle.running === 0, r.idle);
    r.errors = errors;
    check(`${tag} aucune erreur console`, !errors.length, errors);
    report[tag] = r;
    await close();
  }

  // ---- toucher réel à 390 : un toucher sur Fanal le sélectionne
  {
    const { page, errors, close } = await open(nav, 390, 844, { touch: true });
    await focus(page, 'place');
    const p = await hitPoint(page, 'fanal');
    if (p) await page.touchscreen.tap(p[0], p[1]);
    await page.waitForTimeout(200);
    const sel = await lastSel(page);
    check('390 doigt : toucher Fanal → onSelect object', sel && sel.type === 'object' && sel.id === 'fanal', sel);
    check('390 doigt : aucune erreur console', !errors.length, errors);
    await close();
  }

  // ---- téléphone couché (844×390) : la colonne monte jusque sous le bandeau ; « Passer l'animation » ne s'y pose jamais
  {
    const { page, errors, close } = await open(nav, 844, 390);
    await act(page, 'veille');
    await page.waitForTimeout(450);
    const m = await page.evaluate(() => {
      const s = document.querySelector('.ow-skip'), a = s.getBoundingClientRect(), c = document.querySelector('.ow-zoom').getBoundingClientRect();
      const hit = document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2);
      return { hidden: s.hidden, skip: [a.left, a.top, a.right, a.bottom].map(Math.round), col: [c.left, c.top, c.right, c.bottom].map(Math.round), vh: innerHeight, touch: !!hit && s.contains(hit) };
    });
    await page.screenshot({ path: `${OUT}/844x390-veille-saut.png` });
    check('844x390 : « Passer l\'animation » touchable, jamais sur la colonne ; colonne dans l\'écran', !m.hidden && m.touch && !(m.skip[2] > m.col[0] && m.skip[0] < m.col[2] && m.skip[3] > m.col[1] && m.skip[1] < m.col[3]) && m.col[3] <= m.vh, m);
    await idle(page);
    check('844x390 : aucune erreur console', !errors.length, errors);
    await close();
  }

  // ---- mouvement réduit : mêmes états, fondus courts, aucune animation longue
  {
    const { page, errors, close } = await open(nav, 390, 844, { reduced: true });
    const timed = async (name) => { const t = Date.now(); await act(page, name); await page.waitForTimeout(20); await idle(page); return Date.now() - t; };
    await page.evaluate(() => { window.__long = []; const orig = Element.prototype.animate; Element.prototype.animate = function (kf, o) { const d = typeof o === 'number' ? o : (o && o.duration) || 0; if (d > 160) window.__long.push(`${this.className?.baseVal ?? this.className} ${d}`); return orig.call(this, kf, o); }; });
    const ms = {};
    for (const n of ['q-champs', 'niveau', 'reflet', 'veille']) ms[n] = await timed(n);
    const longAnims = await page.evaluate(() => window.__long);
    const st = await page.evaluate(() => ({ atelier: document.querySelector('.ow-plaque[data-sector="atelier"]').dataset.niveau, mouvement: document.querySelector('.ow').dataset.mouvement }));
    await page.screenshot({ path: `${OUT}/390-05-reduit.png` });
    check('réduit : chaque moment se règle vite (≤ 700 ms)', Object.values(ms).every((v) => v <= 700), ms);
    check('réduit : aucune animation WAAPI de plus de 160 ms', longAnims.length === 0, longAnims.slice(0, 8));
    check('réduit : états finaux identiques (Atelier au niveau 1)', st.mouvement === 'reduit' && st.atelier === '1', st);
    check('réduit : aucune erreur console', !errors.length, errors);
    await close();
  }

  // ---- budget : éléments animés pendant le passage de niveau, à 390
  {
    const { page, errors, close } = await open(nav, 390, 844);
    const peak = await page.evaluate(async () => {
      let max = 0;
      window.__demo.actions.niveau();
      await new Promise((r) => setTimeout(r, 30));
      const t0 = performance.now();
      while (window.__world.playing) { max = Math.max(max, document.getAnimations().length); await new Promise((r) => setTimeout(r, 50)); }
      return { max, ms: Math.round(performance.now() - t0) };
    });
    check('passage de niveau : 100 animations au plus, moins de 6 s', peak.max <= 100 && peak.ms <= 6000, peak);
    check('niveau : aucune erreur console', !errors.length, errors);
    await close();
  }

  await nav.close();
  const failed = checks.filter((c) => !c.ok);
  console.log(JSON.stringify({ out: OUT, total: checks.length, failed: failed.length, checks }, null, 1));
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

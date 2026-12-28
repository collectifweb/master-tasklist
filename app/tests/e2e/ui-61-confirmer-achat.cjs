// 61. Un achat se confirme d'un deuxième toucher sur le même bouton (l'Orée simplifiée, envoi 3, js/ui/achat.js).
//   - catalogue « Construire », rangée du chalet : le premier toucher arme le bouton (data-confirmer, « Confirmer » et un prix
//     identique à celui de la rangée, nom lu « Confirmer : 15 Matériaux », consigne lue « Touche encore pour payer… »),
//     sans rien dépenser (ressources à l'écran, partie et registre du serveur inchangés) ; le second toucher bâtit une seule
//     fois ;
//   - double toucher rapide (second toucher à moins de 450 ms) : le bouton reste armé, rien n'est dépensé ; au bout de 6 s,
//     il revient comme avant, et un nouveau toucher arme de nouveau sans payer ; un toucher ailleurs le fait revenir ; Échap
//     le fait revenir sans fermer la feuille, un deuxième Échap la ferme ;
//   - un bouton plein (« Accueillir une famille » dans la fiche d'un chalet) et le petit bouton « Échanger »
//     de l'étal du marchand, armés : cible de 44 px au moins, « Confirmer · prix » visible en entier dans le bouton, aucun
//     débordement horizontal de la feuille ni de la page ; le second toucher paie une fois ;
//   - au clavier : Entrée arme (rien n'est dépensé), un second Entrée plus de 450 ms après paie une fois, et le focus
//     reste sur un élément sensé ;
//   - « Récolter » n'a pas de prix : pas de data-cout, un seul toucher suffit ;
//   - aucune erreur console. Captures de chaque état armé dans SHOTS.
// Données fictives seulement.
const L = require('./lib.cjs');

const sp = (s) => String(s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

// jeu de départ : état calme, premiers pas faits (leurs coups de pouce changeraient les comptes), de quoi payer, une
// parcelle mûre (semée il y a 30 jours)
function jeu(core) {
  const g = L.quietState(core);
  const auj = core.gameDay(new Date());
  g.premiersPas = Object.fromEntries(core.PAS_IDS.map((id) => [id, auj]));
  g.resources = { energy: 200, materials: 300, food: 30 };
  g.parcelles = [{ id: 'parcelle-1', semeLe: core.addDays(auj, -30) }];
  return g;
}
// village avec un quai, pour l'étal du marchand (comme le scénario 42)
function villageQuai(core) {
  const g = L.quietState(core);
  const auj = core.gameDay(new Date());
  g.premiersPas = Object.fromEntries(core.PAS_IDS.map((id) => [id, auj]));
  g.resources = { energy: 64, materials: 200, food: 20 };
  g.habitants = 3;
  g.batiments = [{ id: 'chalet-1', type: 'chalet' }, { id: 'chalet-2', type: 'chalet' }, { id: 'atelier-1', type: 'atelier' }, { id: 'serre-1', type: 'serre' }, { id: 'quai-1', type: 'quai' }];
  return g;
}

/** Le bouton armé : son état, ses mesures, et si son contenu tient entièrement dedans. */
const mesure = (page, selBtn, selFeuille) => page.evaluate(([b, d]) => {
  const btn = document.querySelector(b), dlg = document.querySelector(d);
  if (!btn) return null;
  const r = btn.getBoundingClientRect(), dr = dlg.getBoundingClientRect();
  const c = btn.querySelector(':scope > .achat-confirmer');
  const corps = dlg.querySelector('.sheet-body') || dlg;
  const dedans = (e) => { const x = e.getBoundingClientRect(); return x.left >= r.left - 1 && x.right <= r.right + 1 && x.top >= r.top - 1 && x.bottom <= r.bottom + 1; };
  return {
    armed: btn.hasAttribute('data-confirmer'), label: (btn.getAttribute('aria-label') || '').replace(/\u00a0/g, ' '), w: r.width, h: r.height,
    texte: c ? c.textContent.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim() : '',
    prix: c ? [...c.querySelectorAll('.achat-res b')].map((x) => x.textContent.trim()) : [],
    entier: !!c && c.scrollWidth <= c.clientWidth + 1 && [c, ...c.querySelectorAll('*')].every(dedans),
    dansFeuille: r.left >= dr.left - 1 && r.right <= dr.right + 1,
    feuilleDeborde: dlg.scrollWidth > dlg.clientWidth + 1 || corps.scrollWidth > corps.clientWidth + 1,
    pageDeborde: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    cout: btn.dataset.cout || null,
    detail: c ? { scroll: [c.scrollWidth, c.clientWidth], btn: [Math.round(r.left), Math.round(r.right)], contenu: [...c.children].map((e) => { const x = e.getBoundingClientRect(); return [e.className, Math.round(x.left), Math.round(x.right)]; }) } : null,
  };
}, [selBtn, selFeuille]);
/** Une photo de ce qui se dépense : partie du serveur, registre, ressources affichées. */
const photo = async (page, srv) => JSON.stringify({ g: srv.game(), l: srv.ledger().length, r: [await L.resValue(page, 'energie'), await L.resValue(page, 'materiaux'), await L.resValue(page, 'nourriture')] });
const ouvertes = (page) => page.evaluate(() => [...document.querySelectorAll('dialog[open]')].map((d) => d.id).join());
const centre = async (page, sel) => {
  const loc = page.locator(sel).first();
  await loc.scrollIntoViewIfNeeded();
  const b = await loc.boundingBox();
  return [b.x + b.width / 2, b.y + b.height / 2];
};

L.runScenario('61. un achat se confirme d’un deuxième toucher', async ({ R, srv, core, newPage, tag, shot }) => {
  const compact = tag < 1000;
  const ROW = (t) => `#dlg-construire .cat-row[data-type="${t}"] .cat-go`;
  const { page, context } = await newPage();
  await context.addInitScript(L.VOICES);
  await page.goto(srv.url);
  await L.ready(page);
  await L.closeWelcome(page);
  await page.waitForSelector('[data-ow="build"]', { timeout: 8000 });
  await page.waitForTimeout(600);
  const ouvrirCatalogue = async () => {
    if (compact && await page.evaluate(() => document.getElementById('app').dataset.panel === 'open')) await page.click('.panel-toggle');
    await page.waitForTimeout(450);
    await page.click('[data-ow="build"]');
    await page.waitForSelector('#dlg-construire[open]');
    await page.waitForTimeout(700);
  };
  const dits = async () => (await L.said(page)).map((x) => sp(x.text));

  // ───── 1. la rangée du chalet : un premier toucher arme, un second bâtit
  await ouvrirCatalogue();
  const rangee = await page.evaluate(() => { const li = document.querySelector('#dlg-construire .cat-row[data-type="chalet"]'); return { prix: [...li.querySelectorAll('.cat-prix .pastille')].map((p) => p.textContent.trim()), label: li.querySelector('.cat-go').getAttribute('aria-label'), cout: li.querySelector('.cat-go').dataset.cout }; });
  R.check('rangée du chalet : un prix en données (data-cout) et en pastille', !!rangee.cout && rangee.prix.join() === '15', JSON.stringify(rangee));
  const p0 = await photo(page, srv);
  await L.said(page, true);
  await page.click(ROW('chalet'));
  await page.waitForTimeout(250);
  let m = await mesure(page, ROW('chalet'), '#dlg-construire');
  R.check('premier toucher : le bouton est armé, « Confirmer » et le prix de la rangée (15)', m.armed && /^Confirmer/.test(m.texte) && m.prix.join() === rangee.prix.join(), JSON.stringify(m));
  R.check('le nom lu devient « Confirmer : 15 Matériaux »', m.label === 'Confirmer : 15 Matériaux', String(m.label));
  R.check('la consigne est lue : « Touche encore pour payer 15 Matériaux. »', (await dits()).includes('Touche encore pour payer 15 Matériaux.'), JSON.stringify(await dits()));
  await page.waitForTimeout(700);
  R.check('rien n’est dépensé ni envoyé (partie, registre, ressources à l’écran)', await photo(page, srv) === p0);
  R.check('le catalogue reste ouvert', await ouvertes(page) === 'dlg-construire', await ouvertes(page));
  await shot(page, '61-catalogue-arme');
  await page.click(ROW('chalet'));
  const bati = await L.waitFor(() => (srv.game().batiments || []).some((b) => b.id === 'chalet-1'), 5000);
  await page.waitForTimeout(1200);
  const g1 = srv.game();
  R.check('second toucher : le chalet est bâti une seule fois, 15 Matériaux payés', !!bati && g1.batiments.filter((b) => b.type === 'chalet').length === 1 && g1.resources.materials === 300 - 15, JSON.stringify([g1.batiments, g1.resources]));
  R.check('le catalogue se ferme après la construction', await L.waitFor(() => page.evaluate(() => !document.getElementById('dlg-construire').open), 2000));

  // ───── 2. double toucher rapide, retour après 6 s, toucher ailleurs, Échap
  await page.waitForTimeout(900);
  await ouvrirCatalogue();
  const avantLabel = sp(await page.getAttribute(ROW('parcelle'), 'aria-label'));
  const pc = await centre(page, ROW('parcelle'));
  const p1 = await photo(page, srv);
  await page.mouse.click(pc[0], pc[1]);
  await page.waitForTimeout(90);
  await page.mouse.click(pc[0], pc[1]);
  await page.waitForTimeout(700);
  m = await mesure(page, ROW('parcelle'), '#dlg-construire');
  R.check('double toucher rapide : le bouton est armé, rien n’est dépensé', m.armed && await photo(page, srv) === p1, JSON.stringify(m));
  const armeA = Date.now();
  await page.waitForTimeout(Math.max(0, 6300 - (Date.now() - armeA)));
  m = await mesure(page, ROW('parcelle'), '#dlg-construire');
  R.check('au bout de 6 s : le bouton revient comme avant (plus armé, nom d’avant, plus de « Confirmer »)', !m.armed && sp(m.label) === avantLabel && m.texte === '', JSON.stringify(m));
  await page.mouse.click(pc[0], pc[1]);
  await page.waitForTimeout(300);
  m = await mesure(page, ROW('parcelle'), '#dlg-construire');
  R.check('un nouveau toucher arme de nouveau, sans payer', m.armed && await photo(page, srv) === p1, JSON.stringify(m));
  await page.click('#construire-t');
  await page.waitForTimeout(250);
  m = await mesure(page, ROW('parcelle'), '#dlg-construire');
  R.check('un toucher ailleurs (le titre de la feuille) : le bouton revient, la feuille reste ouverte', !m.armed && await ouvertes(page) === 'dlg-construire' && await photo(page, srv) === p1, JSON.stringify(m));
  await page.mouse.click(pc[0], pc[1]);
  await page.waitForTimeout(300);
  R.check('armé de nouveau', (await mesure(page, ROW('parcelle'), '#dlg-construire')).armed);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(450);
  m = await mesure(page, ROW('parcelle'), '#dlg-construire');
  R.check('Échap : le bouton revient et la feuille reste ouverte', !m.armed && await ouvertes(page) === 'dlg-construire', JSON.stringify([m.armed, await ouvertes(page)]));
  await page.keyboard.press('Escape');
  R.check('un deuxième Échap ferme la feuille', await L.waitFor(() => page.evaluate(() => !document.getElementById('dlg-construire').open), 2000));
  R.check('rien n’a été dépensé pendant ces essais', await photo(page, srv) === p1);

  // ───── 3. au clavier : Entrée arme, Entrée paie une fois ; le focus reste sensé
  await page.waitForTimeout(900);
  await ouvrirCatalogue();
  await page.focus(ROW('parcelle'));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(520);
  m = await mesure(page, ROW('parcelle'), '#dlg-construire');
  R.check('clavier : le premier Entrée arme le bouton, rien n’est dépensé, le focus reste sur lui', m.armed && await photo(page, srv) === p1 && await page.evaluate((s) => document.activeElement === document.querySelector(s), ROW('parcelle')), JSON.stringify(m));
  await page.keyboard.press('Enter');
  const bati2 = await L.waitFor(() => (srv.game().batiments || []).some((b) => b.id === 'parcelle-2'), 5000);
  await page.waitForTimeout(1200);
  const g2 = srv.game();
  R.check('clavier : le second Entrée bâtit la parcelle, une seule fois', !!bati2 && g2.batiments.filter((b) => b.type === 'parcelle').length === 1 && g2.resources.materials < g1.resources.materials, JSON.stringify([g2.batiments, g1.resources, g2.resources]));
  const foc = await page.evaluate(() => { const a = document.activeElement; return { corps: a === document.body, visible: !!a && a.checkVisibility?.(), id: a?.dataset?.id || a?.dataset?.ow || a?.id || a?.tagName }; });
  R.check('clavier : le focus est sur un élément visible (la carte ou « Construire »), pas perdu', !foc.corps && foc.visible, JSON.stringify(foc));

  // ───── 4. un bouton plein : « Accueillir une famille » dans la fiche du chalet
  await page.waitForTimeout(900);
  await page.focus('.ow-ent[data-id="chalet-1"]');
  await page.keyboard.press('Enter');
  await L.waitFor(() => page.evaluate(() => document.getElementById('dlg-batiment').open && document.getElementById('dlg-batiment').dataset.batId === 'chalet-1'), 3000);
  await page.waitForTimeout(800);
  const GESTE = '#dlg-batiment .bat-foot [data-action="bat-geste"], #dlg-batiment [data-action="bat-geste"]';
  const lib = await page.evaluate((s) => document.querySelector(s)?.textContent.trim(), GESTE);
  R.check('fiche du chalet : « Accueillir une famille » possible', lib === 'Accueillir une famille', String(lib));
  const p2 = await photo(page, srv);
  await page.click(GESTE);
  await page.waitForTimeout(300);
  m = await mesure(page, GESTE, '#dlg-batiment');
  R.check('« Accueillir une famille » armé : « Confirmer · 18 Nourriture », nom lu à jour, rien de dépensé', m.armed && /^Confirmer/.test(m.texte) && m.prix.join() === '18' && m.label === 'Confirmer : 18 Nourriture' && await photo(page, srv) === p2, JSON.stringify(m));
  R.check('bouton plein armé : cible de 44 px, contenu entier, rien ne déborde (feuille, page)', m.h >= 43.99 && m.w >= 44 && m.entier && m.dansFeuille && !m.feuilleDeborde && !m.pageDeborde, JSON.stringify(m));
  await shot(page, '61-fiche-accueillir-arme');
  await page.waitForTimeout(300);
  await page.click(GESTE);
  const accueilli = await L.waitFor(() => srv.game().habitants === g2.habitants + 1, 5000);
  await page.waitForTimeout(1000);
  R.check('second toucher : une seule famille accueillie, 18 Nourriture payées', !!accueilli && srv.game().habitants === g2.habitants + 1 && srv.game().resources.food === g2.resources.food - 18, JSON.stringify([g2.resources, srv.game().resources]));
  await page.keyboard.press('Escape');
  await L.waitFor(() => page.evaluate(() => !document.getElementById('dlg-batiment').open), 2000);

  // ───── 5. « Récolter » : pas de prix, un seul toucher
  await page.waitForTimeout(900);
  await page.focus('.ow-ent[data-id="parcelle-1"]');
  await page.keyboard.press('Enter');
  await L.waitFor(() => page.evaluate(() => document.getElementById('dlg-batiment').open && document.getElementById('dlg-batiment').dataset.batId === 'parcelle-1'), 3000);
  await page.waitForTimeout(800);
  const rec = await page.evaluate((s) => { const b = document.querySelector(s); return b ? { geste: b.dataset.geste, cout: b.dataset.cout || null, off: b.getAttribute('aria-disabled') === 'true' } : null; }, GESTE);
  R.check('parcelle mûre : « Récolter » est ouvert et n’a pas de prix (pas de data-cout)', rec && rec.geste === 'recolter' && !rec.off && rec.cout === null, JSON.stringify(rec));
  await page.click(GESTE);
  const recoltee = await L.waitFor(() => !(srv.game().parcelles || []).some((p) => p.id === 'parcelle-1'), 5000);
  R.check('un seul toucher récolte (la parcelle est libérée), sans passer par « Confirmer »', !!recoltee);
  await page.keyboard.press('Escape');
  await L.waitFor(() => page.evaluate(() => !document.getElementById('dlg-batiment').open), 2000);

  // ───── 6. l'étal du marchand : le petit bouton « Échanger »
  const srv2 = await L.startServer({ game: villageQuai(core), ledger: L.imprevusTires(core) });
  try {
    const { page: pe, context: ce } = await newPage();
    await ce.addInitScript(L.VOICES);
    await pe.goto(srv2.url);
    await L.ready(pe);
    await L.closeWelcome(pe, 1500);
    await pe.waitForSelector('.ow-ent[data-id="quai-1"]', { timeout: 8000 });
    await pe.waitForTimeout(800);
    await pe.focus('.ow-ent[data-id="quai-1"]');
    await pe.keyboard.press('Enter');
    const etal = await L.waitFor(() => pe.evaluate(() => { const d = document.getElementById('dlg-batiment'); return d.open && !!d.querySelector('.etal-barre .etal-go') ? true : null; }), 4000);
    R.check('l’étal du quai s’ouvre, « Échanger » au pied', !!etal);
    await pe.waitForTimeout(800);
    const GO = '#dlg-batiment .etal-go';
    const e0 = JSON.stringify([srv2.game(), srv2.ledger().length]);
    await pe.click(GO);
    await pe.waitForTimeout(300);
    m = await mesure(pe, GO, '#dlg-batiment');
    R.check('« Échanger » armé : « Confirmer · 30 »…, nom lu « Confirmer : 30 Énergie », rien d’échangé', m.armed && /^Confirmer/.test(m.texte) && /^Confirmer : 30 Énergie/.test(m.label) && JSON.stringify([srv2.game(), srv2.ledger().length]) === e0, JSON.stringify(m));
    R.check('petit bouton armé : cible de 44 px, contenu entier, rien ne déborde (feuille, page)', m.h >= 43.99 && m.w >= 44 && m.entier && m.dansFeuille && !m.feuilleDeborde && !m.pageDeborde, JSON.stringify(m));
    await shot(pe, '61-etal-arme');
    // choisir une autre offre redessine la barre : le bouton redemande
    const autre = await pe.evaluate(() => { const t = [...document.querySelectorAll('#dlg-batiment .etal-offre:not([data-etat="verrou"]) input')].find((i) => !i.checked); return t ? t.closest('.etal-offre').dataset.offre : null; });
    if (autre) {
      await pe.click(`#dlg-batiment .etal-offre[data-offre="${autre}"]`);
      await pe.waitForTimeout(500);
      m = await mesure(pe, GO, '#dlg-batiment');
      R.check('une autre offre choisie : le bouton redessiné redemande (plus armé)', !m.armed, JSON.stringify(m));
      await pe.click(`#dlg-batiment .etal-offre[data-offre="energie-materiaux"]`);
      await pe.waitForTimeout(500);
    }
    const g0 = srv2.game();
    await pe.click(GO);
    await pe.waitForTimeout(520);
    await pe.click(GO);
    const pris = await L.waitFor(() => (srv2.game().visite?.prises || []).length === 1, 5000);
    await pe.waitForTimeout(1200);
    const gx = srv2.game();
    R.check('second toucher : un seul échange (30 Énergie contre 15 Matériaux)', !!pris && gx.visite.prises.join() === 'energie-materiaux' && Math.round((g0.resources.energy - gx.resources.energy) * 10) / 10 === 30 && Math.round((gx.resources.materials - g0.resources.materials) * 10) / 10 === 15, JSON.stringify([g0.resources, gx.resources, gx.visite]));
  } finally {
    srv2.stop();
  }
}, { game: jeu, ledger: (core) => L.imprevusTires(core) });

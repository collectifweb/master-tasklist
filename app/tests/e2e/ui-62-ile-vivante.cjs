// 62. L'île plus vivante (n° 24 et 27 de Bugsmash, idée d'Alex du 28 décembre 2026) : Fanal fait sa ronde et réagit quand
//     on le touche, les poules du poulailler picorent (world/habitants.js promenadeFanal, world/scene.js, world/world.js
//     sautille, world/models.js poule, js/main.js toucherFanal, js/content.js tirageHasard).
//   - la ronde : le conteneur de Fanal (.ow-char-pas) porte une animation qui tourne ; menée à sa place, au carrefour puis
//     sur la route du fond, sa lanterne s'y retrouve (plus haut à l'écran qu'à sa place), son halo la suit à 4 px près,
//     même quand seule la ronde a été déplacée (recalage du halo), et sa profondeur est celle de l'endroit, un peu devant
//     (sa zone de toucher passe devant celle de la lanterne de la Place) ; son bouton, lui, reste à sa place, et son nom
//     lu ne change pas ;
//   - à sa place, le centre de son corps se touche (c'est lui, pas la lanterne voisine, qui est sous le doigt) ;
//   - pendant la marche (au milieu du trajet vers le carrefour), le halo reste sur la lanterne ;
//   - toucher Fanal : aucune fiche ne s'ouvre, rien n'est sélectionné (ni objet en surbrillance ni étiquette) ; il sautille
//     (une animation de script sur son corps, qui s'ajoute au flottement, et une sur sa lanterne ; à 260 ms, son dessin
//     est monté d'au moins 5 px à l'écran) et son halo s'éclaire et saute avec lui ; sa bulle dit un des mots de fanal.touche, lu
//     « Fanal : … » ; la partie et le registre du serveur ne changent pas ; retouché en plein saut, le saut continue
//     (il ne repart pas du sol) et le mot ne change pas ; 5 s plus tard, un autre mot ; au clavier (Entrée), encore un
//     autre ;
//   - la plaque de la Place ouvre toujours sa fiche ;
//   - les trois poules du poulailler (au Hameau) sont animées avec l'île ;
//   - en mouvement réduit : ni ronde ni saut, Fanal et son halo à sa place, les poules arrêtées ; le toucher allume
//     franchement sa lanterne (halo à 0,8 au moins le jour, verre et cœur éclairés, aucun déplacement) et dit quand même un
//     mot ;
//   - la nuit (fin de visite, décision d'Alex du 28 décembre 2026) : toucher Fanal la garde (il sautille, sa lanterne
//     reste allumée, il dit un mot, aucune fiche) ; un toucher ailleurs sur la carte la termine, comme avant ; en
//     mouvement réduit aussi, la nuit reste et sa lanterne s'allume ;
//   - aucune erreur console. Captures dans SHOTS. Données fictives seulement.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const L = require('./lib.cjs');

const sp = (s) => String(s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

// un Hameau calme : trois habitants, deux chalets, l'atelier et le poulailler sur la bande gagnée ; premiers pas faits
function hameau(core) {
  const g = L.quietState(core);
  const auj = core.gameDay(new Date());
  g.premiersPas = Object.fromEntries(core.PAS_IDS.map((id) => [id, auj]));
  g.habitants = 3;
  g.batiments = ['chalet-1', 'chalet-2', 'atelier-1', 'poulailler-1'].map((id) => ({ id, type: id.replace(/-\d+$/, '') }));
  return g;
}

/** Fanal à l'écran : centre de sa lanterne, de son halo et de son bouton, profondeur, nom lu, animations. */
const etat = (page) => page.evaluate(() => {
  const b = document.querySelector('.ow-ent[data-id="fanal"]');
  const c = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const pas = b.querySelector('.ow-char-pas');
  const marche = pas.getAnimations()[0] || null;
  const halo = document.querySelector('.ow-halo.h-fanal');
  return {
    lanterne: c(b.querySelector('.ow-fanal-core')), halo: c(halo), bouton: c(b),
    z: Number(b.style.zIndex), nom: b.getAttribute('aria-label'),
    marche: marche ? { etat: marche.playState, t: marche.currentTime } : null,
    haloAnime: halo.getAnimations().some((a) => a.animationName),
    saut: b.querySelector('.ow-char-bob').getAnimations().filter((a) => !a.animationName).length,
    sautT: b.querySelector('.ow-char-bob').getAnimations().find((a) => !a.animationName)?.currentTime ?? null,
    tete: b.querySelector('.ow-fanal-tete').getAnimations().length,
    eclat: halo.getAnimations().filter((a) => !a.animationName && !a.transitionProperty && a.effect.getKeyframes().some((k) => 'opacity' in k)).length,
    haloSaute: halo.getAnimations().filter((a) => !a.animationName && !a.transitionProperty && a.effect.getKeyframes().some((k) => 'transform' in k)).length,
    verre: b.querySelector('.ow-fanal-verre').getAnimations().length,
    coeur: b.querySelector('.ow-fanal-core').getAnimations().length,
    haloOpacite: Number(getComputedStyle(halo).opacity),
    nuit: document.querySelector('.ow').dataset.veille === '1',
  };
});
/** Mène la ronde (l'animation du conteneur seule) à t ms, puis laisse le monde recaler halo et profondeur. */
const mener = async (page, ms) => {
  await page.evaluate((t) => { const a = document.querySelector('.ow-ent[data-id="fanal"] .ow-char-pas').getAnimations()[0]; a.currentTime = t; }, ms);
  await page.waitForTimeout(400);
};
const bulle = (page) => page.evaluate(() => { const s = document.getElementById('speech'); return s && !s.hidden ? s.querySelector('.speech-text')?.textContent || '' : ''; });
const ouvertes = (page) => page.evaluate(() => [...document.querySelectorAll('dialog[open]')].map((d) => d.id).join());
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Le centre du corps de Fanal, s'il est bien sous le doigt (et pas un voisin posé devant), sinon null. */
const corps = (page) => page.evaluate(() => {
  const b = document.querySelector('.ow-ent[data-id="fanal"]');
  const r = b.querySelector('.ow-sprite').getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height * 0.6;
  return document.elementFromPoint(x, y)?.closest('.ow-ent') === b ? [x, y] : null;
});
const toucher = async (page) => { const p = await corps(page); if (p) await page.mouse.click(p[0], p[1]); return p; };
const hier = () => new Date(Date.now() - 86400000).toISOString().slice(0, 10);
/** La nuit : une seule quête ouverte (les autres retirées de la liste), faite ; la fin de visite fermée, le moment fini. */
async function nuit(srv, page, id) {
  srv.writeTasks([...srv.readTasks().filter((x) => x.status !== 'todo'),
    { id, task: 'Ranger le garage', domain: 'Maison', difficulty: 3, length: 2, priority: 5, status: 'todo', created: hier() }]);
  await page.goto(srv.url);
  await L.ready(page);
  await L.closeWelcome(page);
  await page.waitForSelector('.ow-ent[data-id="fanal"] .ow-char-pas');
  await L.openPanel(page);
  await page.locator(`#quest-list > li[data-task-id="${id}"] [data-action="complete"]`).click();
  await L.waitFor(() => page.evaluate(() => document.getElementById('dlg-veille').open), 8000);
  await page.waitForTimeout(600);
  await page.click('#dlg-veille footer [data-close]');
  const ok = await L.waitFor(() => page.evaluate(() => document.querySelector('.ow').dataset.veille === '1'), 8000);
  await L.waitFor(() => page.evaluate(() => !('joue' in document.querySelector('.ow').dataset)), 10000);
  if (await page.evaluate(() => document.getElementById('app').dataset.panel === 'open') && await page.locator('.panel-toggle').isVisible()) await page.click('.panel-toggle');
  await page.waitForTimeout(600);
  return ok;
}
/** Un point de la carte où il n'y a rien à toucher (ni objet, ni plaque, ni bulle, ni commande). */
const vide = (page) => page.evaluate(() => {
  for (let y = innerHeight - 30; y > innerHeight / 2; y -= 20) {
    for (let x = 30; x < innerWidth - 30; x += 20) {
      const el = document.elementFromPoint(x, y);
      if (el?.closest('.ow-scroller') && !el.closest('.ow-ent, .ow-plaque, .ow-bulle, .ow-bord, .ow-coin, [data-ow], [data-zoom], button, a')) return [x, y];
    }
  }
  return null;
});

L.runScenario('62. l’île plus vivante : la ronde de Fanal, son mot au toucher, les poules', async ({ R, srv, core, newPage, tag, shot }) => {
  const H = await import(pathToFileURL(path.join(L.REPO, 'app', 'world', 'habitants.js')).href);
  const LAY = await import(pathToFileURL(path.join(L.REPO, 'app', 'world', 'layout.js')).href);
  const rep = require(path.join(L.REPO, 'app', 'content', 'fr-CA', 'repliques.json'));
  const MOTS = rep.situations['fanal.touche'].variantes.map((v) => sp(v.texte));
  const { duree, images } = H.promenadeFanal();
  // milieu de chaque pause : à sa place (la première), au carrefour, sur la route du fond
  const pause = ([u, v]) => { const la = images.filter((im) => im.u === u && im.v === v); return ((la[0].t + la[1].t) / 2) * duree * 1000; };
  const [CARREFOUR, FOND] = LAY.FANAL_RONDE;
  const zDe = ([u, v]) => 100 + Math.round((u + v + 1.05) * 10) + 10; // FANAL_DEVANT, world/world.js

  const { page, context } = await newPage();
  await context.addInitScript(L.VOICES);
  await page.goto(srv.url);
  await L.ready(page);
  await L.closeWelcome(page);
  await page.waitForSelector('.ow-ent[data-id="fanal"] .ow-char-pas');
  await L.waitFor(() => page.evaluate(() => document.querySelector('.ow')?.dataset.ambient === 'on'), 4000).catch(() => null);

  // ───── la ronde
  const e0 = await etat(page);
  R.check('la ronde de Fanal tourne avec l’île', e0.marche?.etat === 'running' && e0.haloAnime, JSON.stringify(e0.marche));
  R.check('son nom lu ne change pas', e0.nom === 'Fanal, vieux robot de déneigement, sur la Place du village.', e0.nom);
  await mener(page, 2000);
  const chez = await etat(page);
  await mener(page, pause(CARREFOUR));
  const auCarrefour = await etat(page);
  await shot(page, '62-fanal-carrefour');
  await mener(page, pause(FOND));
  const auFond = await etat(page);
  await shot(page, '62-fanal-fond');
  R.check('à sa place : le halo sur la lanterne, la profondeur de sa place', dist(chez.halo, chez.lanterne) <= 4 && chez.z === zDe(LAY.FANAL_HOME), JSON.stringify({ halo: chez.halo, lanterne: chez.lanterne, z: chez.z }));
  R.check('au carrefour : la lanterne a monté à l’écran, le halo l’a suivie, la profondeur aussi',
    auCarrefour.lanterne[1] < chez.lanterne[1] - 8 && dist(auCarrefour.halo, auCarrefour.lanterne) <= 4 && auCarrefour.z === zDe(CARREFOUR), JSON.stringify({ chez: chez.lanterne, la: auCarrefour.lanterne, halo: auCarrefour.halo, z: auCarrefour.z }));
  R.check('sur la route du fond : plus haut encore, le halo et la profondeur suivent',
    auFond.lanterne[1] < auCarrefour.lanterne[1] - 4 && dist(auFond.halo, auFond.lanterne) <= 4 && auFond.z === zDe(FOND), JSON.stringify({ la: auFond.lanterne, halo: auFond.halo, z: auFond.z }));
  R.check('son bouton reste à sa place', dist(chez.bouton, auCarrefour.bouton) < 1 && dist(chez.bouton, auFond.bouton) < 1, JSON.stringify([chez.bouton, auFond.bouton]));
  // en marche : au milieu du trajet de sa place au carrefour (les deux images qui l'encadrent)
  const iDep = images.findIndex((im, i) => i > 0 && im.u === LAY.FANAL_HOME[0] && im.v === LAY.FANAL_HOME[1]);
  await mener(page, ((images[iDep].t + images[iDep + 2].t) / 2) * duree * 1000 - 400);
  const enMarche = await etat(page);
  R.check('en marche : le halo reste sur la lanterne', dist(enMarche.halo, enMarche.lanterne) <= 4 && dist(enMarche.lanterne, chez.lanterne) > 4 && dist(enMarche.lanterne, auCarrefour.lanterne) > 4, JSON.stringify({ halo: enMarche.halo, lanterne: enMarche.lanterne }));

  // ───── le toucher (à sa place, la ronde menée au milieu de la pause)
  await mener(page, 3000);
  const avant = JSON.stringify({ g: srv.game(), l: srv.ledger().length });
  await page.evaluate(() => { window.__said = []; });
  const haut0 = await page.evaluate(() => document.querySelector('.ow-ent[data-id="fanal"] .ow-sprite').getBoundingClientRect().top);
  const p1 = await toucher(page);
  R.check('à sa place, le centre de son corps se touche (pas la lanterne voisine)', !!p1);
  const saute = await etat(page);
  R.check('toucher Fanal : il sautille, sa lanterne se balance, son halo s’éclaire', saute.saut === 1 && saute.tete === 1 && saute.eclat === 1 && saute.haloSaute === 1, JSON.stringify({ saut: saute.saut, tete: saute.tete, eclat: saute.eclat, haloSaute: saute.haloSaute }));
  // le haut du saut (260 ms), arrêté le temps de le mesurer, puis rendu à son cours
  const haut = await page.evaluate(() => {
    const bob = document.querySelector('.ow-ent[data-id="fanal"] .ow-char-bob');
    const a = bob.getAnimations().find((x) => !x.animationName);
    const t = a.currentTime;
    a.pause(); a.currentTime = 260;
    const top = bob.querySelector('.ow-sprite').getBoundingClientRect().top;
    a.currentTime = t; a.play();
    return top;
  });
  R.check('le saut se voit : à 260 ms, Fanal est monté d’au moins 5 px', haut0 - haut >= 5, JSON.stringify({ avant: haut0, haut }));
  await page.waitForTimeout(600);
  const mot1 = sp(await bulle(page));
  const t1 = await page.evaluate(() => ({ sel: document.querySelectorAll('.ow-ent.is-sel').length, tag: document.querySelector('.ow-tag')?.hidden }));
  R.check('aucune fiche ne s’ouvre, rien n’est sélectionné', (await ouvertes(page)) === '' && t1.sel === 0 && t1.tag !== false, JSON.stringify({ ouvertes: await ouvertes(page), ...t1 }));
  R.check('sa bulle dit un des mots de « fanal.touche »', MOTS.includes(mot1), mot1);
  const dits1 = (await L.said(page)).map((x) => sp(x.text));
  R.check('le mot est lu « Fanal : … »', dits1.some((t) => t.includes(`Fanal : ${mot1}`)), JSON.stringify(dits1));
  await shot(page, '62-fanal-mot');
  // retouché en plein saut : le saut en cours continue (pas de retour au sol), le mot ne change pas
  await mener(page, 3000);
  await toucher(page);
  await page.waitForTimeout(150);
  const vol1 = await etat(page);
  await toucher(page);
  const vol2 = await etat(page);
  await page.waitForTimeout(300);
  R.check('retouché en plein saut : le saut continue, le mot ne change pas', vol1.saut === 1 && vol2.saut === 1 && vol2.sautT >= vol1.sautT && sp(await bulle(page)) === mot1, JSON.stringify({ t1: vol1.sautT, t2: vol2.sautT, mot: await bulle(page) }));
  await page.waitForTimeout(5000);
  await mener(page, 3000);
  await toucher(page);
  await page.waitForTimeout(400);
  const mot2 = sp(await bulle(page));
  R.check('5 s plus tard : un autre mot', MOTS.includes(mot2) && mot2 !== mot1, JSON.stringify([mot1, mot2]));
  await page.waitForTimeout(5200);
  await page.evaluate(() => document.querySelector('.ow-ent[data-id="fanal"]').focus());
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  const mot3 = sp(await bulle(page));
  R.check('au clavier, Entrée sur Fanal : encore un autre mot, aucune fiche', MOTS.includes(mot3) && ![mot1, mot2].includes(mot3) && (await ouvertes(page)) === '', JSON.stringify([mot3, await ouvertes(page)]));
  R.check('la partie et le registre du serveur n’ont pas changé', JSON.stringify({ g: srv.game(), l: srv.ledger().length }) === avant);

  // ───── la plaque de la Place ouvre toujours sa fiche
  await page.click('.ow-plaque[data-sector="place"]');
  await L.waitFor(async () => (await ouvertes(page)) === 'dlg-quartier', 3000).catch(() => null);
  R.check('la plaque de la Place ouvre sa fiche', (await ouvertes(page)) === 'dlg-quartier', await ouvertes(page));
  await page.keyboard.press('Escape');
  await L.waitFor(async () => (await ouvertes(page)) === '', 3000).catch(() => null);

  // ───── les poules
  const poules = await page.evaluate(() => [...document.querySelectorAll('.ow-ent[data-id="poulailler-1"] .ow-poule')].map((g) => g.getAnimations()[0]?.playState || null));
  R.check('les trois poules du poulailler sont animées avec l’île', poules.length === 3 && poules.every((s) => s === 'running'), JSON.stringify(poules));
  const boite = await page.evaluate(() => { const r = document.querySelector('.ow-ent[data-id="poulailler-1"]').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
  if (boite[2] > 0 && boite[0] >= 0 && boite[1] >= 0 && boite[0] + boite[2] <= page.viewportSize().width && boite[1] + boite[3] <= page.viewportSize().height) {
    await page.screenshot({ path: `${L.SHOTS}/62-poules-${tag}.png`, clip: { x: boite[0] - 20, y: boite[1] - 20, width: boite[2] + 40, height: boite[3] + 40 } });
  }

  // ───── mouvement réduit
  const { page: pr } = await newPage({}, { reducedMotion: 'reduce' });
  await pr.goto(srv.url);
  await L.ready(pr);
  await L.closeWelcome(pr);
  await pr.waitForSelector('.ow-ent[data-id="fanal"] .ow-char-pas');
  await pr.waitForTimeout(800);
  const r0 = await etat(pr);
  R.check('mouvement réduit : pas de ronde, Fanal et son halo à sa place', r0.marche === null && !r0.haloAnime && dist(r0.halo, r0.lanterne) <= 1, JSON.stringify({ marche: r0.marche, halo: r0.halo, lanterne: r0.lanterne }));
  await toucher(pr);
  const r1 = await etat(pr);
  await pr.waitForTimeout(400);
  const r2 = await etat(pr);
  const motR = sp(await bulle(pr));
  R.check('mouvement réduit : le toucher ne fait pas sautiller, sa lanterne s’allume franchement, il dit quand même un mot',
    r1.saut === 0 && r1.tete === 0 && r1.eclat === 1 && r1.haloSaute === 0 && r1.verre === 1 && r1.coeur === 1 && r2.haloOpacite >= 0.8 && MOTS.includes(motR) && (await ouvertes(pr)) === '',
    JSON.stringify({ saut: r1.saut, eclat: r1.eclat, verre: r1.verre, coeur: r1.coeur, halo: r2.haloOpacite, mot: motR }));
  const poulesR = await pr.evaluate(() => [...document.querySelectorAll('.ow-ent[data-id="poulailler-1"] .ow-poule')].map((g) => g.getAnimations()[0]?.playState || null));
  R.check('mouvement réduit : les poules ne bougent pas', poulesR.length === 3 && poulesR.every((s) => s !== 'running'), JSON.stringify(poulesR));

  // ───── la nuit : toucher Fanal la garde, un toucher ailleurs la termine
  const { page: pn } = await newPage();
  R.check('la nuit tombe à la fin de la visite', await nuit(srv, pn, 'nuit-1'));
  await mener(pn, 3000);
  const pN = await toucher(pn);
  const n1 = await etat(pn);
  await pn.waitForTimeout(500);
  const motN = sp(await bulle(pn));
  R.check('la nuit, toucher Fanal la garde : il sautille, sa lanterne reste allumée, il dit un mot, aucune fiche',
    !!pN && n1.nuit && n1.saut === 1 && n1.haloOpacite >= 0.95 && MOTS.includes(motN) && (await ouvertes(pn)) === '',
    JSON.stringify({ touche: !!pN, nuit: n1.nuit, saut: n1.saut, halo: n1.haloOpacite, mot: motN, ouvertes: await ouvertes(pn) }));
  await shot(pn, '62-fanal-nuit');
  await pn.waitForTimeout(800);
  const ailleurs = await vide(pn);
  if (ailleurs) await pn.mouse.click(ailleurs[0], ailleurs[1]);
  await pn.waitForTimeout(300);
  R.check('la nuit, un toucher ailleurs sur la carte la termine, comme avant', !!ailleurs && !(await etat(pn)).nuit, JSON.stringify(ailleurs));
  const { page: pq } = await newPage({}, { reducedMotion: 'reduce' });
  R.check('mouvement réduit : la nuit tombe à la fin de la visite', await nuit(srv, pq, 'nuit-2'));
  const pQ = await toucher(pq);
  const q1 = await etat(pq);
  await pq.waitForTimeout(400);
  const motQ = sp(await bulle(pq));
  R.check('mouvement réduit, la nuit : toucher Fanal la garde, sa lanterne s’allume, il dit un mot',
    !!pQ && q1.nuit && q1.saut === 0 && q1.verre === 1 && q1.coeur === 1 && MOTS.includes(motQ),
    JSON.stringify({ touche: !!pQ, nuit: q1.nuit, saut: q1.saut, verre: q1.verre, coeur: q1.coeur, mot: motQ }));
}, { game: hameau, ledger: (core) => L.imprevusTires(core) });

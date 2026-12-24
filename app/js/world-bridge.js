// Pont vers le monde (app/world/world.js). S'il manque ou échoue, l'illustration statique de la coquille reste en place.
// Le monde ne connaît ni le magasin ni l'écran : tout passe par les options ci-dessous.
//
//   const w = await initWorld({ container, slot, content, announce, onImpact, onSelect, threadFrom, compteur, now,
//                               reducedMotion, economie, controls, panelId });
//   economie : économie de batterie au départ (l'île ne s'anime qu'après un geste) ; w.setEconomie(bool) la change
//   onSelect({ type: 'sector' | 'object' | 'landmark' | 'batiment' | 'bulle', id, sector?, taskId?, bulle? }) : sector est
//   le quartier touché ; bulle : ce qu'attend la bulle touchée (lot L), 'recolte' | 'famille' | 'commande'.
//   compteur(res) : l'élément de la barre du haut où arrive une ressource (vol de la récolte d'une bulle).
//   controls = { build, quests, plan } : boutons « Construire », « Quêtes » et « Carte en liste » de la carte ;
//   panelId : l'élément que « Quêtes » montre ou cache (aria-controls).
//   w.render(game, tasks, ledger); w.play(events, { from }); w.refletEvents(game, tasks, tasksBefore, now); w.clearSelection()
//   w.thumb(id) → dessin SVG d'un bâtiment pour sa fiche ; w.thumbType(type) → dessin d'un type debout (catalogue)
//   w.thumbOuvrage(id, variants) → dessins de plusieurs états d'un ouvrage des Grands travaux, dans un même cadre (sa fiche)
//   w.thumbDecor(decor, coin?) → dessin d'un décor (lot K, onglet « Décors ») ; w.poser({ titre, onChoix, onAnnuler }) : le
//   mode de pose, des repères sur les coins libres de l'île ; w.finPose() le quitte sans rien appeler
//   w.batiments(game, ledger) → emplacements de l'île dans l'ordre du cœur ; w.focusEntity(id) cadre l'un d'eux
//   w.setQuestsShown(bool) → état du bouton « Quêtes »
//   w.retenir(ids) avant le premier rendu : ces bandes gagnées ne se dessinent pas encore ; w.revoir() les montre par leur
//   moment (l'île qui grandit, une fois par appareil)
//   w.plan(conteneur, { onFocusSector, onQuartier, onBatiment }) → { render, focus, destroy }
export async function initWorld({ container, slot, content, announce, onImpact, onSelect, threadFrom, compteur, now, reducedMotion, economie, controls, panelId }) {
  let mod, view;
  try {
    [mod, view] = await Promise.all([import('../world/world.js'), import('../world/view.js')]);
  } catch (e) {
    console.warn('monde absent\u00a0:', e && e.message);
    return null; // pas de monde : l'illustration statique reste
  }
  try {
    const texts = content.ui;
    const anchors = content.ancres;
    const world = mod.createWorld(container, { texts, anchors, announce, onImpact, onSelect, threadFrom, compteur, now, economie, controls, panelId });
    world.setReducedMotion(reducedMotion());
    container.hidden = false;
    slot.dataset.world = 'live';
    const safe = (fn, fallback) => (...args) => {
      try { return fn.apply(world, args); } catch (e) { console.warn('monde\u00a0:', e); return fallback; }
    };
    const reflets = (game, tasks) => {
      try { return view.deriveView(game, tasks, { now: now(), anchors }).reflets; } catch { return new Set(); }
    };
    return {
      render: safe(world.render),
      play: safe(world.play, Promise.resolve()),
      setReducedMotion: safe(world.setReducedMotion),
      setEconomie: safe(world.setEconomie),
      focusSector: safe(world.focusSector),
      focusEntity: safe(world.focusEntity),
      setQuestsShown: safe(world.setQuestsShown),
      retenir: safe(world.retenir),
      revoir: safe(world.revoir, null),
      clearSelection: safe(world.clearSelection),
      thumb: safe(world.thumb, ''),
      thumbType: safe(world.thumbType, ''),
      thumbOuvrage: safe(world.thumbOuvrage, []),
      thumbDecor: safe(world.thumbDecor, ''),
      poser: safe(world.poser),
      finPose: safe(world.finPose),
      batiments(game, ledger) {
        try { return view.batimentsView(game, ledger, now()); } catch (e) { console.warn('monde\u00a0:', e); return []; }
      },
      skip: safe(world.skip),
      on: safe(world.on, () => {}),
      get playing() { return world.playing; },
      /** Objets de la carte qui se mettent à reluire à cause de la quête qui vient d'être faite (événements « reflet »). */
      refletEvents(game, tasksAfter, tasksBefore) {
        const before = reflets(game, tasksBefore);
        return [...reflets(game, tasksAfter)].filter((id) => !before.has(id)).map((objectId) => ({ type: 'reflet', objectId }));
      },
      plan(host, { onFocusSector, onQuartier, onBatiment } = {}) {
        const p = mod.createWorldPlan(host, { texts, anchors, now, onFocusSector, onQuartier, onBatiment });
        return { render: safe(p.render), focus: safe(p.focus), destroy: safe(p.destroy) };
      },
      destroy: safe(world.destroy),
    };
  } catch (e) {
    console.warn('monde indisponible\u00a0:', e);
    container.hidden = true;
    delete slot.dataset.world;
    return null;
  }
}

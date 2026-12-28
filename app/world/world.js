// L'île de l'Orée, en DOM et SVG, sans dépendance.
//
//   const world = createWorld(conteneur, { texts, anchors, announce, onImpact, onSelect, threadFrom, now });
//   world.render(game, tasks, ledger); // met à jour ce qui a changé (différence par identifiant) ; ledger : cultures
//   world.play(events);          // joue les événements du cœur, dans l'ordre ; sautables
//   world.setReducedMotion(true | false | null);  // null : suivre le système et <html data-motion>
//   world.setEconomie(true | false); // économie de batterie (options.economie au départ) : l'île ne vit que 9 s après un geste
//   world.focusSector('champs'); // cadre un quartier
//   world.focusEntity('chalet-2'); // cadre un objet (bâtiment, emplacement, repère), quai compris, et le nomme
//   world.clearSelection();      // retire la sélection (feuille de l'objet fermée)
//   world.setQuestsShown(false); // le panneau des quêtes est caché (bouton « Quêtes » : aria-expanded)
//   world.thumbType('serre');    // dessin d'un bâtiment debout (catalogue « Construire »)
//   world.thumbDecor('banc', 'mairie-2'); // dessin d'un décor (lot K), avec la graine de son coin s'il est posé
//   world.poser({ titre, onChoix, onAnnuler }); // mode de pose d'un décor (lot K) : des repères sur les coins libres
//   world.destroy();
//
// Commandes de la carte (colonne en bas à droite) : « Construire », « Quêtes », « Vue », puis « Réglages » tout en bas.
// « Vue » déplie vers la gauche Rapprocher, Éloigner et Toute l'île. options.controls = { build, quests, settings } : ce que
// l'hôte fait de « Construire », « Quêtes » et « Réglages » ; options.panelId : l'élément que « Quêtes » montre ou cache.
// La carte se parcourt au clavier : un seul arrêt de tabulation parmi les plaques et les objets, flèches spatiales.
// La colonne se pose au-dessus de --world-ctl-bottom (le vrai haut du panneau, posé par l'hôte).
//
// Appeler render(game, tasks) PUIS play(events) dans la même tâche (ou play d'abord) : le nouvel état
// est retenu pendant que les animations le dévoilent, puis appliqué en entier à la fin.
// Ici, « secteur » désigne la zone de carte d'un quartier (identifiants de core/domains.js : champs, atelier…).
//
// onSelect(info) — un toucher (ou Entrée) sur la carte. Formes de `info` :
//   { type: 'sector', id, sector }                           plaque de quartier (id = sector)
//   { type: 'landmark', id, sector, model }                  repère fixe (lanterne, établi, clôture, convoi…)
//   { type: 'batiment', id, sector, model, batiment }        bâtiment ou emplacement (chalet-1, parcelle-2…) ; batiment = son type
//   { type: 'ouvrage', id, sector, model }                   ouvrage des Grands travaux (lot O : le phare), à tous ses états
//   { type: 'chantier', id, sector, model }                  piquets d'un bâtiment du Bourg à venir (id : marche, ecole…)
//   { type: 'object', id, sector, model, taskId }            caisse d'échéance (taskId) ou Fanal (taskId null)
//   { type: 'bulle', id, sector, batiment, bulle, direct }   bulle au-dessus d'un bâtiment (lot L) : bulle = 'recolte' |
//                                                            'famille' | 'commande', ou 'escale' sur le phare (id 'phare',
//                                                            lot Y : on peut accueillir les plaisanciers) ; direct : la récolte tient entière
//
// options.compteur(res) : l'élément de la barre du haut où arrive une ressource ('nourriture'), visé par le vol d'une
// récolte faite sur sa bulle (événement cueillette, ajouté par l'hôte) ; sans lui, le chiffre change sans vol.
//
// Événements que play() sait jouer (un type inconnu est ignoré) : reward, quartier-monte, reflet, veille, etape, rang (la
// forêt recule quand le rang gagne une bande de terrain, lot F), cueillette ({ id } : la récolte d'une bulle s'envole vers
// son compteur, lot L), travaux-etape-payee et travaux-etape-finie (une étape du phare monte ou se finit, lot O),
// phare-allume et escale-accueillie (le phare s'allume pour la semaine ; les plaisanciers accueillis repartent, lot Y).
import { P, f } from './iso.js';
import { ensurePalette, BASE } from './palette.js';
import {
  SECTOR_ORDER, SECTOR_CENTER, plaqueAnchor, LANDMARKS, CRATE_SPOTS, avisEdge, FANAL_HOME, sectorAt, emplacement,
  IMPREVU_SPOTS, FETE_SPOTS, decorFor, ouvrage, COINS_ILE,
} from './layout.js';
import { deriveView } from './view.js';
import { terrainSVG, BOUNDS, terrainBox, boundsFor, ileDe, frontSVG, edgeNormal, D } from './terrain.js';
import { Scene } from './scene.js';
import { artFor, QUAI_MARCHAND_H, QUAI_BATEAU_W, PHARE_ESCALE } from './models.js';
import { createTicker, createBus } from './ticker.js';
import { promeneurs, trajet, promenadeFanal } from './habitants.js';
import { Camera, NEAR_SCALE } from './camera.js';
import { Fx } from './fx.js';
import { makeTexts, batimentNom, batimentEtat, fmt, coinNom } from './texts.js';
import { playEvents, cloneView, MOMENTS } from './moments.js';


const SVGNS = 'http://www.w3.org/2000/svg';
const LIGHT = { lanterne: 'lantern', etabli: 'lamp', chalet: 'window', grenier: 'window', tour: 'lantern', cabane: 'window' };
const HORIZON_Y = -128; // ligne d'horizon (px monde), derrière les arbres du fond de l'île d'origine
// celle de l'île avec ces bandes gagnées : au Bourg, elle recule avec le fond de l'île agrandie
const horizonDe = (bandes) => HORIZON_Y + P(ileDe(bandes).c, ileDe(bandes).r)[1];
const HAB_MS = 250; // l'île vivante : profondeur des habitants recopiée quatre fois par seconde (scene.habDepths)
const AMBIENT_MS = 9000; // en économie de batterie, l'île respire quelques secondes après chaque activité, puis s'immobilise
const FRONT_FAR = 1.8; // recul du front de givre à l'annonce d'une tempête (cases), jusqu'au rivage le jour même
let uid = 0;

/** Pictos de quartier : les mêmes tracés que design/icons.svg (grille de 24, trait arrondi, currentColor). */
export const SECTOR_GLYPH = {
  place: 'M4 10.4c3.4-.6 6.4-2.6 8-6.2 1.6 3.6 4.6 5.6 8 6.2zM12 4.2V2.6M6 10.4v7.4M12 10.4v7.4M18 10.4v7.4M4 17.8h16M5 20.2h14',
  champs: 'M12 20V12M12 12c-3.4 0-5.6-2.2-5.6-5.6 3.4 0 5.6 2.2 5.6 5.6zm0 0c0-3.4 2.2-5.6 5.6-5.6 0 3.4-2.2 5.6-5.6 5.6zM4 20h16',
  atelier: 'M5.5 4.5h9.8l2.9 3.4H5.5zM10.6 7.9v12.6M8.4 20.5h4.4',
  mairie: 'M3.5 20.2h17M4.8 18h14.4M4.6 10 12 6.2l7.4 3.8zM7.2 10v8M10.4 10v8M13.6 10v8M16.8 10v8M12 6.2V2.6l3.6 1.3L12 5.2',
  ecole: 'M3.5 20.2h17M3.8 12.6 12 7.4l8.2 5.2M5.4 11.6v8.6M18.6 11.6v8.6M10.2 20.2v-4.6h3.6v4.6M9.6 4.6 12 2.8l2.4 1.8M10.2 4.6v3.6M13.8 4.6v3.6',
  garage: 'M3 20.2h18M3 10.4 12 5.2l9 5.2M4.8 9.4v10.8M19.2 9.4v10.8M7.4 20.2v-7.6h9.2v7.6M7.4 15.2h9.2M7.4 17.7h9.2',
};

/** Pictos des commandes de la carte (même grille et même trait que les pictos de quartier). */
const CTL_GLYPH = {
  construire: 'M3 10.5 10 4.5l7 6M5 9.2V20h7M15 9.2V12M17.5 14v7M14 17.5h7', // une maison et un plus : ajouter un bâtiment (choix d'Alex, 27 décembre 2026 ; l'échafaudage reste au geste « Bâtir »)
  quetes: 'M11 6.5h9M11 12h9M11 17.5h9M3.8 6.4l1.6 1.6 2.8-3M3.8 12l1.6 1.6 2.8-3M7.9 17.5a1.9 1.9 0 1 1-3.8 0 1.9 1.9 0 0 1 3.8 0',
  vue: 'M2.5 12s3.5-6.2 9.5-6.2 9.5 6.2 9.5 6.2-3.5 6.2-9.5 6.2S2.5 12 2.5 12zM14.8 12a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 0 1 5.6 0',
  reglages: 'M4 7h9M17 7h3M4 17h3M11 17h9M17 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0', // le même que design/icons.svg
  in: 'M12 5v14M5 12h14',
  out: 'M5 12h14',
  fit: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
};

/**
 * Pictos des bulles (lot L) : la récolte (panier de la Nourriture), la famille (Habitants), la commande (barque du quai),
 * les plaisanciers au phare (voilier, lot Y), le repas de la semaine (le bol sur sa table, lot W), les mêmes tracés que
 * design/icons.svg ; chevrons des flèches au bord.
 */
const BULLE_GLYPH = {
  recolte: '<path d="M3.5 11.5h17l-2.1 8.3H5.6z" fill="currentColor" opacity=".22" stroke="none"/><path d="M3.5 11.5h17l-2.1 8.3H5.6zM9.4 14.3v2.9M14.6 14.3v2.9M7.8 11.5a4.2 4.2 0 0 1 8.4 0M12 7.3c0-1.3.6-2.5 1.7-3.2"/><path d="M12.6 6c.6-1.4 2-2.1 3.6-1.9-.5 1.5-1.9 2.2-3.6 1.9z" fill="currentColor" stroke-width="1.2"/>',
  famille: '<path d="M3.4 19.8c.4-3.7 2.7-5.9 5.6-5.9s5.2 2.2 5.6 5.9z" fill="currentColor" opacity=".22" stroke="none"/><circle cx="9" cy="8.2" r="3.1"/><circle cx="16.4" cy="8.9" r="2.5"/><path d="M3.4 19.8c.4-3.7 2.7-5.9 5.6-5.9s5.2 2.2 5.6 5.9zM16.4 14c2.4.3 3.9 2.5 4.2 5.8h-3.4"/>',
  commande: '<path d="M2.8 14.6h18.4l-2.4 4.3H5.6z" fill="currentColor" opacity=".22" stroke="none"/><path d="M2.8 14.6h18.4l-2.4 4.3H5.6zM5.2 14.6V9.4M12 14.6V9.4M4 9.4h9.2M18 14.6V4.2l3 1.6-3 1.6"/>',
  escale: '<path d="M3.6 16.4h16.8l-2.5 3.6H6.1z" fill="currentColor" opacity=".22" stroke="none"/><path d="M3.6 16.4h16.8l-2.5 3.6H6.1zM12.4 16.4V3.6M12.4 4.4l6.2 9.4h-6.2M10.8 6.8l-5 7h5"/>',
  repas: '<path d="M7.4 8.6h9.2a4.6 3.5 0 0 1-9.2 0z" fill="currentColor" opacity=".22" stroke="none"/><path d="M7.4 8.6h9.2a4.6 3.5 0 0 1-9.2 0zM10.2 6.2c-.8-.8-.8-1.8 0-2.6M13.8 6.2c-.8-.8-.8-1.8 0-2.6M3 14.2h18M5.6 14.2v6M18.4 14.2v6"/>',
  monte: '<path d="m6 14.5 6-6 6 6" stroke-width="2.6"/>',
  gauche: '<path d="m14.5 6-6 6 6 6" stroke-width="2.4"/>',
  droite: '<path d="m9.5 6 6 6-6 6" stroke-width="2.4"/>',
  haut: '<path d="m6 14.5 6-6 6 6" stroke-width="2.4"/>',
  bas: '<path d="m6 9.5 6 6 6-6" stroke-width="2.4"/>',
};
const bulleGlyph = (k, size = 24) => `<svg class="ow-glyph" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false">${BULLE_GLYPH[k] || ''}</svg>`;
const BULLE_W = 48, BULLE_H = 56; // rond de 48 px et sa queue : la pointe touche le haut du bâtiment
const COIN_W = 44; // repère d'un coin libre, mode de pose (lot K)
const COIN_GLYPH = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>';
const COTES = ['gauche', 'droite', 'haut', 'bas'];

function glyph(id, cls = '') {
  return `<svg class="ow-glyph ${cls}" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="${SECTOR_GLYPH[id] || ''}"/></svg>`;
}

function el(tag, cls, attrs = {}) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}

// ----------------------------------------------------------------------------- entités voulues
export function entitiesFor(v, tasks = []) {
  const list = [];
  for (const L of LANDMARKS) {
    const e = { ...L, landmark: true, interactive: true, light: LIGHT[L.model] ?? null, allume: false };
    if (e.light) e.allume = !!v.veille; // lanternes, fenêtres et lampe s'allument quand tout est enregistré
    if (v.reflets?.has?.(L.id)) e.reluit = true;
    list.push(e);
  }
  // bâtiments du joueur, un par emplacement : debout, ou chalet vide, atelier abîmé, vieux quai, piquets d'un chantier
  for (const b of v.batiments || []) {
    const slot = emplacement(b.type, Number(b.id.slice(b.type.length + 1)) - 1, v.bandes);
    const lac = slot.lac ? D / 32 : 0; // au niveau de l'eau : décalé d'autant que le socle est épais
    const e = {
      id: b.id, sector: slot.sector || sectorAt(Math.floor(slot.r), Math.floor(slot.c)),
      r: slot.r + lac, c: slot.c + lac, h: slot.h, w: slot.w, interactive: true, batiment: b, light: null, allume: false,
    };
    // un chalet du départ attend en ruine d'être rebâti ; ceux de la terre gagnée (étape 2a) sont des piquets
    if (b.type === 'chalet' && (b.bati || !slot.bande)) Object.assign(e, { model: 'chalet', variant: !b.bati ? 'vide' : b.occupants ? 'habite' : '' });
    else if (b.type === 'atelier') Object.assign(e, { model: 'atelier', variant: b.bati ? '' : 'abime' });
    // le marchand amarré : son chaland est dessiné avec le quai, dont l'emprise s'allonge vers le large pour le toucher ;
    // le visiteur à commande (lot C) : son bateau dans le prolongement du chaland, l'emprise s'élargit d'autant
    else if (b.type === 'quai') {
      const variant = !b.bati ? 'vieux' : b.visiteur ? ['marchand', b.commande?.id, b.commande?.livree ? 'livree' : ''].filter(Boolean).join('+') : '';
      Object.assign(e, { model: 'quai', variant }, b.visiteur ? { h: QUAI_MARCHAND_H } : {}, b.bati && b.commande ? { w: QUAI_BATEAU_W } : {});
    }
    else if (!b.bati) Object.assign(e, { model: 'piquets', variant: `${slot.w}x${slot.h}` });
    else Object.assign(e, { model: b.type, variant: b.etat === 'bati' ? '' : b.etat });
    if (b.bati && LIGHT[e.model] && (b.type !== 'chalet' || b.occupants)) { e.light = LIGHT[e.model]; e.allume = !!v.veille; }
    if (b.degat) e.degat = b.degat.type; // éolienne en panne, parcelle visitée par l'ours ou gelée : dessin et marque braise
    if (v.reflets?.has?.(b.id)) e.reluit = true;
    list.push(e);
  }
  // Grands travaux (lot O) : le vieux phare éteint dès le départ, puis ses étapes ; l'échafaudage pendant qu'on bâtit.
  // Touché, il ouvre sa fiche. Sa lanterne s'allume le temps du moment de la fin (allume, posé par moments.js), puis la
  // semaine où on l'allume (lot Y), avec son faisceau ; le voilier des plaisanciers qui attend est dans son emprise,
  // comme le bateau d'un visiteur au quai (PHARE_ESCALE).
  for (const [id, t] of Object.entries(v.travaux || {})) {
    const slot = ouvrage(id, v.bandes);
    if (!slot) continue;
    const lac = slot.lac ? D / 32 : 0;
    const escale = !!t.escale && id === 'phare';
    list.push({ id, model: id, variant: `${t.finies}${t.enCours ? '+chantier' : ''}${escale ? '+escale' : ''}`, sector: slot.sector, r: slot.r + lac, c: slot.c + lac, h: escale ? PHARE_ESCALE.h : slot.h, w: escale ? PHARE_ESCALE.w : slot.w, interactive: true, ouvrage: id, light: t.allume ? 'phare' : null, allume: !!t.allume });
  }
  // la lisière recule avec les bandes gagnées (lot F) ; un décor posé remplace le bosquet de son coin (lot K)
  const pris = (v.decors?.poses || []).map(({ coin }) => COINS_ILE[coin]).filter(Boolean).map(({ r, c }) => [r, c]);
  // les piquets des chantiers à venir du Bourg se touchent, comme ceux d'un emplacement à bâtir : ils ouvrent leur fiche
  for (const d of decorFor(v.bandes || [], pris)) list.push(d.chantier ? { ...d, interactive: true } : d);
  // décors posés par le joueur (lot K) : sans toucher, comme les arbres (un décor devant un bâtiment prendrait le bas de sa
  // zone de toucher) ; on les déplace et on les range depuis l'onglet « Décors » du catalogue. La lanterne s'allume avec
  // les autres quand tout est enregistré. Graine tirée du coin : un érable garde sa forme.
  for (const { coin, decor } of v.decors?.poses || []) {
    const s = COINS_ILE[coin];
    if (!s) continue;
    const allume = decor === 'lanterne' && !!v.veille;
    list.push({ id: `decor-${coin}`, model: decor, sector: sectorAt(s.r, s.c), r: s.r, c: s.c, h: 1, w: 1, seed: graineCoin(coin), decor: { coin, id: decor }, light: decor === 'lanterne' ? 'lantern' : null, allume });
  }
  // imprévus heureux du jour : orignal, caisse de poissons, pile de bois (décor, rien à toucher ; l'aurore est dans le ciel)
  for (const id of v.imprevus || []) {
    const s = IMPREVU_SPOTS[id];
    if (s) list.push({ id: `imprevu-${id}`, sector: sectorAt(Math.floor(s.r), Math.floor(s.c)), ...s });
  }
  // fêtes (lot N) : la tablée du repas de la semaine, la table de tire du printemps (décor, rien à toucher)
  for (const id of v.fetes || []) {
    const s = FETE_SPOTS[id];
    if (s) list.push({ id: `fete-${id}`, sector: sectorAt(Math.floor(s.r), Math.floor(s.c)), ...s });
  }
  v.crates.forEach((cr, i) => {
    const [u, vv] = CRATE_SPOTS[i];
    const task = tasks.find((t) => t && t.id === cr.taskId);
    list.push({ id: cr.id, model: 'caisse', sector: sectorAt(Math.floor(vv), Math.floor(u)), r: vv - 0.5, c: u - 0.5, seed: i + 2, interactive: true, crate: cr, title: task ? String(task.task ?? '') : '', reluit: v.reflets?.has?.(`caisse:${i}`) || false });
  });
  // Fanal sur la Place ; sa ronde est une animation, allumée avec l'ambiance, comme le trajet des habitants. bias : il passe
  // devant ce qui est presque à sa profondeur, pour que sa zone de toucher l'emporte (à sa place, celle de la lanterne de la
  // Place, posée devant lui, couvrait le bas de son corps ; leurs dessins se touchent à peine)
  const fanal = { id: 'fanal', kind: 'char', who: 'fanal', sector: 'place', u: FANAL_HOME[0], v: FANAL_HOME[1], interactive: true, light: 'fanal', allume: true, trajet: RONDE_FANAL, decalage: 0, bias: FANAL_DEVANT };
  list.push(fanal);
  // habitants au travail (lot E) : posés à leur poste ; leur trajet est une animation, allumée avec l'ambiance
  for (const p of promeneurs(v)) {
    const [u, vv] = p.chemin.at(-1);
    const n = Number(p.id.slice('habitant-'.length)) - 1;
    list.push({ id: p.id, kind: 'hab', sector: sectorAt(Math.floor(vv), Math.floor(u)), u, v: vv, n, outil: OUTIL[p.lieu.split('-')[0]] ?? '', trajet: trajet(p), decalage: p.decalage });
  }
  return list;
}
/** Graine d'un décor posé, tirée de l'identifiant de son coin. */
const graineCoin = (coin) => [...coin].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 1e6 || 1;
const RONDE_FANAL = promenadeFanal();
const FANAL_DEVANT = 10;
/** Mouvement réduit : ce que le halo de Fanal gagne d'opacité quand on le touche (0,32 → 0,87 le jour). */
const ECLAT_REDUIT = 0.55;
/** Outil que porte un habitant, selon son lieu de travail (dessins : habitantSVG, world/models.js). */
const OUTIL = { parcelle: 'panier', serre: 'arrosoir', atelier: 'marteau', grenier: 'sac' };

// ----------------------------------------------------------------------------- décor lointain
function farForestURI() {
  const w = 360, h = 46;
  let d1 = '', d2 = '';
  for (let x = -10, k = 0; x < w + 10; k++) {
    const s = 10 + ((k * 37) % 11), hh = 14 + ((k * 53) % 17);
    d1 += `M${x},${h}L${x + s / 2},${h - hh}L${x + s},${h}Z`;
    x += s * 0.7;
  }
  for (let x = -4, k = 0; x < w + 10; k++) {
    const s = 13 + ((k * 29) % 9), hh = 10 + ((k * 41) % 13);
    d2 += `M${x},${h}L${x + s / 2},${h - hh}L${x + s},${h}Z`;
    x += s * 0.85;
  }
  const svg = `<svg xmlns="${SVGNS}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${d1}" fill="${BASE.far1}"/><path d="${d2}" fill="${BASE.far2}"/><rect y="${h - 3}" width="${w}" height="3" fill="${BASE.far2}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// ----------------------------------------------------------------------------- aurore boréale (lot I)
// Imprévu heureux : des rubans verts dans le ciel, au-dessus du fond de l'île (px monde, le coin du fond est en 0, 0), le
// jour où elle passe. Trois rideaux à lisière ondulée, ourlet clair et stries ; ils ondulent seulement avec le mouvement
// d'ambiance (world.css), jamais en mouvement réduit. Sous les objets : les arbres du fond passent devant leur ourlet.
const AURORE = { x: -300, y: -150, w: 600, h: 130 };
function auroreSVG(n) {
  // trois rideaux effilés : chaque bord du bas (le plus clair) rejoint son bord du haut aux deux bouts, sans flanc
  // vertical ; les rais du grand rideau sont découpés à sa forme
  const g = `ow-aur-${n}`, c = `ow-aur-c-${n}`;
  const r1 = 'M30,98C110,72 200,110 300,92S480,62 570,82C540,52 470,28 390,36S230,40 150,42S62,64 30,98Z';
  const r2 = 'M24,60C80,42 150,60 232,40C208,20 150,8 100,14S44,38 24,60Z';
  const r3 = 'M372,52C430,38 510,54 588,30C560,12 492,2 442,10S392,32 372,52Z';
  const streaks = Array.from({ length: 14 }, (_, k) => {
    const x = 70 + k * 34, bas = 104 - Math.round(Math.sin(k * 1.3) * 6), haut = 30 + Math.round(Math.cos(k * 0.9) * 8);
    return `M${x},${bas}V${haut}`;
  }).join('');
  return `<svg viewBox="0 0 ${AURORE.w} ${AURORE.h}" width="${AURORE.w}" height="${AURORE.h}" aria-hidden="true" focusable="false">`
    + `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ow-aur-a" stop-opacity="0"/><stop offset=".6" class="ow-aur-a" stop-opacity=".3"/><stop offset="1" class="ow-aur-b" stop-opacity=".62"/></linearGradient>`
    + `<clipPath id="${c}"><path d="${r1}"/></clipPath></defs>`
    + `<g class="ow-aurore-r r2"><path d="${r2}" fill="url(#${g})"/><path d="M24,60C80,42 150,60 232,40" class="ow-aur-hem"/></g>`
    + `<g class="ow-aurore-r r3"><path d="${r3}" fill="url(#${g})"/><path d="M372,52C430,38 510,54 588,30" class="ow-aur-hem"/></g>`
    + `<g class="ow-aurore-r r1"><path d="${r1}" fill="url(#${g})"/><path d="${streaks}" class="ow-aur-streak" clip-path="url(#${c})"/>`
    + `<path d="M30,98C110,72 200,110 300,92S480,62 570,82" class="ow-aur-hem"/></g></svg>`;
}

// ----------------------------------------------------------------------------- création
export function createWorld(container, options = {}) {
  const doc = container.ownerDocument;
  const win = doc.defaultView;
  const id = ++uid;
  const t = makeTexts(options.texts || {});
  const nowOf = () => (typeof options.now === 'function' ? options.now() : options.now) || new Date();
  ensurePalette(doc, doc.documentElement);
  if (win.getComputedStyle(container).position === 'static') container.style.position = 'relative';

  // ---- structure
  const root = el('div', 'ow', { 'data-lod': 'pres', 'data-ambient': 'off' });
  const scroller = el('div', 'ow-scroller', { role: 'region', 'aria-label': t('monde.region'), 'aria-describedby': `ow-hint-${id}` });
  const hint = el('p', 'ow-sr', { id: `ow-hint-${id}` });
  hint.textContent = t('monde.region.hint');
  const content = el('div', 'ow-content');
  const far = el('div', 'ow-far', { 'aria-hidden': 'true' });
  far.style.backgroundImage = farForestURI();
  const sky = el('div', 'ow-skyband', { 'aria-hidden': 'true' });
  sky.innerHTML = '<i class="ow-cloud c1"></i><i class="ow-cloud c2"></i><i class="ow-cloud c3"></i>';
  const stage = el('div', 'ow-stage');
  stage.setAttribute('aria-hidden', 'false');

  const terrainHost = el('div', 'ow-terrain-host', { 'aria-hidden': 'true' });
  // le terrain se redessine quand une bande de terrain est gagnée (lot F) ; dessiné une fois sinon
  // au Bourg, l'île agrandie élargit aussi le voile du givre, la ligne d'horizon et l'emprise du cadrage
  let terrainKey = null, bandesTerrain = [], horizonY = HORIZON_Y;
  function syncTerrain(bandes = []) {
    const k = bandes.join(' ');
    if (k === terrainKey) return;
    terrainKey = k; bandesTerrain = bandes; horizonY = horizonDe(bandes);
    const box = terrainBox(bandes);
    terrainHost.innerHTML = terrainSVG(bandes);
    Object.assign(terrainHost.firstElementChild.style, { left: box.x + 'px', top: box.y + 'px' });
    if (veils) {
      veils.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`);
      veils.setAttribute('width', box.w); veils.setAttribute('height', box.h);
      Object.assign(veils.style, { left: box.x + 'px', top: box.y + 'px' });
    }
    placeStars?.();
    camera?.setBounds(boundsFor(bandes));
  }
  let veils = null, camera = null, placeStars = null;
  syncTerrain();

  veils = doc.createElementNS(SVGNS, 'svg');
  veils.setAttribute('class', 'ow-veils');
  veils.setAttribute('aria-hidden', 'true');
  terrainKey = null; syncTerrain();
  // front de givre : la tempête annoncée (lot H) ; caché tant qu'aucune ne l'est
  veils.innerHTML = '<g class="ow-front" hidden><g class="ow-front-move"></g></g>';
  const frontHost = veils.querySelector('.ow-front');
  const frontMove = frontHost.firstElementChild;

  const fxg = el('div', 'ow-fxg', { 'aria-hidden': 'true' });
  const aurore = el('div', 'ow-aurore', { 'aria-hidden': 'true' });
  aurore.hidden = true;
  aurore.innerHTML = auroreSVG(id);
  Object.assign(aurore.style, { left: AURORE.x + 'px', top: AURORE.y + 'px' });

  const shadows = el('div', 'ow-shadows', { 'aria-hidden': 'true' });
  const ents = el('div', 'ow-ents-root');
  const groups = {};
  for (const s of SECTOR_ORDER) { groups[s] = el('div', 'ow-ents', { 'data-sector': s }); ents.appendChild(groups[s]); }
  const dusk = el('div', 'ow-dusk', { 'aria-hidden': 'true' });
  const stars = el('div', 'ow-stars', { 'aria-hidden': 'true' });
  for (let k = 0; k < 9; k++) stars.appendChild(el('i', 'ow-nightstar'));
  placeStars = () => [...stars.children].forEach((s, k) => { s.style.transform = `translate(${f(-380 + ((k * 97) % 760))}px, ${f(horizonY - 40 - ((k * 53) % 90))}px)`; });
  placeStars();
  const lights = el('div', 'ow-lights', { 'aria-hidden': 'true' });
  const fxw = el('div', 'ow-fxw', { 'aria-hidden': 'true' });
  stage.append(terrainHost, aurore, veils, fxg, shadows, ents, dusk, stars, lights, fxw);
  // le décor du terrain est purement visuel : seuls les boutons d'objets sont exposés
  terrainHost.setAttribute('aria-hidden', 'true');

  const plaques = el('div', 'ow-plaques');
  const bulles = el('div', 'ow-bulles');
  const tag = el('div', 'ow-tag', { 'aria-hidden': 'true' });
  tag.hidden = true;
  const coinsLayer = el('div', 'ow-coins', { role: 'group', 'aria-label': t('monde.pose.groupe') }); // mode de pose (lot K)
  coinsLayer.hidden = true;
  content.append(far, sky, stage, plaques, bulles, coinsLayer, tag);
  scroller.append(content);

  const fxv = el('div', 'ow-fxv', { 'aria-hidden': 'true' });
  // colonne des commandes : Construire, Quêtes, Vue, Réglages ; « Vue » déplie vers la gauche la rangée du cadrage
  const ctl = options.controls || {};
  const zoom = el('div', 'ow-zoom', { role: 'group', 'aria-label': t('monde.ctl.group') });
  const zbtn = (attrs, label, d) => {
    const b = el('button', 'ow-zbtn', { type: 'button', ...attrs, 'aria-label': label, title: label });
    b.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
    return b;
  };
  const rowId = `ow-vue-${id}`;
  const bBuild = zbtn({ 'data-ow': 'build', 'aria-haspopup': 'dialog' }, t('monde.ctl.construire'), CTL_GLYPH.construire);
  const bQuests = zbtn({ 'data-ow': 'quetes', 'aria-expanded': 'true', ...(options.panelId ? { 'aria-controls': options.panelId } : {}) }, t('monde.ctl.quetes'), CTL_GLYPH.quetes);
  const bView = zbtn({ 'data-ow': 'vue', 'aria-expanded': 'false', 'aria-controls': rowId }, t('monde.ctl.vue'), CTL_GLYPH.vue);
  const row = el('div', 'ow-zrow', { id: rowId, role: 'group', 'aria-label': t('monde.zoom.group') });
  row.hidden = true;
  const zIn = zbtn({ 'data-zoom': 'in' }, t('monde.zoom.in'), CTL_GLYPH.in);
  const zOut = zbtn({ 'data-zoom': 'out' }, t('monde.zoom.out'), CTL_GLYPH.out);
  const zFit = zbtn({ 'data-zoom': 'fit' }, t('monde.zoom.fit'), CTL_GLYPH.fit);
  const bReglages = zbtn({ 'data-ow': 'reglages', 'aria-haspopup': 'dialog' }, t('monde.ctl.reglages'), CTL_GLYPH.reglages);
  row.append(zIn, zOut, zFit);
  zoom.append(bBuild, bQuests, bView, row, bReglages);
  // la colonne se pose sur --world-ctl-bottom (haut réel du panneau) : quand il bouge, les plaques s'écartent à nouveau
  const ctlProbe = el('i', 'ow-probe');
  ctlProbe.style.height = 'var(--world-ctl-bottom, 0px)';
  const skipBtn = el('button', 'ow-skip', { type: 'button' });
  skipBtn.textContent = t('a11y.skip_animation');
  skipBtn.hidden = true;
  let live = null;
  if (!options.announce) { live = el('p', 'ow-sr', { role: 'status', 'aria-live': 'polite' }); }
  const bords = el('div', 'ow-bords'); // flèches au bord : ce qui attend un geste hors de la zone libre (lot L)
  const poseBar = el('div', 'ow-pose', { role: 'group', 'aria-labelledby': `ow-pose-t-${id}` }); // mode de pose (lot K)
  poseBar.innerHTML = `<p class="ow-pose-t" id="ow-pose-t-${id}"></p><p class="ow-pose-n"></p><button class="ow-pose-x" type="button"></button>`;
  poseBar.hidden = true;
  root.append(scroller, hint, fxv, bords, poseBar, zoom, skipBtn, ctlProbe);
  if (live) root.append(live);
  container.appendChild(root);

  // ---- moteurs
  const ticker = createTicker(win);
  const bus = createBus();
  const scene = new Scene({ shadows, lights, groups }, { label: labelOf });
  camera = new Camera({ root, scroller, content, stage, plaques, insets: options.insets, onChange: onLayout });
  camera.setBounds(boundsFor(bandesTerrain));
  const fx = new Fx({ camera, ticker, layers: { view: fxv, world: fxw, ground: fxg } });


  // ---- état
  let pending = null;   // dernier { game, tasks } reçu
  let target = null;    // vue dérivée de pending
  let shown = null;     // vue actuellement affichée (avance pas à pas pendant play)
  let tasks = [];
  let scheduled = false;
  let queued = 0, playing = 0;
  let longs = 0; // moments en cours autres que le vol d'une récolte
  let chain = Promise.resolve();
  let selected = null;
  let active = options.activeSector || null;
  let reduced = false, forced = null;
  let destroyed = false;
  let first = true;
  let ambientTimer = 0;
  // « Économie de batterie » (Réglages, lot E) : sans elle, l'île reste vivante tant qu'elle est à l'écran (l'onglet
  // caché, l'île hors de l'écran et le mouvement réduit la figent toujours, world.css) ; avec elle, comme avant le lot E
  let economie = !!options.economie;
  let suppressClick = false;
  const plaqueEls = {};
  const plaqueLast = {};
  let pose = null;           // mode de pose d'un décor (lot K) : { titre, onChoix, onAnnuler }
  const coinEls = new Map(); // coin → repère

  // ---------------------------------------------------------------------------- textes accessibles
  function sectorName(s) { return t(`quartier.${s}.name`); }
  function objName(e) {
    if (e.kind === 'char') return t(`monde.obj.${e.who}`);
    if (e.batiment) return `${batimentNom(t, e.batiment)}, ${batimentEtat(t, e.batiment)}`;
    if (e.crate) {
      const d = e.crate.days;
      const when = d < 0 ? t('monde.crate.passed') : d === 0 ? t('monde.crate.today') : t('monde.crate.days', { n: d });
      return `${t('monde.obj.caisse')}${e.title ? ` : ${e.title}` : ''}, ${when}`;
    }
    if (e.landmark && t.has(`monde.obj.${e.id}`)) return t(`monde.obj.${e.id}`); // repère qui porte son propre nom
    if (e.chantier) return `${t(`bat.chantier.${e.chantier}.vide`)}, ${t('bat.chantier.etat')}`;
    return t(`monde.obj.${e.model}`);
  }
  function labelOf(e) { return t('monde.select.object', { objet: objName(e), au_secteur: t(`quartier.${e.sector}.in`) }); }

  function say(text) {
    if (!text) return;
    if (options.announce) { options.announce(text); return; }
    live.textContent = '';
    win.setTimeout(() => { if (!destroyed) live.textContent = text; }, 60);
  }

  // ---------------------------------------------------------------------------- application d'une vue
  // ---- front de givre (lot H) : posé au rivage du bord visé, reculé selon le temps qui reste avant la tempête (v.avis).
  // Il avance d'un jour à l'autre (transition --t-day), jamais au repos.
  let frontSector = null, frontIle = null; // le bord visé, et l'île où il est dessiné (elle grandit au Bourg)
  function frontShift(progress, extra = 0) {
    const [nx, ny] = edgeNormal(avisEdge(frontSector, bandesTerrain));
    const d = FRONT_FAR * (1 - Math.max(0, Math.min(1, progress))) + extra;
    return `translate(${f(nx * d)}px, ${f(ny * d)}px)`;
  }
  function applyFront(v) {
    const a = v.avis;
    const s = a && avisEdge(a.sector, bandesTerrain) ? a.sector : null;
    if (!s) {
      if (!frontHost.hasAttribute('hidden')) frontHost.setAttribute('hidden', '');
      return;
    }
    if (frontSector !== s || frontIle !== terrainKey) { frontSector = s; frontIle = terrainKey; frontMove.innerHTML = frontSVG(avisEdge(s, bandesTerrain)); frontHost.dataset.sector = s; }
    if (frontHost.hasAttribute('hidden')) frontHost.removeAttribute('hidden');
    const tr = frontShift(a.progress);
    if (frontMove.style.transform !== tr) frontMove.style.transform = tr;
  }

  // ---- plaques de quartier : « Champs · niv. 2 » (niveau acheté, game.niveaux)
  function plaqueModel(sv) {
    const name = sectorName(sv.id);
    return {
      name,
      line: t('monde.niveau.court', { n: sv.niveau }),
      niveau: sv.niveau,
      monte: sv.monte || 0,
      label: t(sv.monte ? 'monde.plaque.monte' : 'monde.plaque.label', { quartier: name, n: sv.niveau, m: sv.monte }),
    };
  }
  function makePlaque(s) {
    const b = el('button', 'ow-plaque', { type: 'button', 'data-sector': s, tabindex: '-1' });
    b.innerHTML = `<span class="ow-plaque-icon" aria-hidden="true">${glyph(s)}</span><span class="ow-plaque-text" aria-hidden="true"><span class="ow-plaque-name"></span><span class="ow-plaque-line"><span class="ow-plaque-sep">·</span><span class="ow-plaque-val num"></span></span></span><span class="ow-plaque-monte" aria-hidden="true" hidden>${bulleGlyph('monte', 14)}</span>`;
    plaques.appendChild(b);
    plaqueEls[s] = b;
    return b;
  }
  function updatePlaque(sv) {
    const b = plaqueEls[sv.id] || makePlaque(sv.id);
    const m = plaqueModel(sv);
    const key = JSON.stringify(m);
    if (plaqueLast[sv.id] === key) return false;
    const prev = plaqueLast[sv.id] ? JSON.parse(plaqueLast[sv.id]) : null;
    plaqueLast[sv.id] = key;
    b.dataset.niveau = String(m.niveau);
    b.setAttribute('aria-label', m.label);
    b.querySelector('.ow-plaque-monte').hidden = !m.monte; // on peut le monter : la pastille, la fiche dit le prix
    b.querySelector('.ow-plaque-name').textContent = m.name;
    b.querySelector('.ow-plaque-val').textContent = m.line;
    // le texte change de longueur : la plaque se remesure et se replace (sinon elle déborde sous la colonne de zoom)
    if (!first && prev && (prev.line !== m.line || prev.name !== m.name)) {
      plaqueSize[sv.id] = [b.offsetWidth, b.offsetHeight];
      placePlaques();
    }
    return true;
  }
  let plaqueBandes = [];
  function applyPlaques(v) {
    let changed = false;
    if ((v.bandes || []).join(' ') !== plaqueBandes.join(' ')) { plaqueBandes = v.bandes || []; changed = true; }
    for (const s of SECTOR_ORDER) changed = updatePlaque(v.sectors[s]) || changed;
    changed = sizePlaques() || changed;
    if (changed && !first) { measurePlaques(); placePlaques(); }
  }
  /** Plaques repliées en rond à toutes les largeurs (lot G : dépliées, elles cachaient l'île) ; le nom reste dans la
   *  fiche du quartier et le nom lu. */
  function sizePlaques() {
    let changed = false;
    for (const s of SECTOR_ORDER) {
      const b = plaqueEls[s];
      if (!b || b.hasAttribute('data-court')) continue;
      b.setAttribute('data-court', '');
      changed = true;
    }
    return changed;
  }
  function setActive(s) {
    if (!SECTOR_ORDER.includes(s)) return;
    active = s;
    if (sizePlaques()) { measurePlaques(); placePlaques(); }
  }
  // Les plaques suivent leur ancre mais restent dans la zone libre : jamais sous le HUD, la feuille,
  // la colonne des commandes (rangée « Vue » dépliée comprise) ni hors de l'écran (elles se rangent alors au bord).
  const plaqueSize = {};
  let plaquesVues = []; // boîtes des plaques posées, dans la vue, avec une marge : les flèches de côté s'en écartent
  let zoomBox = null; // colonne : [gauche, haut, droite, bas] en coordonnées de vue, jusqu'au bord droit
  let rowBox = null;  // rangée « Vue » dépliée, ou null
  function measurePlaques() {
    for (const s of SECTOR_ORDER) if (plaqueEls[s]) plaqueSize[s] = [plaqueEls[s].offsetWidth, plaqueEls[s].offsetHeight];
  }
  /** Boîtes réelles de la colonne et de la rangée dépliée, avec une marge : deux obstacles, pas leur union. */
  function measureZoom() {
    const R = root.getBoundingClientRect(), m = 6;
    const c = zoom.getBoundingClientRect();
    zoomBox = [c.left - R.left - m, c.top - R.top - m, camera.W, c.bottom - R.top + m];
    const r = row.hidden ? null : row.getBoundingClientRect();
    rowBox = r ? [r.left - R.left - m, r.top - R.top - m, r.right - R.left + m, r.bottom - R.top + m] : null;
  }
  function relayoutControls() {
    if (first || destroyed) return;
    measureZoom();
    placePlaques();
    placeBords();
    placeTag();
  }
  function placePlaques() {
    if (!zoomBox) return;
    const m = 8, posees = [], places = [];
    for (const s of SECTOR_ORDER) {
      const b = plaqueEls[s];
      if (!b || !plaqueSize[s]) continue;
      const [w, h] = plaqueSize[s];
      const [u, v, mode] = plaqueAnchor(s, plaqueBandes);
      const [x, y] = camera.toContent(...P(u, v));
      let vl = x - w / 2 - camera.sx;
      let vt = (mode === 'hang' ? y + 8 : y - h / 2) - camera.sy;
      const l0 = vl, t0 = vt;
      vl = Math.max(m, Math.min(camera.W - w - m, vl));
      vt = Math.max(camera.top + m, Math.min(camera.H - camera.bottom - h - m, vt));
      const auBord = vl !== l0 ? 'y' : vt !== t0 ? 'x' : null; // rangée au bord : elle glisse le long de ce bord
      const hit = (z) => vl + w > z[0] && vl < z[2] && vt + h > z[1] && vt < z[3];
      const z = zoomBox;
      if (hit(z)) {
        // à gauche de la colonne si elle y tient entière, sinon au-dessus d'elle
        if (z[0] - w >= m) vl = z[0] - w;
        else vt = Math.max(camera.top + m, z[1] - h);
      }
      // rangée « Vue » dépliée : la plaque remonte juste au-dessus d'elle, sans changer de côté
      if (rowBox && hit(rowBox)) vt = Math.max(camera.top + m, rowBox[1] - h);
      // une bulle (lot L) pointe un bâtiment : la plaque, un simple nom, prend la place libre la plus proche (à côté d'une
      // bulle, dessous ou dessus), dans la zone libre, hors de la colonne, et sans couvrir un dessin touchable plus qu'à sa
      // place (le chaland du quai, une parcelle) ; sans telle place, elle reste où elle est et la bulle passe devant
      const boxes = bulleBoxes();
      const libre = (x, y) => !boxes.some((q) => x + w > q[0] && x < q[2] && y + h > q[1] && y < q[3]);
      if (!libre(vl, vt)) {
        const objs = objetBoxes();
        const sur = (x, y) => objs.map((q) => Math.max(0, Math.min(x + w, q[2]) - Math.max(x, q[0])) * Math.max(0, Math.min(y + h, q[3]) - Math.max(y, q[1])));
        const avant = sur(vl, vt);
        const sage = ([x, y]) => sur(x, y).every((a, i) => a <= avant[i] + 0.04 * (objs[i][2] - objs[i][0]) * (objs[i][3] - objs[i][1]));
        const dans = ([x, y]) => x >= m && x <= camera.W - w - m && y >= camera.top + m && y <= camera.H - camera.bottom - h - m
          && !(x + w > z[0] && x < z[2] && y + h > z[1] && y < z[3]);
        const d = ([x, y]) => Math.hypot(x - vl, y - vt);
        const best = boxes.flatMap((q) => [[q[0] - w, vt], [q[2], vt], [vl, q[3]], [vl, q[1] - h]])
          .filter((c) => dans(c) && libre(...c) && sage(c)).sort((a, c) => d(a) - d(c))[0];
        if (best) [vl, vt] = best;
      }
      places.push({ b, w, h, vl, vt, auBord, boxes });
    }
    // rangées au bord (leur ancre est hors de la zone libre) : posées après les autres ; sur un bâtiment ou une plaque déjà
    // posée, chacune glisse le long de son bord jusqu'à la place la plus proche qui ne couvre aucun bâtiment, hors de la
    // colonne, des bulles et des autres plaques (26 décembre 2026 : au Bourg, à 390 px, la plaque Champs couvrait l'atelier,
    // et Champs et Mairie, rangées au même bord, s'empilaient)
    const z = zoomBox;
    for (const p of [...places.filter((q) => !q.auBord), ...places.filter((q) => q.auBord)]) {
      const { b, w, h, auBord, boxes } = p;
      let { vl, vt } = p;
      if (auBord) {
        const polys = zonesVues();
        if (polys.some((poly) => rectSurPoly(vl, vt, vl + w, vt + h, poly))
          || posees.some((q) => vl + w > q[0] && vl < q[2] && vt + h > q[1] && vt < q[3])) {
          const obst = [...boxes, ...posees, z, ...(rowBox ? [rowBox] : [])];
          const v = auBord === 'y'
            ? glisser([vl, vt, w, h], 'y', camera.top + m, camera.H - camera.bottom - h - m, polys, obst)
            : glisser([vl, vt, w, h], 'x', m, camera.W - w - m, polys, obst);
          if (auBord === 'y') vt = v; else vl = v;
        }
      }
      posees.push([vl - 4, vt - 4, vl + w + 4, vt + h + 4]);
      b.style.transform = `translate(${f(vl + camera.sx)}px, ${f(vt + camera.sy)}px)`;
    }
    plaquesVues = posees;
  }

  // ---- bulles (lot L) : au-dessus de ce qui attend un geste (view.js, b.bulle), dans le contenu défilable comme les
  // plaques ; elles ne se rangent pas au bord : ce qui sort de la zone libre se compte dans une flèche collée au bord
  const bulleEls = new Map(); // id du bâtiment → bouton
  let bulleList = [];          // [{ id, kind }] de la vue affichée
  // ce qui attend un geste : les bâtiments à bulle, le phare quand on peut accueillir ses plaisanciers (lot Y), et la
  // lanterne du milieu de la Place quand le repas de la semaine peut être servi (lot W : la tablée se dresse à côté)
  const bullesDe = (v) => [...(v?.batiments || []).filter((b) => b.bulle), ...(v?.escale?.bulle ? [{ id: 'phare', type: 'phare', bulle: { kind: 'escale' } }] : []),
    ...(v?.repas?.bulle ? [{ id: 'lanterne-p2', type: 'place', bulle: { kind: 'repas' } }] : [])];
  function bulleLabel(b) {
    if (b.bulle.kind === 'escale') return t('monde.bulle.escale');
    if (b.bulle.kind === 'repas') return t('monde.bulle.repas');
    const nom = batimentNom(t, b);
    if (b.bulle.kind === 'recolte') return t(b.bulle.direct ? 'monde.bulle.recolte' : 'monde.bulle.recolte.fiche', { nom, n: fmt(b.bulle.n) });
    return t(`monde.bulle.${b.bulle.kind}`, { nom });
  }
  function applyBulles(v) {
    const list = bullesDe(v).filter((b) => scene.get(b.id));
    for (const b of list) {
      let n = bulleEls.get(b.id);
      if (!n) {
        n = el('button', 'ow-bulle', { type: 'button', 'data-de': b.id, tabindex: '-1' });
        n.innerHTML = '<span class="ow-bulle-flot"><span class="ow-bulle-rond"></span><span class="ow-bulle-queue"></span></span>';
        bulles.appendChild(n);
        bulleEls.set(b.id, n);
      }
      if (n.dataset.bulle !== b.bulle.kind) { n.dataset.bulle = b.bulle.kind; n.querySelector('.ow-bulle-rond').innerHTML = bulleGlyph(b.bulle.kind); }
      const label = bulleLabel(b);
      if (n.getAttribute('aria-label') !== label) n.setAttribute('aria-label', label);
    }
    const ids = new Set(list.map((b) => b.id));
    for (const [id, n] of bulleEls) if (!ids.has(id)) { n.remove(); bulleEls.delete(id); }
    bulleList = list.map((b) => ({ id: b.id, kind: b.bulle.kind }));
    placeBulles();
    placePlaques();
    placeBords(); // après les plaques : les flèches de côté s'en écartent
  }
  /** Zones de toucher des objets, dans le contenu : [{ id, poly, repere }]. Un repère fixe (clôture, lanterne, établi…)
   *  n'ouvre que la fiche de son quartier, que sa plaque ouvre aussi. */
  function zonesDeToucher() {
    const out = [];
    for (const [id, n] of scene.nodes) {
      if (!n.e.interactive || !n.hitPoly) continue;
      out.push({ id, repere: !!n.e.landmark, poly: n.hitPoly.map(([x, y]) => camera.toContent(n.X + x, n.Y + y)) });
    }
    return out;
  }
  const dansPoly = (x, y, poly) => {
    let dedans = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dedans = !dedans;
    }
    return dedans;
  };
  /** Un rectangle et une zone de toucher (polygone convexe, `hull` de scene.js) se chevauchent-ils ? Axes séparateurs. */
  const rectSurPoly = (l, t, r, b, poly) => {
    const rect = [[l, t], [r, t], [r, b], [l, b]], axes = [[1, 0], [0, 1]];
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length];
      if (x1 !== x2 || y1 !== y2) axes.push([y1 - y2, x2 - x1]);
    }
    return axes.every(([ax, ay]) => {
      const a = rect.map(([x, y]) => x * ax + y * ay), c = poly.map(([x, y]) => x * ax + y * ay);
      return Math.max(...a) > Math.min(...c) && Math.max(...c) > Math.min(...a);
    });
  };
  /** Haut d'une zone de toucher à l'abscisse x (le plus petit y où la verticale la croise), ou null hors de la zone. */
  const bordHaut = (poly, x) => {
    let y = null;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((xi <= x && x <= xj) || (xj <= x && x <= xi)) {
        const yc = xi === xj ? Math.min(yi, yj) : yi + ((x - xi) * (yj - yi)) / (xj - xi);
        if (y === null || yc < y) y = yc;
      }
    }
    return y;
  };
  let zonesBat = []; // zones des bâtiments (sans les repères), dans le contenu : les flèches au bord s'en écartent
  /** Place de chaque bulle (lot L, revu le 24 décembre 2026) : au-dessus de son bâtiment, sinon à sa droite, sinon à sa
   *  gauche, la première qui ne couvre ni un autre bâtiment (une caisse, le phare) ni une bulle déjà posée ; un repère
   *  fixe ne fait que départager. La queue pointe toujours le bâtiment. Sans telle place, celle qui couvre le moins.
   *  Tout est dans le contenu : la place ne dépend pas du défilement, une bulle ne saute pas quand on fait glisser la carte. */
  function placeBulles() {
    const zones = zonesDeToucher(), posees = [];
    zonesBat = zones.filter((z) => !z.repere).map((z) => z.poly);
    const PAS = 8, TOL = 2; // 8 × 8 points par bulle ; au-dessus, 2 points sur un autre bâtiment (3 %) sont tolérés
    const aire = (poly) => Math.abs(poly.reduce((a, [x1, y1], i) => { const [x2, y2] = poly[(i + 1) % poly.length]; return a + x1 * y2 - x2 * y1; }, 0)) / 2;
    const aires = new Map(zones.map((z) => [z, Math.max(1, aire(z.poly))]));
    // k : points sur un autre bâtiment ou une bulle posée ; r : sur un repère ; part : la plus grande part d'un même
    // bâtiment que la bulle cacherait (sans place libre, on prend celle qui n'en entame aucun franchement)
    const couvre = (c, id) => {
      let k = 0, r = 0;
      const sur = new Map();
      for (let i = 0; i < PAS; i++) for (let j = 0; j < PAS; j++) {
        const x = c.l + (c.w * (i + 0.5)) / PAS, y = c.t + (c.h * (j + 0.5)) / PAS;
        if (posees.some((q) => x > q[0] && x < q[2] && y > q[1] && y < q[3])) { k += 2; continue; }
        let rep = false, bat = false;
        for (const z of zones) if (z.id !== id && dansPoly(x, y, z.poly)) { if (z.repere) rep = true; else { bat = true; sur.set(z, (sur.get(z) || 0) + 1); } }
        if (bat) k++; else if (rep) r++;
      }
      const point = (c.w * c.h) / (PAS * PAS);
      const part = Math.max(0, ...[...sur].map(([z, n]) => (n * point) / aires.get(z)));
      return [k, r, part];
    };
    for (const { id } of bulleList) {
      const n = bulleEls.get(id), p = scene.pointOf(id, 1);
      if (!n || !p) continue;
      const [x, y] = camera.toContent(p[0], p[1]);
      const cands = [{ cote: 'haut', l: x - BULLE_W / 2, t: y - BULLE_H - 2, w: BULLE_W, h: BULLE_H, at: [x, y - 2 - BULLE_H + BULLE_W / 2] }];
      const poly = zones.find((z) => z.id === id)?.poly;
      if (poly) {
        // pointe sur le coin droit (ou gauche) de la zone de toucher, à mi-hauteur de ce côté
        const cote = (sens) => {
          const xe = sens > 0 ? Math.max(...poly.map((q) => q[0])) : Math.min(...poly.map((q) => q[0]));
          const ys = poly.filter((q) => Math.abs(q[0] - xe) < 1).map((q) => q[1]);
          return [xe, (Math.min(...ys) + Math.max(...ys)) / 2];
        };
        const [xd, yd] = cote(1), [xg, yg] = cote(-1);
        cands.push({ cote: 'droite', l: xd + 2, t: yd - BULLE_W / 2, w: BULLE_H, h: BULLE_W, at: [xd + 2 + BULLE_H - BULLE_W / 2, yd] });
        cands.push({ cote: 'gauche', l: xg - 2 - BULLE_H, t: yg - BULLE_W / 2, w: BULLE_H, h: BULLE_W, at: [xg - 2 - BULLE_H + BULLE_W / 2, yg] });
        for (const dy of [-12, 12]) {
          cands.push({ cote: 'droite', l: xd + 2, t: yd + dy - BULLE_W / 2, w: BULLE_H, h: BULLE_W, at: [xd + 2 + BULLE_H - BULLE_W / 2, yd + dy] });
          cands.push({ cote: 'gauche', l: xg - 2 - BULLE_H, t: yg + dy - BULLE_W / 2, w: BULLE_H, h: BULLE_W, at: [xg - 2 - BULLE_H + BULLE_W / 2, yg + dy] });
        }
        // au-dessus, décalée de 12 ou 24 px, la pointe toujours sur le bord haut de sa zone (26 décembre 2026 : au Bourg,
        // les cinq parcelles mûres, la bulle de la parcelle 2 prenait le coin de la parcelle 1 aux trois largeurs)
        for (const dx of [-12, 12, -24, 24, -36, 36]) {
          const yb = bordHaut(poly, x + dx);
          if (yb !== null) cands.push({ cote: 'haut', l: x + dx - BULLE_W / 2, t: yb + 4 - BULLE_H, w: BULLE_W, h: BULLE_H, at: [x + dx, yb + 4 - BULLE_H + BULLE_W / 2] });
        }
      }
      cands.forEach((c, i) => { [c.k, c.r, c.part] = couvre(c, id); c.i = i; });
      const c = cands.find((q) => q.k <= (q.cote === 'haut' ? TOL : 0))
        || cands.reduce((a, q) => (q.part < a.part - 0.005 || (Math.abs(q.part - a.part) <= 0.005 && (q.k < a.k || (q.k === a.k && q.r < a.r))) ? q : a));
      if (n.dataset.cote !== c.cote) n.dataset.cote = c.cote;
      n.style.transform = `translate(${f(c.l)}px, ${f(c.t)}px)`;
      n._at = c.at; // centre du rond, dans le contenu
      n._box = [c.l, c.t, c.l + c.w, c.t + c.h];
      posees.push(n._box);
    }
    placeBords();
  }
  /** Boîtes des bulles dans la vue, avec une marge : [gauche, haut, droite, bas] (les plaques s'en écartent). */
  function bulleBoxes() {
    const out = [], k = 4;
    for (const { id } of bulleList) {
      const n = bulleEls.get(id);
      if (!n?._box) continue;
      const [l, t, r, b] = n._box;
      out.push([l - camera.sx - k, t - camera.sy - k, r - camera.sx + k, b - camera.sy + k]);
    }
    return out;
  }
  /** Boîtes des dessins touchables (bâtiments, repères, caisses) dans la vue : [gauche, haut, droite, bas]. */
  function objetBoxes() {
    const out = [];
    for (const n of scene.nodes.values()) {
      if (!n.e.interactive || !n.art) continue;
      const [x, y] = camera.toView(n.X + n.art.x, n.Y + n.art.y);
      out.push([x, y, x + n.art.w * camera.s, y + n.art.h * camera.s]);
    }
    return out;
  }
  /** Centre d'une bulle dans la vue (départ du vol d'une récolte), ou sa place au-dessus du bâtiment si elle est déjà
   *  partie (deux récoltes enchaînées : la fin du premier vol a montré l'état final), ou null. */
  function bulleCentre(id) {
    const n = bulleEls.get(id);
    if (n?._at) return [n._at[0] - camera.sx, n._at[1] - camera.sy];
    const p = scene.pointOf(id, 1);
    if (!p) return null;
    const [x, y] = camera.toView(p[0], p[1]);
    return [x, y - 2 - BULLE_H + BULLE_W / 2];
  }

  // Flèches au bord : une par côté, avec le picto de ce qui attend et leur nombre. Ce qui est sous la barre du haut ou le
  // panneau compte comme hors de vue. Elles évitent la colonne des commandes.
  const bordEls = {};
  function makeBord(c) {
    const b = el('button', 'ow-bord', { type: 'button', 'data-cote': c });
    b.innerHTML = `${bulleGlyph(c, 20)}<span class="ow-bord-icone"></span><span class="ow-bord-n num" aria-hidden="true"></span>`;
    b.hidden = true;
    bords.appendChild(b);
    bordEls[c] = b;
    return b;
  }
  function bordLabel(kind, n, c) {
    const cote = t(`monde.bord.${c}`);
    if (kind === 'recolte') return t(`monde.bord.recolte.${n === 1 ? 'one' : 'other'}`, { n, cote });
    if (kind === 'mixte' || n > 1) return t('monde.bord.mixte', { n, cote });
    return t(`monde.bord.${kind}`, { cote });
  }
  function placeBords() {
    const m = 8, h = 48;
    const side = { gauche: [], droite: [], haut: [], bas: [] };
    for (const b of bulleList) {
      const n = bulleEls.get(b.id);
      if (!n?._at) continue;
      const vx = n._at[0] - camera.sx, vy = n._at[1] - camera.sy;
      const sous = zoomBox && vx > zoomBox[0] && vy > zoomBox[1] && vy < zoomBox[3]; // sous la colonne des commandes
      const c = vx < m ? 'gauche' : vx > camera.W - m || sous ? 'droite' : vy < camera.top + m ? 'haut' : vy > camera.H - camera.bottom - m ? 'bas' : null;
      if (c) side[c].push({ ...b, vx, vy });
    }
    for (const c of COTES) {
      const list = side[c];
      const b = bordEls[c] || (list.length ? makeBord(c) : null);
      if (!b) continue;
      b._list = list;
      if (!list.length) { if (!b.hidden) b.hidden = true; continue; }
      const kinds = new Set(list.map((x) => x.kind));
      const kind = kinds.size === 1 ? list[0].kind : 'mixte';
      const key = `${kind}:${list[0].kind}:${list.length}`;
      if (b.dataset.key !== key) {
        b.dataset.key = key;
        b.querySelector('.ow-bord-icone').innerHTML = bulleGlyph(list[0].kind, 22);
        b.querySelector('.ow-bord-n').textContent = list.length > 1 ? String(list.length) : '';
        b.setAttribute('aria-label', bordLabel(kind, list.length, c));
      }
      if (b.hidden) b.hidden = false;
      const w = b.offsetWidth;
      const avg = (k) => list.reduce((sum, q) => sum + q[k], 0) / list.length;
      const z = zoomBox;
      let x, y;
      if (c === 'gauche' || c === 'droite') {
        x = c === 'gauche' ? 0 : camera.W - w;
        const lo = camera.top + m;
        let hi = camera.H - camera.bottom - h - m;
        // à droite, au-dessus de la colonne des commandes, dès la recherche (26 décembre 2026 : remontée après coup, elle
        // retombait sur la 3e serre du Bourg à 390 px)
        if (c === 'droite' && z && x + w > z[0]) hi = Math.max(lo, Math.min(hi, z[1] - h));
        y = Math.max(lo, Math.min(hi, avg('vy') - h / 2));
        y = eviterBord(x, y, w, h, list, lo, hi);
      } else {
        x = Math.max(m, Math.min(camera.W - w - m, avg('vx') - w / 2));
        y = c === 'haut' ? camera.top : camera.H - camera.bottom - h;
        if (z && x + w > z[0] && y + h > z[1] && y < z[3]) x = Math.max(m, z[0] - w);
      }
      b.style.transform = `translate(${f(x)}px, ${f(y)}px)`;
    }
  }
  /** Hauteur la plus proche où une flèche de côté ne couvre ni la zone de toucher d'un bâtiment ni une bulle qu'elle ne
   *  compte pas (24 décembre 2026 : à 390 px, elle prenait le bout visible de la parcelle 1) ; sans telle hauteur, celle
   *  qui en couvre le moins (26 décembre 2026 : au Bourg, à 390 px, faute de place à 160 px, elle restait sur le chalet 2). */
  function eviterBord(x, y0, w, h, list, lo, hi) {
    const ids = new Set(list.map((q) => q.id));
    const autres = [];
    for (const { id } of bulleList) {
      const n = bulleEls.get(id);
      if (!ids.has(id) && n?._box) autres.push([n._box[0] - camera.sx, n._box[1] - camera.sy, n._box[2] - camera.sx, n._box[3] - camera.sy]);
    }
    autres.push(...plaquesVues); // ni une plaque (26 décembre 2026 : à 390 px, elle descendait sur la plaque Atelier)
    return glisser([x, y0, w, h], 'y', lo, hi, zonesVues(x, x + w), autres);
  }
  /** Zones de toucher des bâtiments (sans les repères) dans la vue, celles qui touchent la bande [x1, x2] (ou toutes). */
  function zonesVues(x1 = -Infinity, x2 = Infinity) {
    return zonesBat.map((poly) => poly.map(([a, b]) => [a - camera.sx, b - camera.sy]))
      .filter((poly) => poly.some((q) => q[0] > x1 - 1) && poly.some((q) => q[0] < x2 + 1));
  }
  /** Fait glisser une boîte [x, y, w, h] le long d'un axe ('x' ou 'y', entre lo et hi) : la place la plus proche qui ne
   *  couvre ni une zone de toucher ni une boîte de `autres` ; sans telle place, celle qui en couvre le moins (4 × 4 points),
   *  la plus proche à égalité. Rend la coordonnée choisie sur cet axe. */
  function glisser([x, y, w, h], axe, lo, hi, polys, autres) {
    const v0 = axe === 'y' ? y : x;
    const box = (v) => (axe === 'y' ? [x, v, x + w, v + h] : [v, y, v + w, y + h]);
    const libre = (v) => {
      const [l, t, r, b] = box(v);
      return !autres.some((q) => r > q[0] && l < q[2] && b > q[1] && t < q[3]) && !polys.some((poly) => rectSurPoly(l, t, r, b, poly));
    };
    const couvert = (v) => {
      const [l, t, r, b] = box(v);
      let k = 0;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const px = l + ((r - l) * (i + 0.5)) / 4, py = t + ((b - t) * (j + 0.5)) / 4;
        if (autres.some((q) => px > q[0] && px < q[2] && py > q[1] && py < q[3]) || polys.some((poly) => dansPoly(px, py, poly))) k++;
      }
      return k;
    };
    const pas = [];
    for (let d = 0; d <= hi - lo; d += 4) for (const v of d ? [v0 - d, v0 + d] : [v0]) if (v >= lo && v <= hi) pas.push(v);
    const v = pas.find(libre);
    if (v !== undefined) return v;
    let best = v0, bk = Infinity;
    for (let i = 0; i < pas.length; i += 2) { const k = couvert(pas[i]); if (k < bk) { bk = k; best = pas[i]; } }
    return best;
  }
  /** Toucher une flèche : la caméra amène dans la zone libre ce qui attend de ce côté, le plus proche d'abord. */
  function allerBord(c) {
    const list = bordEls[c]?._list || [];
    if (!list.length) return;
    const [x0, y0] = camera.freeCenter();
    const best = list.reduce((a, q) => (Math.hypot(q.vx - x0, q.vy - y0) < Math.hypot(a.vx - x0, a.vy - y0) ? q : a));
    const p = scene.pointOf(best.id);
    if (p) camera.centerOn(p[0], p[1], !reduced);
    wake();
  }

  // ---- mode de pose (lot K) : choisir le coin d'un décor. Des repères ronds sur les coins libres, dans le contenu comme
  // les bulles, au centre de leur case ; bulles, flèches au bord, plaques et étiquette s'effacent, et la carte ne
  // se touche plus qu'aux repères (le reste est inerte). Toucher un repère, ou Entrée, appelle onChoix(coin) ; « Annuler »,
  // Échap ou une autre commande de la carte, onAnnuler(). Les repères sont un seul arrêt de tabulation, les flèches vont
  // de l'un à l'autre. La caméra ne s'éloigne pas sous l'échelle proche : plus loin, deux repères voisins se chevauchent.
  // onAnnuler({ commande }) : commande, la pose cède la place à une autre commande de la carte (rien à rouvrir).
  function coinPoint(coin) { const { r, c } = COINS_ILE[coin]; return P(c + 0.5, r + 0.5); }
  // en pose, les coins sont tous sur l'île d'origine : pas plus loin qu'elle entière (fit0), ni que l'échelle proche
  function minScale(lv) { return pose ? Math.max(lv[0], camera.fit0, Math.min(NEAR_SCALE, lv[lv.length - 1])) : lv[0]; }
  function syncPose() {
    if (!pose) return;
    const libres = (shown?.decors?.libres || []).filter((c) => COINS_ILE[c]);
    if (!libres.length) { finPose(true, { commande: true }); return; }
    for (const coin of libres) {
      if (coinEls.has(coin)) continue;
      const n = el('button', 'ow-coin', { type: 'button', 'data-coin': coin, tabindex: '-1' });
      n.innerHTML = `<span class="ow-coin-rond">${COIN_GLYPH}</span>`;
      const nom = coinNom(t, coin);
      n.setAttribute('aria-label', nom.charAt(0).toUpperCase() + nom.slice(1));
      coinsLayer.appendChild(n);
      coinEls.set(coin, n);
    }
    for (const [coin, n] of coinEls) if (!libres.includes(coin)) { n.remove(); coinEls.delete(coin); }
    poseBar.querySelector('.ow-pose-n').textContent = t(`decors.pose.libres.${libres.length === 1 ? 'one' : 'other'}`, { n: libres.length });
    placeCoins();
    syncRoving();
  }
  function placeCoins() {
    if (!pose) return;
    for (const [coin, n] of coinEls) {
      const [x, y] = camera.toContent(...coinPoint(coin));
      n.style.transform = `translate(${f(x - COIN_W / 2)}px, ${f(y - COIN_W / 2)}px)`;
    }
  }
  function poser(p) {
    if (destroyed || !p) return;
    if (pose) finPose(false, { quiet: true });
    pose = p;
    select(null);
    setRow(false);
    clearVeille();
    root.dataset.pose = '';
    for (const n of [ents, plaques, bulles, bords]) n.inert = true;
    poseBar.querySelector('.ow-pose-t').textContent = p.titre || '';
    poseBar.querySelector('.ow-pose-x').textContent = t('decors.pose.annuler');
    poseBar.hidden = false;
    coinsLayer.hidden = false;
    if (camera.s < NEAR_SCALE - 0.001) camera.setScale(NEAR_SCALE);
    syncPose();
    if (!pose) return; // aucun coin libre
    syncLimits();
    // aucun repère dans la zone libre : la caméra va au milieu des coins libres
    const pts = [...coinEls.keys()].map(coinPoint);
    if (!pts.some(([x, y]) => camera.isVisible(x, y, 30))) {
      camera.centerOn(pts.reduce((a, q) => a + q[0], 0) / pts.length, pts.reduce((a, q) => a + q[1], 0) / pts.length, !reduced);
    }
    // le focus va au repère le plus proche du centre de la zone libre
    const [x0, y0] = camera.freeCenter();
    let best = null, d0 = Infinity;
    for (const [coin, n] of coinEls) {
      const [x, y] = camera.toView(...coinPoint(coin));
      const d = Math.hypot(x - x0, y - y0);
      if (d < d0) { d0 = d; best = n; }
    }
    rovingTo(best);
    best.focus({ preventScroll: true });
    say(`${p.titre} ${poseBar.querySelector('.ow-pose-n').textContent}. ${t('decors.pose.aide')}`);
    doc.addEventListener('keydown', onPoseKey, true);
    wake();
  }
  /** Quitte le mode de pose ; annule : onAnnuler({ commande }) est appelé. Le focus revient sur « Construire », d'où le geste part. */
  function finPose(annule, { quiet = false, commande = false } = {}) {
    if (!pose) return;
    const p = pose;
    pose = null;
    delete root.dataset.pose;
    for (const n of [ents, plaques, bulles, bords]) n.inert = false;
    const avait = coinsLayer.contains(doc.activeElement) || poseBar.contains(doc.activeElement);
    poseBar.hidden = true;
    coinsLayer.hidden = true;
    for (const n of coinEls.values()) n.remove();
    coinEls.clear();
    doc.removeEventListener('keydown', onPoseKey, true);
    syncRoving();
    syncLimits();
    if (quiet) return;
    if (avait || doc.activeElement === doc.body) bBuild.focus({ preventScroll: true });
    if (annule) p.onAnnuler?.({ commande });
  }
  function choisirCoin(coin, ev) {
    const p = pose;
    if (!p || !coinEls.has(coin)) return;
    finPose(false);
    p.onChoix?.(coin, ev);
    reveal(...coinPoint(coin));
  }
  // Échap annule la pose, où que soit le focus, avant les autres usages d'Échap (le panneau ouvert à côté de la carte)
  function onPoseKey(ev) {
    if (ev.key !== 'Escape' || !pose || doc.querySelector('dialog[open]')) return;
    ev.preventDefault();
    finPose(true);
  }

  function apply(v, { quiet = false, enter = true } = {}) {
    if (root.hasAttribute('data-neige') !== !!v.neige) root.toggleAttribute('data-neige', !!v.neige); // l'hiver : palette.js
    syncTerrain(v.bandes);
    applyFront(v);
    const aur = !v.imprevus?.has?.('aurore');
    if (aurore.hidden !== aur) aurore.hidden = aur;
    applyPlaques(v);
    const res = scene.sync(entitiesFor(v, tasks), { quiet });
    applyBulles(v);
    if (!habTimer) scene.habDepths(); // île immobile : une figurine neuve ou un trajet changé reste à la bonne profondeur
    if (!quiet && enter) {
      for (const eid of res.added) {
        const n = scene.get(eid);
        if (n) fx.anim(n.el, [{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'linear' });
      }
    }
    if (selected && !scene.get(selected)) select(null);
    else syncTag();
    syncRoving();
    syncPose();
    return res;
  }

  // bandes gagnées que l'hôte retient (world.retenir) : jamais vues sur cet appareil, la carte les montre par leur moment
  let retenues = [];
  function derive(p) {
    const v = deriveView(p.game, p.tasks, { now: nowOf(), anchors: options.anchors, ledger: p.ledger });
    if (retenues.length) v.bandes = v.bandes.filter((b) => !retenues.includes(b));
    return v;
  }

  function applyPending() {
    if (!pending || destroyed) return;
    tasks = pending.tasks;
    target = derive(pending);
    shown = cloneView(target);
    const quiet = first;
    apply(shown, { quiet });
    if (first) {
      first = false;
      initialCamera();
      wake();
    }
    bus.emit('render', shown);
  }

  // ---------------------------------------------------------------------------- caméra et mise en page
  function onLayout() {
    root.style.setProperty('--ow-top', camera.top.toFixed(0) + 'px');
    root.style.setProperty('--ow-bottom', camera.bottom.toFixed(0) + 'px');
    const [, hy] = camera.toContent(0, horizonY);
    content.style.setProperty('--ow-horizon', Math.max(0, hy).toFixed(0) + 'px');
    const lod = camera.far ? 'loin' : 'pres';
    if (root.dataset.lod !== lod) root.dataset.lod = lod;
    // bande de ciel sous le HUD : les nuages ne passent jamais derrière les tuiles de ressources
    const band = hy - 30 - camera.top;
    sky.hidden = band < 40;
    sky.style.top = camera.top.toFixed(0) + 'px';
    sky.style.height = Math.max(0, band).toFixed(0) + 'px';
    sizePlaques();
    measureZoom();
    measurePlaques();
    placeBulles();
    placePlaques();
    placeBords(); // après les plaques : les flèches de côté s'en écartent
    placeCoins();
    placeTag();
    placeSkip();
    syncLimits();
  }
  // aux limites, aria-disabled plutôt que disabled : le bouton garde le focus et reste lu
  function syncLimits() {
    const lv = camera.levels();
    limit(zOut, camera.s <= minScale(lv) + 0.001);
    limit(zIn, camera.s >= lv[lv.length - 1] - 0.001);
  }
  function limit(b, on) {
    if ((b.getAttribute('aria-disabled') === 'true') === on) return;
    if (on) b.setAttribute('aria-disabled', 'true');
    else b.removeAttribute('aria-disabled');
  }

  function defaultActive() { return active || 'place'; }
  function sectorPoint(s) { const [u, v] = SECTOR_CENTER[s]; return P(u, v); }

  function initialCamera() {
    camera.measure();
    const s = camera.defaultScale();
    camera.layout(s);
    // l'île d'origine entière, comme avant le Bourg ; sinon le quartier actif, ou toute l'île
    if (Math.abs(s - camera.fit0) < 0.001) camera.centerOn(0, BOUNDS.y + BOUNDS.h / 2);
    else if (s > camera.fit + 0.001) camera.centerOn(...sectorPoint(defaultActive()));
    else camera.centerOn(0, camera.bounds.y + camera.bounds.h / 2);
  }

  function zoomTo(dir, focusView) {
    const lv = camera.levels();
    let s = camera.s;
    if (dir === 'fit') s = lv[0];
    else if (dir === 'in') s = lv.find((x) => x > camera.s + 0.01) ?? lv[lv.length - 1];
    else s = [...lv].reverse().find((x) => x < camera.s - 0.01) ?? lv[0];
    const bas = s < minScale(lv) - 0.001; // mode de pose : pas plus loin que l'échelle proche
    s = Math.max(s, minScale(lv));
    camera.setScale(s, focusView);
    if (dir === 'fit' && !bas) camera.centerOn(0, camera.bounds.y + camera.bounds.h / 2);
    wake();
  }

  function focusSector(s) {
    if (!SECTOR_ORDER.includes(s) || destroyed) return;
    setActive(s);
    if (camera.s < NEAR_SCALE - 0.001) camera.setScale(NEAR_SCALE);
    const [x, y] = sectorPoint(s);
    camera.centerOn(x, y, !reduced);
    wake();
  }

  /** Cadre un objet de la carte (bâtiment ou emplacement, quai compris) au centre de la zone libre, et le nomme
   *  (sélection et étiquette, retirées comme les autres : Échap, toucher à côté, clearSelection()). */
  function focusEntity(eid) {
    if (destroyed) return;
    const p = scene.pointOf(eid);
    if (!p) return;
    setActive(scene.get(eid).e.sector);
    if (camera.s < NEAR_SCALE - 0.001) camera.setScale(NEAR_SCALE);
    camera.centerOn(p[0], p[1], !reduced);
    select(eid);
    wake();
  }

  // ---------------------------------------------------------------------------- commandes de la carte
  function setRow(open) {
    if (row.hidden === !open) return;
    if (!open && row.contains(doc.activeElement)) bView.focus({ preventScroll: true });
    row.hidden = !open;
    bView.setAttribute('aria-expanded', String(open));
    relayoutControls();
  }
  function control(kind) {
    if (pose && kind !== 'vue') finPose(true, { commande: true });
    if (kind === 'vue') setRow(row.hidden);
    else if (kind === 'build') ctl.build?.();
    else if (kind === 'quetes') ctl.quests?.();
    else if (kind === 'reglages') ctl.settings?.();
  }

  /** Amène un point du monde dans la zone libre s'il n'y est pas. */
  function reveal(x, y, margin = 50) {
    if (camera.isVisible(x, y, margin)) return;
    camera.centerOn(x, y, !reduced && !fx.instant);
  }

  // ---------------------------------------------------------------------------- sélection
  function placeTag() {
    if (!selected || tag.hidden) return;
    const p = scene.pointOf(selected, 1);
    if (!p) return;
    const [x, y] = camera.toContent(p[0], p[1]);
    const w = tag.offsetWidth, h = tag.offsetHeight, m = 12;
    let vl = x - w / 2 - camera.sx, vt = y - 10 - h - camera.sy;
    const right = zoomBox ? Math.min(camera.W, zoomBox[0]) : camera.W;
    vl = Math.max(m, Math.min(right - w - m, vl));
    if (vt < camera.top + m) vt = y + 14 - camera.sy; // pas de place au-dessus : l'étiquette passe sous l'objet
    tag.style.transform = `translate(${f(vl + camera.sx)}px, ${f(vt + camera.sy)}px)`;
  }
  /** L'objet sélectionné a pu changer (caisse dont l'échéance approche, Fanal au travail) : l'étiquette suit. */
  function syncTag() {
    if (!selected || tag.hidden) return;
    const text = objName(scene.get(selected).e);
    if (tag.textContent !== text) tag.textContent = text;
    placeTag();
  }
  function select(eid) {
    selected = eid && scene.get(eid) ? eid : null;
    scene.select(selected);
    if (!selected) { tag.hidden = true; return; }
    tag.textContent = objName(scene.get(selected).e);
    tag.style.maxWidth = Math.max(120, Math.min(240, camera.W - 24)).toFixed(0) + 'px';
    tag.hidden = false;
    placeTag();
  }

  // ---------------------------------------------------------------------------- navigation au clavier
  // Un seul arrêt de tabulation parmi les plaques et les objets (tabindex itinérant), flèches spatiales.
  let rovingId = null;
  function rovingItems() {
    if (pose) return [...coinEls.values()];
    const items = SECTOR_ORDER.map((s) => plaqueEls[s]).filter(Boolean);
    if (root.dataset.lod !== 'loin') for (const n of scene.nodes.values()) if (n.e.interactive) items.push(n.el);
    return items;
  }
  function syncRoving() {
    const items = rovingItems();
    let cur = items.find((n) => n.tabIndex === 0);
    if (!cur || !cur.isConnected) cur = items.find((n) => (n.dataset.id || n.dataset.sector) === rovingId) || items[0];
    for (const n of items) if (n !== cur && n.tabIndex !== -1) n.tabIndex = -1;
    if (cur && cur.tabIndex !== 0) cur.tabIndex = 0;
  }
  function centerOfEl(n) { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function moveFocus(from, key) {
    const items = rovingItems().filter((n) => n !== from && !n.closest('[hidden]'));
    if (!items.length) return;
    let best = null;
    if (key === 'Home' || key === 'End') best = key === 'Home' ? items[0] : items[items.length - 1];
    else {
      const [x0, y0] = centerOfEl(from);
      let bestScore = Infinity;
      for (const n of items) {
        const [x, y] = centerOfEl(n);
        const dx = x - x0, dy = y - y0;
        const along = key === 'ArrowRight' ? dx : key === 'ArrowLeft' ? -dx : key === 'ArrowDown' ? dy : -dy;
        const across = key === 'ArrowRight' || key === 'ArrowLeft' ? Math.abs(dy) : Math.abs(dx);
        if (along <= 4) continue;
        const score = along + across * 2.2;
        if (score < bestScore) { bestScore = score; best = n; }
      }
    }
    if (!best) return;
    from.tabIndex = -1;
    best.tabIndex = 0;
    rovingId = best.dataset.id || best.dataset.sector;
    best.focus({ preventScroll: true });
    revealEl(best);
  }
  function revealEl(n) {
    const r = n.getBoundingClientRect(), R = root.getBoundingClientRect();
    const cx = r.left + r.width / 2 - R.left, cy = r.top + r.height / 2 - R.top;
    const m = 40;
    if (cx < m || cx > camera.W - m || cy < camera.top + m || cy > camera.H - camera.bottom - m) {
      const [fxc, fyc] = camera.freeCenter();
      camera.scrollToView(camera.sx + cx - fxc, camera.sy + cy - fyc, !reduced);
    }
  }

  // ---------------------------------------------------------------------------- bouton « Passer l'animation »
  // Il doit rester touchable : sous la zone réservée du haut par défaut ; si l'interface le recouvre (panneau ouvert
  // en compact), il remonte dans la bande libre juste au-dessus, puis tout en haut. Vérifié par un test de toucher.
  // Il ne se pose jamais sur la colonne des commandes (téléphone couché : elle monte jusque sous le bandeau) : il passe
  // alors juste au-dessus d'elle.
  function placeSkip() {
    if (skipBtn.hidden || destroyed) return;
    const h = skipBtn.offsetHeight || 44;
    const R = root.getBoundingClientRect();
    const ctls = [zoom, row].filter((n) => !n.hidden).map((n) => n.getBoundingClientRect());
    const colTop = Math.min(...ctls.map((c) => c.top)) - R.top;
    for (const top of [camera.top + 8, colTop - h - 8, camera.top - h, 8]) {
      skipBtn.style.top = f(Math.max(0, top)) + 'px';
      const r = skipBtn.getBoundingClientRect();
      if (ctls.some((c) => r.right > c.left && r.left < c.right && r.bottom > c.top - 4 && r.top < c.bottom)) continue;
      const x = r.left + r.width / 2;
      const ok = [r.top + 6, r.top + r.height / 2, r.bottom - 6].every((y) => { const hit = doc.elementFromPoint(x, y); return hit && skipBtn.contains(hit); });
      if (ok) return;
    }
    skipBtn.style.top = '';
  }

  // ---------------------------------------------------------------------------- ambiance
  function wake(ms = AMBIENT_MS) {
    if (destroyed) return;
    if (root.dataset.ambient !== 'on') root.dataset.ambient = 'on';
    syncHab();
    win.clearTimeout(ambientTimer);
    if (!economie) return;
    ambientTimer = win.setTimeout(() => { if (!destroyed && !playing) { root.dataset.ambient = 'off'; syncHab(); } }, ms);
  }
  // Profondeur des habitants : minuterie tant que leurs animations tournent (île vivante, hors mouvement réduit, onglet
  // caché ou île hors de l'écran ; pas d'image demandée), arrêtée sinon. À l'arrêt, un dernier passage cale chaque
  // figurine où elle s'est arrêtée (ou à son poste, en mouvement réduit) ; au départ, un premier passage la recale.
  let habTimer = 0;
  function syncHab() {
    const vit = !destroyed && !reduced && root.dataset.ambient === 'on' && !root.hasAttribute('data-cache') && !root.hasAttribute('data-hors-vue');
    if (vit === !!habTimer) return;
    if (vit) habTimer = win.setInterval(() => scene.habDepths(), HAB_MS);
    else { win.clearInterval(habTimer); habTimer = 0; }
    if (!destroyed) scene.habDepths();
  }
  // Fanal touché (un personnage) : la nuit reste, il saute avec sa lanterne allumée (Alex, 28 décembre 2026) ; tout autre
  // toucher sur la carte la termine
  function surPerso(t) {
    const b = t?.closest?.('.ow-ent.is-btn');
    return !!b && scene.get(b.dataset.id)?.e.kind === 'char';
  }
  function clearVeille() {
    if (!shown || !shown.veille) return;
    shown.veille = false;
    if (target) target.veille = false;
    delete root.dataset.veille;
    apply(shown, { quiet: true });
  }

  // ---------------------------------------------------------------------------- mouvement réduit
  const mq = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function syncMotion() {
    const m = doc.documentElement.dataset.motion;
    reduced = forced !== null ? forced : m === 'reduce' ? true : m === 'full' ? false : !!(mq && mq.matches);
    root.dataset.mouvement = reduced ? 'reduit' : 'complet';
    fx.reduced = reduced;
    syncHab();
    if (!habTimer) scene.habDepths(); // île immobile : chaque figurine à son poste (réduit) ou là où elle s'est arrêtée
  }
  syncMotion();
  mq?.addEventListener?.('change', syncMotion);
  const motionObs = new win.MutationObserver(syncMotion);
  motionObs.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-motion'] });

  // ---------------------------------------------------------------------------- événements
  function skip() { if (playing || queued) fx.skip(); }

  function onClick(ev) {
    if (suppressClick) { suppressClick = false; ev.preventDefault(); return; }
    // commandes de la carte : avant le zoom et avant la garde des animations (elles restent utilisables)
    const c = ev.target.closest('[data-ow]');
    if (c) { control(c.dataset.ow); return; }
    const z = ev.target.closest('[data-zoom]');
    if (z) { if (z.getAttribute('aria-disabled') !== 'true') zoomTo(z.dataset.zoom); return; }
    if (pose) {
      const k = ev.target.closest('.ow-coin');
      if (k) choisirCoin(k.dataset.coin, ev);
      else if (ev.target.closest('.ow-pose-x')) finPose(true);
      return;
    }
    if (ev.target.closest('.ow-skip')) { skip(); return; }
    // bulle (lot L) : l'hôte récolte d'un coup ou ouvre la fiche (il garde le double toucher). Pendant le vol d'une récolte,
    // une autre bulle se touche (les récoltes s'enchaînent) ; pendant un autre moment, non.
    const bu = ev.target.closest('.ow-bulle');
    if (bu) {
      if (longs) return;
      clearVeille();
      const b = bullesDe(shown).find((x) => x.id === bu.dataset.de);
      if (!b?.bulle) return;
      const info = { type: 'bulle', id: b.id, sector: scene.get(b.id)?.e.sector, batiment: b.type, bulle: b.bulle.kind, direct: !!b.bulle.direct };
      options.onSelect?.(info);
      bus.emit('select', info);
      return;
    }
    if (playing) return;
    if (!surPerso(ev.target)) clearVeille();
    const bo = ev.target.closest('.ow-bord');
    if (bo) { allerBord(bo.dataset.cote); return; }
    const pl = ev.target.closest('.ow-plaque');
    if (pl) {
      const s = pl.dataset.sector;
      rovingTo(pl);
      focusSector(s);
      options.onSelect?.({ type: 'sector', id: s, sector: s });
      bus.emit('select', { type: 'sector', id: s, sector: s });
      return;
    }
    const b = ev.target.closest('.ow-ent.is-btn');
    if (b) {
      const n = scene.get(b.dataset.id);
      rovingTo(b);
      // Fanal (idée d'Alex, 28 décembre 2026) : un toucher le fait sautiller et l'hôte lui fait dire un mot ; rien n'est
      // sélectionné, aucune fiche ne s'ouvre
      if (n?.e.kind === 'char') {
        select(null);
        sautille(n);
        const info = selectInfo(n.e);
        options.onSelect?.(info);
        bus.emit('select', info);
        return;
      }
      // chaque toucher ouvre la feuille, même sur l'objet déjà sélectionné ; la sélection part par Échap,
      // un toucher à côté ou clearSelection() (feuille fermée)
      select(b.dataset.id);
      if (selected && n) {
        const info = selectInfo(n.e);
        options.onSelect?.(info);
        bus.emit('select', info);
      }
      return;
    }
    if (ev.target.closest('.ow-scroller')) select(null);
  }
  // Fanal touché : un bond et un petit rebond, sa lanterne qui se balance sur son cou, son halo qui s'éclaire. Le bond
  // s'ajoute au flottement (composite 'add' : ni à-coup au départ ni à l'arrivée) ; un toucher en plein saut le laisse
  // finir. Le halo gagne 0,28 d'opacité (0,32 → 0,6 le jour) : plus haut, son calque, au-dessus de l'île, voile le corps ;
  // ajouté plutôt que fixé, il ne baisse pas la nuit, où le halo est déjà à 1. En mouvement réduit, aucun déplacement :
  // la lanterne s'allume franchement une seconde (halo presque plein, verre et cœur clairs ; la nuit, où le halo est déjà
  // plein, le verre et le cœur se voient) ; l'hôte garde le mot.
  function sautille(n) {
    if ((n.saut || []).some((a) => a.playState === 'running')) return;
    if (reduced) {
      const verre = n.el.querySelector('.ow-fanal-verre'), coeur = n.el.querySelector('.ow-fanal-core');
      const tient = (k, de, a) => [{ [k]: de, easing: 'ease-out' }, { [k]: a, offset: 0.15 }, { [k]: a, offset: 0.6, easing: 'ease-in-out' }, { [k]: de }];
      n.saut = [
        n.halo?.animate(tient('opacity', 0, ECLAT_REDUIT), { duration: 1100, composite: 'add' }),
        verre?.animate(tient('opacity', 0.35, 0.95), { duration: 1100 }),
        coeur?.animate(tient('fill', win.getComputedStyle(coeur).fill, '#fffbe9'), { duration: 1100 }),
      ].filter(Boolean);
      return;
    }
    const corps = n.el.querySelector('.ow-char-bob'), tete = n.el.querySelector('.ow-fanal-tete');
    const monte = 'cubic-bezier(.2, .7, .4, 1)', tombe = 'cubic-bezier(.6, 0, .8, .4)';
    n.saut = [n.halo?.animate([{ opacity: 0 }, { opacity: 0.28, offset: 0.2 }, { opacity: 0 }], { duration: 900, easing: 'ease-out', composite: 'add' })];
    n.saut.push(
      corps?.animate([
        { transform: 'translateY(0) scaleY(1)' },
        { transform: 'translateY(0) scaleY(.9)', offset: 0.12, easing: monte },
        { transform: 'translateY(-11px) scaleY(1.04)', offset: 0.42, easing: tombe },
        { transform: 'translateY(0) scaleY(.94)', offset: 0.7, easing: monte },
        { transform: 'translateY(-3px) scaleY(1)', offset: 0.84, easing: tombe },
        { transform: 'translateY(0) scaleY(1)' },
      ], { duration: 620, composite: 'add' }),
      // le halo saute avec la lanterne (cœur à 32 px au-dessus des pieds : l'écrasement l'abaisse, l'étirement la
      // monte) ; resté en place, son centre passerait sur le corps
      n.halo?.animate([
        { transform: 'translateY(0)' },
        { transform: 'translateY(3.2px)', offset: 0.12, easing: monte },
        { transform: 'translateY(-12.3px)', offset: 0.42, easing: tombe },
        { transform: 'translateY(1.9px)', offset: 0.7, easing: monte },
        { transform: 'translateY(-3px)', offset: 0.84, easing: tombe },
        { transform: 'translateY(0)' },
      ], { duration: 620, composite: 'add' }),
      tete?.animate([
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(-11deg)', offset: 0.3 },
        { transform: 'rotate(8deg)', offset: 0.55 },
        { transform: 'rotate(-3deg)', offset: 0.78 },
        { transform: 'rotate(0deg)' },
      ], { duration: 980, easing: 'ease-in-out' }),
    );
    n.saut = n.saut.filter(Boolean);
  }
  function selectInfo(e) {
    if (e.landmark) return { type: 'landmark', id: e.id, sector: e.sector, model: e.model };
    if (e.batiment) return { type: 'batiment', id: e.id, sector: e.sector, model: e.model, batiment: e.batiment.type };
    if (e.ouvrage) return { type: 'ouvrage', id: e.id, sector: e.sector, model: e.model };
    if (e.chantier) return { type: 'chantier', id: e.chantier, sector: e.sector, model: e.model };
    return { type: 'object', id: e.id, sector: e.sector, model: e.kind === 'char' ? e.who : e.model, taskId: e.crate?.taskId ?? null };
  }
  function rovingTo(n) {
    for (const x of rovingItems()) if (x !== n && x.tabIndex === 0) x.tabIndex = -1;
    n.tabIndex = 0;
    rovingId = n.dataset.id || n.dataset.sector;
  }

  function onKey(ev) {
    if (ev.key === 'Escape' && ev.defaultPrevented) return; // la pose annulée (onPoseKey)
    if (ev.key === 'Escape') {
      // Échap dans la colonne, rangée « Vue » dépliée : elle se replie et le focus revient sur « Vue »
      if (!row.hidden && zoom.contains(doc.activeElement)) { setRow(false); bView.focus({ preventScroll: true }); ev.preventDefault(); return; }
      if (playing || queued) { skip(); ev.preventDefault(); return; }
      if (shown?.veille) { clearVeille(); return; }
      if (selected) { select(null); ev.preventDefault(); }
      return;
    }
    // pendant une animation, Espace ou Entrée la passe ; sur une commande de la carte ou du zoom, la touche l'active (comme le clic)
    if (playing) { if ((ev.key === ' ' || ev.key === 'Enter') && !ev.target.closest?.('[data-ow], [data-zoom]')) { skip(); ev.preventDefault(); } return; }
    const k = ev.key;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(k)) {
      if ((k === '+' || k === '=') && scroller.contains(doc.activeElement)) { zoomTo('in'); ev.preventDefault(); }
      else if (k === '-' && scroller.contains(doc.activeElement)) { zoomTo('out'); ev.preventDefault(); }
      return;
    }
    const from = doc.activeElement;
    if (!from || !scroller.contains(from) || from === scroller) return;
    ev.preventDefault();
    moveFocus(from, k);
    wake();
  }

  function onFocusIn(ev) {
    // pendant un moment, la caméra suit le moment : le focus rendu par une fiche qui se ferme (la bande du Hameau,
    // gagnée au quai) ne la ramène pas
    if (playing || queued) return;
    const n = ev.target;
    if (n.classList?.contains('ow-plaque') || n.classList?.contains('ow-ent') || n.classList?.contains('ow-coin')) revealEl(n);
  }

  // glisser à la souris pour se déplacer ; pincer à deux doigts pour zoomer
  let drag = null;
  const touches = new Map();
  let pinch = null;
  function onPointerDown(ev) {
    if (!row.hidden && !ev.target.closest('.ow-zoom')) setRow(false); // un toucher sur la carte replie la rangée « Vue »
    if (playing || queued) { skip(); }
    if (!surPerso(ev.target)) clearVeille();
    wake();
    if (ev.pointerType === 'touch') {
      touches.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (touches.size === 2) {
        const [a, b] = [...touches.values()];
        const R = root.getBoundingClientRect();
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: camera.s, mid: [(a[0] + b[0]) / 2 - R.left, (a[1] + b[1]) / 2 - R.top] };
      }
      return;
    }
    if (ev.pointerType !== 'mouse' || ev.button !== 0) return;
    if (ev.target.closest('.ow-zoom, .ow-skip, .ow-pose')) return;
    drag = { x: ev.clientX, y: ev.clientY, sl: scroller.scrollLeft, st: scroller.scrollTop, moved: false };
  }
  function onPointerMove(ev) {
    if (ev.pointerType === 'touch' && touches.has(ev.pointerId)) {
      touches.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pinch && touches.size === 2) {
        const [a, b] = [...touches.values()];
        const lv = camera.levels();
        const s = Math.max(minScale(lv), Math.min(lv[lv.length - 1], pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d));
        if (Math.abs(s - camera.s) > 0.004) camera.setScale(s, pinch.mid);
      }
      return;
    }
    if (!drag) return;
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 5) { drag.moved = true; root.dataset.glisse = '1'; }
    if (drag.moved) camera.scrollToView(drag.sl - dx, drag.st - dy, false);
  }
  function onPointerUp(ev) {
    if (ev.pointerType === 'touch') { touches.delete(ev.pointerId); if (touches.size < 2) pinch = null; return; }
    if (drag && drag.moved) { suppressClick = true; win.setTimeout(() => { suppressClick = false; }, 0); }
    if (drag) delete root.dataset.glisse;
    drag = null;
  }
  function onWheel(ev) {
    if (!ev.ctrlKey) { wake(); return; }
    ev.preventDefault();
    const R = root.getBoundingClientRect();
    const lv = camera.levels();
    const s = Math.max(minScale(lv), Math.min(lv[lv.length - 1], camera.s * Math.exp(-ev.deltaY * 0.0022)));
    camera.setScale(s, [ev.clientX - R.left, ev.clientY - R.top]);
  }
  function onScroll() {
    placePlaques();
    placeBords();
    placeTag();
    if (root.dataset.ambient !== 'on') wake();
  }

  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKey);
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('pointerdown', onPointerDown);
  win.addEventListener('pointermove', onPointerMove);
  win.addEventListener('pointerup', onPointerUp);
  win.addEventListener('pointercancel', onPointerUp);
  scroller.addEventListener('wheel', onWheel, { passive: false });
  scroller.addEventListener('scroll', onScroll, { passive: true });

  const ro = new win.ResizeObserver(() => {
    if (first || destroyed) return;
    const wasFit = camera.s <= camera.fit + 0.001;
    const [fx0, fy0] = camera.freeCenter();
    const [wx, wy] = camera.toWorld(fx0, fy0);
    camera.measure();
    const lv = camera.levels();
    const s = wasFit ? (camera.agrandie ? camera.fit : camera.defaultScale()) : Math.max(lv[0], Math.min(lv[lv.length - 1], camera.s));
    camera.layout(s);
    camera.centerOn(wx, wy);
  });
  ro.observe(root);
  // les zones couvertes changent sans que la carte change de taille (panneau caché, bandeau) : la caméra se recentre
  ro.observe(camera.probeTop);
  ro.observe(camera.probeBottom);
  const ctlRo = new win.ResizeObserver(relayoutControls);
  ctlRo.observe(ctlProbe);
  const io =win.IntersectionObserver ? new win.IntersectionObserver((list) => {
    for (const e of list) root.toggleAttribute('data-hors-vue', !e.isIntersecting);
    syncHab();
  }) : null;
  io?.observe(root);
  const onVis = () => { root.toggleAttribute('data-cache', doc.hidden); syncHab(); };
  doc.addEventListener('visibilitychange', onVis);

  // ---------------------------------------------------------------------------- jeu des événements
  const ctx = {
    t, fx, camera, scene, root, dusk, stars, plaqueEls,
    say, apply: (opts) => apply(shown, opts),
    get shown() { return shown; }, get target() { return target; }, get tasks() { return tasks; },
    get reduced() { return reduced; },
    updatePlaque, reveal,
    /** Montre l'île entière (le moment du Bourg) : l'échelle la plus éloignée, au centre de l'emprise. */
    eloigner() {
      camera.setScale(camera.fit);
      camera.centerOn(0, camera.bounds.y + camera.bounds.h / 2);
      syncLimits();
    },
    /** Cadre de près un point du monde (le moment du phare, lot O) : l'échelle proche au moins, comme focusEntity. */
    rapprocher(x, y) {
      if (camera.s < NEAR_SCALE - 0.001) camera.setScale(NEAR_SCALE);
      camera.centerOn(x, y, !reduced && !fx.instant);
    },
    /** Groupe d'une bande gagnée dans le terrain affiché (lot F), ou null. */
    bande: (bid) => terrainHost.querySelector(`[data-bande="${bid}"]`),
    onImpact(ev) { options.onImpact?.(ev); bus.emit('impact', ev); },
    setActive,
    threadFrom: null,
    objName,
    onStep: placeSkip, // le bouton « Passer l'animation » reste touchable à chaque étape
    bulleCentre,
    bulleHtml: (k) => bulleGlyph(k),
    /** Centre du compteur de la barre du haut où arrive une ressource, dans la vue (options.compteur), ou null. */
    compteur(res) {
      const n = options.compteur?.(res);
      const r = n?.getBoundingClientRect?.();
      if (!r || !r.width) return null;
      const R = root.getBoundingClientRect();
      return [r.left + r.width / 2 - R.left, r.top + r.height / 2 - R.top];
    },
  };

  function originFrom(from) {
    const R = root.getBoundingClientRect();
    if (Array.isArray(from)) return [from[0] - R.left, from[1] - R.top];
    if (from && typeof from.getBoundingClientRect === 'function') {
      const r = from.getBoundingClientRect();
      return [r.left + r.width / 2 - R.left, r.top + r.height / 2 - R.top];
    }
    if (win.innerWidth - R.right > 120) return [camera.W - 6, camera.H * 0.42]; // colonne de quêtes à droite
    return [camera.W / 2, camera.H - camera.bottom + 18]; // feuille de quêtes en bas
  }

  async function runPlay(list, opts) {
    queued--;
    if (destroyed) return;
    if (!shown) { applyPending(); return; }
    playing++;
    root.dataset.joue = '1';
    root.dataset.ambient = 'on';
    syncHab();
    // le vol d'une récolte (cueillette, lot L) dure une demi-seconde : pas de bouton « Passer l'animation » pour lui seul
    const long = list.some((e) => MOMENTS.has(e.type) && e.type !== 'cueillette');
    if (long) {
      longs++;
      skipBtn.hidden = false;
      placeSkip();
      win.setTimeout(placeSkip, 320); // un panneau qui s'ouvre en glissant peut le recouvrir après coup
    }
    clearVeille();
    fx.reset();
    if (pending) { tasks = pending.tasks; target = derive(pending); }
    ctx.threadFrom = () => originFrom(opts.from ?? options.threadFrom?.());
    try {
      await playEvents(ctx, list);
    } catch (err) {
      console.error(err);
    } finally {
      playing--;
      if (long) longs--;
      fx.reset();
      if (!playing) {
        skipBtn.hidden = true;
        delete root.dataset.joue;
        const veille = shown?.veille;
        if (pending) { target = derive(pending); if (veille) target.veille = true; }
        if (target) { shown = cloneView(target); apply(shown); }
        if (veille) root.dataset.veille = '1';
        wake();
        bus.emit('played', list);
      }
    }
  }

  // ---------------------------------------------------------------------------- interface publique
  const api = {
    /**
     * Dessin d'un objet de la carte (bâtiment), dans l'état du dernier render() : SVG autonome pour une fiche
     * (matières lues par la classe ow-thumb). Chaîne vide si l'objet n'existe pas.
     */
    thumb(id) {
      if (!pending) return '';
      const e = entitiesFor(derive(pending), pending.tasks).find((x) => x.id === id);
      if (!e || !e.model) return '';
      const a = artFor(e);
      return `<svg class="ow-thumb" viewBox="${a.x} ${a.y} ${a.w} ${a.h}" width="${a.w}" height="${a.h}" focusable="false" aria-hidden="true">${a.svg}</svg>`;
    },
    /** Dessin d'un type de bâtiment debout (catalogue « Construire »), indépendant de l'état du jeu. */
    thumbType(type) {
      const a = artFor({ model: type, variant: '' });
      return `<svg class="ow-thumb" viewBox="${a.x} ${a.y} ${a.w} ${a.h}" width="${a.w}" height="${a.h}" focusable="false" aria-hidden="true">${a.svg}</svg>`;
    },
    /**
     * Dessins de plusieurs états d'un ouvrage des Grands travaux (lot O : phare '0' à '4', '+chantier'), dans un même
     * cadre, celui qui les contient tous : côte à côte, ils se comparent à la même échelle (fiche du phare).
     */
    thumbOuvrage(id, variants) {
      const arts = [].concat(variants).map((variant) => artFor({ model: id, variant }));
      const x0 = Math.min(...arts.map((a) => a.x)), y0 = Math.min(...arts.map((a) => a.y));
      const w = Math.max(...arts.map((a) => a.x + a.w)) - x0, h = Math.max(...arts.map((a) => a.y + a.h)) - y0;
      return arts.map((a) => `<svg class="ow-thumb" viewBox="${f(x0)} ${f(y0)} ${f(w)} ${f(h)}" width="${f(w)}" height="${f(h)}" focusable="false" aria-hidden="true">${a.svg}</svg>`);
    },
    /** Dessin d'un décor (lot K, catalogue « Décors ») ; coin : celui où il est posé, pour la même forme que sur l'île. */
    thumbDecor(decor, coin) {
      const a = artFor({ model: decor, seed: coin ? graineCoin(coin) : 1 });
      return `<svg class="ow-thumb" viewBox="${a.x} ${a.y} ${a.w} ${a.h}" width="${a.w}" height="${a.h}" focusable="false" aria-hidden="true">${a.svg}</svg>`;
    },
    /**
     * Mode de pose d'un décor (lot K) : repères ronds sur les coins libres et une barre « titre · N coins libres ·
     * Annuler ». onChoix(coin, ev) : un repère touché (ev : le clic, detail 0 au clavier) ; onAnnuler({ commande }) :
     * « Annuler », Échap, ou une autre commande de la carte (commande : true).
     * Le mode finit seul quand plus aucun coin n'est libre (onAnnuler).
     */
    poser,
    /** Quitte le mode de pose sans rien appeler. */
    finPose() { finPose(false, { quiet: true }); },
    get pose() { return !!pose; },
    /** Mémorise le nouvel état ; l'applique au prochain micro-temps, ou à la fin des animations en cours. */
    render(game, taskList = [], ledger = []) {
      if (destroyed) return;
      pending = { game, tasks: Array.isArray(taskList) ? taskList : [], ledger: Array.isArray(ledger) ? ledger : [] };
      if (scheduled) return;
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        if (!playing && !queued) applyPending();
      });
    },
    /**
     * L'île qui grandit, une fois par appareil : ces bandes gagnées ne se dessinent pas encore (à appeler avant le premier
     * render) ; revoir() les montre par leur moment (« ile »). Rien n'est écrit dans la partie.
     */
    retenir(ids = []) { retenues = Array.isArray(ids) ? ids.filter((x) => typeof x === 'string') : []; },
    /** Joue le moment des bandes retenues, s'il y en a ; renvoie la promesse de play, ou null. */
    revoir() {
      if (destroyed || !retenues.length) return null;
      retenues = []; // le moment relit la partie (runPlay) : la cible a toutes ses bandes, la carte affichée pas encore
      return this.play([{ type: 'ile' }]);
    },
    /** Joue les événements dans l'ordre. Renvoie une promesse résolue à la fin (ou après un saut). */
    play(events, opts = {}) {
      if (destroyed) return Promise.resolve();
      const list = Array.isArray(events) ? events.filter((e) => e && typeof e === 'object') : [];
      queued++;
      const run = chain.then(() => runPlay(list, opts));
      chain = run.catch(() => {});
      return run;
    },
    /** true : mouvement réduit ; false : complet ; null : suivre le système et <html data-motion>. */
    setReducedMotion(v) { forced = v === null || v === undefined ? null : !!v; syncMotion(); },
    /** true : économie de batterie (l'île ne bouge que quelques secondes après un geste) ; false : île vivante. */
    setEconomie(v) { economie = !!v; wake(); },
    get economie() { return economie; },
    focusSector,
    focusEntity,
    /** Le panneau des quêtes est montré (true) ou caché (false) : état du bouton « Quêtes ». */
    setQuestsShown(on) { if (!destroyed) bQuests.setAttribute('aria-expanded', String(!!on)); },
    /** Retire la sélection et son étiquette (par exemple quand la feuille de l'objet se ferme). */
    clearSelection() { if (!destroyed) select(null); },
    /** Termine les animations en cours en 150 ms au plus. */
    skip,
    /** Écoute : 'impact' (gain arrivé), 'select', 'render', 'played'. Renvoie la fonction de retrait. */
    on: (type, fn) => bus.on(type, fn),
    get playing() { return playing > 0 || queued > 0; },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      fx.skip();
      ticker.stop();
      win.clearTimeout(ambientTimer);
      win.clearInterval(habTimer);
      root.removeEventListener('click', onClick);
      root.removeEventListener('keydown', onKey);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('pointerdown', onPointerDown);
      win.removeEventListener('pointermove', onPointerMove);
      win.removeEventListener('pointerup', onPointerUp);
      win.removeEventListener('pointercancel', onPointerUp);
      scroller.removeEventListener('wheel', onWheel);
      scroller.removeEventListener('scroll', onScroll);
      doc.removeEventListener('visibilitychange', onVis);
      mq?.removeEventListener?.('change', syncMotion);
      motionObs.disconnect();
      ro.disconnect();
      ctlRo.disconnect();
      io?.disconnect();
      camera.destroy();
      scene.clear();
      bus.clear();
      root.remove();
    },
  };
  return api;
}

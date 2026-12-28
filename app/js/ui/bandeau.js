// Bandeau du village (bible §10 ; l'Orée simplifiée, 26 décembre 2026) : Aujourd'hui, Cette semaine, Prochain rang. Posé sur
// le monde sous la voie d'annonce, toujours visible. Le cœur dit quoi (bandeau(), objectifs.js) ; ici, seulement l'écriture.
// En compact, la rangée montre Aujourd'hui et le prochain rang ; le chevron la déplie en carte, avec Cette semaine.
// À partir de 700 px, les trois sont sur la rangée. Couleur toujours doublée : la barre du rang a son texte, les barres des
// jours ont leur compte écrit (et lu, jour par jour), un pas fait a sa coche et le mot « fait » pour les lecteurs d'écran.
// Aujourd'hui (commentaires d'Alex : plus de quête suggérée, « ce qui a lieu aujourd'hui ») : ce qui se passe au village
// (faitsDuJour) ; le premier fait en gras, le deuxième dessous en petit. Toute la case est un bouton : il mène où le premier
// fait se règle (la liste filtrée sur « Aujourd'hui », la fiche du bâtiment, celle du phare), sinon il ouvre le panneau.
// Tant que les cinq premiers pas durent, elle garde le geste du guide, et Cette semaine leur avancée.
// Cette semaine (« le nombre de tâches faites sur une série de jours, faites contre ouvertes ») : une barre par jour, du
// lundi au dimanche, haute selon les quêtes payées ce jour-là, puis « 5 faites » et « 21 ouvertes ».
// La commande du visiteur, le repas de la semaine et l'objectif de saison ont quitté le bandeau : ils sont dans la fiche du
// rang (objectifsHtml, plus bas), où chaque ligne qui a un geste ouvre la fiche où il se fait.
// L'hiver (lot H) : une tempête annoncée ajoute une rangée sous les objectifs, à toutes les largeurs (core/hiver.js,
// alerteTempete) : les jours restants, la barre de trois crans doublée de « 1 sur 3 », et « Rentrer du bois » avec son prix
// (data-action="preparer", protégé du double toucher). Le jour même, l'issue : tenue, le bâtiment sous la neige (le bouton
// ouvre sa fiche, data-action="tempete-voir"), puis déneigé une fois le dégât réglé, ou passée sans rien abîmer.
// Le prochain rang : toute la case se touche (data-action="rang-go") et ouvre la fiche du rang (js/ui/sheets.js,
// openRang) : les habitants vers le rang suivant, ce que les quêtes gagnent en plus, et les objectifs.
import {
  bandeau as lireBandeau, commandeDeLaSemaine, alerteTempete, refusPreparer, findEntry, batimentsDuVillage, refusConstruire,
  degatsActifs, gameDay, refusServirRepas,
} from '../../core/index.js';
import { t, tn } from '../content.js';
import { $, esc, icon, setAttr, setHtml, setText, restart } from './dom.js';
import { numPossede } from './format.js';
import { coutText } from './batiment.js';
import { poserCout } from './achat.js';

/** Texte du geste proposé par un premier pas (prochainGeste du cœur). */
function gesteText(a) {
  if (a.geste === 'construire') return t(`pas.geste.${String(a.cible).replace(/-\d+$/, '')}`);
  if (a.geste === 'semer') return t(String(a.cible).startsWith('serre') ? 'pas.geste.semer.serre' : 'pas.geste.parcelle');
  return t(`pas.geste.${a.geste}`);
}

const nomDe = (id) => t(`bat.${String(id).replace(/-\d+$/, '')}.nom`);

// Le picto du disque d'Aujourd'hui, selon le premier fait (le premier pas garde la cible).
const DEGAT_PICTO = { panne: 'cle', ours: 'patte', gel: 'flocon', neige: 'pelle' };
const JOUR_PICTO = { echeances: 'calendar', escale: 'phare', recoltes: 'nourriture', imprevu: 'lueur' };
const pictoDuJour = (a) => (a.kind === 'pas' || !a.faits[0] ? 'target'
  : a.faits[0].id === 'degat' ? DEGAT_PICTO[a.faits[0].type] : JOUR_PICTO[a.faits[0].id]) || 'target';

/** Un fait du jour (faitsDuJour), en quelques mots. */
function faitText(f) {
  if (f.id === 'echeances') return tn('bandeau.jour.echeances', f.n);
  if (f.id === 'degat') return t(`bandeau.jour.degat.${f.type}`, { nom: nomDe(f.cible) });
  if (f.id === 'escale') return t('bandeau.jour.escale');
  if (f.id === 'recoltes') return tn('bandeau.jour.recoltes', f.n);
  if (f.id === 'imprevu') return t(`bandeau.jour.imprevu.${f.imprevu}`);
  return '';
}

/** Aujourd'hui : { texte, detail } pour la case du bandeau (detail : le geste verrouillé d'un premier pas, ou le 2e fait). */
function aujourdhuiText(a) {
  if (a.kind === 'pas') return { texte: gesteText(a), detail: a.raison };
  const [premier, second] = a.faits;
  return { texte: premier ? faitText(premier) : t('bandeau.jour.rien'), detail: second ? faitText(second) : null };
}

function semaineText(s) {
  if (s.kind === 'pas') return { faites: t('bandeau.semaine.pas', { n: s.faits, total: s.total }), ouvertes: '' };
  return { faites: tn('bandeau.semaine.faites', s.quetes), ouvertes: tn('bandeau.semaine.ouvertes', s.ouvertes) };
}

/** Les barres des jours : hauteur selon le compte (le plus haut jour de la semaine remplit la case), aujourd'hui marqué. */
function renderJours(box, s) {
  const lettres = t('bandeau.semaine.lettres').split(' ');
  if (box.children.length !== 7) box.innerHTML = lettres.map((l) => `<span class="bandeau-jour"><i></i><b>${esc(l)}</b></span>`).join('');
  const max = Math.max(1, ...s.parJour);
  [...box.children].forEach((el, k) => {
    el.style.setProperty('--part', String(s.parJour[k] / max));
    setAttr(el, 'data-jour', k === s.aujourdhui ? 'aujourdhui' : k > s.aujourdhui ? 'avenir' : null);
    setAttr(el, 'data-vide', s.parJour[k] ? null : 'true');
  });
}

function joursSr(s) {
  const noms = t('bandeau.semaine.noms').split(' ');
  return t('bandeau.semaine.sr', { liste: s.parJour.slice(0, s.aujourdhui + 1).map((n, k) => `${noms[k]} ${n}`).join(', ') });
}

// Au temps des sucres (mars et avril), l'objectif du printemps se fait par un geste, depuis la Place.
const tempsDesSucres = (now) => { const m = Number(gameDay(now).slice(5, 7)); return m >= 3 && m <= 4; };

function saisonText(s, sansSerre, now) {
  if (s.aVenir) return t('bandeau.saison.avenir', { saison: t(`saison.${s.id}`) });
  if (s.atteint) return t(`bandeau.saison.${s.objectif}.atteint`);
  if (sansSerre) return t('bandeau.saison.serre.sans');
  if (s.objectif === 'sucres' && !tempsDesSucres(now)) return t('bandeau.saison.sucres.fini');
  if (s.objectif === 'sucres' && s.familles) return t('bandeau.saison.sucres.familles');
  if (s.objectif === 'sucres' && s.stock >= s.max) return t('bandeau.saison.sucres.pret');
  return t(`bandeau.saison.${s.objectif}`, { stock: numPossede(s.stock), max: numPossede(s.max) });
}

/** Où mène chaque ligne-bouton des objectifs : son nom lu le dit. */
const OUVRE = { 'visiteur-go': 'quai', 'repas-go': 'place', 'sucres-go': 'place' };

/**
 * Les objectifs de la semaine et de la saison, pour la fiche du rang : une ligne par objectif, picto et texte, avec la
 * précision en petit dessous. Une ligne qui a un geste est un bouton qui ouvre la fiche où il se fait (le quai pour la
 * commande, la Place pour le repas et la partie de sucre) ; atteinte, elle prend la coche. Rien pendant les premiers pas.
 */
export function objectifsHtml(c) {
  const b = lireBandeau(c.tasks, c.game, c.ledger, c.now);
  if (b.semaine.kind !== 'semaine') return '';
  const ligne = ({ picto, texte, detail = '', action = null, fait = false }) => {
    const corps = `${icon(fait ? 'check' : picto, 'rang-obj-picto')}<span class="rang-obj-texte"><span>${esc(texte)}</span>${detail ? `<small>${esc(detail)}</small>` : ''}</span>`;
    return action
      ? `<li><button class="rang-obj rang-obj--go" type="button" data-action="${action}">${corps}<span class="sr-only">${esc(t(`rang.fiche.ouvre.${OUVRE[action]}`))}</span>${icon('chevron-down', 'rang-obj-chevron')}</button></li>`
      : `<li class="rang-obj"${fait ? ' data-fait' : ''}>${corps}</li>`;
  };
  const semaine = [];
  const v = commandeDeLaSemaine(c.game, c.ledger, c.now);
  if (v) {
    semaine.push(v.livree
      ? ligne({ picto: 'barque', texte: t(`bandeau.commande.livree.${v.id}`), fait: true })
      : ligne({ picto: 'barque', texte: tn('bandeau.commande', v.joursRestants), action: 'visiteur-go' }));
  }
  if (!refusServirRepas(c.game, c.ledger, {}, c.now)) semaine.push(ligne({ picto: 'repas', texte: t('bandeau.repas'), action: 'repas-go' }));
  const s = b.saison;
  const sansSerre = s.objectif === 'serre' && !batimentsDuVillage(c.game).some((x) => x.type === 'serre');
  const pourquoi = sansSerre && !s.atteint ? refusConstruire(c.game, 'serre', 'serre-1') : null; // l'atelier d'abord
  const sucres = s.objectif === 'sucres' && !s.atteint && tempsDesSucres(c.now);
  const saison = ligne({
    picto: s.objectif === 'sucres' ? 'erable' : 'target', texte: saisonText(s, sansSerre, c.now), fait: !!s.atteint,
    detail: s.objectif ? `${t(`bandeau.saison.${s.objectif}.titre`)}. ${t(`bandeau.saison.${s.objectif}.detail`)}${pourquoi ? ` ${pourquoi}` : ''}` : '',
    action: sucres ? 'sucres-go' : null,
  });
  const bloc = (titre, lignes) => `<section class="rang-objs"><h3 class="rang-objs-t">${esc(titre)}</h3><ul>${lignes.join('')}</ul></section>`;
  return `${semaine.length ? bloc(t('bandeau.semaine'), semaine) : ''}${bloc(t('bandeau.saison'), [saison])}`;
}

const ALERTE_ICON = { tenue: 'check', neige: 'pelle', deneige: 'check' };

/**
 * La rangée de la tempête : { titre, crans, max, etat, aide, issue, go: { action, params, label, html, raison } | null },
 * ou null hors alerte. Le jour même, l'issue vient du registre (clé tempete:{jour}, core/hiver.js) ; un bâtiment enseveli
 * puis déneigé (en payant ou par une quête) passe à « déneigé ».
 */
function alerteModel(c) {
  const a = alerteTempete(c.tasks, c.game, c.ledger, c.now);
  if (!a) return null;
  const m = {
    titre: t(`bandeau.tempete.titre.${a.joursRestants === 0 ? 'zero' : a.joursRestants === 1 ? 'one' : 'other'}`, { n: a.joursRestants }),
    crans: a.crans, max: a.max, hangar: a.hangar, etat: '', aide: '', issue: '', go: null,
    // une tempête venue de la vraie météo (lot Q) dit d'où elle vient, avec le crédit d'Open-Meteo
    source: a.ville ? t('bandeau.tempete.meteo', { ville: a.ville }) : '', // la ville de la prévision (lot Q)
    // « 0 cran », comme fr-CA ; le cran du hangar à chasse-neige (étape 2b) est dit, et marqué d'un motif dans la barre
    label: t(`bandeau.tempete.crans.label${a.crans <= 1 ? '' : '.other'}`, { n: a.crans, max: a.max })
      + (a.hangar ? t('bandeau.tempete.crans.hangar', { n: a.hangar }) : ''),
  };
  if (a.joursRestants === 0) {
    const e = findEntry(c.ledger, `tempete:${a.jour}`);
    m.issue = e ? e.resultat : 'souffle';
    if (!e) m.etat = t('bandeau.tempete.souffle');
    else if (e.resultat === 'tenue') m.etat = t('bandeau.tempete.tenue', { cout: coutText({ materials: e.materials }) });
    else if (e.resultat === 'passee') m.etat = t('bandeau.tempete.passee');
    else if (!degatsActifs(c.game, c.now).some((d) => d.id === e.degat)) { m.issue = 'deneige'; m.etat = t('bandeau.tempete.deneige'); }
    else {
      const nom = t(`bat.${String(e.cible).replace(/-\d+$/, '')}.nom`);
      m.etat = t('bandeau.tempete.neige', { nom });
      m.go = { action: 'tempete-voir', params: { id: e.cible }, label: t('bandeau.tempete.neige.label', { nom }), html: `${icon('pelle')}<span>${esc(t('bandeau.tempete.neige.geste'))}</span>`, raison: null };
    }
    return m;
  }
  m.aide = t('bandeau.tempete.aide');
  if (a.crans >= a.max) { m.etat = t('bandeau.tempete.pret'); m.issue = 'pret'; return m; }
  m.etat = t('bandeau.tempete.crans', { n: a.crans, max: a.max });
  const cout = coutText(a.prix);
  const raison = refusPreparer(c.tasks, c.game, c.ledger, { jour: a.jour, n: a.achetes + 1 }, c.now);
  m.go = {
    action: 'preparer', params: { jour: a.jour, n: a.achetes + 1 }, label: t('bandeau.tempete.geste.label', { cout }), raison, prix: a.prix,
    html: `${icon(raison ? 'lock' : 'materiaux')}<span class="bandeau-alerte-geste"><span>${esc(t('bandeau.tempete.geste'))}</span><small>${esc(cout)}</small></span>`,
  };
  return m;
}

/** Les cinq premiers pas, en liste (carte dépliée) : coche et « fait » pour un pas atteint, le pas courant en gras. */
function pasHtml(s) {
  return s.pas.map((p) => {
    const etat = p.fait ? 'is-done' : p.id === s.courant ? 'is-now' : '';
    const sr = p.fait ? t('bandeau.pas.fait') : p.id === s.courant ? t('bandeau.pas.courant') : '';
    return `<li class="bandeau-pas ${etat}"><span class="bandeau-pas-mark">${p.fait ? icon('check') : ''}</span><span>${esc(t(`pas.${p.id}.nom`))}${sr ? `<span class="sr-only"> (${esc(sr)})</span>` : ''}</span></li>`;
  }).join('');
}

/**
 * root : section#bandeau. Renvoie { render(ctx), toggle(force?), light(), action() } ; action() donne ce que mène la case
 * Aujourd'hui : le premier pas ({ kind: 'pas', geste, cible }), ou le premier fait du jour (faitsDuJour), ou null.
 */
export function createBandeau(root) {
  let last = null;
  let allume = false; // allumé par le 3e écran d'accueil avant même que la partie le note
  const q = (sel) => $(sel, root);

  function render(c) {
    const b = lireBandeau(c.tasks, c.game, c.ledger, c.now);
    last = b;
    // le bandeau s'allume quand l'accueil a été vu (3e écran ou « Passer ») ; avant, il est posé mais éteint
    setAttr(root, 'data-lit', String(allume || !!c.game.accueil));
    setAttr(q('.bandeau-more'), 'aria-label', t('bandeau.plus'));

    const a = aujourdhuiText(b.aujourdhui);
    setText(q('#bandeau-today'), a.texte);
    setAttr(q('.bandeau-today'), 'aria-label', `${t('bandeau.aria', { texte: a.texte })}${a.detail ? `. ${a.detail}` : ''}`);
    setText(q('.bandeau-raison'), a.detail || '');
    q('.bandeau-raison').hidden = !a.detail;
    setAttr(q('.bandeau-today'), 'data-kind', b.aujourdhui.kind === 'pas' ? 'pas' : b.aujourdhui.faits[0]?.id || 'rien');
    setAttr(q('.bandeau-mark use'), 'href', `design/icons.svg#i-${pictoDuJour(b.aujourdhui)}`);

    const s = b.semaine;
    const st = semaineText(s);
    setText(q('#bandeau-semaine'), st.faites);
    setText(q('#bandeau-ouvertes'), st.ouvertes);
    q('#bandeau-ouvertes').hidden = !st.ouvertes;
    const jours = q('.bandeau-jours');
    jours.hidden = s.kind !== 'semaine';
    if (s.kind === 'semaine') renderJours(jours, s);
    setText(q('#bandeau-jours-sr'), s.kind === 'semaine' ? joursSr(s) : '');
    const liste = q('.bandeau-pas-liste');
    liste.hidden = s.kind !== 'pas';
    setHtml(liste, s.kind === 'pas' ? pasHtml(s) : '');

    renderAlerte(alerteModel(c));

    const r = b.rang;
    setText(q('#bandeau-rang-nom'), r.suivant);
    setText(q('#bandeau-rang'), tn('bandeau.rang.encore', r.encore));
    q('.bandeau-bar > i').style.setProperty('--part', String(Math.max(0, Math.min(1, r.part))));
  }

  function renderAlerte(m) {
    const box = q('#bandeau-alerte');
    setAttr(root, 'data-alerte', m ? (m.issue || 'annonce') : null);
    box.hidden = !m;
    if (!m) return;
    setText(q('#bandeau-alerte-titre'), m.titre);
    setHtml(q('.bandeau-alerte-mark'), icon(ALERTE_ICON[m.issue] || 'flocon'));
    q('.bandeau-crans').querySelectorAll('i').forEach((el, k) => {
      setAttr(el, 'data-on', k < m.crans ? 'true' : null);
      setAttr(el, 'data-hangar', k < m.hangar ? 'true' : null);
    });
    setText(q('.bandeau-alerte-etat'), m.etat);
    setText(q('.bandeau-alerte-aide'), m.aide ? `${m.label}. ${m.aide}` : m.label);
    setText(q('.bandeau-alerte-source-texte'), m.source);
    q('.bandeau-alerte-source').hidden = !m.source;
    setText(q('#bandeau-alerte-raison'), m.go?.raison || '');
    const go = q('.bandeau-alerte-go');
    go.hidden = !m.go;
    if (!m.go) return;
    setAttr(go, 'data-action', m.go.action);
    setAttr(go, 'data-params', JSON.stringify(m.go.params));
    setAttr(go, 'aria-label', m.go.label);
    setAttr(go, 'aria-disabled', m.go.raison ? 'true' : null);
    setAttr(go, 'aria-describedby', m.go.raison ? 'bandeau-alerte-raison' : null);
    poserCout(go, m.go.raison ? null : m.go.prix);
    setHtml(go, m.go.html);
  }

  function toggle(force) {
    const open = force ?? root.dataset.open !== 'true';
    setAttr(root, 'data-open', open ? 'true' : null);
    setAttr(q('.bandeau-more'), 'aria-expanded', String(open));
    return open;
  }

  /** 3e écran d'accueil : le bandeau s'allume (balayage de lumière ; en mouvement réduit, un simple fondu). */
  function light() {
    allume = true;
    setAttr(root, 'data-lit', 'true');
    restart(root, 'is-lighting');
  }

  function action() {
    if (!last) return null;
    return last.aujourdhui.kind === 'pas' ? last.aujourdhui : last.aujourdhui.faits[0] || null;
  }

  return { render, toggle, light, action };
}

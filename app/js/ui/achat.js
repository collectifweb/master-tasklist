// Confirmer un achat (commentaire n° 19 d'Alex, l'Orée simplifiée, envoi 3 ; décision du 26 décembre 2026 : un deuxième
// toucher sur le même bouton, pas de fenêtre de plus). Un bouton qui dépense porte son prix (data-cout, attrCout) ; le
// premier toucher le change en « Confirmer · » et les pastilles du prix, le second paie. Il revient tout seul après
// ARME_MS, ou dès qu'on touche ailleurs, qu'on appuie sur Échap (la feuille reste ouverte) ou que sa feuille se ferme.
// Un bouton redessiné entre les deux (prix changé, autre offre choisie) est un autre bouton : il redemande. Le second
// toucher d'un double toucher (moins de CONFIRME_MIN_MS) ne confirme pas. Au clavier, Entrée deux fois. Le nom lu
// devient « Confirmer : 20 Énergie et 60 Matériaux », et le lecteur d'écran entend la consigne (confirmer, troisième
// argument). Récolter, ouvrir, choisir une offre ou reposer un décor de la remise ne coûtent rien : pas de data-cout,
// pas de confirmation.
import { t } from '../content.js';
import { esc, icon } from './dom.js';
import { numManque } from './format.js';

export const ARME_MS = 6000;
export const CONFIRME_MIN_MS = 450;

const CLES = { permis: 'permis', energy: 'energie', materials: 'materiaux', food: 'nourriture' };
const ORDRE = ['permis', 'energie', 'materiaux', 'nourriture'];

/** Le prix en [{ res, n }] (ordre de la barre), d'un prix du cœur ({ energy, materials… }) ou de pastilles ({ res, n }). */
export function prixListe(x) {
  const liste = Array.isArray(x)
    ? x.map((p) => ({ res: p.res, n: Number(p.n) }))
    : Object.entries(x || {}).filter(([k]) => CLES[k]).map(([k, n]) => ({ res: CLES[k], n: Number(n) }));
  return liste.filter((p) => ORDRE.includes(p.res) && p.n > 0).sort((a, b) => ORDRE.indexOf(a.res) - ORDRE.indexOf(b.res));
}

/** L'attribut à poser sur un bouton qui dépense ; rien quand le prix est nul. */
export function attrCout(x) {
  const liste = prixListe(x);
  return liste.length ? ` data-cout="${esc(JSON.stringify(liste))}"` : '';
}

/** Le même, sur un bouton déjà dans la page (catalogue, décors : les rangées se mettent à jour sans être redessinées). */
export function poserCout(btn, x) {
  const liste = prixListe(x);
  if (liste.length) btn.dataset.cout = JSON.stringify(liste);
  else delete btn.dataset.cout;
}

const nom = (p) => (p.res === 'permis' ? t('quartier.cout.permis', { n: numManque(p.n) })
  : `${numManque(p.n)} ${t(p.res === 'energie' ? 'resource.energy' : p.res === 'nourriture' ? 'resource.food'
    : Math.ceil(p.n) < 2 ? 'resource.materials.one' : 'resource.materials.other')}`);

/** « 2 permis, 20 Énergie et 60 Matériaux » */
export function prixTexte(liste) {
  const parts = liste.map(nom);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} et ${parts.at(-1)}` : parts.join('');
}

let arme = null; // { btn, at, label, minW, minH, timer, dlg }

function lire(btn) {
  try { return prixListe(JSON.parse(btn.dataset.cout || '[]')); } catch { return []; }
}

/** Le bouton armé revient comme avant. */
export function desarmer() {
  if (!arme) return;
  const { btn, label, minW, minH, timer, dlg } = arme;
  arme = null;
  clearTimeout(timer);
  dlg?.removeEventListener('close', desarmer);
  btn.querySelector(':scope > .achat-confirmer')?.remove();
  delete btn.dataset.confirmer;
  if (label === null) btn.removeAttribute('aria-label'); else btn.setAttribute('aria-label', label);
  btn.style.minWidth = minW;
  btn.style.minHeight = minH;
}

function armer(btn, liste, dire) {
  ecouter();
  const r = btn.getBoundingClientRect();
  const dlg = btn.closest('dialog');
  arme = {
    btn, at: Date.now(), label: btn.getAttribute('aria-label'), minW: btn.style.minWidth, minH: btn.style.minHeight,
    timer: setTimeout(desarmer, ARME_MS), dlg,
  };
  dlg?.addEventListener('close', desarmer);
  // la place du bouton est gardée : sa rangée ne saute pas sous le doigt
  btn.style.minWidth = `${Math.round(r.width)}px`;
  btn.style.minHeight = `${Math.round(r.height)}px`;
  const texte = prixTexte(liste);
  const pastilles = liste.map((p) => `<span class="achat-res" data-res="${p.res}">${icon(p.res)}<b>${esc(numManque(p.n))}</b></span>`);
  btn.insertAdjacentHTML('beforeend', `<span class="achat-confirmer" aria-hidden="true">${icon('check')}<span class="achat-mot">${
    esc(t('achat.confirmer'))}</span><span class="achat-prix">${pastilles.join('')}</span></span>`);
  btn.dataset.confirmer = '';
  // un petit bouton (« Échanger », « Réparer ») s'élargit quand « Confirmer » et le prix n'y tiennent pas. Sa largeur
  // naturelle se mesure à part : centré, le contenu déborde des deux côtés, et scrollWidth ne compte que la droite.
  const voile = btn.lastElementChild;
  voile.style.width = 'max-content';
  const besoin = Math.ceil(voile.getBoundingClientRect().width);
  voile.style.width = '';
  if (besoin > r.width) btn.style.minWidth = `${besoin}px`;
  btn.setAttribute('aria-label', t('achat.confirmer.label', { cout: texte }));
  dire?.(t('achat.confirmer.sr', { cout: texte }));
}

/**
 * Au toucher d'un bouton qui dépense (après sa protection contre le double toucher et son refus) : true quand l'achat peut
 * se faire (pas de prix, ou deuxième toucher), false quand le bouton vient de s'armer ou que le toucher arrive trop tôt.
 */
export function confirmer(e, btn, dire) {
  const liste = lire(btn);
  if (!liste.length) return true;
  if (arme && arme.btn === btn && btn.isConnected) {
    if (Date.now() - arme.at < CONFIRME_MIN_MS) return false;
    desarmer();
    return true;
  }
  desarmer();
  armer(btn, liste, dire);
  return false;
}

// Toucher ailleurs : le bouton armé revient (le toucher sur lui-même passe à main.js, qui confirme). Échap le fait revenir
// sans fermer la feuille : un deuxième Échap la ferme. Posés au premier armement, pas au chargement : les fiches qui
// importent ce module se chargent aussi dans les essais du cœur, sous Node, sans vrai document.
let ecoute = false;
function ecouter() {
  if (ecoute) return;
  ecoute = true;
  document.addEventListener('click', (e) => { if (arme && !arme.btn.contains(e.target)) desarmer(); }, true);
  document.addEventListener('keydown', (e) => {
    if (!arme || e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    desarmer();
  }, true);
}

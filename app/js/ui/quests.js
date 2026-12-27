// Rendu de la liste des quêtes (« Toutes les quêtes »), par identifiant. Le panneau commence par elle : la quête mise en
// avant et ses deux autres choix (Victoire rapide, Grand chantier) sont retirés (l'Orée simplifiée, 26 décembre 2026).
import { listQuests } from '../../core/index.js';
import { t } from '../content.js';
import { $, esc, icon, setText, setAttr, setHtml, reconcile } from './dom.js';
import { taskModel, metaItems } from './model.js';

const metaSpan = (it) =>
  `<span class="meta-item${it.cls ? ' ' + it.cls : ''}">${it.icon ? icon(it.icon) : ''}${it.sr ? `<span class="sr-only">${esc(it.sr)}</span>` : ''}${esc(it.text)}</span>`;

// ───────── Liste ─────────
function rowSkeleton(m) {
  const title = esc(m.title);
  const check = m.state === 'done'
    ? `<span class="quest-check" role="img" aria-label="${esc(t('status.done'))}"><span class="quest-check-ring">${icon('check')}</span></span>`
    : m.state === 'archived'
      ? `<span class="quest-icon" role="img" aria-label="${esc(t('status.archived'))}">${icon('archive')}</span>`
      : `<button class="quest-check" type="button" data-action="complete"><span class="quest-check-ring">${icon('check')}</span></button>`;
  const cote = m.cote !== null ? `<span class="cote cote--sm"><span class="cote-value"></span><span class="sr-only">de Cote</span></span>` : '';
  let aside = '';
  if (m.state === 'done') {
    aside = m.remballer
      ? `<div class="quest-aside"><button class="btn btn--quiet btn--small" type="button" data-action="remballer">${icon('undo')}${esc(t('quest.undo'))}</button></div>`
      : `<div class="quest-aside"><button class="btn btn--quiet btn--small" type="button" data-action="reopen">${icon('undo')}${esc(t('quest.reopen'))}</button></div>`;
  } else if (m.state === 'archived') {
    aside = `<div class="quest-aside"><button class="btn btn--quiet btn--small" type="button" data-action="unarchive">${icon('unarchive')}${esc(t('quest.unarchive'))}</button></div>`;
  }
  return `${check}<button class="quest-main" type="button" data-action="open"><span class="quest-text"><span class="quest-title">${title}</span><span class="meta"></span></span>${cote}</button>${aside}`;
}

function makeRow(m) {
  const li = document.createElement('li');
  li.className = 'quest';
  li.dataset.taskId = m.id;
  return li;
}

function patchRow(li, m, now) {
  const struct = `${m.state}|${m.remballer ? 'r' : ''}`;
  if (li._struct !== struct) { li.innerHTML = rowSkeleton(m); li._struct = struct; }
  setAttr(li, 'data-state', m.state);
  setAttr(li, 'data-late', m.deadline && m.deadline.late ? 'true' : null);
  setText($('.quest-title', li), m.title);
  setHtml($('.meta', li), metaItems(m, { now }).map(metaSpan).join(''));
  const cv = $('.cote-value', li);
  if (cv) setText(cv, String(m.cote));
  const check = $('button.quest-check', li);
  if (check) {
    setAttr(check, 'aria-label', `Marquer «\u00a0${m.title}\u00a0» comme faite`);
    setAttr(check, 'aria-disabled', m.readonly ? 'true' : null);
  }
}

export function renderList(root, ctx, ui) {
  const { tasks, now } = ctx;
  const ul = $('#quest-list', root);
  // « Archivées » n'apparaît qu'à partir de la première quête archivée ; si la dernière sort des archives pendant
  // qu'on les regarde, retour à « À faire » (sinon : liste vide et plus de contrôle pour en sortir)
  const archived = tasks.filter((x) => x.status === 'archived').length;
  $('#seg-archived', root).hidden = archived === 0;
  if (archived === 0 && ui.status === 'archived') {
    ui.status = 'todo';
    const todo = root.querySelector('input[name="statut"][value="todo"]');
    if (todo) todo.checked = true;
  }
  const filters = { status: ui.status, quick: ui.quick, lowEnergy: ui.lowEnergy, thisWeek: ui.thisWeek, today: ui.today, quartier: ui.quartier, search: ui.search };
  let items = listQuests(tasks, { sort: ui.sort, filters }, now);
  if (ui.sort === 'cote' && ui.status === 'done') items = items.slice().sort((a, b) => String(b.doneAt || '').localeCompare(String(a.doneAt || '')));
  if (ui.sort === 'cote' && ui.status === 'archived') items = items.slice().sort((a, b) => String(b.archivedAt || '').localeCompare(String(a.archivedAt || '')));
  reconcile(ul, items, (t0) => t0.id, makeRow.bind(null), (li, task) => patchRow(li, taskModel(task, ctx), now));

  // l'icône de filtre des quartiers se remplit tant qu'un quartier filtre la liste (sa puce cochée le dit en mots)
  const qf = $('[data-action="quartiers-filtre"]', root);
  if (qf) setAttr(qf, 'data-actif', ui.quartier ? 'true' : null);

  // compteurs du contrôle de statut (sans les autres filtres)
  const count = (s) => tasks.filter((x) => x.status === s).length;
  for (const s of ['todo', 'done', 'archived']) setText($(`[data-count="${s}"]`, root), String(count(s)));

  // état vide
  const empty = $('#list-empty', root);
  const filtered = ui.quick || ui.lowEnergy || ui.thisWeek || ui.today || ui.quartier || ui.search;
  ul.hidden = items.length === 0;
  empty.hidden = items.length > 0;
  if (!items.length) {
    const title = $('.empty-title', empty);
    const text = $('.empty-text', empty);
    const clear = $('[data-action="clear-filters"]', empty);
    if (filtered) {
      setText(title, t('state.empty.filter'));
      setText(text, ui.search ? t('state.empty.search', { recherche: ui.search }) : t('empty.filter.some'));
      clear.hidden = false;
    } else {
      setText(title, ui.status === 'done' ? t('state.empty.done') : ui.status === 'archived' ? t('state.empty.archived') : t('state.empty.list'));
      setText(text, '');
      clear.hidden = true;
    }
  }
  return items;
}

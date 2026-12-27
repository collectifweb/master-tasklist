// Modèle d'affichage d'une quête : tout ce que les rendus ont besoin de savoir, calculé une fois.
import {
  cote, quartierOfTask, canReverse, dayOnly, gameDay, primeDeLaSemaine, PRIME,
} from '../../core/index.js';
import { t, quartierName } from '../content.js';
import { durationText, deadlineInfo, recurrenceText, stepsProgress, shortDate, timeOf } from './format.js';

export function taskModel(task, ctx) {
  const { now, ledger } = ctx;
  const quartier = quartierOfTask(task);
  const state = task.status === 'done' ? 'done' : task.status === 'archived' ? 'archived' : 'todo';
  const dl = state === 'todo' ? deadlineInfo(task, now) : null;
  const steps = stepsProgress(task);
  const occ = task.occurrence ?? 1;
  const remballer = task.status === 'done' && !task.readonly && canReverse(ledger, task.id, occ, now);
  return {
    id: task.id,
    task,
    title: task.task,
    state,
    quartier,
    quartierName: quartierName(quartier),
    cote: state === 'todo' ? cote(task, now) : null,
    duration: durationText(task.length),
    deadline: dl,
    recurrence: recurrenceText(task.recurrence),
    steps,
    readonly: !!task.readonly,
    remballer,
    // la prime de la semaine (cadence.js, dès le Bourg) : cette quête rapporte plus jusqu'au dimanche
    prime: state === 'todo' && !!ctx.game && primeDeLaSemaine(ctx.game, gameDay(now)).ids.includes(task.id),
  };
}

/** Éléments de la ligne de méta, dans l'ordre : { cls?, icon, text, sr? }. */
export function metaItems(m, { now, withQuartier = true, done = true } = {}) {
  const items = [];
  const task = m.task;
  if (withQuartier) items.push({ icon: m.quartier, text: m.quartierName }); // picto du même nom que le quartier
  // la prime : la lueur et « +50 % » ; le lecteur d'écran entend « Prime de la semaine jusqu'à dimanche » devant
  if (m.prime) items.push({ cls: 'meta-item--prime', icon: 'lueur', text: t('quest.prime', { n: Math.round((PRIME.facteur - 1) * 100) }), sr: t('quest.prime.sr') });
  if (m.state === 'todo') items.push({ icon: 'clock', text: m.duration });
  if (m.deadline) items.push({ cls: m.deadline.late ? 'meta-item--late' : '', icon: m.deadline.late ? 'crate' : 'calendar', text: m.deadline.text });
  if (m.recurrence) items.push({ icon: 'repeat', text: m.recurrence.toLowerCase() });
  if (m.steps) items.push({ icon: 'steps', text: `${m.steps.done}/${m.steps.total}`, sr: 'Étapes\u00a0: ' });
  if (m.readonly) items.push({ icon: 'lock', text: t('readonly.tag') });
  if (done && m.state === 'done') {
    const at = task.doneAt;
    if (at) {
      const same = gameDay(at) === gameDay(now);
      items.push({ text: same ? t('done.at', { heure: timeOf(at) }) : t('done.on', { date: shortDate(gameDay(at)) }) });
    }
  }
  if (done && m.state === 'archived') {
    const at = task.archivedAt;
    items.push({ text: at ? t('archived.on', { date: shortDate(gameDay(at)) }) : t('status.archived') });
  }
  return items;
}

import { View } from '../core/View.js';
import { esc, plural } from '../core/dom.js';
import { meter } from '../components/feedback.js';
import { icons } from '../components/icons.js';
import { questionCard, parseAnswer } from '../components/questionCard.js';

/**
 * Liste des séries d'exercices, une par module.
 */
export class ExercisesIndexView extends View {
  title() {
    return 'Exercices';
  }

  render() {
    const { catalog, progressService } = this.context;
    const rows = catalog.modules().map((module) => {
      const stats = progressService.moduleStats(module.id);
      return `
        <li class="exercise-row">
          <div class="exercise-row-body">
            <p class="exercise-row-title"><span class="module-number">${module.number}</span>${esc(module.title)}</p>
            ${meter({ label: 'Exercices réussis', done: stats.exercises.done, total: stats.exercises.total })}
          </div>
          <a class="btn ${stats.exercises.done === stats.exercises.total && stats.exercises.total > 0 ? 'btn-secondary' : 'btn-primary'}" href="#exercises-${esc(module.id)}">
            ${stats.exercises.attempted === 0 ? 'Commencer' : stats.exercises.done === stats.exercises.total ? 'Revoir' : 'Continuer'}
          </a>
        </li>`;
    }).join('');

    return `
      <div class="page">
        <header class="page-header">
          <h1>Exercices</h1>
          <p>Des questions courtes pour vérifier chaque notion : « que va afficher ce code ? », concepts et vrai ou faux. Chaque réponse est corrigée et expliquée. Tous les extraits de code ont été exécutés pour garantir les réponses.</p>
        </header>
        <ol class="exercise-list">${rows}</ol>
      </div>`;
  }
}

/**
 * Série d'exercices d'un module.
 */
export class ExerciseSetView extends View {
  constructor(context, moduleId) {
    super(context);
    this.module = context.catalog.moduleById(moduleId);
    /** @type {Map<string, {selected: string, result: {correct: boolean}}>} */
    this.answers = new Map();
  }

  title() {
    return this.module ? `Exercices du module ${this.module.number}` : 'Exercices';
  }

  render() {
    if (!this.module) {
      return '<div class="page"><div class="empty-state"><h1>Série introuvable</h1><a class="btn btn-primary" href="#exercises">Voir les exercices</a></div></div>';
    }
    const { catalog, progressService } = this.context;
    const exercises = catalog.exercisesByModule(this.module.id);
    const progress = progressService.current();
    const stats = progressService.moduleStats(this.module.id);
    const modules = catalog.modules();
    const next = modules[modules.indexOf(this.module) + 1];

    const cards = exercises.map((exercise, index) => {
      const state = this.answers.get(exercise.id);
      const alreadyCorrect = progress.exercises[exercise.id]?.correct;
      const actions = state
        ? `<div class="btn-row"><button type="button" class="btn btn-ghost" data-retry="${esc(exercise.id)}">${icons.reset} Réessayer</button></div>`
        : `<div class="btn-row"><button type="button" class="btn btn-primary" data-submit="${esc(exercise.id)}">Valider ma réponse</button>
           ${alreadyCorrect ? '<span class="chip chip-solved">Déjà réussi</span>' : ''}</div>`;
      return questionCard({
        exercise,
        heading: `Question ${index + 1}`,
        selected: state?.selected ?? null,
        result: state?.result ?? null,
        extra: actions,
      });
    }).join('');

    return `
      <div class="page exercise-page">
        <nav class="breadcrumb" aria-label="Fil d’Ariane"><a href="#exercises">Exercices</a> / Module ${this.module.number}</nav>
        <header class="page-header">
          <h1>${esc(this.module.title)}</h1>
          <p>${plural(exercises.length, 'question')}. Prenez le temps de raisonner avant de valider : en entretien, on vous demandera de justifier votre réponse.</p>
          <div class="exercise-summary">${meter({ label: 'Réussies', done: stats.exercises.done, total: stats.exercises.total })}</div>
        </header>
        <div class="question-list">${cards}</div>
        <nav class="module-pager" aria-label="Suite">
          <a class="btn btn-ghost" href="#module-${esc(this.module.id)}">${icons.arrowLeft} Relire le cours</a>
          ${next ? `<a class="btn btn-primary" href="#module-${esc(next.id)}">Module ${next.number} ${icons.arrowRight}</a>` : '<a class="btn btn-primary" href="#exam">Passer l’évaluation</a>'}
        </nav>
      </div>`;
  }

  afterRender() {
    this.on('click', '[data-submit]', (_event, button) => {
      const id = button.getAttribute('data-submit');
      const exercise = this.context.catalog.exerciseById(id);
      const checked = /** @type {HTMLInputElement | null} */ (this.$(`#q-${CSS.escape(id)} input:checked`));
      if (!checked) {
        this.context.notifier.toast('Choisissez une réponse avant de valider.', 'error');
        return;
      }
      const result = this.context.quizService.submit(exercise, parseAnswer(exercise, checked.value));
      this.answers.set(id, { selected: checked.value, result });
      this.refreshKeepingScroll(id);
    });

    this.on('click', '[data-retry]', (_event, button) => {
      const id = button.getAttribute('data-retry');
      this.answers.delete(id);
      this.refreshKeepingScroll(id);
    });
  }

  /** Re-rend la page et replace le focus sur la question concernée. */
  refreshKeepingScroll(id) {
    const scroll = window.scrollY;
    this.refresh();
    window.scrollTo(0, scroll);
    const target = this.$(`[data-retry="${CSS.escape(id)}"]`) ?? this.$(`#q-${CSS.escape(id)} input`);
    target?.focus({ preventScroll: true });
  }
}

import { View } from '../core/View.js';
import { clock, esc, formatDate, percent, plural } from '../core/dom.js';
import { meter } from '../components/feedback.js';
import { icons } from '../components/icons.js';
import { questionCard, parseAnswer } from '../components/questionCard.js';
import { EXAM_DEFAULTS } from '../../domain/services/ExamService.js';

/**
 * Évaluation chronométrée : introduction, passage, puis correction détaillée.
 */
export class ExamView extends View {
  constructor(context) {
    super(context);
    /** @type {'intro' | 'running' | 'result'} */
    this.state = 'intro';
    this.exam = null;
    /** @type {Record<string, string>} valeurs brutes des réponses */
    this.answers = {};
    this.index = 0;
    this.result = null;
    this.timer = null;
  }

  title() {
    return 'Évaluation';
  }

  render() {
    if (this.state === 'running') return this.renderRunning();
    if (this.state === 'result') return this.renderResult();
    return this.renderIntro();
  }

  renderIntro() {
    const { progressService, catalog } = this.context;
    const exams = [...progressService.current().exams].reverse();
    const history = exams.length === 0 ? '<p class="muted">Vous n’avez pas encore passé d’examen.</p>' : `
      <div class="table-wrap">
        <table>
          <thead><tr><th scope="col">Date</th><th scope="col">Score</th><th scope="col">Réussite</th><th scope="col">Durée</th></tr></thead>
          <tbody>${exams.map((e) => `
            <tr>
              <td>${esc(formatDate(e.date))}</td>
              <td class="num">${e.score} / ${e.total}</td>
              <td class="num">${percent(e.score / e.total)}</td>
              <td class="num">${clock(e.durationSec)}</td>
            </tr>`).join('')}</tbody>
        </table>
      </div>`;

    return `
      <div class="page">
        <header class="page-header">
          <h1>Évaluation</h1>
          <p>Un examen en conditions réelles : ${EXAM_DEFAULTS.questionCount} questions tirées au hasard dans les ${catalog.modules().length} modules disponibles, ${EXAM_DEFAULTS.durationMinutes} minutes, sans correction avant la fin.</p>
        </header>
        <div class="exam-intro">
          <section class="panel panel-tint">
            <h2>Règles</h2>
            <ul class="check-list">
              <li>${EXAM_DEFAULTS.questionCount} questions réparties équitablement entre les modules.</li>
              <li>${EXAM_DEFAULTS.durationMinutes} minutes : à la fin du temps, l’examen est corrigé automatiquement.</li>
              <li>Vous pouvez naviguer entre les questions et changer vos réponses.</li>
              <li>Seuil de réussite : ${Math.round(EXAM_DEFAULTS.passRatio * 100)} % de bonnes réponses.</li>
              <li>Restez sur cette page : quitter l’examen l’annule.</li>
            </ul>
            <button type="button" class="btn btn-primary" data-start>${icons.play} Commencer l’examen</button>
          </section>
          <section class="panel">
            <h2>Historique</h2>
            ${history}
          </section>
        </div>
      </div>`;
  }

  renderRunning() {
    const { catalog } = this.context;
    const ids = this.exam.questionIds;
    const exercise = catalog.exerciseById(ids[this.index]);
    const answeredCount = ids.filter((id) => this.answers[id] !== undefined).length;
    const map = ids.map((id, i) => `
      <button type="button" class="map-dot" data-goto="${i}" aria-label="Question ${i + 1}${this.answers[id] !== undefined ? ', répondue' : ''}"
        ${i === this.index ? 'aria-current="step"' : ''} data-answered="${this.answers[id] !== undefined}">${i + 1}</button>`).join('');

    return `
      <div class="page exam-running">
        <div class="exam-bar" role="region" aria-label="État de l’examen">
          <span class="exam-timer" aria-live="off"><span class="visually-hidden">Temps restant : </span><span data-timer>${clock(this.remaining())}</span></span>
          <span class="small">${plural(answeredCount, 'réponse')} sur ${ids.length}</span>
          <button type="button" class="btn btn-primary" data-finish>Terminer l’examen</button>
        </div>
        <nav class="question-map" aria-label="Questions">${map}</nav>
        ${questionCard({ exercise, heading: `Question ${this.index + 1} sur ${ids.length}`, selected: this.answers[exercise.id] ?? null })}
        <div class="btn-row exam-nav">
          <button type="button" class="btn btn-secondary" data-prev ${this.index === 0 ? 'disabled' : ''}>${icons.arrowLeft} Précédente</button>
          <button type="button" class="btn btn-secondary" data-next ${this.index === ids.length - 1 ? 'disabled' : ''}>Suivante ${icons.arrowRight}</button>
        </div>
      </div>`;
  }

  renderResult() {
    const { catalog } = this.context;
    const r = this.result;
    const byModule = Object.entries(r.byModule)
      .map(([moduleId, s]) => ({ module: catalog.moduleById(moduleId), ...s }))
      .sort((a, b) => a.module.number - b.module.number);
    const review = r.details.map((d, i) => {
      const exercise = catalog.exerciseById(d.id);
      return questionCard({
        exercise,
        heading: `Question ${i + 1}${d.answered ? '' : ' (sans réponse)'}`,
        selected: this.answers[d.id] ?? null,
        result: { correct: d.correct },
      });
    }).join('');

    return `
      <div class="page">
        <header class="page-header">
          <h1>Résultat de l’évaluation</h1>
        </header>
        <section class="panel result-hero" data-passed="${r.passed}">
          <p class="result-score"><span class="num">${r.score}</span><small>/ ${r.total}</small></p>
          <div>
            <h2>${r.passed ? 'Examen réussi' : 'Pas encore au niveau'}</h2>
            <p>${r.passed
              ? `Avec ${percent(r.score / r.total)} de bonnes réponses, vous dépassez le seuil de ${Math.round(EXAM_DEFAULTS.passRatio * 100)} %. Continuez avec les problèmes pour consolider.`
              : `${percent(r.score / r.total)} de bonnes réponses, pour un seuil de ${Math.round(EXAM_DEFAULTS.passRatio * 100)} %. Relisez les modules les plus faibles ci-dessous, puis retentez votre chance.`}</p>
            <p class="small muted">Durée : ${clock(r.durationSec)}</p>
          </div>
        </section>
        <section class="panel">
          <h2>Résultats par module</h2>
          <div class="result-modules">
            ${byModule.map((m) => meter({ label: `Module ${m.module.number} : ${m.module.title}`, done: m.correct, total: m.total })).join('')}
          </div>
        </section>
        <div class="btn-row"><button type="button" class="btn btn-primary" data-start>${icons.reset} Repasser un examen</button><a class="btn btn-secondary" href="#dashboard">Retour au tableau de bord</a></div>
        <h2 class="review-title">Correction détaillée</h2>
        <div class="question-list">${review}</div>
      </div>`;
  }

  afterRender() {
    this.on('click', '[data-start]', () => this.start());
    this.on('change', 'input[type="radio"]', (_event, input) => {
      const id = this.exam.questionIds[this.index];
      this.answers[id] = /** @type {HTMLInputElement} */ (input).value;
      const dot = this.$(`[data-goto="${this.index}"]`);
      if (dot) dot.setAttribute('data-answered', 'true');
    });
    this.on('click', '[data-goto]', (_event, button) => this.go(Number(button.getAttribute('data-goto'))));
    this.on('click', '[data-prev]', () => this.go(this.index - 1));
    this.on('click', '[data-next]', () => this.go(this.index + 1));
    this.on('click', '[data-finish]', () => this.confirmFinish());
  }

  start() {
    this.exam = this.context.examService.createExam();
    this.answers = {};
    this.index = 0;
    this.startedAt = Date.now();
    this.state = 'running';
    this.startTimer();
    this.refresh();
    window.scrollTo(0, 0);
  }

  remaining() {
    if (!this.exam) return 0;
    return this.exam.durationSec - (Date.now() - this.startedAt) / 1000;
  }

  startTimer() {
    this.stopTimer();
    this.timer = setInterval(() => {
      const left = this.remaining();
      const label = this.$('[data-timer]');
      if (label) label.textContent = clock(left);
      if (left <= 60) this.$('.exam-timer')?.setAttribute('data-urgent', 'true');
      if (left <= 0) this.finish();
    }, 1000);
  }

  stopTimer() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** @param {number} index */
  go(index) {
    if (index < 0 || index >= this.exam.questionIds.length) return;
    this.index = index;
    this.refresh();
    this.$('.question h3')?.setAttribute('tabindex', '-1');
    this.$('.question h3')?.focus();
  }

  async confirmFinish() {
    const unanswered = this.exam.questionIds.filter((id) => this.answers[id] === undefined).length;
    if (unanswered > 0) {
      const ok = await this.context.notifier.confirm({
        title: 'Terminer l’examen ?',
        message: `Il reste ${plural(unanswered, 'question')} sans réponse. Elles seront comptées comme fausses.`,
        confirmLabel: 'Terminer quand même',
      });
      if (!ok) return;
    }
    this.finish();
  }

  finish() {
    if (this.state !== 'running') return;
    this.stopTimer();
    const { catalog, examService } = this.context;
    const parsed = Object.fromEntries(Object.entries(this.answers)
      .map(([id, raw]) => [id, parseAnswer(catalog.exerciseById(id), raw)]));
    const duration = Math.min(this.exam.durationSec, (Date.now() - this.startedAt) / 1000);
    this.result = examService.grade(this.exam.questionIds, parsed, duration);
    this.state = 'result';
    this.refresh();
    window.scrollTo(0, 0);
  }

  unmount() {
    this.stopTimer();
    super.unmount();
  }
}

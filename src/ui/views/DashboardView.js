import { View } from '../core/View.js';
import { esc, formatDate, percent, plural } from '../core/dom.js';
import { meter, ring } from '../components/feedback.js';
import { icons } from '../components/icons.js';

/** @param {Array<{number: number}>} roadmap */
function roadmapRange(roadmap) {
  if (roadmap.length === 0) return '';
  return `${roadmap[0].number} à ${roadmap.at(-1).number}`;
}

/**
 * Tableau de bord : avancement global, pipeline des modules, prochaine étape,
 * points faibles et derniers examens.
 */
export class DashboardView extends View {
  title() {
    return 'Tableau de bord';
  }

  /** Première section non lue, dans l'ordre du cours. */
  nextStep() {
    const { catalog, progressService } = this.context;
    const progress = progressService.current();
    for (const module of catalog.modules()) {
      const section = module.sections.find((s) => !progress.isSectionRead(module.id, s.id));
      if (section) return { module, section };
    }
    return null;
  }

  renderPipeline(stats) {
    const { catalog, roadmap } = this.context;
    const available = catalog.modules().map((module) => {
      const s = stats.modules.find((m) => m.moduleId === module.id);
      const state = s.ratio >= 1 ? 'done' : s.ratio > 0 ? 'active' : 'todo';
      return `
        <li class="stage" data-state="${state}">
          <a href="#module-${esc(module.id)}">
            <span class="stage-dot" style="--fill:${(s.ratio * 100).toFixed(0)}%"><span>${module.number}</span></span>
            <span class="stage-title">${esc(module.title.split(' : ')[0])}</span>
            <span class="stage-meta">${percent(s.ratio)}</span>
          </a>
        </li>`;
    });
    const upcoming = roadmap.map((item) => `
      <li class="stage" data-state="locked" title="Module ${item.number} : ${esc(item.title)} (bientôt disponible)">
        <span class="stage-link">
          <span class="stage-dot"><span>${item.number}</span></span>
          <span class="visually-hidden">Module ${item.number} : ${esc(item.title)}, bientôt disponible</span>
        </span>
      </li>`);
    return `<ol class="pipeline">${[...available, ...upcoming].join('')}</ol>`;
  }

  consoleLine(stats) {
    const done = stats.modules.filter((m) => m.ratio >= 1).length;
    const total = stats.modules.length;
    if (stats.ratio === 0) return '[INFO] Aucune étape lancée pour l’instant : commencez par le module 1.';
    if (done === total) return `[INFO] BUILD SUCCESS : les ${total} modules disponibles sont terminés.`;
    return `[INFO] ${done} module${done > 1 ? 's' : ''} terminé${done > 1 ? 's' : ''} sur ${total} disponibles, avancement global ${percent(stats.ratio)}.`;
  }

  render() {
    const { profileService, progressService, catalog } = this.context;
    const student = profileService.currentStudent();
    const stats = progressService.overallStats();
    const next = this.nextStep();
    const weak = stats.weakModules.map((id) => catalog.moduleById(id)).filter(Boolean);
    const recentExams = [...stats.exams].reverse().slice(0, 3);

    return `
      <div class="page dashboard">
        <header class="page-header">
          <h1>Bonjour ${esc(student?.firstName ?? '')}</h1>
          <p>Voici où en est votre préparation. Chaque module est une étape du build : lisez le cours, validez les exercices, puis résolvez les problèmes.</p>
        </header>

        <section class="build panel" aria-labelledby="build-title">
          <h2 id="build-title" class="visually-hidden">Progression par module</h2>
          ${this.renderPipeline(stats)}
          <p class="build-console">${esc(this.consoleLine(stats))}</p>
          ${this.context.roadmap.length > 0 ? `<p class="small muted build-legend">Les modules ${roadmapRange(this.context.roadmap)} arrivent dans les prochaines versions : ils sont listés dans le cours.</p>` : ''}
        </section>

        <div class="dashboard-grid">
          <section class="panel overall" aria-labelledby="overall-title">
            <h2 id="overall-title">Avancement global</h2>
            <div class="overall-body">
              ${ring(stats.ratio, 'Avancement global')}
              <div class="overall-meters">
                ${meter({ label: 'Sections lues', done: stats.sections.done, total: stats.sections.total })}
                ${meter({ label: 'Exercices réussis', done: stats.exercises.done, total: stats.exercises.total })}
                ${meter({ label: 'Problèmes résolus', done: stats.problems.done, total: stats.problems.total })}
              </div>
            </div>
          </section>

          <section class="panel panel-tint next" aria-labelledby="next-title">
            <h2 id="next-title">Prochaine étape</h2>
            ${next ? `
              <p class="next-module">Module ${next.module.number} : ${esc(next.module.title)}</p>
              <p class="next-section">${esc(next.section.title)}</p>
              <a class="btn btn-primary" href="#module-${esc(next.module.id)}-${esc(next.section.id)}">Reprendre la lecture ${icons.arrowRight}</a>
            ` : `
              <p>Vous avez lu toutes les sections disponibles. Testez-vous en conditions réelles.</p>
              <a class="btn btn-primary" href="#exam">Passer l’évaluation ${icons.arrowRight}</a>
            `}
          </section>

          <section class="panel" aria-labelledby="weak-title">
            <h2 id="weak-title">À retravailler</h2>
            ${weak.length === 0
              ? '<p class="muted">Rien à signaler. Les modules où vos réponses passent sous 60 % de réussite apparaîtront ici.</p>'
              : `<ul class="link-list">${weak.map((m) => `<li><a href="#exercises-${esc(m.id)}">Module ${m.number} : ${esc(m.title)}</a></li>`).join('')}</ul>`}
          </section>

          <section class="panel" aria-labelledby="exams-title">
            <h2 id="exams-title">Derniers examens</h2>
            ${recentExams.length === 0
              ? '<p class="muted">Aucun examen passé. Il dure 25 minutes et couvre tous les modules disponibles.</p><a class="btn btn-secondary" href="#exam">Découvrir l’évaluation</a>'
              : `<ul class="exam-list">${recentExams.map((e) => `
                  <li><span>${esc(formatDate(e.date))}</span><strong class="num">${e.score} / ${e.total}</strong></li>`).join('')}</ul>
                 <p class="small muted">${plural(stats.exams.length, 'examen passé', 'examens passés')}, meilleur score : ${stats.bestExam ? `${stats.bestExam.score} / ${stats.bestExam.total}` : '—'}</p>`}
          </section>
        </div>
      </div>`;
  }
}

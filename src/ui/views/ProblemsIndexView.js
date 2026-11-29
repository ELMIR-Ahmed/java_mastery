import { View } from '../core/View.js';
import { esc } from '../core/dom.js';
import { meter, levelChip, statusChip } from '../components/feedback.js';
import { codeBlock } from '../components/contentBlocks.js';
import { icons } from '../components/icons.js';
import { ProblemStatus } from '../../domain/entities/Progress.js';

const FILTERS = {
  level: [['all', 'Tous les niveaux'], ['facile', 'Facile'], ['moyen', 'Moyen']],
  status: [['all', 'Tous les statuts'], [ProblemStatus.TODO, 'À faire'], [ProblemStatus.IN_PROGRESS, 'En cours'], [ProblemStatus.SOLVED, 'Résolus']],
};

/**
 * Liste des problèmes, filtres et téléchargement du projet Maven.
 */
export class ProblemsIndexView extends View {
  constructor(context) {
    super(context);
    this.filters = { level: 'all', status: 'all', module: 'all' };
  }

  title() {
    return 'Problem solving';
  }

  select(name, options, label) {
    return `
      <div class="field filter">
        <label for="filter-${name}" class="visually-hidden">${esc(label)}</label>
        <select class="input" id="filter-${name}" data-filter="${name}">
          ${options.map(([value, text]) => `<option value="${esc(value)}" ${this.filters[name] === value ? 'selected' : ''}>${esc(text)}</option>`).join('')}
        </select>
      </div>`;
  }

  render() {
    const { catalog, progressService, downloadUrl } = this.context;
    const progress = progressService.current();
    const all = catalog.problems();
    const solved = all.filter((p) => progress.problemStatus(p.id) === ProblemStatus.SOLVED).length;
    const moduleOptions = [['all', 'Tous les modules'], ...catalog.modules()
      .filter((m) => all.some((p) => p.moduleId === m.id))
      .map((m) => [m.id, `Module ${m.number} : ${m.title}`])];

    const visible = all.filter((p) => (this.filters.level === 'all' || p.level === this.filters.level)
      && (this.filters.status === 'all' || progress.problemStatus(p.id) === this.filters.status)
      && (this.filters.module === 'all' || p.moduleId === this.filters.module));

    const rows = visible.map((p) => {
      const module = catalog.moduleById(p.moduleId);
      return `
        <li class="problem-row">
          <a href="#problem-${esc(p.id)}">
            <span class="problem-id">${esc(p.id.toUpperCase())}</span>
            <span class="problem-body">
              <span class="problem-title">${esc(p.title)}</span>
              <span class="problem-summary">${esc(p.summary)}</span>
              <span class="problem-module">Module ${module.number} : ${esc(module.title)}</span>
            </span>
            <span class="problem-chips">${levelChip(p.level)}${statusChip(progress.problemStatus(p.id))}</span>
          </a>
        </li>`;
    }).join('');

    return `
      <div class="page">
        <header class="page-header">
          <h1>Problem solving</h1>
          <p>Des problèmes tirés de situations réelles, à résoudre dans votre IDE. Chaque problème a un squelette à compléter et des tests JUnit déjà écrits : quand ils passent au vert, c’est gagné.</p>
        </header>

        <section class="download panel panel-tint" aria-labelledby="download-title">
          <div class="download-text">
            <h2 id="download-title">Le projet Maven d’entraînement</h2>
            <p>Un seul projet contient tous les problèmes et leurs tests. Il demande le JDK 21 ou plus récent et Maven (ou un IDE qui l’intègre).</p>
            <ol class="steps">
              <li>Téléchargez le projet et décompressez-le.</li>
              <li>Ouvrez le dossier dans IntelliJ IDEA, VS Code ou Eclipse, comme projet Maven.</li>
              <li>Complétez les fichiers indiqués dans chaque problème, puis lancez ses tests.</li>
            </ol>
            <div class="btn-row">
              <a class="btn btn-primary" href="${esc(downloadUrl)}" download data-download-project>${icons.download} Télécharger le projet (.zip)</a>
            </div>
          </div>
          ${codeBlock({ lang: 'text', title: 'Terminal', code: '# Les tests d’un seul problème\nmvn test -Dtest=AnagramTest\n\n# Tous les tests\nmvn test' })}
        </section>

        <div class="problems-toolbar">
          ${meter({ label: 'Problèmes résolus', done: solved, total: all.length })}
          <div class="filters">
            ${this.select('level', FILTERS.level, 'Filtrer par niveau')}
            ${this.select('status', FILTERS.status, 'Filtrer par statut')}
            ${this.select('module', moduleOptions, 'Filtrer par module')}
          </div>
        </div>

        ${visible.length === 0
          ? '<div class="empty-state"><p>Aucun problème ne correspond à ces filtres.</p><button type="button" class="btn btn-secondary" data-clear-filters>Effacer les filtres</button></div>'
          : `<ol class="problem-list">${rows}</ol>`}
      </div>`;
  }

  afterRender() {
    this.on('change', '[data-filter]', (_event, select) => {
      this.filters[select.getAttribute('data-filter')] = /** @type {HTMLSelectElement} */ (select).value;
      this.refresh();
      /** @type {HTMLElement} */ (this.$(`#${select.id}`))?.focus();
    });
    this.on('click', '[data-clear-filters]', () => {
      this.filters = { level: 'all', status: 'all', module: 'all' };
      this.refresh();
    });
  }
}

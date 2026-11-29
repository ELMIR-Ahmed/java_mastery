import { View } from '../core/View.js';
import { esc, percent, plural } from '../core/dom.js';
import { icons } from '../components/icons.js';

/**
 * Liste des modules du cours, disponibles et à venir.
 */
export class CourseIndexView extends View {
  title() {
    return 'Cours';
  }

  render() {
    const { catalog, roadmap, progressService } = this.context;
    const query = (this.query ?? '').trim().toLowerCase();
    const modules = catalog.modules().filter((m) => !query
      || m.title.toLowerCase().includes(query)
      || m.summary.toLowerCase().includes(query)
      || m.sections.some((s) => s.title.toLowerCase().includes(query)));

    const items = modules.map((module) => {
      const stats = progressService.moduleStats(module.id);
      return `
        <li class="module-row">
          <a href="#module-${esc(module.id)}">
            <span class="module-number">${module.number}</span>
            <span class="module-body">
              <span class="module-title">${esc(module.title)}</span>
              <span class="module-summary">${esc(module.summary)}</span>
              <span class="module-meta">${plural(module.sections.length, 'section')}, environ ${esc(module.duration)} de lecture</span>
            </span>
            <span class="module-progress">
              <span class="meter-track"><span class="meter-fill" style="width:${(stats.sections.total ? (stats.sections.done / stats.sections.total) * 100 : 0).toFixed(0)}%"></span></span>
              <span class="small num">${stats.sections.done} / ${stats.sections.total} lues</span>
            </span>
          </a>
        </li>`;
    }).join('');

    const upcoming = query ? '' : roadmap.map((item) => `
      <li class="module-row" data-locked="true">
        <span class="module-link">
          <span class="module-number">${item.number}</span>
          <span class="module-body">
            <span class="module-title">${esc(item.title)}</span>
            <span class="module-meta">${icons.lock.replace('<svg', '<svg width="14" height="14"')} Bientôt disponible</span>
          </span>
        </span>
      </li>`).join('');

    return `
      <div class="page">
        <header class="page-header">
          <h1>Cours</h1>
          <p>Chaque module explique les notions en détail, avec des analogies, des exemples tirés de vrais projets et les pièges qui reviennent en entretien.</p>
        </header>
        <div class="search">
          <label for="course-search" class="visually-hidden">Rechercher dans le cours</label>
          <input class="input" id="course-search" type="search" placeholder="Rechercher une notion : StringBuilder, hashCode, switch…" value="${esc(this.query ?? '')}">
        </div>
        ${modules.length === 0 ? `<div class="empty-state"><p>Aucun module ne correspond à « ${esc(this.query)} ». Essayez un autre mot-clé.</p></div>` : ''}
        <ol class="module-list">${items}${upcoming}</ol>
        <p class="small muted">Avancement de lecture global : ${percent(this.context.progressService.overallStats().sections.done / Math.max(1, this.context.progressService.overallStats().sections.total))}</p>
      </div>`;
  }

  afterRender() {
    this.on('input', '#course-search', (_event, input) => {
      this.query = /** @type {HTMLInputElement} */ (input).value;
      const caret = /** @type {HTMLInputElement} */ (input).selectionStart;
      this.refresh();
      const field = /** @type {HTMLInputElement} */ (this.$('#course-search'));
      field.focus();
      field.setSelectionRange(caret, caret);
    });
  }
}

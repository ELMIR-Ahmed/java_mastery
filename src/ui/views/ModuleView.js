import { View } from '../core/View.js';
import { esc, plural } from '../core/dom.js';
import { renderBlocks } from '../components/contentBlocks.js';
import { richText } from '../components/richText.js';
import { icons } from '../components/icons.js';

/**
 * Lecture d'un module : sections, sommaire, points clés et sources.
 */
export class ModuleView extends View {
  /**
   * @param {object} context
   * @param {string} moduleId
   * @param {string | undefined} sectionId section vers laquelle défiler
   */
  constructor(context, moduleId, sectionId) {
    super(context);
    this.module = context.catalog.moduleById(moduleId);
    this.sectionId = sectionId;
  }

  title() {
    return this.module ? `Module ${this.module.number} : ${this.module.title}` : 'Module introuvable';
  }

  render() {
    const { module } = this;
    if (!module) {
      return `<div class="page"><div class="empty-state"><h1>Module introuvable</h1><p>Ce module n’existe pas ou n’est pas encore disponible.</p><a class="btn btn-primary" href="#course">Voir tous les modules</a></div></div>`;
    }
    const { progressService, catalog } = this.context;
    const progress = progressService.current();
    const modules = catalog.modules();
    const index = modules.indexOf(module);
    const previous = modules[index - 1];
    const next = modules[index + 1];
    const exerciseCount = catalog.exercisesByModule(module.id).length;

    const toc = module.sections.map((section) => `
      <li><a href="#module-${esc(module.id)}-${esc(section.id)}" data-section-link="${esc(section.id)}">
        <span class="toc-check" data-read="${progress.isSectionRead(module.id, section.id)}">${icons.check}</span>${esc(section.title)}
      </a></li>`).join('');

    const sections = module.sections.map((section, i) => {
      const read = progress.isSectionRead(module.id, section.id);
      return `
        <section class="lesson-section" id="section-${esc(section.id)}" aria-labelledby="title-${esc(section.id)}">
          <h2 id="title-${esc(section.id)}"><span class="section-index">${module.number}.${i + 1}</span>${esc(section.title)}</h2>
          <div class="prose">${renderBlocks(section.blocks)}</div>
          <button type="button" class="btn ${read ? 'btn-secondary' : 'btn-primary'} read-toggle" data-toggle-read="${esc(section.id)}" aria-pressed="${read}">
            ${read ? `${icons.check} Section comprise` : 'J’ai compris cette section'}
          </button>
        </section>`;
    }).join('');

    return `
      <div class="page module-page">
        <nav class="breadcrumb" aria-label="Fil d’Ariane"><a href="#course">Cours</a> / Module ${module.number}</nav>
        <header class="page-header module-header">
          <h1>${esc(module.title)}</h1>
          <p>${esc(module.summary)}</p>
          <p class="small muted">${plural(module.sections.length, 'section')}, environ ${esc(module.duration)} de lecture, ${plural(exerciseCount, 'exercice')}</p>
        </header>
        <div class="module-layout">
          <aside class="toc" aria-label="Sommaire du module">
            <p class="toc-title">Sommaire</p>
            <ol>${toc}</ol>
            <a class="btn btn-secondary toc-cta" href="#exercises-${esc(module.id)}">Faire les exercices</a>
          </aside>
          <article class="lesson">
            ${sections}
            <section class="lesson-section key-points" aria-labelledby="key-points-title">
              <h2 id="key-points-title">À retenir</h2>
              <ul class="check-list">${module.keyPoints.map((point) => `<li>${richText(point)}</li>`).join('')}</ul>
            </section>
            <section class="lesson-section sources" aria-labelledby="sources-title">
              <h2 id="sources-title">Pour aller plus loin</h2>
              <p class="muted">Documentation officielle et références utilisées pour ce module.</p>
              <ul class="source-list">${module.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ${icons.external}</a></li>`).join('')}</ul>
            </section>
            <nav class="module-pager" aria-label="Navigation entre modules">
              ${previous ? `<a class="btn btn-ghost" href="#module-${esc(previous.id)}">${icons.arrowLeft} Module ${previous.number}</a>` : '<span></span>'}
              <a class="btn btn-primary" href="#exercises-${esc(module.id)}">Exercices du module ${module.number} ${icons.arrowRight}</a>
              ${next ? `<a class="btn btn-ghost" href="#module-${esc(next.id)}">Module ${next.number} ${icons.arrowRight}</a>` : '<span></span>'}
            </nav>
          </article>
        </div>
      </div>`;
  }

  afterRender() {
    this.on('click', '[data-toggle-read]', (_event, button) => {
      const sectionId = button.getAttribute('data-toggle-read');
      const wasRead = this.context.progressService.current().isSectionRead(this.module.id, sectionId);
      this.context.progressService.setSectionRead(this.module.id, sectionId, !wasRead);
      const scroll = window.scrollY;
      this.refresh();
      window.scrollTo(0, scroll);
      if (!wasRead) this.context.notifier.toast('Section marquée comme comprise');
    });

    this.on('click', '[data-section-link]', (event, link) => {
      event.preventDefault();
      this.scrollToSection(link.getAttribute('data-section-link'));
    });

    if (this.sectionId) requestAnimationFrame(() => this.scrollToSection(this.sectionId));
    else window.scrollTo(0, 0);
  }

  /** @param {string} sectionId */
  scrollToSection(sectionId) {
    const target = this.$(`#section-${CSS.escape(sectionId)}`);
    if (target) {
      target.scrollIntoView({ block: 'start' });
      target.querySelector('h2')?.setAttribute('tabindex', '-1');
      target.querySelector('h2')?.focus({ preventScroll: true });
    }
  }
}

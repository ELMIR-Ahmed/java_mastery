import { View } from '../core/View.js';
import { esc } from '../core/dom.js';
import { levelChip, statusChip } from '../components/feedback.js';
import { codeBlock, renderBlocks } from '../components/contentBlocks.js';
import { richText } from '../components/richText.js';
import { icons } from '../components/icons.js';
import { CodeEditor, editorMarkup } from '../components/CodeEditor.js';
import { copyText } from '../core/dom.js';
import { ProblemStatus } from '../../domain/entities/Progress.js';

const TABS = [
  { id: 'statement', label: 'Énoncé' },
  { id: 'code', label: 'Code' },
  { id: 'verify', label: 'Vérifier ma sortie' },
  { id: 'solution', label: 'Solution' },
];

/**
 * Page d'un problème, au format d'un juge en ligne :
 * énoncé, éditeur, vérification de la sortie et solution commentée.
 */
export class ProblemView extends View {
  constructor(context, problemId) {
    super(context);
    this.problem = context.catalog.problemById(problemId);
    this.tab = 'statement';
    this.fileIndex = 0;
    this.hintsShown = 0;
    this.solutionVisible = false;
    this.verification = null;
    this.pastedOutput = '';
    this.editor = null;
  }

  title() {
    return this.problem ? `${this.problem.id.toUpperCase()} : ${this.problem.title}` : 'Problème introuvable';
  }

  get testName() {
    return this.problem.testClass.split('.').at(-1);
  }

  get runClassName() {
    return this.problem.runClass.split('.').at(-1);
  }

  render() {
    const { problem } = this;
    if (!problem) {
      return '<div class="page"><div class="empty-state"><h1>Problème introuvable</h1><a class="btn btn-primary" href="#problems">Voir les problèmes</a></div></div>';
    }
    const { catalog, progressService } = this.context;
    const module = catalog.moduleById(problem.moduleId);
    const status = progressService.current().problemStatus(problem.id);

    const tabs = TABS.map((t) => `
      <button type="button" class="tab" role="tab" id="tab-${t.id}" aria-controls="panel-${t.id}" aria-selected="${t.id === this.tab}" data-tab="${t.id}">${t.label}</button>`).join('');

    return `
      <div class="page problem-page">
        <nav class="breadcrumb" aria-label="Fil d’Ariane"><a href="#problems">Problem solving</a> / ${esc(problem.id.toUpperCase())}</nav>
        <header class="page-header problem-header">
          <h1>${esc(problem.title)}</h1>
          <p>${esc(problem.summary)}</p>
          <div class="problem-chips">${levelChip(problem.level)}${statusChip(status)}<a class="chip" href="#module-${esc(module.id)}">Module ${module.number} : ${esc(module.title)}</a></div>
        </header>
        <div class="tabs" role="tablist" aria-label="Sections du problème">${tabs}</div>
        <section class="tab-panel" role="tabpanel" id="panel-${this.tab}" aria-labelledby="tab-${this.tab}">
          ${this.renderPanel(status)}
        </section>
      </div>`;
  }

  renderPanel(status) {
    switch (this.tab) {
      case 'code': return this.renderCode();
      case 'verify': return this.renderVerify(status);
      case 'solution': return this.renderSolution();
      default: return this.renderStatement(status);
    }
  }

  renderStatement(status) {
    const { problem } = this;
    const hints = problem.hints.slice(0, this.hintsShown)
      .map((hint, i) => `<li><strong>Indice ${i + 1}.</strong> ${richText(hint)}</li>`).join('');
    const editable = problem.files.filter((f) => f.editable).map((f) => `\`${f.name}\``).join(', ');

    return `
      <div class="statement">
        <div class="prose">${renderBlocks(problem.statement)}</div>
        <h2>Exemples</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th scope="col">Appel</th><th scope="col">Résultat attendu</th></tr></thead>
            <tbody>${problem.examples.map((e) => `<tr><td><code>${esc(e.input)}</code></td><td><code>${esc(e.output)}</code></td></tr>`).join('')}</tbody>
          </table>
        </div>
        <h2>Contraintes</h2>
        <ul class="block-list">${problem.constraints.map((c) => `<li>${richText(c)}</li>`).join('')}</ul>
        <div class="panel panel-tint run-box">
          <h2>Dans le projet Maven</h2>
          <p>Fichiers à compléter : ${richText(editable)}, dans le package ${richText(`\`${problem.packageName}\``)}.</p>
          ${codeBlock({ lang: 'text', title: 'Terminal', code: `mvn test -Dtest=${this.testName}` })}
        </div>
        <h2>Indices</h2>
        ${hints ? `<ul class="hint-list">${hints}</ul>` : '<p class="muted">Cherchez d’abord seul : les indices sont révélés un par un.</p>'}
        <div class="btn-row">
          ${this.hintsShown < problem.hints.length ? `<button type="button" class="btn btn-secondary" data-hint>Afficher l’indice ${this.hintsShown + 1} sur ${problem.hints.length}</button>` : ''}
          <button type="button" class="btn btn-primary" data-tab="code">Écrire ma solution ${icons.arrowRight}</button>
          ${this.statusActions(status)}
        </div>
      </div>`;
  }

  statusActions(status) {
    if (status === ProblemStatus.SOLVED) {
      return '<button type="button" class="btn btn-ghost" data-status="todo">Remettre à faire</button>';
    }
    return '<button type="button" class="btn btn-ghost" data-status="solved">Mes tests JUnit passent : marquer comme résolu</button>';
  }

  renderCode() {
    const files = this.problem.files;
    const file = files[this.fileIndex];
    const fileTabs = files.map((f, i) => `
      <button type="button" class="file-tab" data-file="${i}" aria-pressed="${i === this.fileIndex}">
        ${esc(f.name)}${f.editable ? '' : ' <span class="small muted">(fourni)</span>'}
      </button>`).join('');

    const body = file.editable ? `
      <p class="small muted">Votre code est enregistré automatiquement dans ce navigateur. Pour l’exécuter, copiez-le dans le projet Maven (${esc(this.problem.packageName.replaceAll('.', '/'))}/${esc(file.name)}).</p>
      ${editorMarkup('code-editor', `Éditeur du fichier ${file.name}`)}
      <div class="btn-row">
        <button type="button" class="btn btn-primary" data-copy-editor>${icons.copy} Copier le code</button>
        <button type="button" class="btn btn-ghost" data-reset-editor>${icons.reset} Revenir au squelette</button>
      </div>` : `
      <p class="small muted">Fichier fourni : il est déjà dans le projet, ne le modifiez pas.</p>
      ${codeBlock({ code: file.skeleton, title: file.name })}`;

    return `<div class="file-tabs" role="group" aria-label="Fichiers du problème">${fileTabs}</div>${body}`;
  }

  renderVerify(status) {
    const v = this.verification;
    const report = v ? `
      <div class="feedback" data-result="${v.success ? 'correct' : 'wrong'}" role="status">
        <p class="feedback-title">${v.success ? 'Sortie correcte' : `${v.passed} ligne${v.passed > 1 ? 's' : ''} correcte${v.passed > 1 ? 's' : ''} sur ${v.total}`}</p>
        <p>${v.success
          ? 'Toutes les lignes correspondent. Lancez aussi les tests JUnit : ils vérifient des cas limites que la démonstration ne couvre pas.'
          : `Comparez les lignes en rouge ci-dessous.${v.extraLines > 0 ? ` Votre sortie contient ${v.extraLines} ligne${v.extraLines > 1 ? 's' : ''} en trop.` : ''}`}</p>
      </div>
      <div class="table-wrap">
        <table class="diff-table">
          <thead><tr><th scope="col">Ligne</th><th scope="col">Attendu</th><th scope="col">Obtenu</th><th scope="col"><span class="visually-hidden">Résultat</span></th></tr></thead>
          <tbody>${v.lines.map((l) => `
            <tr data-ok="${l.ok}">
              <td class="num">${l.index + 1}</td>
              <td><code>${esc(l.expected)}</code></td>
              <td>${l.actual === null ? '<span class="muted">ligne manquante</span>' : `<code>${esc(l.actual)}</code>`}</td>
              <td>${l.ok ? '<span class="visually-hidden">correct</span>✓' : '<span class="visually-hidden">incorrect</span>✗'}</td>
            </tr>`).join('')}</tbody>
        </table>
      </div>` : '';

    return `
      <div class="verify">
        <ol class="steps">
          <li>Dans votre IDE, lancez la méthode <code>main</code> de <code>${esc(this.runClassName)}</code> (bouton ▶).</li>
          <li>Copiez toute la sortie de la console et collez-la ci-dessous.</li>
        </ol>
        <div class="verify-grid">
          ${codeBlock({ lang: 'text', title: 'Sortie attendue', code: this.problem.expectedOutput.join('\n') })}
          <div class="field">
            <label for="output-input">Votre sortie</label>
            <textarea class="textarea" id="output-input" spellcheck="false" placeholder="Collez ici la sortie de la console">${esc(this.pastedOutput)}</textarea>
          </div>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" data-verify>Vérifier</button>
          ${status !== ProblemStatus.SOLVED ? '' : '<span class="chip chip-solved">Problème résolu</span>'}
        </div>
        ${report}
      </div>`;
  }

  renderSolution() {
    const { problem } = this;
    if (!this.solutionVisible) {
      return `
        <div class="panel panel-tint solution-gate">
          <h2>Avant de regarder la solution</h2>
          <p>En entretien, personne ne vous la donnera. Avez-vous essayé les ${problem.hints.length} indices ? Même une solution partielle vous apprendra plus que la lecture de la correction.</p>
          <div class="btn-row">
            <button type="button" class="btn btn-secondary" data-tab="statement">Revoir les indices</button>
            <button type="button" class="btn btn-primary" data-show-solution>Afficher la solution</button>
          </div>
        </div>`;
    }
    return `
      <div class="solution">
        <div class="prose">
          <h2>Explication</h2>
          <p>${richText(problem.explanation)}</p>
          <p><strong>Complexité :</strong> ${richText(problem.complexity)}</p>
        </div>
        ${problem.files.filter((f) => f.editable).map((f) => codeBlock({ code: f.solution, title: f.name })).join('')}
      </div>`;
  }

  afterRender() {
    if (!this.problem) return;

    this.on('click', '[data-tab]', (_event, button) => {
      this.saveEditor();
      this.tab = button.getAttribute('data-tab');
      this.refresh();
      this.$(`#tab-${this.tab}`)?.focus();
    });
    this.on('keydown', '[role="tab"]', (event) => this.onTabKey(/** @type {KeyboardEvent} */ (event)));
    this.on('click', '[data-hint]', () => {
      this.hintsShown += 1;
      this.refresh();
    });
    this.on('click', '[data-status]', (_event, button) => {
      const status = button.getAttribute('data-status');
      this.context.progressService.setProblemStatus(this.problem.id, status);
      this.context.notifier.toast(status === ProblemStatus.SOLVED ? 'Problème marqué comme résolu' : 'Problème remis à faire');
      this.refresh();
    });
    this.on('click', '[data-file]', (_event, button) => {
      this.saveEditor();
      this.fileIndex = Number(button.getAttribute('data-file'));
      this.refresh();
    });
    this.on('click', '[data-copy-editor]', async () => {
      const ok = await copyText(this.editor?.value ?? '');
      this.context.notifier.toast(ok ? 'Code copié' : 'La copie a échoué : sélectionnez le code manuellement.', ok ? 'success' : 'error');
    });
    this.on('click', '[data-reset-editor]', async () => {
      const ok = await this.context.notifier.confirm({
        title: 'Revenir au squelette ?',
        message: 'Votre code actuel pour ce fichier sera remplacé par le squelette de départ.',
        confirmLabel: 'Revenir au squelette',
        danger: true,
      });
      if (!ok) return;
      const file = this.problem.files[this.fileIndex];
      this.context.draftService.save(this.problem.id, file.name, file.skeleton);
      this.editor?.setValue(file.skeleton);
    });
    this.on('input', '#output-input', (_event, area) => {
      this.pastedOutput = /** @type {HTMLTextAreaElement} */ (area).value;
    });
    this.on('click', '[data-verify]', () => this.verify());
    this.on('click', '[data-show-solution]', () => {
      this.solutionVisible = true;
      this.refresh();
    });

    this.mountEditor();
  }

  mountEditor() {
    this.editor?.destroy();
    this.editor = null;
    const host = this.$('.editor');
    if (!host) return;
    const { problem } = this;
    const file = problem.files[this.fileIndex];
    const { draftService, progressService } = this.context;
    this.editor = new CodeEditor(host, {
      onChange: (code) => {
        draftService.save(problem.id, file.name, code);
        if (progressService.current().problemStatus(problem.id) === ProblemStatus.TODO) {
          progressService.setProblemStatus(problem.id, ProblemStatus.IN_PROGRESS);
        }
      },
    });
    this.editor.setValue(draftService.load(problem.id, file.name, file.skeleton));
  }

  saveEditor() {
    if (!this.editor) return;
    const file = this.problem.files[this.fileIndex];
    this.context.draftService.save(this.problem.id, file.name, this.editor.value);
  }

  verify() {
    const { outputChecker, progressService, notifier } = this.context;
    if (this.pastedOutput.trim() === '') {
      notifier.toast('Collez d’abord la sortie de votre programme.', 'error');
      return;
    }
    this.verification = outputChecker.check(this.problem.expectedOutput, this.pastedOutput);
    if (this.verification.success) {
      progressService.setProblemStatus(this.problem.id, ProblemStatus.SOLVED);
      notifier.toast('Sortie correcte : problème marqué comme résolu');
    } else if (progressService.current().problemStatus(this.problem.id) === ProblemStatus.TODO) {
      progressService.setProblemStatus(this.problem.id, ProblemStatus.IN_PROGRESS);
    }
    this.refresh();
    this.$('.feedback')?.scrollIntoView({ block: 'nearest' });
  }

  /** Navigation au clavier entre les onglets (flèches gauche et droite). */
  onTabKey(event) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const index = TABS.findIndex((t) => t.id === this.tab);
    const next = TABS[(index + (event.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length];
    this.saveEditor();
    this.tab = next.id;
    this.refresh();
    this.$(`#tab-${this.tab}`)?.focus();
  }

  unmount() {
    this.saveEditor();
    this.editor?.destroy();
    super.unmount();
  }
}

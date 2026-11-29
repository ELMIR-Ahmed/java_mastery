import { View } from '../core/View.js';
import { profileFormMarkup, readProfileForm } from '../components/profileForm.js';
import { ValidationError } from '../../domain/errors/ValidationError.js';

/**
 * Premier lancement : présentation de la plateforme et saisie du nom.
 */
export class OnboardingView extends View {
  constructor(context) {
    super(context);
    this.values = {};
    this.errors = {};
  }

  title() {
    return 'Bienvenue';
  }

  render() {
    const { catalog, roadmap } = this.context;
    const totalModules = catalog.modules().length + roadmap.length;
    return `
      <div class="onboarding">
        <section class="onboarding-intro">
          <p class="brand onboarding-brand"><span class="brand-mark">{J}</span>Java Mastery</p>
          <h1>Révisez Java de bout en bout et arrivez prêt à vos entretiens.</h1>
          <p class="onboarding-lead">Un cours détaillé avec des exemples tirés de vrais projets, des exercices corrigés, un examen chronométré et des problèmes à résoudre dans votre IDE avec des tests JUnit.</p>
          <ul class="onboarding-facts">
            <li><strong>${totalModules} modules</strong> du langage à Spring${roadmap.length > 0 ? `, dont ${catalog.modules().length} disponibles aujourd’hui` : ''}</li>
            <li><strong>${catalog.exercises().length} exercices</strong> corrigés et expliqués</li>
            <li><strong>${catalog.problems().length} problèmes</strong> avec un projet Maven et des tests prêts à lancer</li>
          </ul>
          <pre class="onboarding-console" aria-hidden="true">[INFO] Scanning for projects...
[INFO] Building java-mastery 1.0.0
[INFO] ------------------------------------
[INFO] Your progress starts here.</pre>
        </section>
        <section class="onboarding-form" aria-labelledby="onboarding-form-title">
          <h2 id="onboarding-form-title">Créez votre espace</h2>
          <p class="muted">Votre nom personnalise votre tableau de bord. Il reste dans ce navigateur : aucun compte, aucun serveur.</p>
          ${profileFormMarkup({ values: this.values, errors: this.errors, submitLabel: 'Commencer' })}
        </section>
      </div>`;
  }

  afterRender() {
    this.on('submit', '[data-profile-form]', (event, form) => {
      event.preventDefault();
      this.values = readProfileForm(/** @type {HTMLFormElement} */ (form));
      try {
        this.context.profileService.saveProfile(this.values);
        this.context.onProfileCreated();
      } catch (error) {
        if (!(error instanceof ValidationError)) throw error;
        this.errors = error.fieldErrors;
        this.refresh();
        this.$(`[name="${Object.keys(this.errors)[0]}"]`)?.focus();
      }
    });
    this.$('#firstName')?.focus();
  }
}

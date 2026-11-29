import { Router } from '../ui/core/Router.js';
import { AppShell } from '../ui/AppShell.js';
import { OnboardingView } from '../ui/views/OnboardingView.js';
import { DashboardView } from '../ui/views/DashboardView.js';
import { CourseIndexView } from '../ui/views/CourseIndexView.js';
import { ModuleView } from '../ui/views/ModuleView.js';
import { ExercisesIndexView, ExerciseSetView } from '../ui/views/ExercisesViews.js';
import { ExamView } from '../ui/views/ExamView.js';
import { ProblemsIndexView } from '../ui/views/ProblemsIndexView.js';
import { ProblemView } from '../ui/views/ProblemView.js';
import { ProfileView } from '../ui/views/ProfileView.js';

/** Table des routes : motif du fragment d'URL -> nom de route. */
const ROUTES = [
  { pattern: /^dashboard$/, name: 'dashboard' },
  { pattern: /^course$/, name: 'course' },
  { pattern: /^module-(m\d{2})(?:-(s\d+))?$/, name: 'module' },
  { pattern: /^exercises$/, name: 'exercises' },
  { pattern: /^exercises-(m\d{2})$/, name: 'exercise-set' },
  { pattern: /^exam$/, name: 'exam' },
  { pattern: /^problems$/, name: 'problems' },
  { pattern: /^problem-(p\d{2})$/, name: 'problem' },
  { pattern: /^profile$/, name: 'profile' },
];

/** Fabriques de vues : chaque route sait construire sa vue à partir du contexte. */
const VIEW_FACTORIES = {
  dashboard: (ctx) => new DashboardView(ctx),
  course: (ctx) => new CourseIndexView(ctx),
  module: (ctx, [moduleId, sectionId]) => new ModuleView(ctx, moduleId, sectionId),
  exercises: (ctx) => new ExercisesIndexView(ctx),
  'exercise-set': (ctx, [moduleId]) => new ExerciseSetView(ctx, moduleId),
  exam: (ctx) => new ExamView(ctx),
  problems: (ctx) => new ProblemsIndexView(ctx),
  problem: (ctx, [problemId]) => new ProblemView(ctx, problemId),
  profile: (ctx) => new ProfileView(ctx),
};

/**
 * Contrôleur de l'application : relie le routeur, la structure de page et les vues.
 * Il ne contient aucune règle métier : celles-ci vivent dans les services du domaine.
 */
export class App {
  /**
   * @param {HTMLElement} root
   * @param {object} services services et dépendances créés par main.js
   */
  constructor(root, services) {
    this.root = root;
    this.router = new Router(ROUTES, 'dashboard');
    this.currentView = null;
    this.shell = null;
    this.context = {
      ...services,
      navigate: (hash) => this.router.navigate(hash),
      onProfileCreated: () => this.enterApplication(),
      onProfileUpdated: (student) => this.shell?.setStudent(student),
      onDataCleared: () => this.showOnboarding(),
    };
  }

  start() {
    if (this.context.profileService.hasProfile()) this.enterApplication();
    else this.showOnboarding();
  }

  showOnboarding() {
    this.currentView?.unmount();
    this.shell = null;
    this.root.innerHTML = '<main class="onboarding-root" id="main"></main>';
    this.mount(new OnboardingView(this.context), this.root.querySelector('#main'));
  }

  enterApplication() {
    this.currentView?.unmount();
    this.currentView = null;
    this.shell = new AppShell(this.root, {
      storagePersistent: this.context.storagePersistent,
      notifier: this.context.notifier,
    });
    this.shell.mount();
    this.shell.setStudent(this.context.profileService.currentStudent());
    if (!this.started) {
      this.started = true;
      this.router.start((route) => this.show(route));
    } else {
      this.router.navigate('dashboard');
    }
  }

  /** @param {{name: string, params: string[]}} route */
  show(route) {
    if (!this.shell) return;
    const factory = VIEW_FACTORIES[route.name] ?? VIEW_FACTORIES.dashboard;
    this.shell.setActive(route.name);
    this.mount(factory(this.context, route.params), this.shell.container);
    this.shell.container.focus({ preventScroll: true });
  }

  /**
   * @param {import('../ui/core/View.js').View} view
   * @param {HTMLElement} container
   */
  mount(view, container) {
    this.currentView?.unmount();
    this.currentView = view;
    view.mount(container);
    document.title = `${view.title()} | Java Mastery`;
  }
}

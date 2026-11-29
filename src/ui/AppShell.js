import { copyText } from './core/dom.js';
import { icons } from './components/icons.js';

const NAV_ITEMS = [
  { route: 'dashboard', hash: 'dashboard', label: 'Tableau de bord', icon: icons.dashboard },
  { route: 'course', hash: 'course', label: 'Cours', icon: icons.course },
  { route: 'exercises', hash: 'exercises', label: 'Exercices', icon: icons.exercises },
  { route: 'exam', hash: 'exam', label: 'Évaluation', icon: icons.exam },
  { route: 'problems', hash: 'problems', label: 'Problem solving', icon: icons.problems },
];

/**
 * Structure permanente de l'application : barre latérale, barre mobile,
 * zone principale. Gère aussi les comportements globaux (copie de code,
 * menu mobile) pour que les vues n'aient pas à s'en occuper.
 */
export class AppShell {
  /**
   * @param {HTMLElement} root
   * @param {{storagePersistent: boolean, notifier: import('./components/Notifier.js').Notifier}} options
   */
  constructor(root, { storagePersistent, notifier }) {
    this.root = root;
    this.storagePersistent = storagePersistent;
    this.notifier = notifier;
  }

  /** Insère la structure et branche les comportements globaux. */
  mount() {
    this.root.innerHTML = `
      <div class="app">
        <header class="topbar">
          <a class="brand" href="#dashboard"><span class="brand-mark">{J}</span>Java Mastery</a>
          <button type="button" class="menu-button" data-menu-toggle aria-expanded="false" aria-controls="sidebar">${icons.menu}<span>Menu</span></button>
        </header>
        <nav class="sidebar" id="sidebar" aria-label="Navigation principale">
          <a class="brand" href="#dashboard"><span class="brand-mark">{J}</span>Java Mastery</a>
          <div class="nav">
            ${NAV_ITEMS.map((item) => `<a href="#${item.hash}" data-nav="${item.route}">${item.icon}<span>${item.label}</span></a>`).join('')}
          </div>
          <div class="sidebar-footer">
            ${this.storagePersistent ? '' : '<p class="storage-warning">Votre navigateur bloque l’enregistrement local : votre progression sera perdue à la fermeture de la page. Exportez-la depuis votre profil.</p>'}
            <a class="profile-chip" href="#profile" data-nav="profile">
              <span class="avatar" data-avatar></span>
              <span><span data-student-name></span><small>Mon profil et ma progression</small></span>
            </a>
          </div>
        </nav>
        <main class="main" id="main" tabindex="-1"></main>
      </div>`;

    this.main = this.root.querySelector('#main');
    this.sidebar = this.root.querySelector('#sidebar');
    this.menuButton = this.root.querySelector('[data-menu-toggle]');

    this.menuButton.addEventListener('click', () => this.setMenuOpen(this.sidebar.dataset.open !== 'true'));
    this.sidebar.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('a')) this.setMenuOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.setMenuOpen(false);
    });
    document.addEventListener('click', (event) => this.handleCopy(event));
  }

  /** @param {boolean} open */
  setMenuOpen(open) {
    this.sidebar.dataset.open = String(open);
    this.menuButton.setAttribute('aria-expanded', String(open));
  }

  /** @param {MouseEvent} event */
  async handleCopy(event) {
    const button = event.target instanceof Element ? event.target.closest('[data-copy-code]') : null;
    if (!button) return;
    const code = button.closest('.code-block')?.querySelector('pre code')?.textContent ?? '';
    const ok = await copyText(code);
    const label = button.querySelector('span');
    if (ok && label) {
      label.textContent = 'Copié';
      setTimeout(() => { label.textContent = 'Copier'; }, 1600);
    } else if (!ok) {
      this.notifier.toast('La copie a échoué : sélectionnez le code et copiez-le manuellement.', 'error');
    }
  }

  /** @param {import('../domain/entities/Student.js').Student | null} student */
  setStudent(student) {
    this.root.querySelector('[data-student-name]').textContent = student ? student.fullName : '';
    this.root.querySelector('[data-avatar]').textContent = student ? student.initials : '';
  }

  /** @param {string} routeName */
  setActive(routeName) {
    const section = {
      module: 'course', 'exercise-set': 'exercises', problem: 'problems',
    }[routeName] ?? routeName;
    this.root.querySelectorAll('[data-nav]').forEach((link) => {
      if (link.getAttribute('data-nav') === section) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  /** @returns {HTMLElement} */
  get container() {
    return this.main;
  }
}

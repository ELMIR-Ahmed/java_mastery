/**
 * Classe de base des vues.
 *
 * Une vue :
 * - produit son HTML dans `render()` à partir des services qu'on lui injecte ;
 * - déclare ses gestionnaires d'événements avec `on()` (délégation) ;
 * - libère ses ressources dans `unmount()` (minuteries, écouteurs).
 *
 * Elle ne lit jamais le stockage directement : elle passe par les services du domaine.
 */
export class View {
  /** @param {object} context dépendances injectées (services, catalogue, ui) */
  constructor(context) {
    this.context = context;
    /** @type {HTMLElement | null} */
    this.root = null;
    /** @type {Array<() => void>} */
    this.cleanups = [];
  }

  /** @returns {string} titre affiché dans l'onglet du navigateur */
  title() {
    return '';
  }

  /** @returns {string} HTML de la vue */
  render() {
    return '';
  }

  /** Appelée après l'insertion du HTML : brancher les événements ici. */
  afterRender() {}

  /** @param {HTMLElement} container */
  mount(container) {
    this.root = container;
    this.refresh();
  }

  /** Re-rend la vue en conservant la position de défilement. */
  refresh() {
    if (!this.root) return;
    this.disposeListeners();
    this.root.innerHTML = this.render();
    this.afterRender();
  }

  /**
   * Écoute un événement sur les éléments correspondant à un sélecteur (délégation).
   * @param {string} type
   * @param {string} selector
   * @param {(event: Event, target: HTMLElement) => void} handler
   */
  on(type, selector, handler) {
    const listener = (event) => {
      const target = event.target instanceof Element ? event.target.closest(selector) : null;
      if (target && this.root?.contains(target)) handler(event, /** @type {HTMLElement} */ (target));
    };
    this.root.addEventListener(type, listener);
    this.cleanups.push(() => this.root?.removeEventListener(type, listener));
  }

  /** @param {() => void} cleanup action à exécuter au démontage */
  addCleanup(cleanup) {
    this.cleanups.push(cleanup);
  }

  disposeListeners() {
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
  }

  unmount() {
    this.disposeListeners();
    this.root = null;
  }

  /** @param {string} selector @returns {HTMLElement | null} */
  $(selector) {
    return this.root?.querySelector(selector) ?? null;
  }
}

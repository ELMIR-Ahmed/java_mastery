/**
 * Routeur basé sur le fragment d'URL (#dashboard, #module-m03…).
 * Compatible avec n'importe quel hébergement statique : aucune
 * configuration serveur n'est nécessaire.
 */
export class Router {
  /**
   * @param {Array<{pattern: RegExp, name: string}>} routes
   * @param {string} fallback nom de la route par défaut
   */
  constructor(routes, fallback) {
    this.routes = routes;
    this.fallback = fallback;
    /** @type {(route: {name: string, params: string[], hash: string}) => void} */
    this.listener = () => {};
    this.onHashChange = () => this.listener(this.current());
  }

  /** @returns {{name: string, params: string[], hash: string}} */
  current() {
    const hash = decodeURIComponent(window.location.hash.replace(/^#/, ''));
    for (const route of this.routes) {
      const match = route.pattern.exec(hash);
      if (match) return { name: route.name, params: match.slice(1), hash };
    }
    return { name: this.fallback, params: [], hash };
  }

  /** @param {(route: {name: string, params: string[], hash: string}) => void} listener */
  start(listener) {
    this.listener = listener;
    window.addEventListener('hashchange', this.onHashChange);
    this.listener(this.current());
  }

  /** @param {string} hash sans le # */
  navigate(hash) {
    if (window.location.hash === `#${hash}`) {
      this.listener(this.current());
    } else {
      window.location.hash = hash;
    }
  }
}

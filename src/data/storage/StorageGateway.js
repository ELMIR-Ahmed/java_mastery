/**
 * Contrat d'accès à un stockage clé/valeur de données JSON.
 *
 * Les repositories dépendent de ce contrat, jamais d'un stockage concret :
 * on peut remplacer localStorage par un stockage en mémoire (tests),
 * IndexedDB ou une API distante sans toucher au reste de l'application
 * (principe de substitution de Liskov, le « L » de SOLID).
 *
 * @abstract
 */
export class StorageGateway {
  /**
   * @param {string} key
   * @returns {unknown | null} la valeur désérialisée, ou null si absente
   */
  read(key) { // eslint-disable-line no-unused-vars
    throw new Error('StorageGateway.read() doit être implémentée');
  }

  /**
   * @param {string} key
   * @param {unknown} value valeur sérialisable en JSON
   */
  write(key, value) { // eslint-disable-line no-unused-vars
    throw new Error('StorageGateway.write() doit être implémentée');
  }

  /** @param {string} key */
  remove(key) { // eslint-disable-line no-unused-vars
    throw new Error('StorageGateway.remove() doit être implémentée');
  }
}

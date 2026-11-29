import { StorageGateway } from './StorageGateway.js';

/**
 * Implémentation de StorageGateway en mémoire.
 * Utilisée par les tests unitaires et comme solution de repli
 * quand localStorage n'est pas disponible.
 */
export class InMemoryGateway extends StorageGateway {
  constructor() {
    super();
    /** @type {Map<string, string>} */
    this.entries = new Map();
  }

  read(key) {
    const raw = this.entries.get(key);
    return raw === undefined ? null : JSON.parse(raw);
  }

  write(key, value) {
    // Sérialiser garantit le même comportement que localStorage :
    // on ne garde jamais une référence vers l'objet de l'appelant.
    this.entries.set(key, JSON.stringify(value));
  }

  remove(key) {
    this.entries.delete(key);
  }
}

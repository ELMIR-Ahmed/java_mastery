import { StorageGateway } from './StorageGateway.js';
import { InMemoryGateway } from './InMemoryGateway.js';

/**
 * Implémentation de StorageGateway basée sur window.localStorage.
 *
 * - Toutes les clés sont préfixées pour ne pas entrer en conflit avec
 *   d'autres applications hébergées sur le même domaine.
 * - Si localStorage est indisponible (navigation privée stricte, quota
 *   dépassé…), les données sont gardées en mémoire pour la session en cours
 *   et `isPersistent` passe à false pour que l'interface puisse prévenir.
 */
export class LocalStorageGateway extends StorageGateway {
  /**
   * @param {string} namespace préfixe des clés, par exemple « java-mastery »
   * @param {Storage | undefined} [storage] stockage du navigateur, injectable pour les tests
   */
  constructor(namespace, storage = globalThis.localStorage) {
    super();
    this.namespace = namespace;
    this.storage = storage;
    this.fallback = new InMemoryGateway();
    this.isPersistent = LocalStorageGateway.#isUsable(storage);
  }

  static #isUsable(storage) {
    try {
      const probe = '__java_mastery_probe__';
      storage.setItem(probe, probe);
      storage.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  }

  #key(key) {
    return `${this.namespace}:${key}`;
  }

  read(key) {
    if (!this.isPersistent) return this.fallback.read(key);
    try {
      const raw = this.storage.getItem(this.#key(key));
      return raw === null ? null : JSON.parse(raw);
    } catch {
      return null;
    }
  }

  write(key, value) {
    if (!this.isPersistent) {
      this.fallback.write(key, value);
      return;
    }
    try {
      this.storage.setItem(this.#key(key), JSON.stringify(value));
    } catch {
      this.isPersistent = false;
      this.fallback.write(key, value);
    }
  }

  remove(key) {
    this.fallback.remove(key);
    if (!this.isPersistent) return;
    try {
      this.storage.removeItem(this.#key(key));
    } catch {
      /* stockage indisponible : rien à supprimer */
    }
  }
}

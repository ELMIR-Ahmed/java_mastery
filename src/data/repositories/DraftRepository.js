const KEY = 'drafts';

/**
 * Persistance des brouillons de code saisis dans l'éditeur des problèmes.
 * Implémente le contrat DraftStore du domaine.
 */
export class DraftRepository {
  /** @param {import('../storage/StorageGateway.js').StorageGateway} gateway */
  constructor(gateway) {
    this.gateway = gateway;
  }

  /** @returns {Record<string, string>} */
  loadAll() {
    const drafts = this.gateway.read(KEY);
    return drafts && typeof drafts === 'object' ? drafts : {};
  }

  /** @param {string} problemId @returns {string | null} */
  load(problemId) {
    return this.loadAll()[problemId] ?? null;
  }

  /** @param {string} problemId @param {string} code */
  save(problemId, code) {
    this.gateway.write(KEY, { ...this.loadAll(), [problemId]: code });
  }

  /** @param {string} problemId */
  remove(problemId) {
    const { [problemId]: _removed, ...rest } = this.loadAll();
    this.gateway.write(KEY, rest);
  }

  /** @param {Record<string, string>} drafts */
  replaceAll(drafts) {
    this.gateway.write(KEY, drafts);
  }

  clear() {
    this.gateway.remove(KEY);
  }
}

/**
 * Cas d'utilisation : conserver le code que l'étudiant écrit dans l'éditeur
 * des problèmes, fichier par fichier.
 */
export class DraftService {
  /** @param {import('../ports/contracts.js').DraftStore} draftStore */
  constructor(draftStore) {
    this.draftStore = draftStore;
  }

  static key(problemId, fileName) {
    return `${problemId}/${fileName}`;
  }

  /**
   * @param {string} problemId
   * @param {string} fileName
   * @param {string} fallback code de départ si aucun brouillon n'existe
   */
  load(problemId, fileName, fallback) {
    return this.draftStore.load(DraftService.key(problemId, fileName)) ?? fallback;
  }

  /** @param {string} problemId @param {string} fileName @param {string} code */
  save(problemId, fileName, code) {
    this.draftStore.save(DraftService.key(problemId, fileName), code);
  }

  /** @param {string} problemId @param {string} fileName */
  hasDraft(problemId, fileName) {
    return this.draftStore.load(DraftService.key(problemId, fileName)) !== null;
  }
}

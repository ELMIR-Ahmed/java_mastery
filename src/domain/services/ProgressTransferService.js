import { Student } from '../entities/Student.js';
import { Progress } from '../entities/Progress.js';

const FORMAT_ID = 'java-mastery-backup';
const FORMAT_VERSION = 1;

/**
 * Cas d'utilisation : sauvegarder et restaurer toute la progression
 * (profil, avancement, brouillons) sous forme de fichier JSON.
 */
export class ProgressTransferService {
  /**
   * @param {import('../ports/contracts.js').StudentStore} studentStore
   * @param {import('../ports/contracts.js').ProgressStore} progressStore
   * @param {import('../ports/contracts.js').DraftStore} draftStore
   */
  constructor(studentStore, progressStore, draftStore) {
    this.studentStore = studentStore;
    this.progressStore = progressStore;
    this.draftStore = draftStore;
  }

  /**
   * @param {Date} [now]
   * @returns {string} contenu JSON de la sauvegarde
   */
  exportBackup(now = new Date()) {
    const backup = {
      format: FORMAT_ID,
      version: FORMAT_VERSION,
      exportedAt: now.toISOString(),
      student: this.studentStore.load()?.toJSON() ?? null,
      progress: this.progressStore.load().toJSON(),
      drafts: this.draftStore.loadAll(),
    };
    return JSON.stringify(backup, null, 2);
  }

  /**
   * Restaure une sauvegarde. Rien n'est modifié si le fichier est invalide.
   * @param {string} json
   * @returns {{student: Student | null}}
   * @throws {Error} si le fichier n'est pas une sauvegarde valide
   */
  importBackup(json) {
    let data;
    try {
      data = JSON.parse(json);
    } catch {
      throw new Error('Ce fichier n’est pas un fichier JSON valide.');
    }
    if (data?.format !== FORMAT_ID) {
      throw new Error('Ce fichier n’est pas une sauvegarde de Java Mastery.');
    }
    if (typeof data.version !== 'number' || data.version > FORMAT_VERSION) {
      throw new Error('Cette sauvegarde provient d’une version plus récente de la plateforme.');
    }
    const student = Student.fromJSON(data.student);
    const progress = Progress.fromJSON(data.progress);
    const drafts = data.drafts && typeof data.drafts === 'object' ? data.drafts : {};

    if (student) this.studentStore.save(student);
    this.progressStore.save(progress);
    this.draftStore.replaceAll(
      Object.fromEntries(Object.entries(drafts).filter(([, code]) => typeof code === 'string')),
    );
    return { student };
  }

  /** Efface le profil, l'avancement et les brouillons. */
  resetAll() {
    this.studentStore.clear();
    this.progressStore.clear();
    this.draftStore.clear();
  }
}

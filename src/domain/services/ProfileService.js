import { Student } from '../entities/Student.js';

/**
 * Cas d'utilisation liés au profil de l'étudiant.
 * Responsabilité unique : créer, lire et modifier le profil.
 */
export class ProfileService {
  /** @param {import('../ports/contracts.js').StudentStore} studentStore */
  constructor(studentStore) {
    this.studentStore = studentStore;
  }

  /** @returns {Student | null} */
  currentStudent() {
    return this.studentStore.load();
  }

  /** @returns {boolean} */
  hasProfile() {
    return this.currentStudent() !== null;
  }

  /**
   * Crée ou met à jour le profil. Conserve la date de création d'un profil existant.
   * @param {{ firstName: unknown, lastName: unknown }} input
   * @returns {Student}
   * @throws {import('../errors/ValidationError.js').ValidationError}
   */
  saveProfile(input) {
    const validated = Student.create(input);
    const existing = this.currentStudent();
    const student = existing
      ? new Student({ ...validated.toJSON(), createdAt: existing.createdAt })
      : validated;
    this.studentStore.save(student);
    return student;
  }
}

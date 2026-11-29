import { Student } from '../../domain/entities/Student.js';

const KEY = 'student';

/**
 * Persistance de l'étudiant. Implémente le contrat StudentStore du domaine.
 */
export class StudentRepository {
  /** @param {import('../storage/StorageGateway.js').StorageGateway} gateway */
  constructor(gateway) {
    this.gateway = gateway;
  }

  /** @returns {Student | null} */
  load() {
    return Student.fromJSON(this.gateway.read(KEY));
  }

  /** @param {Student} student */
  save(student) {
    this.gateway.write(KEY, student.toJSON());
  }

  clear() {
    this.gateway.remove(KEY);
  }
}

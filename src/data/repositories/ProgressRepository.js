import { Progress } from '../../domain/entities/Progress.js';

const KEY = 'progress';

/**
 * Persistance de l'avancement. Implémente le contrat ProgressStore du domaine.
 */
export class ProgressRepository {
  /** @param {import('../storage/StorageGateway.js').StorageGateway} gateway */
  constructor(gateway) {
    this.gateway = gateway;
  }

  /** @returns {Progress} */
  load() {
    return Progress.fromJSON(this.gateway.read(KEY));
  }

  /** @param {Progress} progress */
  save(progress) {
    this.gateway.write(KEY, progress.toJSON());
  }

  clear() {
    this.gateway.remove(KEY);
  }
}

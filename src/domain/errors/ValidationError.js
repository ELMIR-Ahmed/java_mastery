/**
 * Erreur métier levée lorsqu'une donnée saisie ne respecte pas les règles du domaine.
 * Elle transporte un dictionnaire `field -> message` pour que l'interface
 * puisse afficher chaque message à côté du bon champ.
 */
export class ValidationError extends Error {
  /**
   * @param {Record<string, string>} fieldErrors messages d'erreur par champ
   */
  constructor(fieldErrors) {
    super('Données invalides');
    this.name = 'ValidationError';
    this.fieldErrors = Object.freeze({ ...fieldErrors });
  }
}

/**
 * Évaluateurs de réponses, un par type d'exercice (pattern Strategy).
 *
 * Chaque évaluateur respecte le même contrat :
 *   evaluate(exercise, answer) -> { correct: boolean, expected: unknown }
 *
 * Ajouter un nouveau type d'exercice = écrire un nouvel évaluateur et
 * l'enregistrer dans le registre, sans modifier le code existant
 * (principe ouvert/fermé, le « O » de SOLID).
 */

/** Évaluateur des questions à choix unique (QCM et « que va afficher ce code ? »). */
export const singleChoiceEvaluator = Object.freeze({
  /**
   * @param {import('../../ports/contracts.js').Exercise} exercise
   * @param {number} answer index de l'option choisie
   */
  evaluate(exercise, answer) {
    return { correct: Number(answer) === exercise.answer, expected: exercise.answer };
  },
});

/** Évaluateur des questions vrai ou faux. */
export const trueFalseEvaluator = Object.freeze({
  /**
   * @param {import('../../ports/contracts.js').Exercise} exercise
   * @param {boolean} answer
   */
  evaluate(exercise, answer) {
    return { correct: answer === exercise.answer, expected: exercise.answer };
  },
});

/**
 * Registre des évaluateurs, indexés par type d'exercice.
 */
export class EvaluatorRegistry {
  constructor() {
    /** @type {Map<string, {evaluate: Function}>} */
    this.evaluators = new Map();
  }

  /**
   * @param {string} type
   * @param {{evaluate: Function}} evaluator
   * @returns {EvaluatorRegistry} le registre, pour chaîner les appels
   */
  register(type, evaluator) {
    this.evaluators.set(type, evaluator);
    return this;
  }

  /** @param {string} type */
  get(type) {
    const evaluator = this.evaluators.get(type);
    if (!evaluator) throw new Error(`Aucun évaluateur pour le type d'exercice « ${type} »`);
    return evaluator;
  }

  /** @returns {EvaluatorRegistry} registre préconfiguré avec les types connus */
  static withDefaults() {
    return new EvaluatorRegistry()
      .register('single-choice', singleChoiceEvaluator)
      .register('true-false', trueFalseEvaluator);
  }
}

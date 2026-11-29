/**
 * Cas d'utilisation : répondre à un exercice.
 * Délègue la correction à l'évaluateur adapté et enregistre la tentative.
 */
export class QuizService {
  /**
   * @param {import('./evaluators.js').EvaluatorRegistry} registry
   * @param {import('../ProgressService.js').ProgressService} progressService
   */
  constructor(registry, progressService) {
    this.registry = registry;
    this.progressService = progressService;
  }

  /**
   * Corrige une réponse sans l'enregistrer (utilisé par l'examen).
   * @param {import('../../ports/contracts.js').Exercise} exercise
   * @param {unknown} answer
   * @returns {{correct: boolean, expected: unknown}}
   */
  check(exercise, answer) {
    return this.registry.get(exercise.type).evaluate(exercise, answer);
  }

  /**
   * Corrige une réponse et l'enregistre dans l'avancement.
   * @param {import('../../ports/contracts.js').Exercise} exercise
   * @param {unknown} answer
   * @returns {{correct: boolean, expected: unknown}}
   */
  submit(exercise, answer) {
    const result = this.check(exercise, answer);
    this.progressService.recordExerciseAttempt(exercise.id, result.correct);
    return result;
  }
}

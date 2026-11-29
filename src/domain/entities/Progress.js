/** Statuts possibles d'un problème. */
export const ProblemStatus = Object.freeze({
  TODO: 'todo',
  IN_PROGRESS: 'in-progress',
  SOLVED: 'solved',
});

const CURRENT_VERSION = 1;

/**
 * Entité métier : l'avancement d'un étudiant.
 * Immuable : chaque méthode de modification renvoie une nouvelle instance,
 * ce qui rend les changements prévisibles et faciles à tester.
 */
export class Progress {
  /**
   * @param {object} [state]
   * @param {Record<string, string[]>} [state.sections] sections lues, par module
   * @param {Record<string, {correct: boolean, attempts: number}>} [state.exercises]
   * @param {Record<string, {status: string, updatedAt: string}>} [state.problems]
   * @param {Array<ExamAttempt>} [state.exams]
   */
  constructor({ sections = {}, exercises = {}, problems = {}, exams = [] } = {}) {
    this.version = CURRENT_VERSION;
    this.sections = sections;
    this.exercises = exercises;
    this.problems = problems;
    this.exams = exams;
    Object.freeze(this);
  }

  /** @returns {Progress} un avancement vide */
  static empty() {
    return new Progress();
  }

  /**
   * Reconstruit un avancement depuis des données persistées, en ignorant les valeurs corrompues.
   * @param {any} raw
   * @returns {Progress}
   */
  static fromJSON(raw) {
    if (!raw || typeof raw !== 'object') return Progress.empty();
    const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);
    return new Progress({
      sections: isObject(raw.sections) ? raw.sections : {},
      exercises: isObject(raw.exercises) ? raw.exercises : {},
      problems: isObject(raw.problems) ? raw.problems : {},
      exams: Array.isArray(raw.exams) ? raw.exams : [],
    });
  }

  /** @param {string} moduleId @param {string} sectionId */
  isSectionRead(moduleId, sectionId) {
    return (this.sections[moduleId] ?? []).includes(sectionId);
  }

  /**
   * @param {string} moduleId
   * @param {string} sectionId
   * @param {boolean} read
   * @returns {Progress}
   */
  withSectionRead(moduleId, sectionId, read) {
    const current = new Set(this.sections[moduleId] ?? []);
    if (read) current.add(sectionId);
    else current.delete(sectionId);
    return this.#copy({ sections: { ...this.sections, [moduleId]: [...current] } });
  }

  /**
   * Enregistre une tentative d'exercice. Un exercice déjà réussi reste réussi.
   * @param {string} exerciseId
   * @param {boolean} correct
   * @returns {Progress}
   */
  withExerciseAttempt(exerciseId, correct) {
    const previous = this.exercises[exerciseId] ?? { correct: false, attempts: 0 };
    const next = { correct: previous.correct || correct, attempts: previous.attempts + 1 };
    return this.#copy({ exercises: { ...this.exercises, [exerciseId]: next } });
  }

  /** @param {string} problemId @returns {string} */
  problemStatus(problemId) {
    return this.problems[problemId]?.status ?? ProblemStatus.TODO;
  }

  /**
   * @param {string} problemId
   * @param {string} status une valeur de ProblemStatus
   * @param {Date} [now]
   * @returns {Progress}
   */
  withProblemStatus(problemId, status, now = new Date()) {
    if (!Object.values(ProblemStatus).includes(status)) {
      throw new Error(`Statut de problème inconnu : ${status}`);
    }
    const entry = { status, updatedAt: now.toISOString() };
    return this.#copy({ problems: { ...this.problems, [problemId]: entry } });
  }

  /**
   * @param {ExamAttempt} attempt
   * @returns {Progress}
   */
  withExamAttempt(attempt) {
    return this.#copy({ exams: [...this.exams, attempt] });
  }

  /** @param {object} changes */
  #copy(changes) {
    return new Progress({
      sections: this.sections,
      exercises: this.exercises,
      problems: this.problems,
      exams: this.exams,
      ...changes,
    });
  }

  toJSON() {
    return {
      version: this.version,
      sections: this.sections,
      exercises: this.exercises,
      problems: this.problems,
      exams: this.exams,
    };
  }
}

/**
 * @typedef {object} ExamAttempt
 * @property {string} date date ISO de fin de l'examen
 * @property {number} score nombre de bonnes réponses
 * @property {number} total nombre de questions
 * @property {number} durationSec durée réelle en secondes
 * @property {Record<string, {correct: number, total: number}>} byModule résultats par module
 */

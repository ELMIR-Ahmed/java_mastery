import { ProblemStatus } from '../entities/Progress.js';

const WEAK_THRESHOLD = 0.6;
const MIN_ATTEMPTS_FOR_WEAKNESS = 3;

/**
 * Cas d'utilisation liés à l'avancement : enregistrer ce que fait l'étudiant
 * et calculer ses statistiques. Ne connaît ni le DOM ni le localStorage.
 */
export class ProgressService {
  /**
   * @param {import('../ports/contracts.js').ProgressStore} progressStore
   * @param {import('../ports/contracts.js').ContentCatalog} catalog
   */
  constructor(progressStore, catalog) {
    this.progressStore = progressStore;
    this.catalog = catalog;
  }

  /** @returns {import('../entities/Progress.js').Progress} */
  current() {
    return this.progressStore.load();
  }

  /** @param {(p: import('../entities/Progress.js').Progress) => import('../entities/Progress.js').Progress} change */
  #update(change) {
    const next = change(this.current());
    this.progressStore.save(next);
    return next;
  }

  /** @param {string} moduleId @param {string} sectionId @param {boolean} read */
  setSectionRead(moduleId, sectionId, read) {
    return this.#update((p) => p.withSectionRead(moduleId, sectionId, read));
  }

  /** @param {string} exerciseId @param {boolean} correct */
  recordExerciseAttempt(exerciseId, correct) {
    return this.#update((p) => p.withExerciseAttempt(exerciseId, correct));
  }

  /** @param {string} problemId @param {string} status */
  setProblemStatus(problemId, status) {
    return this.#update((p) => p.withProblemStatus(problemId, status));
  }

  /** @param {import('../entities/Progress.js').ExamAttempt} attempt */
  recordExamAttempt(attempt) {
    return this.#update((p) => p.withExamAttempt(attempt));
  }

  /** Efface tout l'avancement. */
  reset() {
    this.progressStore.clear();
  }

  /**
   * Statistiques d'un module : sections lues, exercices réussis, problèmes résolus.
   * @param {string} moduleId
   * @returns {ModuleStats}
   */
  moduleStats(moduleId) {
    const progress = this.current();
    const module = this.catalog.moduleById(moduleId);
    const sectionIds = module ? module.sections.map((s) => s.id) : [];
    const exercises = this.catalog.exercisesByModule(moduleId);
    const problems = this.catalog.problems().filter((pb) => pb.moduleId === moduleId);

    const sectionsRead = sectionIds.filter((id) => progress.isSectionRead(moduleId, id)).length;
    const exercisesCorrect = exercises.filter((e) => progress.exercises[e.id]?.correct).length;
    const exercisesAttempted = exercises.filter((e) => progress.exercises[e.id]).length;
    const attempts = exercises.reduce((sum, e) => sum + (progress.exercises[e.id]?.attempts ?? 0), 0);
    const problemsSolved = problems.filter((pb) => progress.problemStatus(pb.id) === ProblemStatus.SOLVED).length;

    const done = sectionsRead + exercisesCorrect + problemsSolved;
    const total = sectionIds.length + exercises.length + problems.length;

    return {
      moduleId,
      sections: { done: sectionsRead, total: sectionIds.length },
      exercises: { done: exercisesCorrect, attempted: exercisesAttempted, attempts, total: exercises.length },
      problems: { done: problemsSolved, total: problems.length },
      successRate: attempts === 0 ? null : exercisesCorrect / attempts,
      ratio: total === 0 ? 0 : done / total,
    };
  }

  /**
   * Statistiques globales pour le tableau de bord.
   * @returns {OverallStats}
   */
  overallStats() {
    const progress = this.current();
    const modules = this.catalog.modules().map((m) => this.moduleStats(m.id));
    const sum = (pick) => modules.reduce((acc, m) => acc + pick(m), 0);

    const done = sum((m) => m.sections.done + m.exercises.done + m.problems.done);
    const total = sum((m) => m.sections.total + m.exercises.total + m.problems.total);
    const exams = progress.exams;
    const bestExam = exams.reduce((best, e) => (best === null || e.score / e.total > best.score / best.total ? e : best), null);

    return {
      ratio: total === 0 ? 0 : done / total,
      sections: { done: sum((m) => m.sections.done), total: sum((m) => m.sections.total) },
      exercises: { done: sum((m) => m.exercises.done), total: sum((m) => m.exercises.total) },
      problems: { done: sum((m) => m.problems.done), total: sum((m) => m.problems.total) },
      modules,
      exams,
      bestExam,
      weakModules: this.weakModules(modules, exams),
    };
  }

  /**
   * Un module est « à retravailler » si le taux de réussite des exercices
   * ou le dernier score d'examen sur ce module est sous le seuil.
   * @param {ModuleStats[]} modules
   * @param {import('../entities/Progress.js').ExamAttempt[]} exams
   * @returns {string[]} identifiants de modules
   */
  weakModules(modules, exams) {
    const lastExam = exams.at(-1);
    return modules
      .filter((m) => {
        const exerciseWeak = m.successRate !== null
          && m.exercises.attempts >= MIN_ATTEMPTS_FOR_WEAKNESS
          && m.successRate < WEAK_THRESHOLD;
        const examResult = lastExam?.byModule?.[m.moduleId];
        const examWeak = examResult && examResult.total > 0 && examResult.correct / examResult.total < WEAK_THRESHOLD;
        return exerciseWeak || examWeak;
      })
      .map((m) => m.moduleId);
  }
}

/**
 * @typedef {object} ModuleStats
 * @property {string} moduleId
 * @property {{done: number, total: number}} sections
 * @property {{done: number, attempted: number, attempts: number, total: number}} exercises
 * @property {{done: number, total: number}} problems
 * @property {number | null} successRate bonnes réponses / tentatives
 * @property {number} ratio avancement entre 0 et 1
 */

/**
 * @typedef {object} OverallStats
 * @property {number} ratio
 * @property {{done: number, total: number}} sections
 * @property {{done: number, total: number}} exercises
 * @property {{done: number, total: number}} problems
 * @property {ModuleStats[]} modules
 * @property {import('../entities/Progress.js').ExamAttempt[]} exams
 * @property {import('../entities/Progress.js').ExamAttempt | null} bestExam
 * @property {string[]} weakModules
 */

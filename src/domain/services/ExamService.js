/** Paramètres par défaut d'un examen. */
export const EXAM_DEFAULTS = Object.freeze({
  questionCount: 30,
  durationMinutes: 35,
  passRatio: 0.7,
});

/**
 * Cas d'utilisation : composer, corriger et archiver un examen.
 * La source d'aléatoire est injectée pour rendre les tests déterministes.
 */
export class ExamService {
  /**
   * @param {import('../ports/contracts.js').ContentCatalog} catalog
   * @param {import('./quiz/QuizService.js').QuizService} quizService
   * @param {import('./ProgressService.js').ProgressService} progressService
   * @param {() => number} [random] fonction qui renvoie un nombre dans [0, 1)
   */
  constructor(catalog, quizService, progressService, random = Math.random) {
    this.catalog = catalog;
    this.quizService = quizService;
    this.progressService = progressService;
    this.random = random;
  }

  /**
   * Compose un examen en tirant des questions de tous les modules disponibles,
   * réparties équitablement entre les modules.
   * @param {Partial<typeof EXAM_DEFAULTS>} [options]
   * @returns {{questionIds: string[], durationSec: number}}
   */
  createExam(options = {}) {
    const { questionCount, durationMinutes } = { ...EXAM_DEFAULTS, ...options };
    const byModule = this.catalog.modules()
      .map((m) => this.#shuffle(this.catalog.exercisesByModule(m.id)))
      .filter((list) => list.length > 0);

    const picked = [];
    let round = 0;
    while (picked.length < questionCount && byModule.some((list) => list.length > round)) {
      for (const list of byModule) {
        if (picked.length < questionCount && list[round]) picked.push(list[round]);
      }
      round += 1;
    }
    return {
      questionIds: this.#shuffle(picked).map((e) => e.id),
      durationSec: durationMinutes * 60,
    };
  }

  /**
   * Corrige un examen, l'enregistre et renvoie le résultat détaillé.
   * @param {string[]} questionIds
   * @param {Record<string, unknown>} answers réponses par identifiant de question
   * @param {number} durationSec temps réellement passé
   * @param {Date} [now]
   */
  grade(questionIds, answers, durationSec, now = new Date()) {
    const byModule = {};
    const details = questionIds.map((id) => {
      const exercise = this.catalog.exerciseById(id);
      const answered = Object.hasOwn(answers, id);
      const correct = answered && this.quizService.check(exercise, answers[id]).correct;
      const bucket = (byModule[exercise.moduleId] ??= { correct: 0, total: 0 });
      bucket.total += 1;
      if (correct) bucket.correct += 1;
      return { id, answered, correct };
    });
    const score = details.filter((d) => d.correct).length;
    const attempt = {
      date: now.toISOString(),
      score,
      total: questionIds.length,
      durationSec: Math.round(durationSec),
      byModule,
    };
    this.progressService.recordExamAttempt(attempt);
    return {
      ...attempt,
      details,
      passed: questionIds.length > 0 && score / questionIds.length >= EXAM_DEFAULTS.passRatio,
    };
  }

  /** Mélange de Fisher-Yates, sans modifier le tableau d'origine. */
  #shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(this.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
}

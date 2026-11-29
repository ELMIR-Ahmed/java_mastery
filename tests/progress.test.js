import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Progress, ProblemStatus } from '../src/domain/entities/Progress.js';
import { ProgressService } from '../src/domain/services/ProgressService.js';
import { QuizService } from '../src/domain/services/quiz/QuizService.js';
import { EvaluatorRegistry } from '../src/domain/services/quiz/evaluators.js';
import { fakeCatalog, inMemoryStores } from './helpers.js';

function setup() {
  const stores = inMemoryStores();
  const catalog = fakeCatalog();
  const progressService = new ProgressService(stores.progress, catalog);
  const quizService = new QuizService(EvaluatorRegistry.withDefaults(), progressService);
  return { stores, catalog, progressService, quizService };
}

test('Progress est immuable : chaque modification renvoie une nouvelle instance', () => {
  const empty = Progress.empty();
  const next = empty.withSectionRead('m01', 's1', true);
  assert.notEqual(next, empty);
  assert.equal(empty.isSectionRead('m01', 's1'), false);
  assert.equal(next.isSectionRead('m01', 's1'), true);
});

test('un exercice réussi reste réussi après une mauvaise tentative', () => {
  const p = Progress.empty().withExerciseAttempt('e1', true).withExerciseAttempt('e1', false);
  assert.deepEqual(p.exercises.e1, { correct: true, attempts: 2 });
});

test('refuse un statut de problème inconnu', () => {
  assert.throws(() => Progress.empty().withProblemStatus('p01', 'fini'));
});

test('fromJSON ignore les données corrompues', () => {
  const p = Progress.fromJSON({ sections: 'oops', exams: {} });
  assert.deepEqual(p.sections, {});
  assert.deepEqual(p.exams, []);
});

test('calcule les statistiques d’un module', () => {
  const { progressService, quizService, catalog } = setup();
  progressService.setSectionRead('m01', 's1', true);
  quizService.submit(catalog.exerciseById('m01-e01'), 1);
  progressService.setProblemStatus('p01', ProblemStatus.SOLVED);

  const stats = progressService.moduleStats('m01');
  assert.deepEqual(stats.sections, { done: 1, total: 2 });
  assert.equal(stats.exercises.done, 1);
  assert.equal(stats.problems.done, 1);
  assert.equal(stats.ratio, 3 / 5);
});

test('signale un module à retravailler après plusieurs échecs', () => {
  const { quizService, progressService, catalog } = setup();
  const e1 = catalog.exerciseById('m01-e01');
  const e2 = catalog.exerciseById('m01-e02');
  quizService.submit(e1, 0);
  quizService.submit(e2, true);
  quizService.submit(e1, 2);
  assert.deepEqual(progressService.overallStats().weakModules, ['m01']);
});

test('les évaluateurs corrigent chaque type de question', () => {
  const { quizService, catalog } = setup();
  assert.equal(quizService.check(catalog.exerciseById('m01-e01'), 1).correct, true);
  assert.equal(quizService.check(catalog.exerciseById('m01-e02'), false).correct, true);
  assert.equal(quizService.check(catalog.exerciseById('m01-e02'), true).correct, false);
  assert.throws(() => quizService.check({ type: 'inconnu' }, 0));
});

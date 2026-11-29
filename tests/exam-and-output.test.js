import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ExamService } from '../src/domain/services/ExamService.js';
import { OutputChecker } from '../src/domain/services/OutputChecker.js';
import { ProgressService } from '../src/domain/services/ProgressService.js';
import { QuizService } from '../src/domain/services/quiz/QuizService.js';
import { EvaluatorRegistry } from '../src/domain/services/quiz/evaluators.js';
import { ProgressTransferService } from '../src/domain/services/ProgressTransferService.js';
import { Student } from '../src/domain/entities/Student.js';
import { fakeCatalog, inMemoryStores, seededRandom } from './helpers.js';

function examSetup() {
  const stores = inMemoryStores();
  const catalog = fakeCatalog();
  const progressService = new ProgressService(stores.progress, catalog);
  const quizService = new QuizService(EvaluatorRegistry.withDefaults(), progressService);
  const examService = new ExamService(catalog, quizService, progressService, seededRandom());
  return { stores, examService, progressService };
}

test('un examen pioche dans chaque module sans doublon', () => {
  const { examService } = examSetup();
  const exam = examService.createExam({ questionCount: 3, durationMinutes: 5 });
  assert.equal(exam.questionIds.length, 3);
  assert.equal(new Set(exam.questionIds).size, 3);
  assert.equal(exam.durationSec, 300);
});

test('la correction calcule le score par module et l’enregistre', () => {
  const { examService, progressService } = examSetup();
  const ids = ['m01-e01', 'm01-e02', 'm02-e01'];
  const result = examService.grade(ids, { 'm01-e01': 1, 'm02-e01': 3 }, 120);
  assert.equal(result.score, 1);
  assert.deepEqual(result.byModule.m01, { correct: 1, total: 2 });
  assert.deepEqual(result.byModule.m02, { correct: 0, total: 1 });
  assert.equal(result.passed, false);
  assert.equal(progressService.current().exams.length, 1);
});

test('OutputChecker ignore les espaces finaux et les fins de ligne Windows', () => {
  const checker = new OutputChecker();
  const result = checker.check(['true', 'false'], 'true  \r\nfalse\r\n\r\n');
  assert.equal(result.success, true);
});

test('OutputChecker détecte les lignes fausses, manquantes et en trop', () => {
  const checker = new OutputChecker();
  const wrong = checker.check(['1', '2', '3'], '1\n5');
  assert.equal(wrong.passed, 1);
  assert.equal(wrong.lines[1].ok, false);
  assert.equal(wrong.lines[2].actual, null);
  const extra = checker.check(['1'], '1\n2');
  assert.equal(extra.success, false);
  assert.equal(extra.extraLines, 1);
});

test('export puis import restaure exactement la progression', () => {
  const source = inMemoryStores();
  source.students.save(Student.create({ firstName: 'Salma', lastName: 'Idrissi' }));
  source.drafts.save('p01', 'class A {}');
  const backup = new ProgressTransferService(source.students, source.progress, source.drafts).exportBackup();

  const target = inMemoryStores();
  const transfer = new ProgressTransferService(target.students, target.progress, target.drafts);
  transfer.importBackup(backup);
  assert.equal(target.students.load().fullName, 'Salma Idrissi');
  assert.equal(target.drafts.load('p01'), 'class A {}');
});

test('import refuse un fichier étranger sans rien modifier', () => {
  const stores = inMemoryStores();
  const transfer = new ProgressTransferService(stores.students, stores.progress, stores.drafts);
  assert.throws(() => transfer.importBackup('{"hello": 1}'), /pas une sauvegarde/);
  assert.throws(() => transfer.importBackup('pas du json'), /JSON valide/);
  assert.equal(stores.students.load(), null);
});

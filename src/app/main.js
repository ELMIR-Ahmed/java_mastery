/**
 * Racine de composition : c'est le seul endroit qui connaît toutes les
 * implémentations concrètes. Chaque classe reçoit ses dépendances par
 * son constructeur (injection de dépendances manuelle, sans framework).
 */
import { modules, exercises, problems, roadmap } from '../data/content/index.js';
import { StaticContentCatalog } from '../data/content/StaticContentCatalog.js';
import { LocalStorageGateway } from '../data/storage/LocalStorageGateway.js';
import { StudentRepository } from '../data/repositories/StudentRepository.js';
import { ProgressRepository } from '../data/repositories/ProgressRepository.js';
import { DraftRepository } from '../data/repositories/DraftRepository.js';
import { ProfileService } from '../domain/services/ProfileService.js';
import { ProgressService } from '../domain/services/ProgressService.js';
import { QuizService } from '../domain/services/quiz/QuizService.js';
import { EvaluatorRegistry } from '../domain/services/quiz/evaluators.js';
import { ExamService } from '../domain/services/ExamService.js';
import { OutputChecker } from '../domain/services/OutputChecker.js';
import { ProgressTransferService } from '../domain/services/ProgressTransferService.js';
import { DraftService } from '../domain/services/DraftService.js';
import { Notifier } from '../ui/components/Notifier.js';
import { App } from './App.js';

const STORAGE_NAMESPACE = 'java-mastery';
const PRACTICE_PROJECT_URL = 'assets/downloads/java-interview-practice.zip';

// Couche données
const gateway = new LocalStorageGateway(STORAGE_NAMESPACE);
const studentRepository = new StudentRepository(gateway);
const progressRepository = new ProgressRepository(gateway);
const draftRepository = new DraftRepository(gateway);
const catalog = new StaticContentCatalog({ modules, exercises, problems });

// Couche domaine
const profileService = new ProfileService(studentRepository);
const progressService = new ProgressService(progressRepository, catalog);
const quizService = new QuizService(EvaluatorRegistry.withDefaults(), progressService);
const examService = new ExamService(catalog, quizService, progressService);
const transferService = new ProgressTransferService(studentRepository, progressRepository, draftRepository);
const draftService = new DraftService(draftRepository);
const outputChecker = new OutputChecker();

// Couche interface
const app = new App(document.getElementById('app'), {
  catalog,
  roadmap,
  profileService,
  progressService,
  quizService,
  examService,
  transferService,
  draftService,
  outputChecker,
  notifier: new Notifier(),
  storagePersistent: gateway.isPersistent,
  downloadUrl: PRACTICE_PROJECT_URL,
});

app.start();

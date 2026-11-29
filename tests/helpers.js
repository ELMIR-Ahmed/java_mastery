import { InMemoryGateway } from '../src/data/storage/InMemoryGateway.js';
import { StudentRepository } from '../src/data/repositories/StudentRepository.js';
import { ProgressRepository } from '../src/data/repositories/ProgressRepository.js';
import { DraftRepository } from '../src/data/repositories/DraftRepository.js';
import { StaticContentCatalog } from '../src/data/content/StaticContentCatalog.js';

/** Petit catalogue de test, indépendant du vrai contenu. */
export function fakeCatalog() {
  return new StaticContentCatalog({
    modules: [
      { id: 'm01', number: 1, title: 'A', sections: [{ id: 's1' }, { id: 's2' }], keyPoints: [], sources: [] },
      { id: 'm02', number: 2, title: 'B', sections: [{ id: 's1' }], keyPoints: [], sources: [] },
    ],
    exercises: [
      { id: 'm01-e01', moduleId: 'm01', type: 'single-choice', answer: 1 },
      { id: 'm01-e02', moduleId: 'm01', type: 'true-false', answer: false },
      { id: 'm02-e01', moduleId: 'm02', type: 'single-choice', answer: 0 },
    ],
    problems: [{ id: 'p01', number: 1, moduleId: 'm01', expectedOutput: ['true'] }],
  });
}

/** Repositories branchés sur un stockage en mémoire. */
export function inMemoryStores() {
  const gateway = new InMemoryGateway();
  return {
    gateway,
    students: new StudentRepository(gateway),
    progress: new ProgressRepository(gateway),
    drafts: new DraftRepository(gateway),
  };
}

/** Générateur pseudo-aléatoire déterministe pour les tests. */
export function seededRandom(seed = 42) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

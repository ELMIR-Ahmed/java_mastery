/**
 * Contrats (ports) dont dépend la couche domaine.
 *
 * JavaScript n'a pas d'interfaces : ces contrats sont décrits en JSDoc.
 * Le domaine ne connaît que ces formes ; la couche `data` fournit les
 * implémentations concrètes, assemblées dans `src/app/main.js`
 * (principe d'inversion des dépendances, le « D » de SOLID).
 */

/**
 * Stockage de l'étudiant.
 * @typedef {object} StudentStore
 * @property {() => import('../entities/Student.js').Student | null} load
 * @property {(student: import('../entities/Student.js').Student) => void} save
 * @property {() => void} clear
 */

/**
 * Stockage de l'avancement.
 * @typedef {object} ProgressStore
 * @property {() => import('../entities/Progress.js').Progress} load
 * @property {(progress: import('../entities/Progress.js').Progress) => void} save
 * @property {() => void} clear
 */

/**
 * Stockage des brouillons de code des problèmes.
 * @typedef {object} DraftStore
 * @property {(problemId: string) => string | null} load
 * @property {(problemId: string, code: string) => void} save
 * @property {() => Record<string, string>} loadAll
 * @property {(drafts: Record<string, string>) => void} replaceAll
 * @property {() => void} clear
 */

/**
 * Catalogue du contenu pédagogique (lecture seule).
 * @typedef {object} ContentCatalog
 * @property {() => CourseModule[]} modules
 * @property {(moduleId: string) => CourseModule | undefined} moduleById
 * @property {() => Exercise[]} exercises
 * @property {(moduleId: string) => Exercise[]} exercisesByModule
 * @property {(exerciseId: string) => Exercise | undefined} exerciseById
 * @property {() => Problem[]} problems
 * @property {(problemId: string) => Problem | undefined} problemById
 */

/**
 * @typedef {object} CourseModule
 * @property {string} id
 * @property {number} number
 * @property {string} title
 * @property {string} summary
 * @property {string} duration
 * @property {Array<{id: string, title: string, blocks: object[]}>} sections
 * @property {string[]} keyPoints
 * @property {Array<{label: string, url: string}>} sources
 */

/**
 * @typedef {object} Exercise
 * @property {string} id
 * @property {string} moduleId
 * @property {'single-choice' | 'true-false'} type
 * @property {'output' | 'concept'} kind
 * @property {string} prompt
 * @property {string} [code]
 * @property {string[]} [options]
 * @property {number | boolean} answer
 * @property {string} explanation
 * @property {string[]} [optionNotes] analyse de chaque option (QCM)
 * @property {string} [details] explication complémentaire (vrai ou faux)
 */

/**
 * @typedef {object} Problem
 * @property {string} id
 * @property {string} moduleId
 * @property {string} title
 * @property {'facile' | 'moyen'} level
 * @property {string[]} expectedOutput lignes attendues en sortie du main
 */

export {};

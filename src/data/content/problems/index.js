/**
 * Liste de tous les problèmes de l'espace Problem Solving.
 * Chaque problème décrit ses fichiers Java (squelette et solution) ;
 * le script scripts/generate-practice-project.mjs en génère le projet Maven.
 */
import basics from './basics.js';
import strings from './strings.js';
import apiAndReferences from './api-and-references.js';
import oop from './oop.js';

const trim = (source) => source.replace(/^\n+/, '').replace(/\s+$/, '') + '\n';

/** Normalise les sources Java : pas de ligne vide au début, un saut de ligne final. */
const normalize = (problem) => ({
  ...problem,
  files: problem.files.map((file) => ({ ...file, skeleton: trim(file.skeleton), solution: trim(file.solution) })),
});

export default [...basics, ...strings, ...apiAndReferences, ...oop].map(normalize);

/**
 * Point d'entrée du contenu pédagogique.
 * Pour ajouter un module : créer ses fichiers, puis les importer ici
 * (voir docs/CONTENT_GUIDE.md).
 */
import module01 from './modules/module-01.js';
import module02 from './modules/module-02.js';
import module03 from './modules/module-03.js';
import module04 from './modules/module-04.js';
import module05 from './modules/module-05.js';
import module06 from './modules/module-06.js';
import module07 from './modules/module-07.js';
import module08 from './modules/module-08.js';
import module09 from './modules/module-09.js';
import module10 from './modules/module-10.js';
import module11 from './modules/module-11.js';
import module12 from './modules/module-12.js';
import module13 from './modules/module-13.js';
import module14 from './modules/module-14.js';
import module15 from './modules/module-15.js';

import exercises01 from './exercises/module-01.js';
import exercises02 from './exercises/module-02.js';
import exercises03 from './exercises/module-03.js';
import exercises04 from './exercises/module-04.js';
import exercises05 from './exercises/module-05.js';
import exercises06 from './exercises/module-06.js';
import exercises07 from './exercises/module-07.js';
import exercises08 from './exercises/module-08.js';
import exercises09 from './exercises/module-09.js';
import exercises10 from './exercises/module-10.js';
import exercises11 from './exercises/module-11.js';
import exercises12 from './exercises/module-12.js';
import exercises13 from './exercises/module-13.js';
import exercises14 from './exercises/module-14.js';
import exercises15 from './exercises/module-15.js';

import problemList from './problems/index.js';
import roadmapList from './roadmap.js';
import optionNotes from './exercises/option-notes.js';

export const modules = [
  module01, module02, module03, module04, module05,
  module06, module07, module08, module09, module10,
  module11, module12, module13, module14, module15,
];
/**
 * Ajoute à chaque exercice l'analyse détaillée de ses réponses (option-notes.js) :
 * un tableau aligné sur les options pour un QCM, un texte pour un vrai ou faux.
 */
const withNotes = (exercise) => {
  const note = optionNotes[exercise.id];
  if (Array.isArray(note)) return { ...exercise, optionNotes: note };
  if (typeof note === 'string') return { ...exercise, details: note };
  return exercise;
};

export const exercises = [
  ...exercises01, ...exercises02, ...exercises03, ...exercises04, ...exercises05,
  ...exercises06, ...exercises07, ...exercises08, ...exercises09, ...exercises10,
  ...exercises11, ...exercises12, ...exercises13, ...exercises14, ...exercises15,
].map(withNotes);
export const problems = problemList;
export const roadmap = roadmapList;

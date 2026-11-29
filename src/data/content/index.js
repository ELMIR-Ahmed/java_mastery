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

import exercises01 from './exercises/module-01.js';
import exercises02 from './exercises/module-02.js';
import exercises03 from './exercises/module-03.js';
import exercises04 from './exercises/module-04.js';
import exercises05 from './exercises/module-05.js';

import problemList from './problems/index.js';
import roadmapList from './roadmap.js';

export const modules = [module01, module02, module03, module04, module05];
export const exercises = [...exercises01, ...exercises02, ...exercises03, ...exercises04, ...exercises05];
export const problems = problemList;
export const roadmap = roadmapList;

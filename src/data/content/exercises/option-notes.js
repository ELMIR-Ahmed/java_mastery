/**
 * Analyse détaillée des réponses de chaque exercice.
 *
 * - QCM : un tableau aligné sur les options (même ordre) qui explique
 *   pourquoi chaque réponse est juste ou fausse, et quelle erreur de
 *   raisonnement mène à chaque mauvaise réponse.
 * - Vrai ou faux : un texte d'approfondissement.
 *
 * Fusionné avec les exercices dans src/data/content/index.js.
 */
import notes01to05 from './notes/modules-01-05.js';
import notes06to10 from './notes/modules-06-10.js';
import notes11to15 from './notes/modules-11-15.js';

export default { ...notes01to05, ...notes06to10, ...notes11to15 };

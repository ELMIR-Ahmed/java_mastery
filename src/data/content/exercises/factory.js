/**
 * Fabriques d'exercices : elles garantissent une forme homogène
 * et rendent les fichiers de contenu faciles à relire.
 */

const clean = (source) => (source ? source.replace(/^\n/, '').replace(/\s+$/, '') : undefined);

/**
 * Question « Que va afficher ce code ? ».
 * @param {string} id
 * @param {string} source code Java
 * @param {string[]} options sorties possibles
 * @param {number} answer index de la bonne réponse
 * @param {string} explanation
 */
export const outputQuestion = (id, source, options, answer, explanation) => ({
  id,
  moduleId: id.slice(0, 3),
  type: 'single-choice',
  kind: 'output',
  prompt: 'Que va afficher ce code ?',
  code: clean(source),
  options,
  answer,
  explanation,
});

/**
 * Question à choix unique sur un concept.
 * @param {string} id
 * @param {string} prompt
 * @param {string[]} options
 * @param {number} answer
 * @param {string} explanation
 * @param {string} [source] code facultatif
 */
export const conceptQuestion = (id, prompt, options, answer, explanation, source) => ({
  id,
  moduleId: id.slice(0, 3),
  type: 'single-choice',
  kind: 'concept',
  prompt,
  code: clean(source),
  options,
  answer,
  explanation,
});

/**
 * Affirmation vrai ou faux.
 * @param {string} id
 * @param {string} prompt
 * @param {boolean} answer
 * @param {string} explanation
 * @param {string} [source]
 */
export const trueFalse = (id, prompt, answer, explanation, source) => ({
  id,
  moduleId: id.slice(0, 3),
  type: 'true-false',
  kind: 'concept',
  prompt,
  code: clean(source),
  answer,
  explanation,
});

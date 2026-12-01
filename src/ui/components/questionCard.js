import { esc } from '../core/dom.js';
import { richText } from './richText.js';
import { codeBlock } from './contentBlocks.js';

/**
 * Libellés des options selon le type de question.
 * @param {import('../../domain/ports/contracts.js').Exercise} exercise
 * @returns {Array<{value: string, label: string, isCode: boolean}>}
 */
export function optionsOf(exercise) {
  if (exercise.type === 'true-false') {
    return [
      { value: 'true', label: 'Vrai', isCode: false },
      { value: 'false', label: 'Faux', isCode: false },
    ];
  }
  return exercise.options.map((label, index) => ({
    value: String(index),
    label,
    isCode: exercise.kind === 'output',
  }));
}

/**
 * Convertit la valeur du bouton radio dans le format attendu par l'évaluateur.
 * @param {import('../../domain/ports/contracts.js').Exercise} exercise
 * @param {string} raw
 */
export function parseAnswer(exercise, raw) {
  return exercise.type === 'true-false' ? raw === 'true' : Number(raw);
}

/**
 * Valeur de la bonne réponse, sous la forme d'une valeur de bouton radio.
 * @param {import('../../domain/ports/contracts.js').Exercise} exercise
 */
export function expectedValue(exercise) {
  return String(exercise.answer);
}

/**
 * Analyse de chaque réponse proposée, affichée après la correction.
 * @param {import('../../domain/ports/contracts.js').Exercise} exercise
 */
function optionReview(exercise) {
  if (!Array.isArray(exercise.optionNotes) || exercise.type !== 'single-choice') return '';
  const items = exercise.options.map((label, index) => {
    const correct = index === exercise.answer;
    const content = exercise.kind === 'output' ? `<code class="option-label">${esc(label)}</code>` : richText(label);
    return `
      <li data-correct="${correct}">
        <p class="option-verdict">${correct ? 'Bonne réponse' : 'Réponse fausse'} : ${content}</p>
        <p>${richText(exercise.optionNotes[index] ?? '')}</p>
      </li>`;
  }).join('');
  return `
    <details class="option-review" open>
      <summary>Analyse de chaque réponse</summary>
      <ul>${items}</ul>
    </details>`;
}

/**
 * Carte de question (exercices et examen).
 * @param {object} params
 * @param {import('../../domain/ports/contracts.js').Exercise} params.exercise
 * @param {string} params.heading titre affiché (ex. « Question 3 »)
 * @param {string | null} [params.selected] valeur sélectionnée
 * @param {{correct: boolean} | null} [params.result] résultat à afficher, ou null
 * @param {string} [params.extra] HTML ajouté après les choix (boutons…)
 */
export function questionCard({ exercise, heading, selected = null, result = null, extra = '' }) {
  const name = `answer-${exercise.id}`;
  const expected = expectedValue(exercise);
  const choices = optionsOf(exercise).map((option) => {
    let state = '';
    if (result) {
      if (option.value === expected) state = 'correct';
      else if (option.value === selected) state = 'wrong';
    }
    const content = option.isCode ? esc(option.label) : richText(option.label);
    return `
      <label class="choice" ${state ? `data-state="${state}"` : ''}>
        <input type="radio" name="${name}" value="${esc(option.value)}" ${option.value === selected ? 'checked' : ''} ${result ? 'disabled' : ''}>
        <span class="choice-text ${option.isCode ? 'is-code' : ''}">${content}</span>
      </label>`;
  }).join('');

  const feedback = result ? `
    <div class="feedback" data-result="${result.correct ? 'correct' : 'wrong'}" role="status">
      <p class="feedback-title">${result.correct ? 'Bonne réponse.' : 'Ce n’est pas la bonne réponse.'}</p>
      <p>${richText(exercise.explanation)}</p>
      ${exercise.details ? `<p>${richText(exercise.details)}</p>` : ''}
    </div>
    ${optionReview(exercise)}` : '';

  return `
    <article class="question" id="q-${esc(exercise.id)}" data-exercise="${esc(exercise.id)}">
      <header class="question-head">
        <h3>${esc(heading)}</h3>
        <span class="chip">${exercise.kind === 'output' ? 'Sortie du code' : exercise.type === 'true-false' ? 'Vrai ou faux' : 'Concept'}</span>
      </header>
      <p class="question-prompt">${richText(exercise.prompt)}</p>
      ${exercise.code ? codeBlock({ code: exercise.code, lang: 'java', title: 'Code' }) : ''}
      <fieldset class="choices">
        <legend class="visually-hidden">Choisissez une réponse</legend>
        ${choices}
      </fieldset>
      ${feedback}
      ${extra}
    </article>`;
}

import { esc } from '../core/dom.js';

/**
 * Formulaire de profil (prénom et nom), partagé par l'accueil et la page profil.
 * @param {object} params
 * @param {{firstName?: string, lastName?: string}} [params.values]
 * @param {Record<string, string>} [params.errors] messages par champ
 * @param {string} params.submitLabel
 */
export function profileFormMarkup({ values = {}, errors = {}, submitLabel }) {
  const field = (name, label, autocomplete) => `
    <div class="field">
      <label for="${name}">${label}</label>
      <input class="input" id="${name}" name="${name}" type="text" autocomplete="${autocomplete}"
        maxlength="40" required value="${esc(values[name] ?? '')}"
        aria-invalid="${errors[name] ? 'true' : 'false'}" aria-describedby="${name}-error">
      <p class="field-error" id="${name}-error">${esc(errors[name] ?? '')}</p>
    </div>`;

  return `
    <form class="profile-form" novalidate data-profile-form>
      ${field('firstName', 'Prénom', 'given-name')}
      ${field('lastName', 'Nom', 'family-name')}
      <button type="submit" class="btn btn-primary">${esc(submitLabel)}</button>
    </form>`;
}

/**
 * Lit les valeurs saisies dans le formulaire.
 * @param {HTMLFormElement} form
 */
export function readProfileForm(form) {
  const data = new FormData(form);
  return { firstName: String(data.get('firstName') ?? ''), lastName: String(data.get('lastName') ?? '') };
}

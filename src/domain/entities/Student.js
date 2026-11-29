import { ValidationError } from '../errors/ValidationError.js';

const NAME_PATTERN = /^\p{L}[\p{L}' -]*$/u;
const MIN_LENGTH = 2;
const MAX_LENGTH = 40;

/**
 * Normalise un nom : supprime les espaces superflus.
 * @param {unknown} value
 * @returns {string}
 */
function normalize(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ');
}

/**
 * Vérifie un nom ou un prénom et renvoie un message d'erreur, ou null s'il est valide.
 * @param {string} value valeur normalisée
 * @param {string} label libellé du champ pour le message
 * @returns {string | null}
 */
function validateName(value, label) {
  if (value.length === 0) return `Saisissez votre ${label}.`;
  if (value.length < MIN_LENGTH) return `Votre ${label} doit contenir au moins ${MIN_LENGTH} caractères.`;
  if (value.length > MAX_LENGTH) return `Votre ${label} doit contenir au plus ${MAX_LENGTH} caractères.`;
  if (!NAME_PATTERN.test(value)) return `Votre ${label} ne peut contenir que des lettres, des espaces, des tirets et des apostrophes.`;
  return null;
}

/**
 * Entité métier représentant l'étudiant qui utilise la plateforme.
 * Immuable : toute modification passe par la création d'une nouvelle instance.
 */
export class Student {
  /**
   * @param {{ firstName: string, lastName: string, createdAt: string }} props
   */
  constructor({ firstName, lastName, createdAt }) {
    this.firstName = firstName;
    this.lastName = lastName;
    this.createdAt = createdAt;
    Object.freeze(this);
  }

  /**
   * Fabrique validante : seul point d'entrée pour créer un étudiant à partir d'une saisie.
   * @param {{ firstName: unknown, lastName: unknown }} input
   * @param {Date} [now]
   * @returns {Student}
   * @throws {ValidationError}
   */
  static create(input, now = new Date()) {
    const firstName = normalize(input.firstName);
    const lastName = normalize(input.lastName);
    const errors = {};
    const firstNameError = validateName(firstName, 'prénom');
    const lastNameError = validateName(lastName, 'nom');
    if (firstNameError) errors.firstName = firstNameError;
    if (lastNameError) errors.lastName = lastNameError;
    if (Object.keys(errors).length > 0) throw new ValidationError(errors);
    return new Student({ firstName, lastName, createdAt: now.toISOString() });
  }

  /**
   * Reconstruit un étudiant depuis des données persistées (déjà validées à l'origine).
   * @param {any} raw
   * @returns {Student | null}
   */
  static fromJSON(raw) {
    if (!raw || typeof raw.firstName !== 'string' || typeof raw.lastName !== 'string') return null;
    return new Student({
      firstName: raw.firstName,
      lastName: raw.lastName,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    });
  }

  /** @returns {string} prénom et nom */
  get fullName() {
    return `${this.firstName} ${this.lastName}`;
  }

  /** @returns {string} initiales en majuscules, par exemple « SA » */
  get initials() {
    return `${this.firstName[0]}${this.lastName[0]}`.toUpperCase();
  }

  toJSON() {
    return { firstName: this.firstName, lastName: this.lastName, createdAt: this.createdAt };
  }
}

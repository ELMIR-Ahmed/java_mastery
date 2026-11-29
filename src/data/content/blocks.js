/**
 * Fabriques de blocs de contenu pour écrire le cours de façon lisible.
 *
 * Texte en ligne : `code` pour du code, **gras** pour l'emphase.
 * Les blocs de code utilisent la balise `java` (String.raw) afin que
 * les séquences comme "\n" restent écrites telles quelles.
 */

/** Paragraphe. */
export const p = (text) => ({ type: 'p', text });

/** Bloc de code. */
export const code = (source, title = '') => ({ type: 'code', lang: 'java', code: source.replace(/^\n/, '').replace(/\s+$/, ''), title });

/** Bloc de sortie console ou de commande. */
export const output = (source, title = 'Sortie') => ({ type: 'code', lang: 'text', code: source.replace(/^\n/, '').replace(/\s+$/, ''), title });

/** Analogie pour comprendre une notion. */
export const analogy = (text, title = 'Analogie') => ({ type: 'callout', variant: 'analogy', title, text });

/** Piège fréquent en entretien. */
export const pitfall = (text, title = 'Piège d’entretien') => ({ type: 'callout', variant: 'pitfall', title, text });

/** Conseil ou bonne pratique. */
export const tip = (text, title = 'Bonne pratique') => ({ type: 'callout', variant: 'tip', title, text });

/** Information complémentaire (Java moderne, histoire…). */
export const note = (text, title = 'À savoir') => ({ type: 'callout', variant: 'note', title, text });

/** Liste à puces. */
export const list = (items) => ({ type: 'list', items });

/** Tableau. */
export const table = (head, rows) => ({ type: 'table', head, rows });

/** Sous-titre à l'intérieur d'une section. */
export const h = (text) => ({ type: 'heading', text });

/** Balise de gabarit qui conserve les antislashs (identique à String.raw). */
export const java = String.raw;

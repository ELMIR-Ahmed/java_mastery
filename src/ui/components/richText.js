import { esc } from '../core/dom.js';

/**
 * Convertit le texte du cours en HTML sûr.
 * Syntaxe prise en charge : `code` et **gras**.
 * Le texte est échappé avant toute transformation.
 * @param {string} text
 * @returns {string}
 */
export function richText(text) {
  return String(text ?? '')
    .split(/(`[^`]+`)/g)
    .map((part) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 1) {
        return `<code>${esc(part.slice(1, -1))}</code>`;
      }
      return esc(part).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    })
    .join('');
}

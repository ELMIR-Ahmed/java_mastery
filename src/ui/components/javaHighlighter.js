import { esc } from '../core/dom.js';

const KEYWORDS = new Set([
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class', 'const', 'continue',
  'default', 'do', 'double', 'else', 'enum', 'extends', 'final', 'finally', 'float', 'for', 'goto', 'if',
  'implements', 'import', 'instanceof', 'int', 'interface', 'long', 'native', 'new', 'package', 'private',
  'protected', 'public', 'return', 'short', 'static', 'strictfp', 'super', 'switch', 'synchronized', 'this',
  'throw', 'throws', 'transient', 'try', 'void', 'volatile', 'while', 'var', 'record', 'sealed', 'permits',
  'non-sealed', 'yield', 'true', 'false', 'null', 'when',
]);

/*
 * Un seul passage par expression régulière : chaque alternative capture une
 * catégorie de jeton. L'ordre compte (commentaires et chaînes en premier).
 */
const TOKEN = new RegExp([
  String.raw`(\/\/[^\n]*|\/\*[\s\S]*?\*\/)`,            // 1 commentaire
  String.raw`("""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])+')`, // 2 chaîne ou caractère
  String.raw`(@[A-Za-z_]\w*)`,                           // 3 annotation
  String.raw`(\b(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)[lLfFdD]?\b)`, // 4 nombre
  String.raw`(\b[A-Za-z_]\w*\b)`,                        // 5 identifiant
].join('|'), 'g');

/**
 * Colore du code Java en HTML (spans à classes `tok-*`).
 * Le texte entre les jetons est échappé : la sortie est sûre.
 * @param {string} source
 * @returns {string}
 */
export function highlightJava(source) {
  let html = '';
  let last = 0;
  for (const match of source.matchAll(TOKEN)) {
    html += esc(source.slice(last, match.index));
    const [token, comment, string, annotation, number, word] = match;
    if (comment) html += `<span class="tok-comment">${esc(comment)}</span>`;
    else if (string) html += `<span class="tok-string">${esc(string)}</span>`;
    else if (annotation) html += `<span class="tok-annotation">${esc(annotation)}</span>`;
    else if (number) html += `<span class="tok-number">${esc(number)}</span>`;
    else if (word && KEYWORDS.has(word)) html += `<span class="tok-keyword">${esc(word)}</span>`;
    else if (word && /^[A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*$/.test(word)) html += `<span class="tok-type">${esc(word)}</span>`;
    else html += esc(token);
    last = match.index + token.length;
  }
  return html + esc(source.slice(last));
}

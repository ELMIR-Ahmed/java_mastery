import { esc } from '../core/dom.js';
import { richText } from './richText.js';
import { highlightJava } from './javaHighlighter.js';
import { icons } from './icons.js';

/**
 * Bloc de code avec en-tête et bouton « Copier ».
 * Le bouton est géré par délégation dans AppShell (attribut data-copy-code).
 * @param {{code: string, lang?: string, title?: string}} block
 * @returns {string}
 */
export function codeBlock({ code, lang = 'java', title = '' }) {
  const isJava = lang === 'java';
  const label = title || (isJava ? 'Java' : 'Texte');
  return `
    <figure class="code-block ${isJava ? '' : 'code-text'}">
      <figcaption class="code-head">
        <span>${esc(label)}</span>
        <button type="button" class="copy-button" data-copy-code>${icons.copy}<span>Copier</span></button>
      </figcaption>
      <pre><code>${isJava ? highlightJava(code) : esc(code)}</code></pre>
    </figure>`;
}

const CALLOUT_ICONS = { analogy: icons.analogy, pitfall: icons.pitfall, tip: icons.tip, note: icons.note };

const renderers = {
  p: (b) => `<p>${richText(b.text)}</p>`,
  heading: (b) => `<h3 class="block-heading">${richText(b.text)}</h3>`,
  code: (b) => codeBlock(b),
  list: (b) => `<ul class="block-list">${b.items.map((item) => `<li>${richText(item)}</li>`).join('')}</ul>`,
  table: (b) => `
    <div class="table-wrap">
      <table>
        <thead><tr>${b.head.map((cell) => `<th scope="col">${richText(cell)}</th>`).join('')}</tr></thead>
        <tbody>${b.rows.map((row) => `<tr>${row.map((cell) => `<td>${richText(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>`,
  callout: (b) => `
    <aside class="callout callout-${esc(b.variant)}">
      ${CALLOUT_ICONS[b.variant] ?? icons.note}
      <div>
        <p class="callout-title">${esc(b.title)}</p>
        <p>${richText(b.text)}</p>
      </div>
    </aside>`,
};

/**
 * Rend une liste de blocs de contenu.
 * Un type de bloc inconnu est ignoré plutôt que de casser la page.
 * @param {object[]} blocks
 * @returns {string}
 */
export function renderBlocks(blocks) {
  return blocks.map((block) => renderers[block.type]?.(block) ?? '').join('');
}

import { highlightJava } from './javaHighlighter.js';

const INDENT = '    ';

/**
 * Éditeur de code léger : une zone de texte transparente superposée
 * à une copie colorée du code. Gère la touche Tab, l'indentation
 * automatique et les numéros de ligne.
 */
export class CodeEditor {
  /**
   * @param {HTMLElement} host élément .editor contenant .editor-gutter, pre code et textarea
   * @param {{onChange?: (code: string) => void}} [options]
   */
  constructor(host, { onChange = () => {} } = {}) {
    this.host = host;
    this.textarea = host.querySelector('textarea');
    this.code = host.querySelector('pre code');
    this.pre = host.querySelector('pre');
    this.gutter = host.querySelector('.editor-gutter');
    this.onChange = onChange;

    this.handleInput = () => {
      this.paint();
      this.onChange(this.textarea.value);
    };
    this.handleScroll = () => {
      this.pre.scrollTop = this.textarea.scrollTop;
      this.pre.scrollLeft = this.textarea.scrollLeft;
      this.gutter.scrollTop = this.textarea.scrollTop;
    };
    this.handleKey = (event) => this.onKeyDown(event);

    this.textarea.addEventListener('input', this.handleInput);
    this.textarea.addEventListener('scroll', this.handleScroll);
    this.textarea.addEventListener('keydown', this.handleKey);
    this.paint();
  }

  get value() {
    return this.textarea.value;
  }

  /** @param {string} code */
  setValue(code) {
    this.textarea.value = code;
    this.paint();
  }

  paint() {
    const text = this.textarea.value;
    // Un espace final garantit que la dernière ligne vide est bien dessinée.
    this.code.innerHTML = `${highlightJava(text)}\n `;
    const lines = text.split('\n').length;
    this.gutter.textContent = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
    this.handleScroll();
  }

  /** @param {KeyboardEvent} event */
  onKeyDown(event) {
    const { selectionStart: start, selectionEnd: end, value } = this.textarea;
    if (event.key === 'Tab' && !event.shiftKey) {
      event.preventDefault();
      this.insert(INDENT, start, end);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const currentIndent = value.slice(lineStart).match(/^[ \t]*/)[0];
      const opensBlock = value.slice(lineStart, start).trimEnd().endsWith('{');
      this.insert(`\n${currentIndent}${opensBlock ? INDENT : ''}`, start, end);
    }
  }

  insert(text, start, end) {
    const { value } = this.textarea;
    this.textarea.value = value.slice(0, start) + text + value.slice(end);
    const caret = start + text.length;
    this.textarea.setSelectionRange(caret, caret);
    this.handleInput();
  }

  destroy() {
    this.textarea.removeEventListener('input', this.handleInput);
    this.textarea.removeEventListener('scroll', this.handleScroll);
    this.textarea.removeEventListener('keydown', this.handleKey);
  }
}

/**
 * HTML de l'éditeur, à insérer avant de créer un CodeEditor.
 * @param {string} id identifiant de la zone de texte
 * @param {string} label libellé accessible
 */
export function editorMarkup(id, label) {
  return `
    <div class="editor">
      <div class="editor-gutter" aria-hidden="true">1</div>
      <div class="editor-area">
        <pre aria-hidden="true"><code></code></pre>
        <textarea id="${id}" aria-label="${label}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea>
      </div>
    </div>`;
}

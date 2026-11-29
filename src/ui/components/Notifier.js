import { esc } from '../core/dom.js';

/**
 * Notifications (toasts) et boîte de confirmation intégrée.
 * Les boîtes natives alert/confirm sont évitées : elles sont bloquées
 * dans certains contextes d'intégration et ne sont pas stylables.
 */
export class Notifier {
  constructor() {
    this.region = document.createElement('div');
    this.region.className = 'toast-region';
    this.region.setAttribute('role', 'status');
    this.region.setAttribute('aria-live', 'polite');
    document.body.append(this.region);
  }

  /**
   * @param {string} message
   * @param {'success' | 'error'} [variant]
   */
  toast(message, variant = 'success') {
    const item = document.createElement('div');
    item.className = 'toast';
    item.dataset.variant = variant;
    item.textContent = message;
    this.region.append(item);
    setTimeout(() => item.remove(), 3500);
  }

  /**
   * Affiche une confirmation et résout avec true si l'utilisateur confirme.
   * @param {{title: string, message: string, confirmLabel: string, danger?: boolean}} options
   * @returns {Promise<boolean>}
   */
  confirm({ title, message, confirmLabel, danger = false }) {
    return new Promise((resolve) => {
      const previousFocus = document.activeElement;
      const backdrop = document.createElement('div');
      backdrop.className = 'dialog-backdrop';
      backdrop.innerHTML = `
        <div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dialog-title" aria-describedby="dialog-message">
          <h2 id="dialog-title">${esc(title)}</h2>
          <p id="dialog-message">${esc(message)}</p>
          <div class="btn-row">
            <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-answer="yes">${esc(confirmLabel)}</button>
            <button type="button" class="btn btn-secondary" data-answer="no">Annuler</button>
          </div>
        </div>`;
      const close = (answer) => {
        backdrop.remove();
        document.removeEventListener('keydown', onKey);
        if (previousFocus instanceof HTMLElement) previousFocus.focus();
        resolve(answer);
      };
      const onKey = (event) => { if (event.key === 'Escape') close(false); };
      backdrop.addEventListener('click', (event) => {
        const button = event.target instanceof Element ? event.target.closest('[data-answer]') : null;
        if (button) close(button.getAttribute('data-answer') === 'yes');
        else if (event.target === backdrop) close(false);
      });
      document.addEventListener('keydown', onKey);
      document.body.append(backdrop);
      backdrop.querySelector('[data-answer="no"]').focus();
    });
  }
}

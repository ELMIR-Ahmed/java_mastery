import { esc, percent } from '../core/dom.js';
import { icons } from './icons.js';

/**
 * Barre de progression accessible.
 * @param {{label: string, done: number, total: number}} params
 * @returns {string}
 */
export function meter({ label, done, total }) {
  const ratio = total === 0 ? 0 : done / total;
  return `
    <div class="meter">
      <div class="meter-label"><span>${esc(label)}</span><strong>${done} / ${total}</strong></div>
      <div class="meter-track" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}">
        <div class="meter-fill" style="width:${(ratio * 100).toFixed(1)}%"></div>
      </div>
    </div>`;
}

/**
 * Étiquette de statut d'un problème.
 * @param {string} status todo | in-progress | solved
 */
export function statusChip(status) {
  if (status === 'solved') return `<span class="chip chip-solved">${icons.check.replace('<svg', '<svg width="14" height="14"')}Résolu</span>`;
  if (status === 'in-progress') return '<span class="chip chip-progress">En cours</span>';
  return '<span class="chip chip-todo">À faire</span>';
}

/** @param {'facile' | 'moyen'} level */
export function levelChip(level) {
  return level === 'moyen'
    ? '<span class="chip chip-medium">Moyen</span>'
    : '<span class="chip chip-easy">Facile</span>';
}

/**
 * Anneau de progression en SVG.
 * @param {number} ratio entre 0 et 1
 * @param {string} label texte accessible
 */
export function ring(ratio, label) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(1, Math.max(0, ratio)));
  return `
    <div class="ring" role="img" aria-label="${esc(label)} : ${percent(ratio)}">
      <svg viewBox="0 0 128 128" aria-hidden="true">
        <circle cx="64" cy="64" r="${radius}" class="ring-track"/>
        <circle cx="64" cy="64" r="${radius}" class="ring-fill" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"/>
      </svg>
      <span class="ring-value">${Math.round(ratio * 100)}<small>%</small></span>
    </div>`;
}

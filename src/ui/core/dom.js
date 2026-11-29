/**
 * Petits utilitaires DOM partagés par les vues.
 * Règle de sécurité : toute donnée dynamique passe par `esc()` avant
 * d'être insérée dans une chaîne HTML.
 */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/**
 * Échappe une valeur pour l'insérer dans du HTML.
 * @param {unknown} value
 * @returns {string}
 */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);
}

/**
 * Formate un ratio entre 0 et 1 en pourcentage entier.
 * @param {number} ratio
 */
export function percent(ratio) {
  return `${Math.round((Number.isFinite(ratio) ? ratio : 0) * 100)}\u00a0%`;
}

/**
 * Formate une durée en minutes et secondes : « 04:09 ».
 * @param {number} totalSeconds
 */
export function clock(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * Formate une date ISO pour l'affichage : « 29 nov. 2026, 16:20 ».
 * @param {string} iso
 */
export function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

/**
 * Accorde un nom selon un nombre : plural(2, 'exercice') -> « 2 exercices ».
 * @param {number} count
 * @param {string} singular
 * @param {string} [pluralForm]
 */
export function plural(count, singular, pluralForm = `${singular}s`) {
  return `${count} ${count > 1 ? pluralForm : singular}`;
}

/**
 * Copie du texte dans le presse-papiers, avec une solution de repli.
 * Doit être appelée depuis un gestionnaire de clic.
 * @param {string} text
 * @returns {Promise<boolean>} true si la copie a réussi
 */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.append(helper);
    helper.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    helper.remove();
    return ok;
  }
}

/**
 * Propose un fichier au téléchargement.
 * @param {string} filename
 * @param {string} content
 * @param {string} [type]
 * @returns {boolean} false si le navigateur bloque les téléchargements
 */
export function downloadText(filename, content, type = 'application/json') {
  try {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

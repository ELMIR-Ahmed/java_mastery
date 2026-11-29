import { View } from '../core/View.js';
import { copyText, downloadText, esc, formatDate } from '../core/dom.js';
import { profileFormMarkup, readProfileForm } from '../components/profileForm.js';
import { icons } from '../components/icons.js';
import { ValidationError } from '../../domain/errors/ValidationError.js';

/**
 * Profil : modifier son nom, sauvegarder, restaurer ou effacer sa progression.
 */
export class ProfileView extends View {
  constructor(context) {
    super(context);
    this.errors = {};
    this.values = null;
    this.importError = '';
  }

  title() {
    return 'Mon profil';
  }

  render() {
    const { profileService, storagePersistent } = this.context;
    const student = profileService.currentStudent();
    const values = this.values ?? { firstName: student?.firstName, lastName: student?.lastName };

    return `
      <div class="page profile-page">
        <header class="page-header">
          <h1>Mon profil</h1>
          <p>Votre progression est enregistrée dans ce navigateur, sur cet appareil. Sauvegardez-la dans un fichier pour la retrouver sur un autre ordinateur.</p>
        </header>
        <div class="profile-grid">
          <section class="panel" aria-labelledby="identity-title">
            <h2 id="identity-title">Identité</h2>
            ${student ? `<p class="small muted">Espace créé le ${esc(formatDate(student.createdAt))}</p>` : ''}
            ${profileFormMarkup({ values, errors: this.errors, submitLabel: 'Enregistrer les modifications' })}
          </section>

          <section class="panel" aria-labelledby="backup-title">
            <h2 id="backup-title">Sauvegarder ma progression</h2>
            <p>Le fichier contient votre nom, votre avancement, vos scores et vos brouillons de code.</p>
            ${storagePersistent ? '' : '<p class="feedback" data-result="wrong">Ce navigateur n’enregistre pas les données : sauvegardez avant de fermer la page.</p>'}
            <div class="btn-row">
              <button type="button" class="btn btn-primary" data-export>${icons.download} Télécharger la sauvegarde</button>
              <button type="button" class="btn btn-secondary" data-copy-backup>${icons.copy} Copier la sauvegarde</button>
            </div>
          </section>

          <section class="panel" aria-labelledby="restore-title">
            <h2 id="restore-title">Restaurer une sauvegarde</h2>
            <p>La restauration remplace la progression actuelle de ce navigateur.</p>
            <div class="field">
              <label for="backup-file">Fichier de sauvegarde (.json)</label>
              <input class="input" id="backup-file" type="file" accept="application/json,.json">
            </div>
            <div class="field">
              <label for="backup-text">Ou collez le contenu de la sauvegarde</label>
              <textarea class="textarea" id="backup-text" spellcheck="false"></textarea>
            </div>
            <p class="field-error" role="alert">${esc(this.importError)}</p>
            <button type="button" class="btn btn-secondary" data-import>${icons.upload} Restaurer</button>
          </section>

          <section class="panel danger-zone" aria-labelledby="reset-title">
            <h2 id="reset-title">Tout effacer</h2>
            <p>Supprime votre profil, votre avancement et vos brouillons de ce navigateur. Cette action est définitive.</p>
            <button type="button" class="btn btn-danger" data-reset>Effacer toutes mes données</button>
          </section>
        </div>
      </div>`;
  }

  afterRender() {
    const { profileService, transferService, notifier } = this.context;

    this.on('submit', '[data-profile-form]', (event, form) => {
      event.preventDefault();
      this.values = readProfileForm(/** @type {HTMLFormElement} */ (form));
      try {
        const student = profileService.saveProfile(this.values);
        this.errors = {};
        this.values = null;
        this.context.onProfileUpdated(student);
        notifier.toast('Profil enregistré');
        this.refresh();
      } catch (error) {
        if (!(error instanceof ValidationError)) throw error;
        this.errors = error.fieldErrors;
        this.refresh();
        this.$(`[name="${Object.keys(this.errors)[0]}"]`)?.focus();
      }
    });

    this.on('click', '[data-export]', () => {
      const date = new Date().toISOString().slice(0, 10);
      const ok = downloadText(`java-mastery-sauvegarde-${date}.json`, transferService.exportBackup());
      notifier.toast(ok ? 'Sauvegarde téléchargée' : 'Le téléchargement est bloqué : utilisez « Copier la sauvegarde ».', ok ? 'success' : 'error');
    });

    this.on('click', '[data-copy-backup]', async () => {
      const ok = await copyText(transferService.exportBackup());
      notifier.toast(ok ? 'Sauvegarde copiée : collez-la dans un fichier texte' : 'La copie a échoué.', ok ? 'success' : 'error');
    });

    this.on('change', '#backup-file', async (_event, input) => {
      const file = /** @type {HTMLInputElement} */ (input).files?.[0];
      if (!file) return;
      /** @type {HTMLTextAreaElement} */ (this.$('#backup-text')).value = await file.text();
    });

    this.on('click', '[data-import]', async () => {
      const text = /** @type {HTMLTextAreaElement} */ (this.$('#backup-text')).value.trim();
      if (!text) {
        this.importError = 'Choisissez un fichier ou collez le contenu d’une sauvegarde.';
        this.refresh();
        return;
      }
      const ok = await notifier.confirm({
        title: 'Restaurer cette sauvegarde ?',
        message: 'Votre progression actuelle dans ce navigateur sera remplacée.',
        confirmLabel: 'Restaurer',
      });
      if (!ok) return;
      try {
        const { student } = transferService.importBackup(text);
        this.importError = '';
        this.values = null;
        this.context.onProfileUpdated(student ?? profileService.currentStudent());
        notifier.toast('Progression restaurée');
        this.refresh();
      } catch (error) {
        this.importError = error.message;
        this.refresh();
      }
    });

    this.on('click', '[data-reset]', async () => {
      const ok = await notifier.confirm({
        title: 'Effacer toutes vos données ?',
        message: 'Votre profil, votre avancement et vos brouillons seront supprimés de ce navigateur. Pensez à télécharger une sauvegarde avant.',
        confirmLabel: 'Tout effacer',
        danger: true,
      });
      if (!ok) return;
      transferService.resetAll();
      this.context.onDataCleared();
    });
  }
}

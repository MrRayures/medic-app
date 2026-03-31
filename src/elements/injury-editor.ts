import {
    initDB,
    getMergedInjuries,
    getMergedLocalisations,
    resetCustom,
    exportAll,
    importAll,
} from '../data/db';
import type { Injury, Localisation } from '../data/schema';

class InjuryEditor extends HTMLElement {
    private injuries: Injury[] = [];
    private localisations: Localisation[] = [];

    async connectedCallback(): Promise<void> {
        await initDB();
        await this.loadData();
        this.render();
    }

    private async loadData(): Promise<void> {
        this.injuries = await getMergedInjuries();
        this.localisations = await getMergedLocalisations();
    }

    private render(): void {
        this.innerHTML = `
      <div class="c-editor">
        <section class="c-editor-section">
          <h2>Blessures (${this.injuries.length})</h2>
          <ul class="c-editor-list">
            ${this.injuries
                .map(
                    (inj) => `
              <li class="c-editor-item">
                <div class="c-editor-item-info">
                  <img src="/src/assets/icons/${inj.id}.svg" alt="" width="20" height="20" onerror="this.style.display='none'" />
                  <span>${inj.name}</span>
                  <span class="c-badge">${inj.steps.length} étape(s)</span>
                  ${inj.death ? '<span class="c-badge c-badge--danger">Létale</span>' : ''}
                </div>
              </li>
            `,
                )
                .join('')}
          </ul>
        </section>

        <section class="c-editor-section">
          <h2>Zones corporelles (${this.localisations.length})</h2>
          <ul class="c-editor-list">
            ${this.localisations
                .map(
                    (loc) => `
              <li class="c-editor-item">
                <span>${loc.name}</span>
                <span class="c-badge">${loc.injury.length} blessures</span>
              </li>
            `,
                )
                .join('')}
          </ul>
        </section>

        <section class="c-editor-section">
          <h2>Données</h2>
          <div class="c-actions">
            <button type="button" class="c-btn c-btn--secondary" id="export-btn">Exporter (JSON)</button>
            <label class="c-btn c-btn--secondary" for="import-file">
              Importer
              <input type="file" id="import-file" accept=".json" hidden />
            </label>
            <button type="button" class="c-btn c-btn--danger" id="reset-btn">Réinitialiser</button>
          </div>
        </section>
      </div>
    `;

        this.querySelector('#export-btn')?.addEventListener('click', async () => {
            const json = await exportAll();
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `medic-app-backup-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
        });

        this.querySelector('#import-file')?.addEventListener('change', async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (!file) return;
            const json = await file.text();
            await importAll(json);
            await this.loadData();
            this.render();
        });

        this.querySelector('#reset-btn')?.addEventListener('click', async () => {
            if (!confirm('Réinitialiser toutes les personnalisations ?')) return;
            await resetCustom('customInjuries');
            await resetCustom('customLocalisations');
            await resetCustom('customPerks');
            await this.loadData();
            this.render();
        });
    }
}

customElements.define('injury-editor', InjuryEditor);

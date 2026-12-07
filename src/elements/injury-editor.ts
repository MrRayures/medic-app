import {
    exportAll,
    getMergedInjuries,
    getMergedLocalisations,
    importAll,
    initDB,
    resetCustom,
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
      <div class="flex flex-col gap-32">
        <section>
          <h2 class="c-section-title">Blessures (${this.injuries.length})</h2>
          <ul class="flex flex-col gap-6">
            ${this.injuries
                .map(
                    (inj) => `
              <li class="flex items-center justify-between rounded-md bg-surface px-16 py-10 text-sm">
                <div class="flex items-center gap-8">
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

        <section>
          <h2 class="c-section-title">Zones corporelles (${this.localisations.length})</h2>
          <ul class="flex flex-col gap-6">
            ${this.localisations
                .map(
                    (loc) => `
              <li class="flex items-center justify-between rounded-md bg-surface px-16 py-10 text-sm">
                <span>${loc.name}</span>
                <span class="c-badge">${loc.injury.length} blessures</span>
              </li>
            `,
                )
                .join('')}
          </ul>
        </section>

        <section>
          <h2 class="c-section-title">Données</h2>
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

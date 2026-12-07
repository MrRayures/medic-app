import { getMergedLocalisations } from '../data/db';
import type { Localisation } from '../data/schema';

class BodySelector extends HTMLElement {
    private localisations: Localisation[] = [];

    async connectedCallback(): Promise<void> {
        this.localisations = await getMergedLocalisations();

        this.innerHTML = `
      <div class="relative grid min-h-[50vh] grid-cols-1 gap-16">
        <div class="relative z-above grid grid-cols-3 gap-8">
          ${this.localisations
              .map(
                  (loc) => `
            <button type="button" class="rounded-md border border-surface p-12 text-center text-xs font-medium text-primary transition-colors duration-150 hover:border-secondary hover:bg-surface focus-visible:border-secondary focus-visible:bg-surface" data-zone="${loc.id}" aria-label="${loc.name}">
              ${loc.name}
            </button>
          `,
              )
              .join('')}
        </div>
        <div class="pointer-events-none absolute inset-0 flex items-center justify-center opacity-15">
          <img class="landscape:hidden" src="/src/assets/images/body-vertical.svg" alt="" width="240" height="570" />
          <img class="hidden landscape:block" src="/src/assets/images/body-horizontal.svg" alt="" width="570" height="240" />
        </div>
      </div>

      <dialog class="m-auto w-[90%] max-w-[32rem] rounded-xl border border-muted bg-surface p-24 text-primary backdrop:bg-black/70" data-protection-dialog>
        <h2 class="mb-12 text-lg">Protection balistique</h2>
        <p>Le joueur dispose-t-il d'une protection balistique au niveau de la blessure ?</p>
        <div class="mt-24 flex gap-12">
          <button type="button" class="c-btn c-btn--primary" data-protection="true">Oui</button>
          <button type="button" class="c-btn c-btn--secondary" data-protection="false">Non</button>
        </div>
      </dialog>
    `;

        const dialog = this.querySelector<HTMLDialogElement>('[data-protection-dialog]');
        if (!dialog) return;

        this.querySelectorAll<HTMLElement>('[data-zone]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.dataset.selectedZone = btn.dataset.zone ?? '';
                dialog.showModal();
            });
        });

        this.querySelectorAll<HTMLElement>('[data-protection]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const protection = btn.dataset.protection === 'true';
                dialog.close();
                this.dispatchEvent(
                    new CustomEvent('zone-selected', {
                        bubbles: true,
                        detail: { zone: this.dataset.selectedZone, protection },
                    }),
                );
            });
        });
    }
}

customElements.define('body-selector', BodySelector);

import { getMergedLocalisations } from '../data/db';
import type { Localisation } from '../data/schema';

class BodySelector extends HTMLElement {
    private localisations: Localisation[] = [];

    async connectedCallback(): Promise<void> {
        this.localisations = await getMergedLocalisations();

        this.innerHTML = `
      <div class="c-body-selector">
        <div class="c-body-selector-zones">
          ${this.localisations
              .map(
                  (loc) => `
            <button type="button" class="c-body-selector-zone" data-zone="${loc.id}" aria-label="${loc.name}">
              ${loc.name}
            </button>
          `,
              )
              .join('')}
        </div>
        <div class="c-body-selector-body">
          <img class="c-body-selector-img c-body-selector-img--portrait" src="/src/assets/images/body-vertical.svg" alt="" width="240" height="570" />
          <img class="c-body-selector-img c-body-selector-img--landscape" src="/src/assets/images/body-horizontal.svg" alt="" width="570" height="240" />
        </div>
      </div>

      <dialog class="c-dialog" id="protection-dialog">
        <h2 class="c-dialog-title">Protection balistique</h2>
        <p>Le joueur dispose-t-il d'une protection balistique au niveau de la blessure ?</p>
        <div class="c-dialog-actions">
          <button type="button" class="c-btn c-btn--primary" data-protection="true">Oui</button>
          <button type="button" class="c-btn c-btn--secondary" data-protection="false">Non</button>
        </div>
      </dialog>
    `;

        this.querySelectorAll('[data-zone]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.dataset.selectedZone = (btn as HTMLElement).dataset.zone!;
                (this.querySelector('#protection-dialog') as HTMLDialogElement).showModal();
            });
        });

        this.querySelectorAll('[data-protection]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const protection = (btn as HTMLElement).dataset.protection === 'true';
                (this.querySelector('#protection-dialog') as HTMLDialogElement).close();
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

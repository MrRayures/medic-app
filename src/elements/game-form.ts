import { initDB, saveGame, getSettings, setCurrentGameId } from '@data/db';
import type { Game } from '@data/schema';

class GameForm extends HTMLElement {
    async connectedCallback(): Promise<void> {
        await initDB();
        const settings = await getSettings();

        this.innerHTML = `
      <form class="flex flex-col gap-20" id="game-form">
        <div class="c-field">
          <label class="c-label" for="game_name">
            Nom de la partie <em class="font-normal text-muted">(obligatoire)</em>
          </label>
          <input required class="c-input" type="text" id="game_name" autocomplete="off" />
        </div>

        <div class="c-field">
          <label class="c-label" for="game_location">Lieu</label>
          <input class="c-input" type="text" id="game_location" autocomplete="off" />
        </div>

        <div class="c-field">
          <label class="c-label" for="game_heal_time">
            Temps de soin moyen <em class="font-normal text-muted">(en secondes)</em>
          </label>
          <input class="c-input" type="number" step="1" min="5" value="${settings.healTime}" id="game_heal_time" />
          <p class="c-hint">Par défaut 30s. Affecte les temps de diagnostic et de soins.</p>
        </div>

        <div class="c-field c-field--checkbox">
          <input class="h-20 w-20 accent-secondary" type="checkbox" id="game_death" ${settings.death ? 'checked' : ''} />
          <label class="c-label" for="game_death">Mort active ?</label>
          <p class="c-hint">Active le risque de décéder d'une blessure grave.</p>
        </div>

        <div class="c-actions">
          <button type="submit" class="c-btn c-btn--primary">Créer la partie</button>
          <a href="/" class="c-btn c-btn--secondary">Annuler</a>
        </div>
      </form>
    `;

        this.querySelector('#game-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
    }

    private async handleSubmit(): Promise<void> {
        const name = (this.querySelector('#game_name') as HTMLInputElement).value.trim();
        if (!name) return;

        const location = (this.querySelector('#game_location') as HTMLInputElement).value.trim();
        const healTime =
            Number((this.querySelector('#game_heal_time') as HTMLInputElement).value) || 30;
        const death = (this.querySelector('#game_death') as HTMLInputElement).checked;

        const game: Game = {
            id: crypto.randomUUID(),
            name,
            date: new Date().toISOString(),
            location,
            settings: { death, healTime, medicLevel: 1, medicXp: 0, medicPerks: [] },
            players: [],
        };

        await saveGame(game);
        await setCurrentGameId(game.id);
        window.location.href = '/game/';
    }
}

customElements.define('game-form', GameForm);

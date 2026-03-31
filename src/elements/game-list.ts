import { initDB, getAllGames, deleteGame, setCurrentGameId } from '@data/db';
import type { Game } from '@data/schema';

class GameList extends HTMLElement {
    async connectedCallback(): Promise<void> {
        await initDB();
        const games = await getAllGames();

        if (games.length === 0) {
            this.innerHTML = `
        <div class="c-empty">
          <p>Aucune partie sauvegardée.</p>
          <a href="/game/new" class="c-btn c-btn--secondary">Créer une partie</a>
        </div>
      `;
            return;
        }

        this.innerHTML = `<ul class="c-game-list"></ul>`;
        const list = this.querySelector('.c-game-list')!;

        for (const game of games) {
            list.appendChild(this.createGameCard(game));
        }
    }

    private createGameCard(game: Game): HTMLLIElement {
        const li = document.createElement('li');
        const dateStr = new Intl.DateTimeFormat('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        }).format(new Date(game.date));
        const locationStr = game.location ? ` à ${game.location}` : '';

        li.innerHTML = `
      <div class="c-game-card" data-id="${game.id}">
        <div class="c-game-card-info">
          <h2 class="c-game-card-title">${game.name}</h2>
          <p class="c-game-card-meta">${dateStr}${locationStr}</p>
          <p class="c-game-card-meta">Patients : ${game.players.length} · Mort : ${game.settings.death ? 'Oui' : 'Non'}</p>
        </div>
        <div class="c-game-card-actions">
          <button type="button" class="c-btn c-btn--primary c-btn--sm" data-load="${game.id}">Charger</button>
          <button type="button" class="c-btn c-btn--danger c-btn--sm" data-delete="${game.id}">Supprimer</button>
        </div>
      </div>
    `;

        li.querySelector('[data-load]')?.addEventListener('click', async () => {
            await setCurrentGameId(game.id);
            window.location.href = '/game/';
        });

        li.querySelector('[data-delete]')?.addEventListener('click', async () => {
            await deleteGame(game.id);
            li.remove();
            if (this.querySelector('.c-game-list')?.children.length === 0) {
                this.innerHTML = `
          <div class="c-empty">
            <p>Aucune partie sauvegardée.</p>
            <a href="/game/new" class="c-btn c-btn--secondary">Créer une partie</a>
          </div>
        `;
            }
        });

        return li;
    }
}

customElements.define('game-list', GameList);

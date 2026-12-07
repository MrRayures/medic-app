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

        this.innerHTML = `<ul class="flex flex-col gap-12" data-game-list></ul>`;
        const list = this.querySelector('[data-game-list]');
        if (!list) return;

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
      <div class="flex items-center justify-between gap-16 rounded-lg border border-transparent bg-surface px-20 py-16" data-id="${game.id}">
        <div>
          <h2 class="text-base font-semibold">${game.name}</h2>
          <p class="text-xs text-muted">${dateStr}${locationStr}</p>
          <p class="text-xs text-muted">Patients : ${game.players.length} · Mort : ${game.settings.death ? 'Oui' : 'Non'}</p>
        </div>
        <div class="flex shrink-0 gap-8">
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
            if (this.querySelector('[data-game-list]')?.children.length === 0) {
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

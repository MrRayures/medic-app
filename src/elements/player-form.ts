import { getGame, addPlayer } from '../data/db';
import type { Player } from '../data/schema';

class PlayerForm extends HTMLElement {
    static observedAttributes = ['game-id'];

    connectedCallback(): void {
        this.innerHTML = `
      <button type="button" class="c-btn c-btn--primary c-btn--tile" id="add-patient">
        <img src="/src/assets/icons/person-standing.svg" alt="" width="32" height="32" />
        <span>Soigner un joueur</span>
      </button>
    `;

        this.querySelector('#add-patient')?.addEventListener('click', () => this.handleAdd());
    }

    private async handleAdd(): Promise<void> {
        const gameId = this.getAttribute('game-id');
        if (!gameId) return;

        const game = await getGame(gameId);
        if (!game) return;

        // Clean untreated players (abandoned workflows)
        game.players = game.players.filter((p) => p.treated);
        const nextId = String(game.players.length + 1).padStart(3, '0');

        const player: Player = {
            id: nextId,
            name: '',
            date: new Date().toISOString(),
            localisation: '',
            injury: '',
            protection: false,
            dead: false,
            treated: false,
        };

        await addPlayer(gameId, player);
        this.dispatchEvent(
            new CustomEvent('patient-added', { bubbles: true, detail: { playerId: player.id } }),
        );
    }
}

customElements.define('player-form', PlayerForm);

import {
    initDB,
    getGame,
    getCurrentGameId,
    addPlayer,
    updatePlayer,
    getMergedInjuries,
    getMergedLocalisations,
} from '../data/db';
import type { Game } from '../data/schema';
import './body-selector';
import './treat-checklist';

// Dashboard, stats and options are pages of their own (/game/, /game/stats/, /game/options/)
type Route = 'injury/localisation' | 'injury/check' | 'injury/treat' | 'injury/result';

class GameRouter extends HTMLElement {
    private gameId = '';
    private game: Game | undefined;
    private boundHashChange = this.onHashChange.bind(this);

    async connectedCallback(): Promise<void> {
        await initDB();
        this.gameId = (await getCurrentGameId()) ?? '';

        this.game = await getGame(this.gameId);

        if (!this.game) {
            this.innerHTML = `
        <div class="c-empty">
          <p>Partie introuvable.</p>
          <a href="/game/load" class="c-btn c-btn--secondary">Charger une partie</a>
        </div>
      `;
            return;
        }

        window.addEventListener('hashchange', this.boundHashChange);
        this.onHashChange();
    }

    disconnectedCallback(): void {
        window.removeEventListener('hashchange', this.boundHashChange);
    }

    private onHashChange(): void {
        const hash = window.location.hash.slice(1);
        const route = hash.split('?')[0] as Route;
        this.render(route);
    }

    private getHashParams(): URLSearchParams {
        const hash = window.location.hash.slice(1);
        const qi = hash.indexOf('?');
        return qi === -1 ? new URLSearchParams() : new URLSearchParams(hash.slice(qi + 1));
    }

    private navigate(route: Route, params?: Record<string, string>): void {
        let hash = `#${route}`;
        if (params) hash += '?' + new URLSearchParams(params).toString();
        window.location.hash = hash;
    }

    private goToDashboard(): void {
        window.location.href = '/game/';
    }

    private async refreshGame(): Promise<void> {
        this.game = await getGame(this.gameId);
    }

    private async render(route: Route): Promise<void> {
        await this.refreshGame();
        if (!this.game) return;
        switch (route) {
            case 'injury/localisation':
                this.renderLocalisation();
                break;
            case 'injury/check':
                this.renderCheck();
                break;
            case 'injury/treat':
                await this.renderTreat();
                break;
            case 'injury/result':
                await this.renderResult();
                break;
            default:
                this.goToDashboard();
        }
    }

    // === LOCALISATION ===
    private renderLocalisation(): void {
        this.innerHTML = `
      <h2 class="c-view-title">Localisation de la blessure</h2>
      <body-selector></body-selector>
    `;

        this.querySelector('body-selector')?.addEventListener('zone-selected', async (e) => {
            const { zone, protection } = (e as CustomEvent).detail;
            if (!this.game) return;
            const player = this.game.players.find((p) => !p.treated);
            if (!player) return;
            await updatePlayer(this.gameId, player.id, { localisation: zone, protection });
            await this.refreshGame();
            this.navigate('injury/check', { zone, protection: String(protection) });
        });
    }

    // === CHECK (DIAGNOSIS) ===
    private renderCheck(): void {
        if (!this.game) return;
        const params = this.getHashParams();
        const zone = params.get('zone') ?? '';
        const protection = params.get('protection') === 'true';

        this.innerHTML = `
      <div class="flex flex-col items-center gap-16 pt-48" aria-live="polite">
        <div class="h-6 overflow-hidden rounded-sm bg-surface w-full">
          <div class="h-full w-full origin-left scale-x-0 bg-secondary transition-transform duration-100 ease-linear" data-diag-progress></div>
        </div>
        <p class="text-center text-sm text-muted" data-diag-msg>Merci de patienter...</p>
        <p class="text-xl font-bold text-secondary" data-diag-percent>0%</p>
      </div>
    `;

        const messages = [
            'Connexion aux serveurs...',
            'Optimisation des assets...',
            'Préparation du café...',
            'Mise à jour des seringues...',
            'Préparation des bandages...',
            'Winter is coming...',
            'Consultation du manuel...',
        ];

        const healTime = this.game.settings.healTime;
        const diagDuration = Math.max(2, Math.floor(healTime / 3 / 3));

        const progress = this.querySelector<HTMLElement>('[data-diag-progress]');
        const percentEl = this.querySelector<HTMLElement>('[data-diag-percent]');
        const msgEl = this.querySelector<HTMLElement>('[data-diag-msg]');
        if (!progress || !percentEl || !msgEl) return;

        const intervalMs = 100;
        const totalSteps = (diagDuration * 1000) / intervalMs;
        let current = 0;

        const timer = setInterval(async () => {
            current++;
            const pct = (current / totalSteps) * 100;
            progress.style.scale = `${pct / 100} 1`;
            percentEl.textContent = `${Math.floor(pct)}%`;

            if ([20, 50, 80].some((t) => pct >= t && pct < t + 1)) {
                msgEl.textContent = messages[Math.floor(Math.random() * messages.length)];
            }

            if (current >= totalSteps) {
                clearInterval(timer);
                await this.diagnoseInjury(zone, protection);
            }
        }, intervalMs);
    }

    private async diagnoseInjury(zone: string, protection: boolean): Promise<void> {
        if (!this.game) return;
        const localisations = await getMergedLocalisations();
        const injuries = await getMergedInjuries();

        const loc = localisations.find((l) => l.id === zone);
        if (!loc) return;

        const possibleIds = protection ? loc.injuryProtection : loc.injury;
        const injuryId = possibleIds[Math.floor(Math.random() * possibleIds.length)];
        const injury = injuries.find((i) => i.id === injuryId);

        const player = this.game.players.find((p) => !p.treated);
        if (!player || !injury) return;

        // 30% death chance on lethal injuries when death enabled
        if (this.game.settings.death && injury.death && Math.random() < 0.3) {
            await updatePlayer(this.gameId, player.id, {
                injury: injuryId,
                dead: true,
                treated: true,
            });
            await this.refreshGame();
            this.navigate('injury/result', { dead: 'true', injury: injuryId });
            return;
        }

        await updatePlayer(this.gameId, player.id, { injury: injuryId });
        await this.refreshGame();
        this.navigate('injury/treat', { injury: injuryId });
    }

    // === TREAT ===
    private async renderTreat(): Promise<void> {
        if (!this.game) return;
        const injuryId = this.getHashParams().get('injury') ?? '';
        const injuries = await getMergedInjuries();
        const injury = injuries.find((i) => i.id === injuryId);

        if (!injury) {
            this.goToDashboard();
            return;
        }

        const healTime = this.game.settings.healTime;
        const treatTime = Math.floor((healTime * 2) / 3);
        const stepDuration = Math.max(2, Math.floor(treatTime / injury.steps.length));

        const stepsJson = JSON.stringify(injury.steps).replaceAll("'", '&#39;');

        this.innerHTML = `
      <h2 class="c-view-title">
        <img src="/src/assets/icons/${injury.id}.svg" alt="" width="28" height="28" />
        ${injury.name}
      </h2>
      <treat-checklist steps='${stepsJson}' step-duration="${stepDuration}"></treat-checklist>
    `;

        this.querySelector('treat-checklist')?.addEventListener('treat-complete', async () => {
            const player = this.game?.players.find((p) => !p.treated);
            if (!player) return;
            await updatePlayer(this.gameId, player.id, { treated: true, dead: false });
            await this.refreshGame();
            this.navigate('injury/result', { dead: 'false', injury: injuryId });
        });
    }

    // === RESULT ===
    private async renderResult(): Promise<void> {
        const params = this.getHashParams();
        const dead = params.get('dead') === 'true';
        const injuryId = params.get('injury') ?? '';

        const injuries = await getMergedInjuries();
        const injury = injuries.find((i) => i.id === injuryId);

        const icon = dead ? 'dead' : 'win';
        const title = dead ? 'Joueur décédé' : 'Joueur soigné !';
        const message = dead
            ? "Le joueur n'a pas survécu à ses blessures."
            : 'Le traitement a été effectué avec succès.';

        this.innerHTML = `
      <div class="flex flex-col items-center gap-16 pt-48 text-center">
        <div>
          <img src="/src/assets/icons/${icon}.svg" alt="" width="64" height="64" />
        </div>
        <h2 class="text-xl font-bold">${title}</h2>
        ${injury ? `<p class="text-base text-secondary">${injury.name}</p>` : ''}
        <p class="text-sm text-muted">${message}</p>
        <div class="mt-24 flex w-full max-w-[28rem] flex-col gap-12">
          <button type="button" class="c-btn c-btn--primary" id="new-patient">Soigner un nouveau joueur</button>
          <button type="button" class="c-btn c-btn--secondary" id="back-dashboard">Retour au tableau de bord</button>
        </div>
      </div>
    `;

        this.querySelector('#new-patient')?.addEventListener('click', async () => {
            const game = await getGame(this.gameId);
            if (!game) return;
            const nextId = String(game.players.length + 1).padStart(3, '0');
            await addPlayer(this.gameId, {
                id: nextId,
                name: '',
                date: new Date().toISOString(),
                localisation: '',
                injury: '',
                protection: false,
                dead: false,
                treated: false,
            });
            await this.refreshGame();
            this.navigate('injury/localisation');
        });

        this.querySelector('#back-dashboard')?.addEventListener('click', () => {
            this.goToDashboard();
        });
    }
}

customElements.define('game-router', GameRouter);

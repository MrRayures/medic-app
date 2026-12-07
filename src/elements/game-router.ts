import {
    initDB,
    getGame,
    getCurrentGameId,
    addPlayer,
    updatePlayer,
    saveGame,
    getMergedInjuries,
    getMergedLocalisations,
} from '../data/db';
import type { Game } from '../data/schema';
import './player-form';
import './body-selector';
import './treat-checklist';

type Route =
    | 'dashboard'
    | 'options'
    | 'stats'
    | 'injury/localisation'
    | 'injury/check'
    | 'injury/treat'
    | 'injury/result';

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
        const hash = window.location.hash.slice(1) || 'dashboard';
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

    private async refreshGame(): Promise<void> {
        this.game = await getGame(this.gameId);
    }

    private async render(route: Route): Promise<void> {
        await this.refreshGame();
        if (!this.game) return;
        switch (route) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'stats':
                await this.renderStats();
                break;
            case 'options':
                await this.renderOptions();
                break;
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
                this.renderDashboard();
        }
    }

    // === DASHBOARD ===
    private renderDashboard(): void {
        if (!this.game) return;
        const treatedPlayers = this.game.players.filter((p) => p.treated);
        const total = treatedPlayers.length;
        const deadCount = treatedPlayers.filter((p) => p.dead).length;

        let playerListHTML = '<p class="text-sm text-muted">Aucun patient pour le moment.</p>';
        if (total > 0) {
            playerListHTML = `<ul class="flex flex-col gap-8">
        ${[...treatedPlayers]
            .reverse()
            .map((p) => {
                const icon = p.dead ? 'dead' : 'win';
                const status = p.dead ? 'Décédé' : 'Soigné';
                const time = new Intl.DateTimeFormat('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                }).format(new Date(p.date));
                return `<li class="flex items-center gap-12 rounded-md bg-surface px-16 py-12">
            <img src="/src/assets/icons/${icon}.svg" alt="" width="24" height="24" />
            <div>
              <span class="mr-8 font-semibold">#${p.id}</span>
              <span class="text-xs text-muted">${status} · ${time}</span>
            </div>
          </li>`;
            })
            .join('')}
      </ul>`;
        }

        this.innerHTML = `
      <div>
        <div>
          <h1 class="c-view-title">${this.game.name}</h1>
          <p class="text-sm text-muted">${total - deadCount} soigné(s) · ${deadCount} décédé(s)</p>
        </div>
        <player-form game-id="${this.gameId}"></player-form>
        <section class="mt-24">
          <h2 class="c-section-title">Patients (${total})</h2>
          ${playerListHTML}
        </section>
      </div>
    `;

        this.querySelector('player-form')?.addEventListener('patient-added', async () => {
            await this.refreshGame();
            this.navigate('injury/localisation');
        });
    }

    // === STATS ===
    private async renderStats(): Promise<void> {
        if (!this.game) return;

        const players = this.game.players.filter((p) => p.treated);
        const total = players.length;
        const deadCount = players.filter((p) => p.dead).length;
        const protectedCount = players.filter((p) => p.protection).length;
        const protectedPct = total > 0 ? Math.round((protectedCount / total) * 100) : 0;

        let mostInjury = 'Aucune';
        let mostLoc = 'Aucune';

        if (total > 0) {
            const injuries = await getMergedInjuries();
            const localisations = await getMergedLocalisations();

            const ic: Record<string, number> = {};
            const lc: Record<string, number> = {};
            for (const p of players) {
                ic[p.injury] = (ic[p.injury] ?? 0) + 1;
                lc[p.localisation] = (lc[p.localisation] ?? 0) + 1;
            }

            const topI = Object.entries(ic).sort((a, b) => b[1] - a[1])[0];
            const topL = Object.entries(lc).sort((a, b) => b[1] - a[1])[0];
            const ti = injuries.find((i) => i.id === topI?.[0]);
            const tl = localisations.find((l) => l.id === topL?.[0]);
            if (ti) mostInjury = `${ti.name} (${topI[1]})`;
            if (tl) mostLoc = `${tl.name} (${topL[1]})`;
        }

        const stats: [string, string | number][] = [
            ['Total patients', total],
            ['Soigné(s)', total - deadCount],
            ['Décédé(s)', deadCount],
            ['Zone la plus touchée', mostLoc],
            ['Blessure la plus courante', mostInjury],
            ['Avec protection balistique', `${protectedPct}%`],
        ];

        this.innerHTML = `
      <h2 class="c-view-title">Statistiques</h2>
      <ul class="flex flex-col gap-12">
        ${stats
            .map(
                ([label, value]) =>
                    `<li class="flex justify-between rounded-md bg-surface px-16 py-10 text-sm">${label} <strong>${value}</strong></li>`,
            )
            .join('')}
      </ul>
    `;
    }

    // === OPTIONS ===
    private async renderOptions(): Promise<void> {
        if (!this.game) return;

        this.innerHTML = `
      <h2 class="c-view-title">Options de la partie</h2>
      <form id="game-options-form" class="flex flex-col gap-20">
        <div class="c-field">
          <label class="c-label" for="opt_name">Nom</label>
          <input class="c-input" type="text" id="opt_name" value="${this.game.name}" />
        </div>
        <div class="c-field">
          <label class="c-label" for="opt_location">Lieu</label>
          <input class="c-input" type="text" id="opt_location" value="${this.game.location}" />
        </div>
        <div class="c-field">
          <label class="c-label" for="opt_heal_time">Temps de soin (s)</label>
          <input class="c-input" type="number" id="opt_heal_time" value="${this.game.settings.healTime}" min="5" step="1" />
        </div>
        <div class="c-field c-field--checkbox">
          <input class="h-20 w-20 accent-secondary" type="checkbox" id="opt_death" ${this.game.settings.death ? 'checked' : ''} />
          <label class="c-label" for="opt_death">Mort active</label>
        </div>
        <div class="c-actions">
          <button type="submit" class="c-btn c-btn--primary">Sauvegarder</button>
          <button type="button" class="c-btn c-btn--secondary" id="cancel-options">Annuler</button>
        </div>
      </form>
    `;

        this.querySelector('#game-options-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!this.game) return;
            this.game.name = (this.querySelector('#opt_name') as HTMLInputElement).value.trim();
            this.game.location = (
                this.querySelector('#opt_location') as HTMLInputElement
            ).value.trim();
            this.game.settings.healTime =
                Number((this.querySelector('#opt_heal_time') as HTMLInputElement).value) || 30;
            this.game.settings.death = (
                this.querySelector('#opt_death') as HTMLInputElement
            ).checked;
            await saveGame(this.game);
            this.navigate('dashboard');
        });

        this.querySelector('#cancel-options')?.addEventListener('click', () => {
            this.navigate('dashboard');
        });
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
            progress.style.transform = `scaleX(${pct / 100})`;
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
            this.navigate('dashboard');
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
            this.navigate('dashboard');
        });
    }
}

customElements.define('game-router', GameRouter);

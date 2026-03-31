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
import type { Game, Player } from '../data/schema';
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

    private render(route: Route): void {
        if (!this.game) return;
        switch (route) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'stats':
                this.renderStats();
                break;
            case 'options':
                this.renderOptions();
                break;
            case 'injury/localisation':
                this.renderLocalisation();
                break;
            case 'injury/check':
                this.renderCheck();
                break;
            case 'injury/treat':
                this.renderTreat();
                break;
            case 'injury/result':
                this.renderResult();
                break;
            default:
                this.renderDashboard();
        }
    }

    // === DASHBOARD ===
    private async renderDashboard(): Promise<void> {
        await this.refreshGame();
        if (!this.game) return;
        const treatedPlayers = this.game.players.filter((p) => p.treated);
        const total = treatedPlayers.length;
        const deadCount = treatedPlayers.filter((p) => p.dead).length;

        let playerListHTML = '';
        if (total === 0) {
            playerListHTML = '<p class="c-muted">Aucun patient pour le moment.</p>';
        } else {
            playerListHTML = `<ul class="c-patient-list">
        ${[...treatedPlayers]
            .reverse()
            .map((p) => {
                const icon = p.dead ? 'dead' : 'win';
                const status = p.dead ? 'Décédé' : 'Soigné';
                const time = new Intl.DateTimeFormat('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                }).format(new Date(p.date));
                return `<li class="c-patient-card">
            <img src="/src/assets/icons/${icon}.svg" alt="" width="24" height="24" />
            <div>
              <span class="c-patient-id">#${p.id}</span>
              <span class="c-patient-status">${status} · ${time}</span>
            </div>
          </li>`;
            })
            .join('')}
      </ul>`;
        }

        this.innerHTML = `
      <div class="c-dashboard">
        <div class="c-dashboard-header">
          <h1 class="c-view-title">${this.game.name}</h1>
          <p class="c-muted">${total - deadCount} soigné(s) · ${deadCount} décédé(s)</p>
        </div>
        <player-form game-id="${this.gameId}"></player-form>
        <section style="margin-top:2.4rem">
          <h2 style="font-size:1.6rem;margin-bottom:1.2rem">Patients (${total})</h2>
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
        await this.refreshGame();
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

        this.innerHTML = `
      <h2 class="c-view-title">Statistiques</h2>
      <ul class="c-stats-list">
        <li class="c-stats-item">Total patients <strong>${total}</strong></li>
        <li class="c-stats-item">Soigné(s) <strong>${total - deadCount}</strong></li>
        <li class="c-stats-item">Décédé(s) <strong>${deadCount}</strong></li>
        <li class="c-stats-item">Zone la plus touchée <strong>${mostLoc}</strong></li>
        <li class="c-stats-item">Blessure la plus courante <strong>${mostInjury}</strong></li>
        <li class="c-stats-item">Avec protection balistique <strong>${protectedPct}%</strong></li>
      </ul>
    `;
    }

    // === OPTIONS ===
    private async renderOptions(): Promise<void> {
        if (!this.game) return;

        this.innerHTML = `
      <h2 class="c-view-title">Options de la partie</h2>
      <form id="game-options-form" class="c-form">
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
          <input class="c-checkbox" type="checkbox" id="opt_death" ${this.game.settings.death ? 'checked' : ''} />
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
      <div class="c-diagnostic">
        <div class="c-diagnostic-bar">
          <div class="c-diagnostic-progress" id="diag-progress"></div>
        </div>
        <p class="c-diagnostic-msg" id="diag-msg">Merci de patienter...</p>
        <p class="c-diagnostic-percent" id="diag-percent">0%</p>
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

        const progress = this.querySelector('#diag-progress') as HTMLElement;
        const percentEl = this.querySelector('#diag-percent') as HTMLElement;
        const msgEl = this.querySelector('#diag-msg') as HTMLElement;

        const intervalMs = 100;
        const totalSteps = (diagDuration * 1000) / intervalMs;
        let current = 0;

        const timer = setInterval(async () => {
            current++;
            const pct = (current / totalSteps) * 100;
            progress.style.width = `${pct}%`;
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
      <div class="c-result">
        <div class="c-result-icon">
          <img src="/src/assets/icons/${icon}.svg" alt="" width="64" height="64" />
        </div>
        <h2 class="c-result-title">${title}</h2>
        ${injury ? `<p class="c-result-injury">${injury.name}</p>` : ''}
        <p class="c-result-message">${message}</p>
        <div class="c-result-actions">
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

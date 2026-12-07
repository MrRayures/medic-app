class CountdownTimer extends HTMLElement {
    static observedAttributes = ['duration', 'autostart'];
    private intervalId: number | null = null;

    connectedCallback(): void {
        const duration = Number(this.getAttribute('duration') ?? 10);

        this.innerHTML = `
      <div class="flex w-full items-center gap-12">
        <div class="h-6 overflow-hidden rounded-sm bg-surface flex-1">
          <div class="h-full w-full origin-left scale-x-0 bg-secondary transition-transform duration-100 ease-linear" data-timer-bar></div>
        </div>
        <span class="min-w-36 text-right text-xs font-semibold" data-timer-percent aria-live="polite">0%</span>
      </div>
    `;

        if (this.hasAttribute('autostart')) {
            this.start(duration);
        }
    }

    disconnectedCallback(): void {
        this.stop();
    }

    start(duration: number): void {
        this.stop();
        const intervalMs = 100;
        const totalSteps = (duration * 1000) / intervalMs;
        let current = 0;

        const bar = this.querySelector<HTMLElement>('[data-timer-bar]');
        const percent = this.querySelector<HTMLElement>('[data-timer-percent]');
        if (!bar || !percent) return;

        this.intervalId = window.setInterval(() => {
            current++;
            const pct = (current / totalSteps) * 100;
            bar.style.transform = `scaleX(${pct / 100})`;
            percent.textContent = `${Math.floor(pct)}%`;

            if (current >= totalSteps) {
                this.stop();
                this.dispatchEvent(new CustomEvent('timer-end', { bubbles: true }));
            }
        }, intervalMs);
    }

    stop(): void {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }
}

customElements.define('countdown-timer', CountdownTimer);

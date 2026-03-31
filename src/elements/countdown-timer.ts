class CountdownTimer extends HTMLElement {
    static observedAttributes = ['duration', 'autostart'];
    private intervalId: number | null = null;

    connectedCallback(): void {
        const duration = Number(this.getAttribute('duration') ?? 10);

        this.innerHTML = `
      <div class="c-timer">
        <div class="c-timer-bar">
          <div class="c-timer-progress" id="timer-bar"></div>
        </div>
        <span class="c-timer-percent" id="timer-percent">0%</span>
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

        const bar = this.querySelector('#timer-bar') as HTMLElement;
        const percent = this.querySelector('#timer-percent') as HTMLElement;

        this.intervalId = window.setInterval(() => {
            current++;
            const pct = (current / totalSteps) * 100;
            bar.style.width = `${pct}%`;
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
